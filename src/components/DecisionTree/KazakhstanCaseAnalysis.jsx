import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'transaction_type',
    category: 'Transaction Type',
    question: 'What type of transaction is this?',
    explanation: 'Kazakhstan has a two-pillar system: Ex-ante (suspensory) for mergers and >50% acquisitions; Ex-post (45 days) for asset acquisitions, control rights, and management overlap.',
    type: 'choice',
    options: [
      { label: 'Merger/Accession', value: 'merger' },
      { label: '>50% Share Acquisition', value: 'share_acquisition' },
      { label: 'Asset Acquisition (>20% book value)', value: 'asset' },
      { label: 'Control Rights', value: 'control' },
      { label: 'Management Overlap', value: 'management' },
    ],
  },
  {
    id: 'threshold',
    category: 'Threshold Test',
    question: 'Does the 10M MCI threshold apply?',
    explanation: 'Global aggregate assets or turnover > 10,000,000 MCI (~36.9B KZT or ~USD 77-80M). Dominant entities must file regardless of threshold.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type !== undefined,
  },
  {
    id: 'dominant',
    category: 'Dominant Entity Test',
    question: 'Are any parties in the Register of Dominant Undertakings?',
    explanation: 'Dominant entities must file for ANY economic concentration, regardless of value thresholds.',
    type: 'yes_no',
    condition: (answers) => answers.threshold === false,
  },
  {
    id: 'exemptions',
    category: 'Exemptions',
    question: 'Does an exemption apply?',
    explanation: 'Exemptions include: Group internal transactions, financial institutions (shares for resale without voting), bankruptcy administrators, new entity incorporation (except state enterprises), state-mandated transactions. Foreign-to-foreign generally exempt unless involves Kazakh assets/shares.',
    type: 'yes_no',
    condition: (answers) => answers.threshold === true || answers.dominant === true,
  },
];

const outcomes = {
  no_filing: {
    title: 'No Filing Required',
    description: 'Below threshold and not a dominant entity.',
    recommendation: 'Transaction does not meet the 10M MCI threshold and parties are not in the Register of Dominant Undertakings.',
    status: 'success',
  },
  exempt: {
    title: 'Exempt from Filing',
    description: 'Transaction qualifies for exemption.',
    recommendation: 'No merger control filing required. Ensure proper documentation of exemption basis.',
    status: 'success',
  },
  ex_ante: {
    title: 'Ex-Ante Filing Required (Suspensory)',
    description: 'Pre-merger approval required - CANNOT close before approval.',
    recommendation: 'File with APDC before implementation. Timeline: Completeness check 5 business days, Phase I 15 business days, max 12 months. Practical: 3-4 months. Digital filing required. No filing fee. Transaction cannot close before approval.',
    status: 'error',
  },
  ex_post: {
    title: 'Ex-Post Filing Required (Non-Suspensory)',
    description: 'Post-merger notification within 45 days - CAN close before filing.',
    recommendation: 'File with APDC within 45 calendar days after completion. Timeline: Same as ex-ante (5 days completeness, 15 days Phase I, max 12 months). Transaction CAN close before notification. Digital filing required. No filing fee.',
    status: 'warning',
  },
};

function KazakhstanCaseAnalysis({ activePath, setActivePath, nodes }) {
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

  const isExAnte = (transactionType) => {
    return transactionType === 'merger' || transactionType === 'share_acquisition';
  };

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
      const defaultOutcome = isExAnte(newAnswers.transaction_type)
        ? outcomes.ex_ante
        : outcomes.ex_post;
      setOutcome(defaultOutcome);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.threshold === false && currentAnswers.dominant === false) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    if (currentAnswers.exemptions === true) {
      return { ...outcomes.exempt, id: 'exempt' };
    }

    if (currentAnswers.exemptions === false) {
      if (isExAnte(currentAnswers.transaction_type)) {
        return { ...outcomes.ex_ante, id: 'ex_ante' };
      } else {
        return { ...outcomes.ex_post, id: 'ex_post' };
      }
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_filing',
      exempt: 'outcome_exempt',
      ex_ante: 'info_ex_ante',
      ex_post: 'info_ex_post',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      transaction_type: 'q1_transaction_type',
      threshold: 'q2_threshold',
      dominant: 'q3_dominant',
      exemptions: 'q4_exemptions',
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
        <h3>Kazakhstan Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Kazakh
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

export default KazakhstanCaseAnalysis;
