import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'chilean_turnover_combined',
    category: 'Turnover Thresholds',
    question: 'Does the combined Chilean turnover of all parties exceed 2,500,000 Unidades de Fomento (~USD 115 million)?',
    explanation: 'Calculate total sales in Chile by all parties involved in the transaction.',
    type: 'yes_no',
  },
  {
    id: 'chilean_turnover_individual',
    category: 'Turnover Thresholds',
    question: 'Do at least two parties each have Chilean turnover exceeding 450,000 UF (~USD 20.7 million)?',
    explanation: 'Each of at least two parties must exceed the individual threshold.',
    type: 'yes_no',
    condition: (answers) => answers.chilean_turnover_combined === true,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a lasting change of control?',
    explanation: 'Control means the possibility of exercising decisive influence over the undertaking (sole or joint, positive or negative).',
    type: 'yes_no',
    condition: (answers) =>
      answers.chilean_turnover_combined === true &&
      answers.chilean_turnover_individual === true,
  },
  {
    id: 'full_function_jv',
    category: 'Joint Venture Assessment',
    question: 'Is the joint venture "full-function" (autonomous economic entity)?',
    explanation: 'A full-function JV performs all functions of an autonomous economic entity on a lasting basis, with sufficient resources and not dependent on parents.',
    type: 'yes_no',
    condition: (answers) =>
      answers.change_of_control === true,
  },
  {
    id: 'temporary_control',
    category: 'Temporary Control Exemption',
    question: 'Is the change of control only temporary (e.g., for resale within one year)?',
    explanation: 'Financial institutions may be exempt if holding securities temporarily for resale, not exercising voting rights for competitive conduct, and transferring within one year.',
    type: 'yes_no',
    condition: (answers) =>
      answers.change_of_control === true &&
      answers.full_function_jv !== false,
  },
  {
    id: 'notification_type',
    category: 'Notification Type',
    question: 'Which notification form applies?',
    explanation: 'Simplified notification is available for transactions with no or low overlaps.',
    type: 'choice',
    options: [
      { label: 'Simplified (no overlap or low overlap <20%)', value: 'simplified' },
      { label: 'Ordinary/Full (significant overlaps)', value: 'ordinary' },
    ],
    condition: (answers) => answers.temporary_control === false,
  },
];

const outcomes = {
  no_threshold: {
    title: 'No Filing Required',
    description: 'The transaction does not meet the Chilean turnover thresholds.',
    recommendation: 'No mandatory filing required. Voluntary filing is possible if parties wish to obtain certainty. General competition rules still apply.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Concentration',
    description: 'The transaction does not result in a change of control.',
    recommendation: 'Not subject to merger control. Note: Minority shareholdings >10% in competing firms may require ex post filing if both parties exceed 100,000 UF.',
    status: 'success',
  },
  jv_not_full_function: {
    title: 'JV Not a Concentration',
    description: 'The joint venture is not full-function.',
    recommendation: 'Cooperative JVs are not concentrations but may be assessed under general prohibition on anti-competitive agreements.',
    status: 'success',
  },
  temporary_exempt: {
    title: 'Temporary Control Exemption',
    description: 'Temporary change of control for resale purposes.',
    recommendation: 'Exempt from filing if: (1) No exercise of voting rights for competitive conduct, (2) Transfer within one year.',
    status: 'success',
  },
  simplified: {
    title: 'Simplified Notification',
    description: 'Streamlined process for non-problematic cases.',
    recommendation: 'File simplified notification form with FNE. Timeline: Completeness assessment 10 working days, Phase I 30 working days. Suspensions possible. File in Spanish. No filing fee.',
    status: 'success',
  },
  ordinary: {
    title: 'Ordinary/Full Notification',
    description: 'Standard process for complex transactions.',
    recommendation: 'File ordinary notification form with FNE. Timeline: Phase I 30 working days, Phase II 90 working days if initiated. Suspensions possible. File in Spanish. No filing fee. Pre-notification consultations encouraged.',
    status: 'warning',
  },
};

function ChileCaseAnalysis({ activePath, setActivePath, nodes }) {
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
      // No more questions but no clear outcome - show ordinary as default
      setOutcome(outcomes.ordinary);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const combined = currentAnswers.chilean_turnover_combined;
    const individual = currentAnswers.chilean_turnover_individual;
    const control = currentAnswers.change_of_control;
    const fullFunction = currentAnswers.full_function_jv;
    const temporary = currentAnswers.temporary_control;
    const notificationType = currentAnswers.notification_type;

    // Thresholds not met
    if (combined === false || individual === false) {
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

    // Temporary control exemption
    if (temporary === true) {
      return { ...outcomes.temporary_exempt, id: 'temporary_exempt' };
    }

    // Notification type outcomes
    if (notificationType === 'simplified') {
      return { ...outcomes.simplified, id: 'simplified' };
    }
    if (notificationType === 'ordinary') {
      return { ...outcomes.ordinary, id: 'ordinary' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_threshold: 'outcome_no_filing',
      no_concentration: 'outcome_no_concentration',
      jv_not_full_function: 'outcome_jv_not_concentration',
      temporary_exempt: 'outcome_temporary_exempt',
      simplified: 'info_simplified',
      ordinary: 'info_ordinary',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      chilean_turnover_combined: 'q1_turnover_thresholds',
      chilean_turnover_individual: 'q1_turnover_thresholds',
      change_of_control: 'q2_change_of_control',
      full_function_jv: 'q3_full_function',
      temporary_control: 'q4_temporary_control',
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
        <h3>Chile Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Chile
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

export default ChileCaseAnalysis;
