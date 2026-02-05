import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Philippines case analysis question flow
const questionFlow = [
  {
    id: 'sop_threshold',
    category: 'Size of Party Test',
    question: 'Does either party have assets or revenues ≥ ₱8.5 billion?',
    explanation: 'Size of Party (SOP): Aggregate value of assets or revenues of the ultimate parent entity of either party in the Philippines. Current threshold (March 1, 2025): ₱8.5 billion.',
    type: 'yes_no',
  },
  {
    id: 'sot_threshold',
    category: 'Size of Transaction Test',
    question: 'Is the value of assets or revenues being acquired ≥ ₱3.5 billion?',
    explanation: 'Size of Transaction (SOT): Value of assets or revenues of the acquired entity in the Philippines. Current threshold (March 1, 2025): ₱3.5 billion.',
    type: 'yes_no',
    condition: (answers) => answers.sop_threshold === true,
  },
  {
    id: 'timing',
    category: 'Notification Timing',
    question: 'Has it been more than 30 days since signing the definitive agreement?',
    explanation: 'Parties must notify PCC within 30 days from signing definitive agreement, binding term sheet, or announcement of tender/bid.',
    type: 'yes_no',
    condition: (answers) => answers.sop_threshold === true && answers.sot_threshold === true,
  },
  {
    id: 'review_track',
    category: 'Review Track',
    question: 'Which review track will you use?',
    explanation: 'PCC offers Standard Review (30 days, ₱250,000) or Expedited Review (15 working days, same fee) for qualifying transactions.',
    type: 'choice',
    options: [
      { label: 'Standard Review (30 days)', value: 'standard' },
      { label: 'Expedited Review (15 working days)', value: 'expedited' },
    ],
    condition: (answers) => answers.sop_threshold === true && answers.sot_threshold === true && answers.timing === false,
  },
  {
    id: 'phase2_expected',
    category: 'Phase 2 Assessment',
    question: 'Do you expect Phase 2 (extended review) to be required?',
    explanation: 'Phase 2 is triggered when PCC needs more time to assess complex issues. Adds 60 days and increases filing fee to 0.01% of transaction value (₱1M-₱5M).',
    type: 'yes_no',
    condition: (answers) => answers.review_track !== undefined,
  },
];

const outcomes = {
  no_filing_required: {
    title: 'No Filing Required',
    description: 'Transaction does not meet PCC notification thresholds.',
    recommendation: 'Both Size of Party (₱8.5B) and Size of Transaction (₱3.5B) thresholds must be exceeded for mandatory notification. If either threshold is not met, no compulsory filing is required. However, PCC may still review on its own initiative if competition concerns exist.',
    status: 'success',
  },
  late_filing: {
    title: 'Late Filing - Immediate Action Required',
    description: 'The 30-day notification deadline has passed.',
    recommendation: 'File immediately with PCC and explain the delay. Penalties for gun-jumping include: (1) Transaction is VOID, (2) Fine of 1%-5% of transaction value, (3) First offense: up to ₱100 million. Seek legal advice on penalty mitigation and document the reasons for delay.',
    status: 'error',
  },
  standard_review: {
    title: 'Standard Review (Phase 1)',
    description: '30-day standard review process.',
    recommendation: 'File notification with PCC. Filing fee: ₱250,000. Timeline: 30 days from notification. If no decision by Day 30, transaction is deemed approved. Prepare comprehensive information on parties, transaction, market definition, and competitive effects.',
    status: 'warning',
  },
  expedited_review: {
    title: 'Expedited Review',
    description: '15 working days fast-track process.',
    recommendation: 'Expedited review available for qualifying transactions with limited competitive concerns. Same filing fee (₱250,000) but faster clearance. Ensure complete information package to qualify. Contact PCC pre-notification to confirm eligibility.',
    status: 'success',
  },
  phase2_required: {
    title: 'Phase 2 Extended Review',
    description: 'Additional 60 days for detailed assessment.',
    recommendation: 'Phase 2 adds 60 days (total up to 90 days) and increases filing fee to 0.01% of transaction value (min ₱1M, max ₱5M). Expect detailed information requests, third-party consultations, and economic analysis. Consider offering remedies/undertakings to address competition concerns.',
    status: 'warning',
  },
};

function PhilippinesCaseAnalysis({ activePath, setActivePath, nodes }) {
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showOutcome, setShowOutcome] = useState(false);
  const [outcome, setOutcome] = useState(null);

  const visibleQuestions = useMemo(() => {
    return questionFlow.filter((q) => {
      if (!q.condition) return true;
      return q.condition(answers);
    });
  }, [answers]);

  const currentQuestion = visibleQuestions[currentQuestionIndex];

  const progress = useMemo(() => {
    if (visibleQuestions.length === 0) return 0;
    return Math.round((currentQuestionIndex / visibleQuestions.length) * 100);
  }, [currentQuestionIndex, visibleQuestions.length]);

  const handleStart = () => {
    setActivePath(['start', 'q1_sop']);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setShowOutcome(false);
    setOutcome(null);
  };

  const handleAnswer = (value) => {
    if (!currentQuestion) return;

    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    const result = determineOutcome(newAnswers);

    if (result) {
      setOutcome(result);
      setShowOutcome(true);
      const outcomeNodeId = getOutcomeNodeId(result.id);
      setActivePath((prev) => [...prev, outcomeNodeId]);
    } else if (currentQuestionIndex < visibleQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      updatePathForQuestion(visibleQuestions[currentQuestionIndex + 1]);
    } else {
      setOutcome(outcomes.standard_review);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const sop = currentAnswers.sop_threshold;
    const sot = currentAnswers.sot_threshold;
    const timing = currentAnswers.timing;
    const reviewTrack = currentAnswers.review_track;
    const phase2 = currentAnswers.phase2_expected;

    // Thresholds not met
    if (sop === false || sot === false) {
      return { ...outcomes.no_filing_required, id: 'no_filing_required' };
    }

    // Late filing
    if (timing === true) {
      return { ...outcomes.late_filing, id: 'late_filing' };
    }

    // Phase 2 expected
    if (phase2 === true) {
      return { ...outcomes.phase2_required, id: 'phase2_required' };
    }

    // Review track outcomes
    if (reviewTrack === 'expedited' && phase2 === false) {
      return { ...outcomes.expedited_review, id: 'expedited_review' };
    }
    if (reviewTrack === 'standard' && phase2 === false) {
      return { ...outcomes.standard_review, id: 'standard_review' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing_required: 'outcome_no_filing',
      late_filing: 'outcome_late_filing',
      standard_review: 'info_standard_review',
      expedited_review: 'info_expedited',
      phase2_required: 'outcome_phase2',
    };
    return mapping[outcomeId] || 'outcome_clearance';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      sop_threshold: 'q1_sop',
      sot_threshold: 'q2_sot',
      timing: 'q3_timing',
      review_track: 'q4_review_type',
      phase2_expected: 'q5_phase2',
    };
    const nodeId = mapping[question.id];
    if (nodeId && !activePath.includes(nodeId)) {
      setActivePath((prev) => [...prev, nodeId]);
    }
  };

  const handleBack = () => {
    if (showOutcome) {
      setShowOutcome(false);
      setOutcome(null);
      setActivePath((prev) => prev.slice(0, -1));
      return;
    }

    if (currentQuestionIndex > 0) {
      const prevQuestion = visibleQuestions[currentQuestionIndex - 1];
      const newAnswers = { ...answers };
      delete newAnswers[prevQuestion.id];
      setAnswers(newAnswers);
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    } else {
      setActivePath([]);
      setAnswers({});
      setCurrentQuestionIndex(0);
    }
  };

  const handleReset = () => {
    setActivePath([]);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setShowOutcome(false);
    setOutcome(null);
  };

  const answeredQuestions = visibleQuestions
    .slice(0, currentQuestionIndex)
    .filter((q) => answers[q.id] !== undefined);

  return (
    <div className="case-analysis-panel">
      <div className="case-analysis-header">
        <h3>Philippines Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Philippines merger control
              applies. The PCC uses a two-threshold test: Size of Party (₱8.5B) AND Size of
              Transaction (₱3.5B).
            </p>
            <button className="case-analysis-start-btn" onClick={handleStart}>
              Start Analysis
            </button>
          </div>
        ) : (
          <div className="case-analysis-progress">
            {!showOutcome && (
              <div className="progress-bar-container">
                <div className="progress-bar-info">
                  <span className="progress-label">
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~5'}
                  </span>
                  <span className="progress-percentage">{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {answeredQuestions.length > 0 && (
              <div className="answers-summary">
                <div className="answers-summary-title">Previous answers:</div>
                {answeredQuestions.map((q) => (
                  <div key={q.id} className="answer-item">
                    <span className="answer-question">{q.category}:</span>
                    <span className="answer-value">
                      {typeof answers[q.id] === 'boolean'
                        ? answers[q.id]
                          ? 'Yes'
                          : 'No'
                        : answers[q.id]}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {showOutcome && outcome ? (
              <div className="outcome-section">
                <div className={`outcome-card outcome-${outcome.status}`}>
                  <h4>{outcome.title}</h4>
                  <p className="outcome-description">{outcome.description}</p>
                </div>
                <div className="recommendation-section">
                  <h5>What to do next</h5>
                  <p>{outcome.recommendation}</p>
                </div>
                <div className="action-buttons">
                  <button className="back-btn" onClick={handleBack}>
                    ← Back
                  </button>
                  <button className="restart-btn" onClick={handleStart}>
                    New Analysis
                  </button>
                </div>
              </div>
            ) : currentQuestion ? (
              <div className="question-section">
                <div className="question-category">{currentQuestion.category}</div>
                <h4 className="question-title">{currentQuestion.question}</h4>
                <p className="question-explanation">{currentQuestion.explanation}</p>

                {currentQuestion.type === 'yes_no' ? (
                  <div className="yes-no-buttons">
                    <button className="yes-btn" onClick={() => handleAnswer(true)}>
                      Yes
                    </button>
                    <button className="no-btn" onClick={() => handleAnswer(false)}>
                      No
                    </button>
                  </div>
                ) : (
                  <div className="option-buttons">
                    {currentQuestion.options?.map((option, index) => (
                      <button
                        key={index}
                        className="option-btn"
                        onClick={() => handleAnswer(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="action-buttons">
                  <button className="back-btn" onClick={handleBack}>
                    ← Back
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {activePath.length > 0 && (
        <div className="case-analysis-summary">
          <div className="summary-title">Analysis Path</div>
          <div className="summary-path">
            {activePath.map((nodeId, index) => {
              const node = nodes.find((n) => n.id === nodeId);
              const isLast = index === activePath.length - 1;
              return (
                <span key={nodeId} className={`path-node ${isLast ? 'current' : ''}`}>
                  {node?.data?.label || nodeId}
                  {!isLast && <span className="path-arrow"> →</span>}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default PhilippinesCaseAnalysis;
