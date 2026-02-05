import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'dominant_entity',
    category: 'Dominant Position',
    question: 'Is any party a dominant entity (33%+ market share or ability to exclude competitors)?',
    explanation: 'Mongolia merger control ONLY applies to dominant entities. A dominant entity holds 33%+ market share or has the ability to prevent other entities from entering the market.',
    type: 'yes_no',
  },
  {
    id: 'transaction_type',
    category: 'Transaction Type',
    question: 'What type of transaction is this?',
    explanation: 'Different notification rules apply based on transaction structure.',
    type: 'choice',
    options: [
      { label: 'Merger or Consolidation', value: 'merger' },
      { label: 'Share Acquisition in Competitor', value: 'share_acquisition' },
      { label: 'Merger with Related Entity', value: 'related_entity' },
      { label: 'Other / None of the above', value: 'other' },
    ],
    condition: (answers) => answers.dominant_entity === true,
  },
  {
    id: 'is_competitor',
    category: 'Competitor Status',
    question: 'Is the target company a competitor (selling the same type of goods/products)?',
    explanation: 'Share acquisition thresholds only apply when acquiring shares in a competitor company.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'share_acquisition',
  },
  {
    id: 'share_percentage',
    category: 'Share Percentage',
    question: 'What percentage of shares will be acquired?',
    explanation: 'Thresholds: >20% of common shares OR >15% of preferred shares in a competitor.',
    type: 'choice',
    options: [
      { label: '>20% common shares', value: 'common_above' },
      { label: '>15% preferred shares', value: 'preferred_above' },
      { label: 'Below thresholds', value: 'below' },
    ],
    condition: (answers) =>
      answers.is_competitor === true,
  },
];

const outcomes = {
  not_dominant: {
    title: 'No Filing Required',
    description: 'Mongolia merger control only applies to dominant entities.',
    recommendation: 'No party holds a dominant position (33%+ market share). Mongolia\'s competition law only requires notification from dominant entities. Non-dominant parties can proceed without merger control filing.',
    status: 'success',
  },
  not_notifiable_transaction: {
    title: 'No Filing Required',
    description: 'Transaction type does not trigger notification requirements.',
    recommendation: 'The transaction structure does not fall under Article 8.1 notification requirements (merger/consolidation, share acquisition in competitor, or related entity merger). No AFCCP filing required.',
    status: 'success',
  },
  non_competitor: {
    title: 'No Filing Required',
    description: 'Target is not a competitor.',
    recommendation: 'Share acquisition thresholds only apply to competitor companies selling the same type of goods/products. Since the target is not a competitor, no AFCCP filing is required.',
    status: 'success',
  },
  below_thresholds: {
    title: 'No Filing Required',
    description: 'Share acquisition does not exceed thresholds.',
    recommendation: 'Acquisition is below the notification thresholds (<=20% common shares or <=15% preferred shares). No AFCCP filing required under Article 8.1.',
    status: 'success',
  },
  mandatory_filing: {
    title: 'AFCCP Filing Required',
    description: 'Mandatory notification to Authority for Fair Competition and Consumer Protection (AFCCP).',
    recommendation: 'File with AFCCP BEFORE transaction completion (suspensory regime). Review period: 30 days (+30 day extension possible). Filing fee: FREE. Required documents: (1) Activity presentation, (2) Registration certificates, (3) Management references, (4) Merger decisions, (5) Audited financials (2 years), (6) Field of activity info. Penalties: MNT 40M (~USD 11,831) for legal entities.',
    status: 'error',
  },
};

function MongoliaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_dominant']);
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
      setOutcome(outcomes.mandatory_filing);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const dominant = currentAnswers.dominant_entity;
    const transactionType = currentAnswers.transaction_type;
    const isCompetitor = currentAnswers.is_competitor;
    const sharePercentage = currentAnswers.share_percentage;

    // Not dominant
    if (dominant === false) {
      return { ...outcomes.not_dominant, id: 'not_dominant' };
    }

    // Dominant but not notifiable transaction type
    if (dominant === true && transactionType === 'other') {
      return { ...outcomes.not_notifiable_transaction, id: 'not_notifiable_transaction' };
    }

    // Merger or related entity merger
    if (dominant === true && (transactionType === 'merger' || transactionType === 'related_entity')) {
      return { ...outcomes.mandatory_filing, id: 'mandatory_filing' };
    }

    // Share acquisition path
    if (transactionType === 'share_acquisition') {
      if (isCompetitor === false) {
        return { ...outcomes.non_competitor, id: 'non_competitor' };
      }

      if (isCompetitor === true) {
        if (sharePercentage === 'below') {
          return { ...outcomes.below_thresholds, id: 'below_thresholds' };
        }
        if (sharePercentage === 'common_above' || sharePercentage === 'preferred_above') {
          return { ...outcomes.mandatory_filing, id: 'mandatory_filing' };
        }
      }
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      not_dominant: 'outcome_not_dominant',
      not_notifiable_transaction: 'outcome_not_dominant',
      non_competitor: 'outcome_non_competitor',
      below_thresholds: 'outcome_not_notifiable',
      mandatory_filing: 'outcome_mandatory_filing',
    };
    return mapping[outcomeId] || 'outcome_not_dominant';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      dominant_entity: 'q1_dominant',
      transaction_type: 'q2_transaction_type',
      is_competitor: 'q3_competitor_shares',
      share_percentage: 'q4_share_percentage',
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
        <h3>Mongolia Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Mongolia merger control
              applies under the Law on Competition (2010, amended 2024).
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

export default MongoliaCaseAnalysis;
