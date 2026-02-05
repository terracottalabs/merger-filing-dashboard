import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'turnover',
    category: 'Turnover Threshold',
    question: 'Does the combined Indonesia turnover of the merged entity exceed IDR 5 trillion?',
    explanation: 'Calculate total turnover in Indonesia by purchaser group and target.',
    type: 'yes_no',
  },
  {
    id: 'assets',
    category: 'Assets Threshold',
    question: 'Does the worldwide asset value of the merged entity exceed IDR 2.5 trillion with local nexus (business activities or sales to Indonesia)?',
    explanation: 'For banking: threshold is IDR 20 trillion worldwide assets.',
    type: 'yes_no',
    condition: (answers) => answers.turnover === false,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control exists with >50% shares/voting rights or ability to influence management. Transaction must be between non-affiliates.',
    type: 'yes_no',
    condition: (answers) =>
      answers.turnover === true || answers.assets === true,
  },
  {
    id: 'jv_type',
    category: 'Joint Venture Type',
    question: 'Is this a greenfield or brownfield joint venture?',
    explanation: 'Greenfield JVs (newly established) do not trigger notification. Brownfield JVs (share/asset transfers) may be notifiable.',
    type: 'choice',
    options: [
      { label: 'Greenfield JV (not notifiable)', value: 'greenfield' },
      { label: 'Brownfield JV or Not a JV', value: 'brownfield' },
    ],
    condition: (answers) => answers.change_of_control === true,
  },
  {
    id: 'notification_type',
    category: 'Notification Type',
    question: 'Which notification stage applies?',
    explanation: 'Indonesia has a two-stage system: voluntary pre-merger Consultation and mandatory post-closing Notification. Filing fees apply (0.004% of excess value, max IDR 150 million) since April 2023.',
    type: 'choice',
    options: [
      { label: 'Pre-merger Consultation (voluntary)', value: 'consultation' },
      { label: 'Post-closing Notification (mandatory)', value: 'post_closing' },
    ],
    condition: (answers) =>
      answers.change_of_control === true &&
      answers.jv_type !== 'greenfield',
  },
];

const outcomes = {
  no_threshold: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Indonesian thresholds.',
    recommendation: 'No mandatory post-closing notification required. Note: KPPU may still assess if competition concerns exist.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Concentration',
    description: 'No change of control.',
    recommendation: 'Transaction does not result in change of control. Not subject to notification.',
    status: 'success',
  },
  greenfield: {
    title: 'Greenfield JV - No Filing',
    description: 'Greenfield JVs are not notifiable.',
    recommendation: 'Establishment of a greenfield JV does not trigger notification. Subsequent asset acquisitions by the JV may be notifiable.',
    status: 'success',
  },
  consultation: {
    title: 'Pre-Merger Consultation',
    description: 'Voluntary consultation recommended.',
    recommendation: 'File voluntary pre-merger Consultation. Recommended for complex transactions or when competition concerns may arise. Note: Parties must still file post-closing Notification after closing. Filing fees apply (0.004% of excess value, max IDR 150 million).',
    status: 'success',
  },
  post_closing: {
    title: 'Post-Closing Notification Required',
    description: 'Mandatory filing within 30 business days.',
    recommendation: 'File post-closing Notification within 30 business days from effective closing date. Filing fees: 0.004% of excess value (max IDR 150 million). Late penalties: IDR 1 billion/day (max IDR 25 billion). Language: Indonesian. Timeline: Clarification up to 60 days, substantive review up to 90 days.',
    status: 'warning',
  },
};

function IndonesiaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
      setOutcome(outcomes.post_closing);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const turnover = currentAnswers.turnover;
    const assets = currentAnswers.assets;
    const control = currentAnswers.change_of_control;
    const jvType = currentAnswers.jv_type;
    const notificationType = currentAnswers.notification_type;

    if (turnover === false && assets === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    if (control === false) {
      return { ...outcomes.no_concentration, id: 'no_concentration' };
    }

    if (control === true && jvType === 'greenfield') {
      return { ...outcomes.greenfield, id: 'greenfield' };
    }

    if (notificationType === 'consultation') {
      return { ...outcomes.consultation, id: 'consultation' };
    }
    if (notificationType === 'post_closing') {
      return { ...outcomes.post_closing, id: 'post_closing' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_threshold: 'outcome_no_filing',
      no_concentration: 'outcome_no_concentration',
      greenfield: 'outcome_greenfield',
      consultation: 'info_consultation',
      post_closing: 'info_post_closing',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      turnover: 'q1_turnover',
      assets: 'q2_assets',
      change_of_control: 'q3_change_of_control',
      jv_type: 'q4_jv_type',
      notification_type: 'q5_notification_type',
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
        <h3>Indonesia Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Indonesia merger control applies.
              Indonesia has a voluntary pre-merger Consultation and mandatory post-closing Notification system.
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

export default IndonesiaCaseAnalysis;
