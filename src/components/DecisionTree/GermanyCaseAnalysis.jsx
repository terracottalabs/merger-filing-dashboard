import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Simple yes/no questions with clear logic flow
const questionFlow = [
  {
    id: 'eu_thresholds',
    category: 'EU One-Stop Shop',
    question: 'Do EU merger control thresholds apply?',
    explanation: 'If EU thresholds are met, German rules do not apply (one-stop shop principle).',
    type: 'yes_no',
  },
  {
    id: 'turnover_combined_worldwide',
    category: 'Turnover Thresholds',
    question: 'Does the combined worldwide turnover of all parties exceed EUR 500 million?',
    explanation: 'Calculate total worldwide turnover of all undertakings concerned.',
    type: 'yes_no',
    condition: (answers) => answers.eu_thresholds === false,
  },
  {
    id: 'turnover_germany_50m',
    category: 'Turnover Thresholds',
    question: 'Does at least one party have turnover in Germany exceeding EUR 50 million?',
    explanation: 'At least one undertaking must have significant German presence.',
    type: 'yes_no',
    condition: (answers) =>
      answers.eu_thresholds === false &&
      answers.turnover_combined_worldwide === true,
  },
  {
    id: 'turnover_germany_17_5m',
    category: 'Turnover Thresholds',
    question: 'Does another party have turnover in Germany exceeding EUR 17.5 million?',
    explanation: 'A second undertaking must also have significant German presence.',
    type: 'yes_no',
    condition: (answers) =>
      answers.eu_thresholds === false &&
      answers.turnover_combined_worldwide === true &&
      answers.turnover_germany_50m === true,
  },
  {
    id: 'transaction_value_threshold',
    category: 'Transaction Value Threshold',
    question: 'Does the transaction value threshold apply (for acquisitions without significant German turnover)?',
    explanation: 'Alternative threshold: Combined >EUR 500M, one >EUR 50M in Germany, none >EUR 17.5M in Germany, consideration >EUR 400M, target has substantial German operations.',
    type: 'yes_no',
    condition: (answers) =>
      answers.eu_thresholds === false &&
      answers.turnover_combined_worldwide === true &&
      answers.turnover_germany_50m === true &&
      answers.turnover_germany_17_5m === false,
  },
  {
    id: 'concentration_type',
    category: 'Type of Concentration',
    question: 'What type of concentration is involved?',
    explanation: 'German law covers asset acquisitions, share acquisitions (25%/50%), control acquisitions, JVs, and material competitive influence.',
    type: 'choice',
    options: [
      { label: 'Asset acquisition (substantial part)', value: 'assets' },
      { label: 'Share acquisition (25% or 50%)', value: 'shares' },
      { label: 'Control acquisition', value: 'control' },
      { label: 'Joint venture', value: 'jv' },
      { label: 'Material competitive influence (<25%)', value: 'influence' },
    ],
    condition: (answers) => {
      if (answers.turnover_germany_17_5m === true) return true;
      if (answers.transaction_value_threshold === true) return true;
      return false;
    },
  },
  {
    id: 'domestic_effects',
    category: 'Domestic Effects Test',
    question: 'Are there sufficient domestic effects in Germany?',
    explanation: 'Transaction must have domestic effects to be subject to German merger control. JV scenarios require case-by-case assessment.',
    type: 'yes_no',
    condition: (answers) => answers.concentration_type !== undefined,
  },
];

const outcomes = {
  eu_jurisdiction: {
    title: 'EU Jurisdiction Applies',
    description: 'File with European Commission only.',
    recommendation: 'EU one-stop shop applies. German merger control rules do not apply. File notification with European Commission.',
    status: 'success',
  },
  no_threshold: {
    title: 'No Filing Required',
    description: 'The transaction does not meet German turnover or transaction value thresholds.',
    recommendation: 'No mandatory filing required. Note: FCO can issue notification order for specific sectors after sector inquiry.',
    status: 'success',
  },
  no_domestic_effects: {
    title: 'No Domestic Effects',
    description: 'Transaction lacks sufficient domestic effects in Germany.',
    recommendation: 'Not subject to German merger control. This typically applies to JVs with no German activities where parents are not active in the same markets.',
    status: 'success',
  },
  filing_required: {
    title: 'Filing Required',
    description: 'Mandatory notification to Federal Cartel Office (FCO).',
    recommendation: 'File notification with FCO in German language. Timeline: Phase I 1 month, Phase II 5 months (extendable). Standstill obligation applies - do not implement before approval. Filing fees: typically EUR 5,000-10,000 for Phase I cases.',
    status: 'warning',
  },
};

function GermanyCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    const combinedWorldwide = currentAnswers.turnover_combined_worldwide;
    const germany50m = currentAnswers.turnover_germany_50m;
    const germany17_5m = currentAnswers.turnover_germany_17_5m;
    const transactionValue = currentAnswers.transaction_value_threshold;
    const domesticEffects = currentAnswers.domestic_effects;

    // EU thresholds apply
    if (euThresholds === true) {
      return { ...outcomes.eu_jurisdiction, id: 'eu_jurisdiction' };
    }

    // Thresholds not met
    if (combinedWorldwide === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    if (germany50m === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    if (germany17_5m === false && transactionValue === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    // No domestic effects
    if (domesticEffects === false) {
      return { ...outcomes.no_domestic_effects, id: 'no_domestic_effects' };
    }

    // All conditions met for filing
    if (domesticEffects === true) {
      return { ...outcomes.filing_required, id: 'filing_required' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      eu_jurisdiction: 'outcome_eu_jurisdiction',
      no_threshold: 'outcome_no_filing',
      no_domestic_effects: 'outcome_no_domestic_effects',
      filing_required: 'outcome_cleared',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      eu_thresholds: 'q1_eu_thresholds',
      turnover_combined_worldwide: 'q2_turnover_thresholds',
      turnover_germany_50m: 'q2_turnover_thresholds',
      turnover_germany_17_5m: 'q2_turnover_thresholds',
      transaction_value_threshold: 'q3_transaction_value',
      concentration_type: 'q4_concentration_type',
      domestic_effects: 'q5_domestic_effects',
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
        <h3>Germany Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Germany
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

export default GermanyCaseAnalysis;
