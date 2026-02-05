import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'domestic_nexus',
    category: 'Rwanda Domestic Nexus',
    question: 'Do the parties have a domestic nexus in Rwanda?',
    explanation: 'Domestic filing requires parties domiciled/operating in Rwanda OR assets located in Rwanda.',
    type: 'yes_no',
  },
  {
    id: 'rica_notification',
    category: 'RICA Notification',
    question: 'Does RICA require notification?',
    explanation: 'RICA has NOT formally set specific thresholds. Parties should consult RICA case-by-case. RICA may require notification if merger may prevent competition or impact public interest.',
    type: 'yes_no',
    condition: (answers) => answers.domestic_nexus === true,
  },
  {
    id: 'comesa_dimension',
    category: 'COMESA Regional Dimension',
    question: 'Does the transaction have COMESA regional dimension?',
    explanation: 'CCCC has jurisdiction if at least one party operates in 2+ COMESA Member States (21 countries including Rwanda, Kenya, Egypt, etc.).',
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
  {
    id: 'eac_dimension',
    category: 'EAC Regional Dimension',
    question: 'Does the transaction have EAC regional dimension?',
    explanation: 'EACCA has jurisdiction from November 1, 2025 if parties operate in 2+ EAC Member States (Burundi, DR Congo, Kenya, Rwanda, South Sudan, Tanzania, Uganda).',
    type: 'yes_no',
  },
  {
    id: 'eac_thresholds',
    category: 'EAC Thresholds',
    question: 'Do EAC thresholds apply?',
    explanation: 'Combined EAC turnover/assets > USD 35M with at least 2 parties > USD 20M each. Exception: Two-thirds rule may apply domestic authority instead.',
    type: 'yes_no',
    condition: (answers) => answers.eac_dimension === true,
  },
];

const outcomes = {
  no_filing: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Rwanda domestic, COMESA, or EAC thresholds.',
    recommendation: 'No mandatory merger control filings required. Note that RICA has call-in power if competition/public interest concerns exist.',
    status: 'success',
  },
  rica_only: {
    title: 'RICA Filing Required',
    description: 'Mandatory notification to Rwanda Inspectorate, Competition and Consumer Protection Authority (RICA).',
    recommendation: 'File with RICA before implementation (suspensory regime). Timeline: 30 working days (+15 days extension). NO tacit approval. Filing fee: Free via IremboGov. Penalties: 5-10% of annual turnover for violations.',
    status: 'error',
  },
  comesa_only: {
    title: 'COMESA Filing Required',
    description: 'Mandatory notification to CCCC (Lilongwe, Malawi).',
    recommendation: 'File with CCCC before implementation (suspensory regime as of Dec 2025). Timeline: 120 calendar days. Filing fee: 0.1% of combined turnover/assets (capped at USD 300,000). Penalty: Up to 10% of annual COMESA-wide revenue for gun-jumping.',
    status: 'error',
  },
  eac_only: {
    title: 'EAC Filing Required',
    description: 'Mandatory notification to EAC Competition Authority (EACCA).',
    recommendation: 'File with EACCA before implementation (one-stop shop for EAC). Timeline: 60 working days (+30 days extension). Suspensory regime - cannot implement before approval.',
    status: 'error',
  },
  rica_comesa: {
    title: 'Dual Filing Required (RICA + COMESA)',
    description: 'Both domestic and COMESA filings are mandatory.',
    recommendation: 'File with BOTH authorities: (1) RICA - 30-45 days review, free filing, AND (2) CCCC (COMESA) - 120 days review, 0.1% fee capped at USD 300,000. Both are suspensory. Cannot implement before both approvals obtained.',
    status: 'error',
  },
  rica_eac: {
    title: 'Dual Filing Required (RICA + EAC)',
    description: 'Both domestic and EAC filings are mandatory.',
    recommendation: 'File with BOTH authorities: (1) RICA - 30-45 days review, free filing, AND (2) EACCA (EAC) - 60-90 days review. Both are suspensory. Cannot implement before both approvals obtained.',
    status: 'error',
  },
  eac_comesa: {
    title: 'Dual Filing Required (EAC + COMESA)',
    description: 'Both EAC and COMESA regional filings are mandatory.',
    recommendation: 'File with BOTH regional authorities: (1) EACCA (EAC) - 60-90 days review, AND (2) CCCC (COMESA) - 120 days review. Both are suspensory. Cannot implement before both approvals obtained.',
    status: 'error',
  },
  triple_filing: {
    title: 'Triple Filing Required (RICA + EAC + COMESA)',
    description: 'Domestic, EAC regional, and COMESA regional filings are all mandatory.',
    recommendation: 'File with ALL THREE authorities: (1) RICA - 30-45 days, free, (2) EACCA - 60-90 days, (3) CCCC - 120 days. All are suspensory. Cannot implement before all approvals obtained.',
    status: 'error',
  },
};

function RwandaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_domestic_nexus']);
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
    const domesticNexus = currentAnswers.domestic_nexus;
    const ricaNotification = currentAnswers.rica_notification;
    const comesaDimension = currentAnswers.comesa_dimension;
    const comesaThresholds = currentAnswers.comesa_thresholds;
    const eacDimension = currentAnswers.eac_dimension;
    const eacThresholds = currentAnswers.eac_thresholds;

    // Check if we have enough information to determine outcome
    const hasComesaInfo = comesaDimension === false || (comesaDimension === true && comesaThresholds !== undefined);
    const hasEacInfo = eacDimension === false || (eacDimension === true && eacThresholds !== undefined);
    const hasDomesticInfo = domesticNexus === false || (domesticNexus === true && ricaNotification !== undefined);

    if (!hasComesaInfo || !hasEacInfo || !hasDomesticInfo) {
      return null;
    }

    const needsRica = domesticNexus === true && ricaNotification === true;
    const needsComesa = comesaDimension === true && comesaThresholds === true;
    const needsEac = eacDimension === true && eacThresholds === true;

    // Triple filing
    if (needsRica && needsEac && needsComesa) {
      return { ...outcomes.triple_filing, id: 'triple_filing' };
    }

    // RICA + EAC
    if (needsRica && needsEac && !needsComesa) {
      return { ...outcomes.rica_eac, id: 'rica_eac' };
    }

    // RICA + COMESA
    if (needsRica && !needsEac && needsComesa) {
      return { ...outcomes.rica_comesa, id: 'rica_comesa' };
    }

    // EAC + COMESA
    if (!needsRica && needsEac && needsComesa) {
      return { ...outcomes.eac_comesa, id: 'eac_comesa' };
    }

    // RICA only
    if (needsRica && !needsEac && !needsComesa) {
      return { ...outcomes.rica_only, id: 'rica_only' };
    }

    // EAC only
    if (!needsRica && needsEac && !needsComesa) {
      return { ...outcomes.eac_only, id: 'eac_only' };
    }

    // COMESA only
    if (!needsRica && !needsEac && needsComesa) {
      return { ...outcomes.comesa_only, id: 'comesa_only' };
    }

    // No filing
    return { ...outcomes.no_filing, id: 'no_filing' };
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_domestic_nexus',
      rica_only: 'outcome_mandatory_domestic',
      comesa_only: 'outcome_mandatory_comesa',
      eac_only: 'outcome_mandatory_eac',
      rica_comesa: 'outcome_mandatory_comesa',
      rica_eac: 'outcome_mandatory_eac',
      eac_comesa: 'outcome_mandatory_comesa',
      triple_filing: 'outcome_mandatory_eac',
    };
    return mapping[outcomeId] || 'outcome_no_domestic_nexus';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      domestic_nexus: 'q1_domestic_nexus',
      rica_notification: 'q2_domestic_thresholds',
      comesa_dimension: 'q3_comesa_dimension',
      comesa_thresholds: 'q4_comesa_thresholds',
      eac_dimension: 'q5_eac_dimension',
      eac_thresholds: 'q6_eac_thresholds',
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
        <h3>Rwanda Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Rwanda domestic (RICA),
              EAC regional (EACCA), and/or COMESA regional (CCCC) merger control applies.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~5'}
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

export default RwandaCaseAnalysis;
