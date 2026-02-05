import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'domestic',
    category: 'Transaction Scope',
    question: 'Is this a purely domestic Guinea transaction?',
    explanation: 'Guinea has NO domestic merger control regime. Only cross-border transactions with ECOWAS regional dimension may require ERCA filing.',
    type: 'yes_no',
  },
  {
    id: 'regional',
    category: 'ECOWAS Regional Dimension',
    question: 'Does the transaction have ECOWAS regional dimension?',
    explanation: 'ERCA applies if parties operate in at least 2 ECOWAS Member States. ECOWAS includes: Benin, Burkina Faso, Cape Verde, Côte d\'Ivoire, Gambia, Ghana, Guinea, Guinea-Bissau, Liberia, Mali, Niger, Nigeria, Senegal, Sierra Leone, Togo.',
    type: 'yes_no',
    condition: (answers) => answers.domestic === false,
  },
  {
    id: 'thresholds',
    category: 'ERCA Thresholds',
    question: 'Do ERCA thresholds apply?',
    explanation: 'Either: (1) Combined ECOWAS turnover > UA 20 million (~USD 26.5M), OR (2) At least 2 parties each > UA 5 million in ECOWAS (~USD 6.56M).',
    type: 'yes_no',
    condition: (answers) => answers.regional === true,
  },
];

const outcomes = {
  no_domestic: {
    title: 'No Domestic Filing Required',
    description: 'Guinea has no domestic merger control regime.',
    recommendation: 'Purely domestic Guinea transactions do not require competition authority notification. Follow OHADA corporate procedures. Check sector-specific approvals (banking, telecom, mining).',
    status: 'success',
  },
  no_regional: {
    title: 'No ERCA Filing Required',
    description: 'No ECOWAS regional dimension.',
    recommendation: 'ERCA does not apply. Check sector-specific requirements for banking (BCRG), telecom (ARPT), or mining (Ministry of Mines).',
    status: 'success',
  },
  no_threshold: {
    title: 'No ERCA Filing Required',
    description: 'Below ERCA thresholds.',
    recommendation: 'Transaction does not meet ERCA notification thresholds (UA 20M combined or UA 5M individual for 2+ parties).',
    status: 'success',
  },
  mandatory_ercta: {
    title: 'ERCA Filing Required',
    description: 'Mandatory notification to ECOWAS Regional Competition Authority.',
    recommendation: 'File with ERCA before implementation (suspensory regime). Timeline: Phase 1 30 working days, max 90 working days. Filing fee: 0.1% of combined ECOWAS turnover/assets (no cap). Languages: English, French, or Portuguese. Also check sector approvals.',
    status: 'error',
  },
};

function GuineaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_domestic']);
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
      setOutcome(outcomes.mandatory_ercta);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.domestic === true) {
      return { ...outcomes.no_domestic, id: 'no_domestic' };
    }

    if (currentAnswers.regional === false) {
      return { ...outcomes.no_regional, id: 'no_regional' };
    }

    if (currentAnswers.thresholds === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    if (currentAnswers.thresholds === true) {
      return { ...outcomes.mandatory_ercta, id: 'mandatory_ercta' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_domestic: 'outcome_no_domestic',
      no_regional: 'outcome_no_regional',
      no_threshold: 'outcome_no_threshold',
      mandatory_ercta: 'outcome_mandatory_ercta',
    };
    return mapping[outcomeId] || 'outcome_no_domestic';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      domestic: 'q1_domestic',
      regional: 'q2_regional',
      thresholds: 'q3_thresholds',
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
        <h3>Guinea Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Guinea
              or ECOWAS regional merger control applies.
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

export default GuineaCaseAnalysis;
