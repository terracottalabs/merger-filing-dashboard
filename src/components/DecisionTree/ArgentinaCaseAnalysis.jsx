import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'argentine_turnover',
    category: 'Turnover Threshold',
    question: 'Does the combined Argentine turnover of involved businesses exceed 100M adjustable units (~ARS 145 billion / ~USD 140 million)?',
    explanation: 'Calculate total sales in Argentina by target (and controlled businesses) plus acquirer (and controlled businesses). Seller turnover is NOT included.',
    type: 'yes_no',
  },
  {
    id: 'transaction_value_exemption',
    category: 'De Minimis Exemption',
    question: 'Is the transaction value below the de minimis exemption thresholds?',
    explanation: 'Exempt if BOTH: (1) Purchase price ≤ 20M adjustable units (~ARS 29B), AND (2) Value of Argentine assets ≤ 20M adjustable units.',
    type: 'yes_no',
    condition: (answers) => answers.argentine_turnover === true,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control includes sole control, joint control, or substantial influence over competitively sensitive decisions.',
    type: 'yes_no',
    condition: (answers) => answers.argentine_turnover === true && answers.transaction_value_exemption === false,
  },
  {
    id: 'one_party_exemption',
    category: 'One-Party Exemption',
    question: 'Does the one-party exemption apply?',
    explanation: 'Exempt if: (1) Foreign company acquires only ONE company in Argentina, (2) No prior assets/shares in Argentina, AND (3) No significant exports to Argentina in last 36 months.',
    type: 'yes_no',
    condition: (answers) =>
      answers.change_of_control === true,
  },
  {
    id: 'procedure_type',
    category: 'Notification Procedure',
    question: 'Which notification procedure applies?',
    explanation: 'PROSUM (Summary) applies to conglomerates, joint-to-sole control changes, or horizontal overlaps with combined share <20% (or <50% with HHI delta <150).',
    type: 'choice',
    options: [
      { label: 'Summary Procedure (PROSUM) - Form F0 only', value: 'prosum' },
      { label: 'Ordinary Procedure - Forms F0 + F1', value: 'ordinary' },
    ],
    condition: (answers) => answers.one_party_exemption === false,
  },
];

const outcomes = {
  no_threshold: {
    title: 'No Filing Required',
    description: 'The transaction does not meet the Argentine turnover threshold.',
    recommendation: 'No mandatory filing required. However, general competition rules still apply to any anti-competitive conduct.',
    status: 'success',
  },
  de_minimis_exempt: {
    title: 'De Minimis Exemption Applies',
    description: 'The transaction is below the value thresholds for notification.',
    recommendation: 'No filing required due to de minimis exemption. Ensure both purchase price and asset value are below 20M adjustable units.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Concentration',
    description: 'The transaction does not result in a change of control.',
    recommendation: 'Not subject to merger control rules. However, general competition rules may still apply.',
    status: 'success',
  },
  one_party_exempt: {
    title: 'One-Party Exemption Applies',
    description: 'Foreign acquirer with no prior Argentine presence.',
    recommendation: 'No filing required. This exemption applies to foreign companies acquiring their first business in Argentina without significant prior exports.',
    status: 'success',
  },
  prosum: {
    title: 'Summary Procedure (PROSUM)',
    description: 'Streamlined review with Form F0 only.',
    recommendation: 'File Form F0 with the Antitrust Authority. Timeline: 45 business days (often longer in practice). Currently no filing fee. Must be filed in Spanish within one week of execution/closing.',
    status: 'success',
  },
  ordinary: {
    title: 'Ordinary Procedure Required',
    description: 'Standard review requiring Forms F0 and F1.',
    recommendation: 'File Forms F0 and F1 with the Antitrust Authority. Phase I: 45 business days. Phase II may extend by 120 business days if competition concerns arise. Currently no filing fee. Must be filed in Spanish.',
    status: 'warning',
  },
};

function ArgentinaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_turnover_threshold']);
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
    const turnover = currentAnswers.argentine_turnover;
    const deMinimis = currentAnswers.transaction_value_exemption;
    const control = currentAnswers.change_of_control;
    const oneParty = currentAnswers.one_party_exemption;
    const procedure = currentAnswers.procedure_type;

    // Turnover threshold not met
    if (turnover === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    // De minimis exemption applies
    if (turnover === true && deMinimis === true) {
      return { ...outcomes.de_minimis_exempt, id: 'de_minimis_exempt' };
    }

    // No change of control
    if (control === false) {
      return { ...outcomes.no_concentration, id: 'no_concentration' };
    }

    // One party exemption
    if (oneParty === true) {
      return { ...outcomes.one_party_exempt, id: 'one_party_exempt' };
    }

    // Procedure type outcomes
    if (procedure === 'prosum') {
      return { ...outcomes.prosum, id: 'prosum' };
    }
    if (procedure === 'ordinary') {
      return { ...outcomes.ordinary, id: 'ordinary' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_threshold: 'outcome_no_filing',
      de_minimis_exempt: 'outcome_no_filing',
      no_concentration: 'outcome_no_concentration',
      one_party_exempt: 'outcome_one_party_exempt',
      prosum: 'info_summary',
      ordinary: 'info_ordinary',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      argentine_turnover: 'q1_turnover_threshold',
      transaction_value_exemption: 'q2_transaction_value',
      change_of_control: 'q3_change_of_control',
      one_party_exemption: 'q4_one_party_exemption',
      procedure_type: 'q5_notification_procedure',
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
        <h3>Argentina Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Argentina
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~5'}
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

export default ArgentinaCaseAnalysis;
