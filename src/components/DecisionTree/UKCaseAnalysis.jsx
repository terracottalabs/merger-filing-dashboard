import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'uk_turnover_test',
    category: 'Turnover Test',
    question: 'Does the target have UK turnover exceeding GBP 100 million?',
    explanation: 'The turnover test is met when the UK turnover of the enterprise being acquired exceeds £100 million.',
    type: 'yes_no',
  },
  {
    id: 'uk_share_supply',
    category: 'Share of Supply Test',
    question: 'Do the parties both supply/acquire the same goods/services in the UK with combined share ≥ 25%?',
    explanation: 'The share of supply test requires both parties to supply or acquire goods/services of a particular description in the UK, and together supply/acquire 25% or more in the UK.',
    type: 'yes_no',
    condition: (answers) => answers.uk_turnover_test === false,
  },
  {
    id: 'uk_hybrid_test',
    category: 'Hybrid Test',
    question: 'Does the hybrid test apply? (One party has ≥33% share AND >£350M turnover, other has UK connection)',
    explanation: 'The hybrid test is designed to catch "killer acquisitions" - no target turnover requirement needed.',
    type: 'yes_no',
    condition: (answers) => answers.uk_turnover_test === false && answers.uk_share_supply === false,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control can be material influence (>25% typically), de facto control, or controlling interest (>50%).',
    type: 'yes_no',
    condition: (answers) =>
      answers.uk_turnover_test === true ||
      answers.uk_share_supply === true ||
      answers.uk_hybrid_test === true,
  },
  {
    id: 'greenfield_jv',
    category: 'Joint Venture Assessment',
    question: 'Is this a greenfield joint venture (new business activity only, no existing enterprise contributed)?',
    explanation: 'Unlike EU law, UK merger control has no "full function" test. Greenfield JVs are generally not mergers.',
    type: 'yes_no',
    condition: (answers) => answers.change_of_control === true,
  },
  {
    id: 'voluntary_notification',
    category: 'Voluntary Notification',
    question: 'Will you notify the transaction voluntarily to obtain certainty?',
    explanation: 'UK has a voluntary filing regime. Notification is recommended to avoid risk of post-completion investigation and potential unwinding.',
    type: 'yes_no',
    condition: (answers) =>
      answers.change_of_control === true &&
      answers.greenfield_jv !== true,
  },
  {
    id: 'phase1_outcome',
    category: 'Phase 1 Outcome',
    question: 'What is the likely Phase 1 outcome?',
    explanation: 'The CMA determines whether there is a "realistic prospect" of substantial lessening of competition.',
    type: 'choice',
    options: [
      { label: 'Cleared (no competition concerns)', value: 'cleared' },
      { label: 'Undertakings in lieu accepted', value: 'uil' },
      { label: 'Referred to Phase 2', value: 'phase2' },
    ],
    condition: (answers) => answers.voluntary_notification === true,
  },
];

const outcomes = {
  no_threshold: {
    title: 'Below Thresholds - No Jurisdiction',
    description: 'The transaction does not appear to meet UK jurisdictional thresholds.',
    recommendation: 'CMA is unlikely to have jurisdiction. However, the CMA may assert jurisdiction if it believes thresholds "may be met." Consider submitting a Briefing Paper to the Mergers Intelligence Committee for confirmation.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Relevant Merger Situation',
    description: 'The transaction does not result in a change of control.',
    recommendation: 'Not subject to UK merger control. Note that material influence can arise from minority shareholdings as low as 15% with other factors.',
    status: 'success',
  },
  greenfield_jv: {
    title: 'Greenfield JV - Not a Merger',
    description: 'Pure greenfield joint ventures are not subject to merger control.',
    recommendation: 'The JV may be assessed under Chapter I of the Competition Act 1998 (prohibition on anti-competitive agreements) if it coordinates market behavior.',
    status: 'success',
  },
  proceed_without_notification: {
    title: 'Proceed Without Notification',
    description: 'Transaction can proceed without CMA clearance, but with regulatory risk.',
    recommendation: 'Risks include: CMA investigation up to 4 months post-completion, initial enforcement orders freezing integration, and potential unwinding. Consider a Briefing Paper to the Mergers Intelligence Committee to mitigate risk.',
    status: 'warning',
  },
  phase1_cleared: {
    title: 'Phase 1 Clearance',
    description: 'CMA clears the transaction at Phase 1.',
    recommendation: 'Transaction can proceed. Typical timeline: 25-40 working days from complete notification. Filing fee depends on target turnover: £40,000 - £160,000.',
    status: 'success',
  },
  phase1_uil: {
    title: 'Clearance with Undertakings in Lieu',
    description: 'CMA accepts undertakings in lieu of Phase 2 reference.',
    recommendation: 'Parties must offer "clear cut" remedies within 5 working days of Phase 1 decision. CMA has preference for structural remedies at Phase 1. Total timeline: up to 50 working days from Phase 1 decision.',
    status: 'warning',
  },
  phase2: {
    title: 'Phase 2 Investigation',
    description: 'Transaction referred to in-depth Phase 2 investigation.',
    recommendation: 'Phase 2 is conducted by an independent panel (not CMA staff). Timeline: 24 weeks (extendable by 8 weeks). Extensive information gathering including questionnaires, hearings, economist reports, and surveys. Interim report published at weeks 12-14.',
    status: 'warning',
  },
};

function UKCaseAnalysis({ activePath, setActivePath, nodes }) {
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showOutcome, setShowOutcome] = useState(false);
  const [outcome, setOutcome] = useState(null);

  // Get visible questions based on conditions
  const visibleQuestions = useMemo(() => {
    return questionFlow.filter((q) => {
      if (!q.condition) return true;
      return q.condition(answers);
    });
  }, [answers]);

  // Get current question
  const currentQuestion = visibleQuestions[currentQuestionIndex];

  // Calculate progress
  const progress = useMemo(() => {
    if (visibleQuestions.length === 0) return 0;
    return Math.round((currentQuestionIndex / visibleQuestions.length) * 100);
  }, [currentQuestionIndex, visibleQuestions.length]);

  const handleStart = () => {
    setActivePath(['start', 'q1_thresholds']);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setShowOutcome(false);
    setOutcome(null);
  };

  const handleAnswer = (value) => {
    if (!currentQuestion) return;

    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    // Determine outcome based on answers so far
    const result = determineOutcome(newAnswers);

    if (result) {
      setOutcome(result);
      setShowOutcome(true);
      // Update path to show outcome
      const outcomeNodeId = getOutcomeNodeId(result.id);
      setActivePath((prev) => [...prev, outcomeNodeId]);
    } else if (currentQuestionIndex < visibleQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      // Update path to show progression
      updatePathForQuestion(visibleQuestions[currentQuestionIndex + 1]);
    } else {
      // No more questions but no clear outcome - show phase1_cleared as default
      setOutcome(outcomes.phase1_cleared);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const turnover = currentAnswers.uk_turnover_test;
    const shareSupply = currentAnswers.uk_share_supply;
    const hybrid = currentAnswers.uk_hybrid_test;
    const control = currentAnswers.change_of_control;
    const greenfield = currentAnswers.greenfield_jv;
    const voluntary = currentAnswers.voluntary_notification;
    const phase1 = currentAnswers.phase1_outcome;

    // Thresholds not met
    if (turnover === false && shareSupply === false && hybrid === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    // No change of control
    if (control === false) {
      return { ...outcomes.no_concentration, id: 'no_concentration' };
    }

    // Greenfield JV
    if (greenfield === true) {
      return { ...outcomes.greenfield_jv, id: 'greenfield_jv' };
    }

    // Not notifying voluntarily
    if (voluntary === false) {
      return { ...outcomes.proceed_without_notification, id: 'proceed_without_notification' };
    }

    // Phase 1 outcomes
    if (phase1 === 'cleared') {
      return { ...outcomes.phase1_cleared, id: 'phase1_cleared' };
    }
    if (phase1 === 'uil') {
      return { ...outcomes.phase1_uil, id: 'phase1_uil' };
    }
    if (phase1 === 'phase2') {
      return { ...outcomes.phase2, id: 'phase2' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_threshold: 'outcome_below_thresholds',
      no_concentration: 'outcome_no_concentration',
      greenfield_jv: 'outcome_jv_not_concentration',
      proceed_without_notification: 'outcome_do_not_notify',
      phase1_cleared: 'outcome_cleared',
      phase1_uil: 'outcome_cleared_conditions',
      phase2: 'info_phase2',
    };
    return mapping[outcomeId] || 'outcome_cleared';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      uk_turnover_test: 'q1_thresholds',
      uk_share_supply: 'q1_thresholds',
      uk_hybrid_test: 'q1_thresholds',
      change_of_control: 'q2_change_of_control',
      greenfield_jv: 'q3_jv',
      voluntary_notification: 'q4_voluntary_filing',
      phase1_outcome: 'info_phase1',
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
      // Remove outcome from path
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
      // Reset to start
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

  // Summary of answers for display
  const answeredQuestions = visibleQuestions
    .slice(0, currentQuestionIndex)
    .filter((q) => answers[q.id] !== undefined);

  return (
    <div className="case-analysis-panel">
      <div className="case-analysis-header">
        <h3>UK Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if UK
              merger control applies and whether to notify voluntarily.
            </p>
            <button className="case-analysis-start-btn" onClick={handleStart}>
              Start Analysis
            </button>
          </div>
        ) : (
          <div className="case-analysis-progress">
            {/* Progress Bar */}
            {!showOutcome && (
              <div className="progress-bar-container">
                <div className="progress-bar-info">
                  <span className="progress-label">
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~7'}
                  </span>
                  <span className="progress-percentage">{progress}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {/* Answered Questions Summary */}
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

            {/* Current Question or Outcome */}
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

export default UKCaseAnalysis;
