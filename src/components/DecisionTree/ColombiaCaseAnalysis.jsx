import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'concentration',
    category: 'Transaction Type',
    question: 'Is this a concentration affecting Colombia?',
    explanation: 'Transactions resulting in change of "competitive control" in Colombia: mergers, acquisitions, or full-function JVs. Foreign-to-foreign with Colombian effects are caught.',
    type: 'yes_no',
  },
  {
    id: 'economic_threshold',
    category: 'Economic Threshold',
    question: 'Does the economic threshold apply (2025)?',
    explanation: 'Parties individually or jointly had operating income OR total assets > COP 81.7 billion (~USD 20 million) in the fiscal year preceding the transaction.',
    type: 'yes_no',
    condition: (answers) => answers.concentration === true,
  },
  {
    id: 'overlap_test',
    category: 'Overlap Test',
    question: 'Is there horizontal or vertical overlap?',
    explanation: 'Same economic activity (horizontal) OR different levels of same value chain (vertical). Conglomerate mergers with no overlap may be exempt.',
    type: 'yes_no',
    condition: (answers) => answers.concentration === true && answers.economic_threshold === true,
  },
  {
    id: 'market_share',
    category: 'Market Share',
    question: 'What is the combined market share?',
    explanation: 'Below 20%: Short-form notification. 20% or above: Full filing/Pre-assessment (suspensory).',
    type: 'choice',
    options: [
      { label: 'Below 20%', value: 'below_20' },
      { label: '20% or above', value: 'above_20' },
    ],
    condition: (answers) => answers.overlap_test === true,
  },
];

const outcomes = {
  not_concentration: {
    title: 'Not a Concentration',
    description: 'Transaction does not qualify as a concentration.',
    recommendation: 'Colombian merger control does not apply. Consider other jurisdictions.',
    status: 'success',
  },
  no_filing: {
    title: 'No Filing Required',
    description: 'Transaction below economic threshold.',
    recommendation: 'General authorization presumption applies. Note: Conglomerate mergers with no overlap may also be exempt.',
    status: 'success',
  },
  exempt_overlap: {
    title: 'Exempt - No Overlap',
    description: 'Conglomerate merger with no horizontal or vertical overlap.',
    recommendation: 'No filing required for conglomerate mergers without overlap.',
    status: 'success',
  },
  short_form: {
    title: 'Short-Form Notification',
    description: 'Non-suspensory notification for below 20% market share.',
    recommendation: 'File short-form with SIC. Timeline: 10 business days for acknowledgment. Filing fee: COP 3,596,000 (~USD 883). Transaction deemed authorized upon receipt acknowledgment.',
    status: 'success',
  },
  full_filing: {
    title: 'Full Filing / Pre-Assessment',
    description: 'Suspensory filing for 20%+ market share.',
    recommendation: 'File with SIC. Phase I: 30 business days. Filing fee: COP 19,491,650 (~USD 4,788). Phase II (if concerns): 3 months extendable. Strict gun-jumping compliance required (fines up to USD 20 million).',
    status: 'error',
  },
};

function ColombiaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_concentration']);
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
      setOutcome(outcomes.full_filing);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.concentration === false) {
      return { ...outcomes.not_concentration, id: 'not_concentration' };
    }

    if (currentAnswers.economic_threshold === false) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    if (currentAnswers.overlap_test === false) {
      return { ...outcomes.exempt_overlap, id: 'exempt_overlap' };
    }

    if (currentAnswers.market_share === 'below_20') {
      return { ...outcomes.short_form, id: 'short_form' };
    }
    if (currentAnswers.market_share === 'above_20') {
      return { ...outcomes.full_filing, id: 'full_filing' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      not_concentration: 'outcome_not_concentration',
      no_filing: 'outcome_no_filing',
      exempt_overlap: 'outcome_exempt_overlap',
      short_form: 'info_short_form',
      full_filing: 'info_full_filing',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      concentration: 'q1_concentration',
      economic_threshold: 'q2_economic_threshold',
      overlap_test: 'q3_overlap_test',
      market_share: 'q4_market_share',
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
        <h3>Colombia Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Colombian
              merger control applies and which procedure to follow.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~4'}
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

export default ColombiaCaseAnalysis;
