import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'eu_thresholds',
    category: 'EU One-Stop Shop',
    question: 'Do EU merger control thresholds apply?',
    explanation: 'If EU thresholds are met, Finnish rules do not apply (one-stop shop principle).',
    type: 'yes_no',
  },
  {
    id: 'finland_combined',
    category: 'Finnish Turnover Thresholds ("100+10" rule)',
    question: 'Does the combined Finnish turnover of all parties exceed EUR 100 million?',
    explanation: 'Calculate total annual turnover in Finland by all parties involved. Threshold revised by amendment 920/2022, effective 1 January 2023.',
    type: 'yes_no',
    condition: (answers) => answers.eu_thresholds === false,
  },
  {
    id: 'finland_individual',
    category: 'Finnish Turnover Thresholds',
    question: 'Do at least two parties each have Finnish turnover exceeding EUR 10 million?',
    explanation: 'Each of at least two parties must exceed the individual EUR 10 million threshold.',
    type: 'yes_no',
    condition: (answers) =>
      answers.eu_thresholds === false &&
      answers.finland_combined === true,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a lasting change of control?',
    explanation: 'Control means the possibility of exercising decisive influence over the undertaking (interpreted according to EU competition law).',
    type: 'yes_no',
    condition: (answers) =>
      answers.finland_combined === true &&
      answers.finland_individual === true,
  },
  {
    id: 'full_function_jv',
    category: 'Joint Venture Assessment',
    question: 'Is the joint venture "full-function"?',
    explanation: 'A full-function JV performs all functions of an autonomous economic entity on a lasting basis with sufficient resources.',
    type: 'yes_no',
    condition: (answers) => answers.change_of_control === true,
  },
];

const outcomes = {
  eu_jurisdiction: {
    title: 'EU Jurisdiction Applies',
    description: 'File with European Commission only.',
    recommendation: 'EU one-stop shop applies. Finnish merger control rules do not apply. File notification with European Commission.',
    status: 'success',
  },
  no_threshold: {
    title: 'No Filing Required',
    description: 'The transaction does not meet Finnish turnover thresholds.',
    recommendation: 'No mandatory filing required. Finnish Competition and Consumer Authority will only handle notification if thresholds are met or if referral from European Commission allows it.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Concentration',
    description: 'The transaction does not result in a change of control.',
    recommendation: 'Not subject to merger control. Minority interests without control are generally not subject to merger control unless de facto control exists.',
    status: 'success',
  },
  jv_not_full_function: {
    title: 'JV Not a Concentration',
    description: 'The joint venture is not full-function.',
    recommendation: 'Non-full-function JVs are not concentrations but coordination between parents may be assessed under general prohibition on anti-competitive agreements.',
    status: 'success',
  },
  filing_required: {
    title: 'Filing Required',
    description: 'Mandatory notification to Finnish Competition and Consumer Authority.',
    recommendation: 'File notification with Finnish Competition and Consumer Authority. Timeline: Phase I 23 working days, Phase II 69 working days (extendable). Pre-notification consultations encouraged. Forms available in Finnish and Swedish. No filing fee. Transaction may not be implemented before approval.',
    status: 'warning',
  },
};

function FinlandCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_eu_thresholds']);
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
      // No more questions - filing required
      setOutcome(outcomes.filing_required);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const euThresholds = currentAnswers.eu_thresholds;
    const finlandCombined = currentAnswers.finland_combined;
    const finlandIndividual = currentAnswers.finland_individual;
    const control = currentAnswers.change_of_control;
    const fullFunction = currentAnswers.full_function_jv;

    // EU thresholds apply
    if (euThresholds === true) {
      return { ...outcomes.eu_jurisdiction, id: 'eu_jurisdiction' };
    }

    // Finnish thresholds not met
    if (finlandCombined === false || finlandIndividual === false) {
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

    // All thresholds met and concentration exists
    if (fullFunction === true) {
      return { ...outcomes.filing_required, id: 'filing_required' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      eu_jurisdiction: 'outcome_eu_jurisdiction',
      no_threshold: 'outcome_no_filing',
      no_concentration: 'outcome_no_concentration',
      jv_not_full_function: 'outcome_jv_not_concentration',
      filing_required: 'outcome_cleared',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      eu_thresholds: 'q1_eu_thresholds',
      finland_combined: 'q2_finland_thresholds',
      finland_individual: 'q2_finland_thresholds',
      change_of_control: 'q3_change_of_control',
      full_function_jv: 'q4_full_function',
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
        <h3>Finland Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Finland
              merger control applies.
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

export default FinlandCaseAnalysis;
