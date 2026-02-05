import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'serbia_threshold_a',
    category: 'Turnover Thresholds',
    question: 'Does Threshold A apply? (Combined worldwide turnover ≥ EUR 100 million AND at least one participant ≥ EUR 10 million in Serbia)',
    explanation: 'Alternative threshold - either A or B can trigger filing.',
    type: 'yes_no',
  },
  {
    id: 'serbia_threshold_b',
    category: 'Turnover Thresholds',
    question: 'Does Threshold B apply? (Combined turnover in Serbia ≥ EUR 20 million AND at least two participants each ≥ EUR 1 million in Serbia)',
    explanation: 'Alternative to Threshold A. Also check if this is a public bid acquisition (always requires notification).',
    type: 'yes_no',
    condition: (answers) => answers.serbia_threshold_a === false,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control means potential to exercise decisive influence through shareholding, ownership rights, contractual rights, or business practice.',
    type: 'yes_no',
    condition: (answers) =>
      answers.serbia_threshold_a === true || answers.serbia_threshold_b === true,
  },
  {
    id: 'full_function_jv',
    category: 'Joint Venture Assessment',
    question: 'Is the joint venture "full-function" (independent business entity on permanent basis)?',
    explanation: 'Full-function JV operates as autonomous economic entity with sufficient resources and not dependent on parents.',
    type: 'yes_no',
    condition: (answers) => answers.change_of_control === true,
  },
  {
    id: 'exemption',
    category: 'Exemptions',
    question: 'Does an exemption apply? (Financial institution temporary holding, investment fund, bankruptcy administrator)',
    explanation: 'Certain special cases are exempt from filing requirements.',
    type: 'yes_no',
    condition: (answers) =>
      answers.change_of_control === true &&
      answers.full_function_jv !== false,
  },
  {
    id: 'notification_type',
    category: 'Notification Type',
    question: 'Which notification form applies?',
    explanation: 'Short-form available for transactions with no or low overlaps.',
    type: 'choice',
    options: [
      { label: 'Short-form (joint to sole, no overlap, or low market shares)', value: 'short_form' },
      { label: 'Long-form (significant overlaps)', value: 'long_form' },
    ],
    condition: (answers) => answers.exemption === false,
  },
];

const outcomes = {
  no_threshold: {
    title: 'No Filing Required',
    description: 'The transaction does not meet the Serbian thresholds.',
    recommendation: 'No mandatory filing required. Note: Authority may investigate if combined market share >40% (no known enforcement). Voluntary filing possible - Authority will issue rejection decision if thresholds not met.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Concentration',
    description: 'The transaction does not result in a change of control.',
    recommendation: 'Not subject to merger control. Joint to sole control generally requires filing except in series of transactions context.',
    status: 'success',
  },
  jv_not_full_function: {
    title: 'JV Not a Concentration',
    description: 'The joint venture is not full-function.',
    recommendation: 'Non-full-function JVs are not concentrations but may be assessed under general prohibition on restrictive agreements if they coordinate market behavior.',
    status: 'success',
  },
  exempt: {
    title: 'Exempt from Filing',
    description: 'Transaction falls under exemption.',
    recommendation: 'Exempt from mandatory filing. Note: General competition rules may still apply.',
    status: 'success',
  },
  short_form: {
    title: 'Short-Form Notification',
    description: 'Streamlined process for non-problematic cases.',
    recommendation: 'File short-form notification with Serbian Competition Commission. Timeline: Phase I 1 month. Filing fee: 0.03% of combined global turnover (max EUR 25,000). Must file in Serbian within 15 days of binding agreement.',
    status: 'success',
  },
  long_form: {
    title: 'Long-Form Notification',
    description: 'Standard process for complex transactions.',
    recommendation: 'File long-form notification with Serbian Competition Commission. Timeline: Phase I 1 month, Phase II 4 months if initiated. Filing fee: 0.03% Phase I, 0.07% Phase II (max EUR 50,000). Must file in Serbian within 15 days of binding agreement. Pre-notification rarely used.',
    status: 'warning',
  },
};

function SerbiaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_turnover_thresholds']);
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
      // No more questions but no clear outcome - show long_form as default
      setOutcome(outcomes.long_form);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const thresholdA = currentAnswers.serbia_threshold_a;
    const thresholdB = currentAnswers.serbia_threshold_b;
    const control = currentAnswers.change_of_control;
    const fullFunction = currentAnswers.full_function_jv;
    const exemption = currentAnswers.exemption;
    const notificationType = currentAnswers.notification_type;

    // Thresholds not met
    if (thresholdA === false && thresholdB === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    // No change of control
    if (control === false) {
      return { ...outcomes.no_concentration, id: 'no_concentration' };
    }

    // JV not full function
    if (fullFunction === false) {
      return { ...outcomes.jv_not_full_function, id: 'jv_not_full_function' };
    }

    // Exemption applies
    if (exemption === true) {
      return { ...outcomes.exempt, id: 'exempt' };
    }

    // Notification type outcomes
    if (notificationType === 'short_form') {
      return { ...outcomes.short_form, id: 'short_form' };
    }
    if (notificationType === 'long_form') {
      return { ...outcomes.long_form, id: 'long_form' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_threshold: 'outcome_no_filing',
      no_concentration: 'outcome_no_concentration',
      jv_not_full_function: 'outcome_jv_not_concentration',
      exempt: 'outcome_exempt',
      short_form: 'info_short_form',
      long_form: 'info_long_form',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      serbia_threshold_a: 'q1_turnover_thresholds',
      serbia_threshold_b: 'q1_turnover_thresholds',
      change_of_control: 'q2_change_of_control',
      full_function_jv: 'q3_full_function',
      exemption: 'q4_exemptions',
      notification_type: 'q5_notification_type',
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
        <h3>Serbia Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Serbia
              merger control applies and which procedure to follow.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~6'}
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

export default SerbiaCaseAnalysis;
