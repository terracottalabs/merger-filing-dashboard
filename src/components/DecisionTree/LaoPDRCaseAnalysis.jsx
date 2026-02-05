import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'regime_status',
    category: 'Regime Status',
    question: 'Is the Lao PDR merger control regime in effect?',
    explanation: 'The Law on Business Competition was passed in 2015, but implementing regulations are not yet completed.',
    type: 'yes_no',
  },
  {
    id: 'enterprise_size',
    category: 'Enterprise Size',
    question: 'What is the size of the enterprises involved?',
    explanation: 'Large enterprises must apply for approval; SMEs only need to notify.',
    type: 'choice',
    options: [
      { label: 'Large Enterprise', value: 'large' },
      { label: 'SME', value: 'sme' },
      { label: 'Mixed', value: 'mixed' },
    ],
    condition: (answers) => answers.regime_status === true,
  },
  {
    id: 'transaction_type',
    category: 'Transaction Type',
    question: 'What type of transaction is this?',
    explanation: 'Covered transactions include merger, acquisition, JV formation, and asset transfer.',
    type: 'choice',
    options: [
      { label: 'Merger', value: 'merger' },
      { label: 'Acquisition', value: 'acquisition' },
      { label: 'JV Formation', value: 'jv' },
      { label: 'Asset Transfer', value: 'asset' },
    ],
    condition: (answers) => answers.regime_status === true,
  },
  {
    id: 'lao_presence',
    category: 'Lao PDR Presence',
    question: 'Do the parties have business presence in Lao PDR?',
    explanation: 'Foreign-to-foreign transactions may be caught if entities have Lao presence.',
    type: 'yes_no',
    condition: (answers) => answers.regime_status === true,
  },
  {
    id: 'exemptions',
    category: 'Exemptions',
    question: 'Do any exemptions apply (bankruptcy or economic benefit)?',
    explanation: 'Article 47 provides exemptions for bankruptcy or economic benefit to exports/technology.',
    type: 'yes_no',
    condition: (answers) => answers.lao_presence === true,
  },
];

const outcomes = {
  not_in_effect: {
    title: 'Regime Not Yet Effective',
    description: 'Merger control not yet in practical effect.',
    recommendation: 'The Lao PDR merger control regime is not yet in function. While the Law on Business Competition was passed in 2015, implementing regulations have not been completed. Monitor for future implementing regulations.',
    status: 'success',
  },
  large_enterprise: {
    title: 'Large Enterprise - Approval Required',
    description: 'Large enterprises must apply for approval.',
    recommendation: 'File application with LCC. Required documents: LCC Application Form, Enterprise Registration Certificate, Audited financial statements (last 2 years), Contract/agreement of combination. Timeline: 7 working days for completeness, 30 working days for assessment.',
    status: 'warning',
  },
  sme: {
    title: 'SME - Notification Required',
    description: 'SMEs must notify but do not require approval.',
    recommendation: 'Notify the LCC. SMEs are exempt from submitting full documents but must still notify. Timeline: 7 working days for completeness check.',
    status: 'success',
  },
  no_lao_presence: {
    title: 'No Lao PDR Presence',
    description: 'Jurisdiction not triggered.',
    recommendation: 'The Law applies only to entities with business presence in Lao PDR. No filing required.',
    status: 'success',
  },
  exempt: {
    title: 'Exempt from Approval',
    description: 'Exemption may apply under Article 47.',
    recommendation: 'Apply for exemption determination from LCC based on bankruptcy or economic benefit (exports/technology development).',
    status: 'success',
  },
};

function LaoPDRCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_regime_status']);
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
    }
  };

  const determineOutcome = (currentAnswers) => {
    const regimeStatus = currentAnswers.regime_status;
    const enterpriseSize = currentAnswers.enterprise_size;
    const laoPresence = currentAnswers.lao_presence;
    const exemptions = currentAnswers.exemptions;

    if (regimeStatus === false) {
      return { ...outcomes.not_in_effect, id: 'not_in_effect' };
    }

    if (laoPresence === false) {
      return { ...outcomes.no_lao_presence, id: 'no_lao_presence' };
    }

    if (exemptions === true) {
      return { ...outcomes.exempt, id: 'exempt' };
    }

    if (enterpriseSize === 'large') {
      return { ...outcomes.large_enterprise, id: 'large_enterprise' };
    }
    if (enterpriseSize === 'sme' || enterpriseSize === 'mixed') {
      return { ...outcomes.sme, id: 'sme' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      not_in_effect: 'outcome_not_in_effect',
      large_enterprise: 'outcome_large_enterprise',
      sme: 'outcome_sme',
      no_lao_presence: 'outcome_no_lao_presence',
      exempt: 'outcome_exempt',
    };
    return mapping[outcomeId] || 'outcome_not_in_effect';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      regime_status: 'q1_regime_status',
      enterprise_size: 'q2_enterprise_size',
      transaction_type: 'q3_transaction_type',
      lao_presence: 'q4_lao_presence',
      exemptions: 'q5_exemptions',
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
        <h3>Lao PDR Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Lao PDR merger control applies.
              Note: The Lao PDR merger control regime is established in law but implementing regulations are not yet completed.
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

export default LaoPDRCaseAnalysis;
