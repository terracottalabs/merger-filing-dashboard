import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'domestic_turnover',
    category: 'Madagascar Domestic Thresholds',
    question: 'Do Madagascar domestic thresholds apply?',
    explanation: 'Either: (1) Combined market share >30%, OR (2) Combined turnover > MGA 10 billion (~USD 2.5M) with at least 2 parties > MGA 2.5 billion each.',
    type: 'yes_no',
  },
  {
    id: 'comesa_dimension',
    category: 'COMESA Regional Dimension',
    question: 'Does the transaction have COMESA regional dimension?',
    explanation: 'CCCC has jurisdiction if at least one party operates in 2+ COMESA Member States (21 countries including Madagascar, Kenya, Egypt, etc.).',
    type: 'yes_no',
    condition: (answers) => answers.domestic_turnover === false,
  },
  {
    id: 'comesa_thresholds',
    category: 'COMESA Thresholds',
    question: 'Do COMESA thresholds apply?',
    explanation: 'Either: (1) Combined turnover/assets > USD 60M with 2+ parties > USD 10M each, OR (2) Digital transaction value > USD 250M.',
    type: 'yes_no',
    condition: (answers) => answers.comesa_dimension === true,
  },
];

const outcomes = {
  no_filing: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Madagascar domestic or COMESA thresholds.',
    recommendation: 'Neither Madagascar domestic merger control nor COMESA regional rules apply. Monitor for any sector-specific requirements.',
    status: 'success',
  },
  domestic_only: {
    title: 'Madagascar Domestic Filing Required',
    description: 'Mandatory notification to Conseil de la Concurrence.',
    recommendation: 'File with Conseil de la Concurrence before implementation (suspensory regime). Timeline: 6 months (deemed approval if no decision). Filing fee: 0.05% of annual turnover (no cap). COMESA thresholds not met, so no regional filing required.',
    status: 'error',
  },
  comesa_only: {
    title: 'COMESA Filing Required',
    description: 'Mandatory notification to CCCC (Lilongwe, Malawi).',
    recommendation: 'File with CCCC before implementation (suspensory regime as of Dec 2025). Timeline: 120 calendar days. Filing fee: 0.1% of combined turnover/assets (capped at USD 300,000). Penalty: Up to 10% of annual COMESA-wide revenue for gun-jumping.',
    status: 'error',
  },
  dual_filing: {
    title: 'Dual Filing Required (Madagascar + COMESA)',
    description: 'Both domestic and COMESA filings are mandatory.',
    recommendation: 'File with BOTH authorities: (1) Conseil de la Concurrence (Madagascar) - 6 months review, 0.05% fee, AND (2) CCCC (COMESA) - 120 days review, 0.1% fee capped at USD 300,000. Both are suspensory. Cannot implement before both approvals obtained.',
    status: 'error',
  },
};

function MadagascarCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_domestic_turnover']);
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
      setOutcome(outcomes.no_filing);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const domestic = currentAnswers.domestic_turnover;
    const comesaDimension = currentAnswers.comesa_dimension;
    const comesaThresholds = currentAnswers.comesa_thresholds;

    // Domestic only
    if (domestic === true && (comesaDimension === false || comesaThresholds === false)) {
      return { ...outcomes.domestic_only, id: 'domestic_only' };
    }

    // COMESA only
    if (domestic === false && comesaDimension === true && comesaThresholds === true) {
      return { ...outcomes.comesa_only, id: 'comesa_only' };
    }

    // Dual filing
    if (domestic === true && comesaDimension === true && comesaThresholds === true) {
      return { ...outcomes.dual_filing, id: 'dual_filing' };
    }

    // No filing (domestic=no, comesa=no or thresholds=no)
    if (domestic === false && (comesaDimension === false || comesaThresholds === false)) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_domestic',
      domestic_only: 'outcome_mandatory_domestic',
      comesa_only: 'outcome_mandatory_comesa',
      dual_filing: 'outcome_mandatory_comesa',
    };
    return mapping[outcomeId] || 'outcome_no_domestic';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      domestic_turnover: 'q1_domestic_turnover',
      comesa_dimension: 'q2_comesa_dimension',
      comesa_thresholds: 'q3_comesa_thresholds',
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
        <h3>Madagascar Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Madagascar domestic
              and/or COMESA regional merger control applies.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~3'}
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

export default MadagascarCaseAnalysis;
