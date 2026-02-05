import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'turnover_threshold',
    category: 'Turnover Threshold',
    question: 'Do the turnover thresholds apply?',
    explanation: 'Combined annual turnover in Ecuador exceeds: USD 95M (general, 2024), USD 1.28B (financial institutions), or USD 85.6M (insurance). Based on preceding fiscal year.',
    type: 'yes_no',
  },
  {
    id: 'market_share_threshold',
    category: 'Market Share Threshold',
    question: 'Does the 30% market share threshold apply?',
    explanation: 'For concentrations involving same economic activity: resulting market share >= 30% in Ecuador (regardless of whether transaction reinforces it).',
    type: 'yes_no',
    condition: (answers) => answers.turnover_threshold === false,
  },
];

const outcomes = {
  turnover_filing: {
    title: 'Mandatory Filing Required - Turnover Threshold Met',
    description: 'Turnover threshold exceeded - notification to SCE mandatory within 8 calendar days.',
    recommendation: 'File with Superintendencia de Competencia Económica (SCE) within 8 calendar days of agreement conclusion. Standstill obligation applies - cannot close before approval. Filing fee depends on combined turnover: <USD 5M (~USD 11,512), USD 5M-106M (~USD 23,025), >USD 106M (~USD 46,049). Late notification: up to 8% fine; Closing without approval: up to 10% fine; Operating without authorization: up to 12% fine.',
    status: 'error',
  },
  market_share_filing: {
    title: 'Mandatory Filing Required - Market Share Threshold Met',
    description: 'Market share threshold (>=30%) exceeded - notification mandatory even if turnover below threshold.',
    recommendation: 'File with SCE within 8 calendar days. Applies to concentrations in same economic activity where resulting market share >= 30% in Ecuador. Same standstill obligation and penalties apply as for turnover-based filings.',
    status: 'error',
  },
  no_filing: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Ecuadorian merger control thresholds.',
    recommendation: 'Neither turnover nor market share thresholds are met. No notification required to SCE. Note: Foreign-to-foreign transactions have no exemption - if thresholds were met, filing would be mandatory.',
    status: 'success',
  },
};

function EcuadorCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_turnover']);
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
    const turnover = currentAnswers.turnover_threshold;
    const marketShare = currentAnswers.market_share_threshold;

    // Turnover threshold met
    if (turnover === true) {
      return { ...outcomes.turnover_filing, id: 'turnover_filing' };
    }

    // Turnover no, market share yes
    if (turnover === false && marketShare === true) {
      return { ...outcomes.market_share_filing, id: 'market_share_filing' };
    }

    // Neither threshold met
    if (turnover === false && marketShare === false) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      turnover_filing: 'outcome_turnover_met',
      market_share_filing: 'outcome_market_share_met',
      no_filing: 'outcome_no_filing',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      turnover_threshold: 'q1_turnover',
      market_share_threshold: 'q2_market_share',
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
        <h3>Ecuador Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Ecuador merger control
              applies under the Ley Orgánica de Regulación y Control del Poder de Mercado
              (LORCPM), last amended May 2023.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~2'}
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

export default EcuadorCaseAnalysis;
