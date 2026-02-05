import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// PNG case analysis question flow
const questionFlow = [
  {
    id: 'transaction_timing',
    category: 'Transaction Timing',
    question: 'When will the transaction complete?',
    explanation: 'PNG transitioned from voluntary to mandatory merger control on 29 May 2019. Pre-2018: voluntary regime. Post-2018: mandatory pre-merger notification with thresholds.',
    type: 'choice',
    options: [
      { label: 'Before 29 May 2019', value: 'pre_2018' },
      { label: 'After 29 May 2019', value: 'post_2018' },
    ],
  },
  {
    id: 'transaction_value',
    category: 'Transaction Value Test',
    question: 'Does the transaction value exceed PGK 50 million?',
    explanation: 'Threshold 1: Transaction value (purchase price) > PGK 50 million (~USD 12-13 million). This is one of two alternative thresholds - only one needs to be met.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_timing === 'post_2018',
  },
  {
    id: 'market_share',
    category: 'Market Share Test',
    question: 'Will the acquisition increase market share by 50% or more?',
    explanation: 'Threshold 2: The proposed acquisition is likely to result in the acquirer\'s market share increasing by 50% or more. Alternative to transaction value threshold.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_timing === 'post_2018' && answers.transaction_value === false,
  },
  {
    id: 'application_type',
    category: 'Application Type',
    question: 'Which process will you use?',
    explanation: 'Clearance (Section 81): Competition test only, 20 days, would transaction substantially lessen competition? Authorization (Section 82): Public benefit test, 72 days, net benefit to public.',
    type: 'choice',
    options: [
      { label: 'Clearance (Section 81)', value: 'clearance' },
      { label: 'Authorization (Section 82)', value: 'authorization' },
    ],
    condition: (answers) => {
      if (answers.transaction_timing === 'pre_2018') return false;
      return answers.transaction_value === true || answers.market_share === true;
    },
  },
  {
    id: 'slc_concerns',
    category: 'Competition Assessment',
    question: 'Could the transaction substantially lessen competition?',
    explanation: 'Section 69 prohibits acquisitions that would have the effect, or be likely to have the effect, of substantially lessening competition in a market. Consider market concentration, barriers to entry, competitive constraints.',
    type: 'yes_no',
    condition: (answers) => answers.application_type !== undefined,
  },
];

const outcomes = {
  voluntary_regime: {
    title: 'Voluntary Regime Applies',
    description: 'Pre-2018 voluntary notification regime.',
    recommendation: 'Under the original ICCC Act 2002, notification was voluntary with no mandatory thresholds. Parties could close before notification. For historical transactions, no mandatory filing was required. ICCC could investigate post-merger if competition concerns arose.',
    status: 'success',
  },
  no_filing_required: {
    title: 'No Filing Required',
    description: 'Transaction is below notification thresholds.',
    recommendation: 'The transaction does not meet either threshold: (1) Transaction value ≤ PGK 50 million, AND (2) Market share increase < 50%. No mandatory notification required. However, ICCC can still review transactions below thresholds if they substantially lessen competition. Document your threshold analysis.',
    status: 'success',
  },
  clearance_no_slc: {
    title: 'Clearance Path - No SLC Concerns',
    description: 'Section 81 clearance with no competition concerns.',
    recommendation: 'File Clearance application with ICCC. Timeline: 20 days from registration. Test: Would the acquisition substantially lessen competition? With no SLC concerns, clearance should be straightforward. Ensure comprehensive submission addressing market definition and competitive effects.',
    status: 'success',
  },
  clearance_with_slc: {
    title: 'Clearance Path - SLC Concerns Identified',
    description: 'Competition concerns may require Authorization.',
    recommendation: 'SLC concerns identified under Clearance process. Options: (1) Seek Authorization (Section 82) instead - demonstrate net public benefit outweighs competition detriments, 72-day process. (2) Modify transaction to address concerns - divest assets, behavioral commitments. (3) Abandon transaction.',
    status: 'warning',
  },
  authorization_path: {
    title: 'Authorization Path (Section 82)',
    description: 'Public benefit assessment process.',
    recommendation: 'File Authorization application with ICCC. Timeline: 72 days from registration. Test: Would the acquisition result in benefit to the public that justifies permitting it? Prepare detailed public benefit analysis including economic benefits, employment effects, environmental impacts, and regional development benefits. Compare against competition detriments.',
    status: 'warning',
  },
};

function PNGCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_regime']);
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
      setOutcome(outcomes.clearance_no_slc);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const timing = currentAnswers.transaction_timing;
    const value = currentAnswers.transaction_value;
    const share = currentAnswers.market_share;
    const appType = currentAnswers.application_type;
    const slc = currentAnswers.slc_concerns;

    // Pre-2018 voluntary regime
    if (timing === 'pre_2018') {
      return { ...outcomes.voluntary_regime, id: 'voluntary_regime' };
    }

    // Post-2018 - thresholds not met
    if (timing === 'post_2018' && value === false && share === false) {
      return { ...outcomes.no_filing_required, id: 'no_filing_required' };
    }

    // Clearance path
    if (appType === 'clearance') {
      if (slc === false) {
        return { ...outcomes.clearance_no_slc, id: 'clearance_no_slc' };
      }
      if (slc === true) {
        return { ...outcomes.clearance_with_slc, id: 'clearance_with_slc' };
      }
    }

    // Authorization path
    if (appType === 'authorization') {
      return { ...outcomes.authorization_path, id: 'authorization_path' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      voluntary_regime: 'outcome_voluntary',
      no_filing_required: 'outcome_no_filing',
      clearance_no_slc: 'outcome_cleared',
      clearance_with_slc: 'outcome_slc',
      authorization_path: 'outcome_authorized',
    };
    return mapping[outcomeId] || 'outcome_cleared';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      transaction_timing: 'q1_regime',
      transaction_value: 'q2_threshold',
      market_share: 'q2_threshold',
      application_type: 'q3_application_type',
      slc_concerns: 'q4_substantive',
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
        <h3>Papua New Guinea Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Papua New Guinea merger
              control applies. PNG has mandatory pre-merger notification for transactions exceeding
              PGK 50 million OR resulting in 50%+ market share increase (post-May 2019).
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

export default PNGCaseAnalysis;
