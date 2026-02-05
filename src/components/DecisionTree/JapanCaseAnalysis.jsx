import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'transaction_type',
    category: 'Transaction Type',
    question: 'What type of transaction is this?',
    explanation: 'Different thresholds apply to different transaction types.',
    type: 'choice',
    options: [
      { label: 'Share Acquisition', value: 'share' },
      { label: 'Merger', value: 'merger' },
      { label: 'Company Split', value: 'split' },
      { label: 'Joint Share Transfer', value: 'joint_share' },
      { label: 'Business/Asset Acquisition', value: 'business' },
    ],
  },
  {
    id: 'share_thresholds',
    category: 'Share Acquisition Thresholds',
    question: 'Do all share acquisition thresholds apply? (Acquirer turnover >JPY 20B, Target turnover >JPY 5B, and voting rights >20% or >50%)',
    explanation: 'All three must be met: acquirer domestic turnover >JPY 20 billion, target domestic turnover >JPY 5 billion, and voting rights exceed 20% or 50%.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'share',
  },
  {
    id: 'merger_thresholds',
    category: 'Merger Thresholds',
    question: 'Do merger thresholds apply? (One party >JPY 20B AND another party >JPY 5B domestic turnover)',
    explanation: 'Both conditions must be met for mergers.',
    type: 'yes_no',
    condition: (answers) =>
      answers.transaction_type === 'merger' ||
      answers.transaction_type === 'joint_share',
  },
  {
    id: 'split_thresholds',
    category: 'Company Split Thresholds',
    question: 'Do company split thresholds apply? (Various combinations of JPY 3B-20B depending on split type)',
    explanation: 'Different thresholds apply for joint incorporation-type vs absorption-type splits, and all business vs substantial part splits.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'split',
  },
  {
    id: 'business_thresholds',
    category: 'Business/Asset Acquisition Thresholds',
    question: 'Do business/asset acquisition thresholds apply? (Acquirer >JPY 20B AND acquired business >JPY 3B)',
    explanation: 'Acquirer domestic turnover >JPY 20 billion AND acquired business/assets domestic turnover >JPY 3 billion.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'business',
  },
  {
    id: 'intra_group',
    category: 'Intra-Group Exemption',
    question: 'Is this an intra-group transaction?',
    explanation: 'Transactions within the same company group are exempt.',
    type: 'yes_no',
    condition: (answers) =>
      answers.share_thresholds === true ||
      answers.merger_thresholds === true ||
      answers.split_thresholds === true ||
      answers.business_thresholds === true,
  },
  {
    id: 'voluntary_filing',
    category: 'Voluntary Filing',
    question: 'Even if not mandatory, do you want to file voluntarily? (Recommended if transaction value >JPY 40B with Japan nexus)',
    explanation: 'JFTC can review transactions even below thresholds. Voluntary filing recommended for large transactions affecting Japanese consumers.',
    type: 'yes_no',
    condition: (answers) =>
      answers.share_thresholds === false &&
      answers.merger_thresholds === false &&
      answers.split_thresholds === false &&
      answers.business_thresholds === false,
  },
];

const outcomes = {
  no_threshold: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Japanese thresholds.',
    recommendation: 'No mandatory filing required. Note: JFTC may still request information or initiate review if competition concerns exist.',
    status: 'success',
  },
  intra_group_exempt: {
    title: 'Intra-Group Exemption',
    description: 'Intra-group transactions are exempt.',
    recommendation: 'Transactions within the same company group are exempt from merger notification.',
    status: 'success',
  },
  mandatory_filing: {
    title: 'Mandatory Filing Required',
    description: 'File at least 30 days before implementation.',
    recommendation: 'File notification at least 30 days before closing. No filing fees. Language: Japanese. Pre-notification consultation highly recommended. Waiting period: 30 days (can be shortened or extended to 120 days for Phase II).',
    status: 'warning',
  },
  voluntary_filing: {
    title: 'Voluntary Filing Recommended',
    description: 'Consider voluntary consultation with JFTC.',
    recommendation: 'Voluntary consultation recommended for transactions >JPY 40 billion affecting Japanese consumers. JFTC can review even below thresholds.',
    status: 'success',
  },
};

function JapanCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_transaction_type']);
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
    const txType = currentAnswers.transaction_type;
    const shareThresholds = currentAnswers.share_thresholds;
    const mergerThresholds = currentAnswers.merger_thresholds;
    const splitThresholds = currentAnswers.split_thresholds;
    const businessThresholds = currentAnswers.business_thresholds;
    const intraGroup = currentAnswers.intra_group;
    const voluntary = currentAnswers.voluntary_filing;

    const anyThresholdMet =
      shareThresholds === true ||
      mergerThresholds === true ||
      splitThresholds === true ||
      businessThresholds === true;

    const allThresholdsNotMet =
      shareThresholds === false &&
      mergerThresholds === false &&
      splitThresholds === false &&
      businessThresholds === false;

    if (anyThresholdMet && intraGroup === true) {
      return { ...outcomes.intra_group_exempt, id: 'intra_group_exempt' };
    }

    if (anyThresholdMet && intraGroup === false) {
      return { ...outcomes.mandatory_filing, id: 'mandatory_filing' };
    }

    if (allThresholdsNotMet && voluntary === true) {
      return { ...outcomes.voluntary_filing, id: 'voluntary_filing' };
    }

    if (allThresholdsNotMet && voluntary === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_threshold: 'outcome_no_filing',
      intra_group_exempt: 'outcome_exempt',
      mandatory_filing: 'info_filing',
      voluntary_filing: 'info_filing',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      transaction_type: 'q1_transaction_type',
      share_thresholds: 'q2_share_thresholds',
      merger_thresholds: 'q2_merger_thresholds',
      split_thresholds: 'q2_split_thresholds',
      business_thresholds: 'q2_share_thresholds',
      intra_group: 'q3_intra_group',
      voluntary_filing: 'q4_voluntary',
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
        <h3>Japan Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Japan merger control applies.
              Japan has a mandatory pre-merger notification system with different thresholds for different transaction types.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~7'}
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

export default JapanCaseAnalysis;
