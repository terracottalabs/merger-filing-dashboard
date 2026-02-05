import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'local_nexus',
    category: 'Zambia Local Nexus',
    question: 'Does the transaction have a local nexus in Zambia?',
    explanation: 'Foreign-to-foreign mergers are caught if: (1) Target has a subsidiary in Zambia, OR (2) Export sales to Zambia are >= 10% of target\'s sales over preceding 3 years. Domestic transactions automatically have local nexus.',
    type: 'yes_no',
  },
  {
    id: 'domestic_thresholds',
    category: 'CCPC Domestic Thresholds',
    question: 'Do CCPC domestic thresholds apply?',
    explanation: 'Current threshold (April 2024 onwards): Combined Zambian turnover OR assets > ZMW 40 million (~USD 1.38 million). Test uses whichever is higher.',
    type: 'yes_no',
    condition: (answers) => answers.local_nexus === true,
  },
  {
    id: 'comesa_dimension',
    category: 'COMESA Regional Dimension',
    question: 'Does the transaction have COMESA regional dimension?',
    explanation: 'CCCC has jurisdiction if at least one party operates in 2+ COMESA Member States (21 countries including Zambia, Kenya, Egypt, etc.).',
    type: 'yes_no',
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
    description: 'Transaction does not meet Zambia domestic or COMESA thresholds.',
    recommendation: 'No mandatory merger control filings required. Monitor for any sector-specific requirements.',
    status: 'success',
  },
  domestic_only: {
    title: 'CCPC Filing Required',
    description: 'Mandatory notification to Competition and Consumer Protection Commission (CCPC).',
    recommendation: 'File with CCPC before implementation (suspensory regime). Timeline: 90 days (+30 days extension). Interim approval possible within 45 days. Filing fee: 0.1% of combined turnover/assets. Deemed approval applies if CCPC fails to decide.',
    status: 'error',
  },
  comesa_only: {
    title: 'COMESA Filing Required',
    description: 'Mandatory notification to CCCC (Lilongwe, Malawi).',
    recommendation: 'File with CCCC before implementation (suspensory regime as of Dec 2025). Timeline: 120 calendar days. Filing fee: 0.1% of combined turnover/assets (capped at USD 300,000). Penalty: Up to 10% of annual COMESA-wide revenue for gun-jumping.',
    status: 'error',
  },
  dual_filing: {
    title: 'Dual Filing Required (CCPC + COMESA)',
    description: 'Both domestic and COMESA filings are mandatory.',
    recommendation: 'File with BOTH authorities: (1) CCPC - 90-120 days review, 0.1% fee, AND (2) CCCC (COMESA) - 120 days review, 0.1% fee capped at USD 300,000. Both are suspensory. Cannot implement before both approvals obtained. CCPC has Cooperation Framework Agreement with CCC.',
    status: 'error',
  },
};

function ZambiaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_local_nexus']);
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
    const localNexus = currentAnswers.local_nexus;
    const domesticThresholds = currentAnswers.domestic_thresholds;
    const comesaDimension = currentAnswers.comesa_dimension;
    const comesaThresholds = currentAnswers.comesa_thresholds;

    // Check if we have enough information
    const hasDomesticInfo = localNexus === false || (localNexus === true && domesticThresholds !== undefined);
    const hasComesaInfo = comesaDimension === false || (comesaDimension === true && comesaThresholds !== undefined);

    if (!hasDomesticInfo || !hasComesaInfo) {
      return null;
    }

    const needsDomestic = localNexus === true && domesticThresholds === true;
    const needsComesa = comesaDimension === true && comesaThresholds === true;

    // Dual filing
    if (needsDomestic && needsComesa) {
      return { ...outcomes.dual_filing, id: 'dual_filing' };
    }

    // Domestic only
    if (needsDomestic && !needsComesa) {
      return { ...outcomes.domestic_only, id: 'domestic_only' };
    }

    // COMESA only
    if (!needsDomestic && needsComesa) {
      return { ...outcomes.comesa_only, id: 'comesa_only' };
    }

    // No filing
    return { ...outcomes.no_filing, id: 'no_filing' };
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_jurisdiction',
      domestic_only: 'outcome_mandatory_domestic',
      comesa_only: 'outcome_mandatory_comesa',
      dual_filing: 'outcome_mandatory_comesa',
    };
    return mapping[outcomeId] || 'outcome_no_jurisdiction';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      local_nexus: 'q1_local_nexus',
      domestic_thresholds: 'q2_domestic_thresholds',
      comesa_dimension: 'q3_comesa_dimension',
      comesa_thresholds: 'q4_comesa_thresholds',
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
        <h3>Zambia Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Zambia domestic (CCPC)
              and/or COMESA regional (CCCC) merger control applies.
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

export default ZambiaCaseAnalysis;
