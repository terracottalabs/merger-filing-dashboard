import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'sa_merger_size',
    category: 'Merger Size',
    question: 'What size is the merger?',
    explanation: 'Target assets/turnover and combined totals determine merger size.',
    type: 'choice',
    options: [
      { label: 'Large (Target ≥ ZAR 190M, Combined ≥ ZAR 6.6B)', value: 'large' },
      { label: 'Intermediate (Target ≥ ZAR 100M, Combined ≥ ZAR 600M)', value: 'intermediate' },
      { label: 'Small (Below Intermediate thresholds)', value: 'small' },
    ],
  },
  {
    id: 'small_merger_notification',
    category: 'Small Merger Notification',
    question: 'Does the small merger require notification? (Under investigation, respondent to proceedings, or digital space with large acquirer)',
    explanation: 'Small mergers may require notification in specific circumstances per Commission Guidelines.',
    type: 'yes_no',
    condition: (answers) => answers.sa_merger_size === 'small',
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control includes majority ownership, voting control, director appointment, or material influence over policy.',
    type: 'yes_no',
    condition: (answers) =>
      answers.sa_merger_size === 'large' ||
      answers.sa_merger_size === 'intermediate' ||
      answers.small_merger_notification === true,
  },
  {
    id: 'indivisible',
    category: 'Indivisible Transactions',
    question: 'Is this part of indivisible transactions (multiple interdependent transactions)?',
    explanation: 'Transactions linked by conditions, same parties, simultaneous implementation may be treated as single merger.',
    type: 'yes_no',
    condition: (answers) => answers.change_of_control === true,
  },
];

const outcomes = {
  small_no_notification: {
    title: 'Small Merger - No Filing Required',
    description: 'The transaction is a small merger that does not require notification.',
    recommendation: 'No mandatory filing required. Commission may request notification within 6 months of implementation. Voluntary filing always possible.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Merger',
    description: 'The transaction does not result in a change of control.',
    recommendation: 'Not subject to merger control. Note: Minority interests with material influence may trigger filing.',
    status: 'success',
  },
  intermediate: {
    title: 'Intermediate Merger - Filing Required',
    description: 'Transaction is an intermediate merger requiring notification.',
    recommendation: 'File Forms CC4(1) and CC4(2) with Competition Commission. Timeline: 20-60 business days. Filing fee: ZAR 165,000. Must file before implementation. Commission decides.',
    status: 'warning',
  },
  large: {
    title: 'Large Merger - Filing Required',
    description: 'Transaction is a large merger requiring notification.',
    recommendation: 'File Forms CC4(1) and CC4(2) with Competition Commission. Timeline: 40+ business days (no maximum). Filing fee: ZAR 550,000. Must file before implementation. Commission recommends, Competition Tribunal decides.',
    status: 'warning',
  },
  small_with_notification: {
    title: 'Small Merger - Notification Required',
    description: 'Small merger requires notification due to special circumstances.',
    recommendation: 'File Forms CC4(1) and CC4(2) with Competition Commission. Same timeline as intermediate merger (20-60 business days). No filing fee for small mergers.',
    status: 'warning',
  },
};

function SouthAfricaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_merger_size']);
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
      // No more questions but no clear outcome
      const size = newAnswers.sa_merger_size;
      if (size === 'large') {
        setOutcome(outcomes.large);
      } else if (size === 'intermediate') {
        setOutcome(outcomes.intermediate);
      } else {
        setOutcome(outcomes.small_no_notification);
      }
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const size = currentAnswers.sa_merger_size;
    const smallNotification = currentAnswers.small_merger_notification;
    const control = currentAnswers.change_of_control;

    // Small merger - no notification required
    if (size === 'small' && smallNotification === false) {
      return { ...outcomes.small_no_notification, id: 'small_no_notification' };
    }

    // No change of control
    if (control === false) {
      return { ...outcomes.no_concentration, id: 'no_concentration' };
    }

    // Intermediate merger
    if (size === 'intermediate' && control === true) {
      return { ...outcomes.intermediate, id: 'intermediate' };
    }

    // Large merger
    if (size === 'large' && control === true) {
      return { ...outcomes.large, id: 'large' };
    }

    // Small with notification
    if (size === 'small' && smallNotification === true && control === true) {
      return { ...outcomes.small_with_notification, id: 'small_with_notification' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      small_no_notification: 'outcome_small_merger',
      no_concentration: 'outcome_no_concentration',
      intermediate: 'outcome_cleared',
      large: 'outcome_cleared',
      small_with_notification: 'outcome_cleared_conditions',
    };
    return mapping[outcomeId] || 'outcome_cleared';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      sa_merger_size: 'q1_merger_size',
      small_merger_notification: 'outcome_small_merger',
      change_of_control: 'q2_change_of_control',
      indivisible: 'q4_indivisible',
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
        <h3>South Africa Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if South Africa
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~4'}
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

export default SouthAfricaCaseAnalysis;
