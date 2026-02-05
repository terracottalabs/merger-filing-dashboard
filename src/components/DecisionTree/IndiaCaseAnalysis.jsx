import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'small_target',
    category: 'Small Target Exemption',
    question: 'Does the Small Target Exemption apply? (Target assets ≤INR 4.5B OR turnover ≤INR 12.50B)',
    explanation: 'If the target is small, the transaction is exempt from notification.',
    type: 'yes_no',
  },
  {
    id: 'transaction_value',
    category: 'Transaction Value Test',
    question: 'Does the Transaction Value threshold apply? (Value >INR 20B AND Substantial Business Operations in India)',
    explanation: 'Both must be met: transaction value exceeds INR 20 billion AND target has substantial business operations in India (10% users/GMV/turnover from India with >INR 5B for non-digital).',
    type: 'yes_no',
    condition: (answers) => answers.small_target === false,
  },
  {
    id: 'parties_test',
    category: 'Parties Test',
    question: 'Do the Parties Test thresholds apply? (Combined India assets ≥INR 25B OR turnover ≥INR 75B; OR worldwide assets USD 1.25B with India portion INR 12.5B; OR worldwide turnover USD 3.75B with India portion INR 3.75B)',
    explanation: 'Assets/turnover thresholds for the parties directly involved in the transaction.',
    type: 'yes_no',
    condition: (answers) =>
      answers.small_target === false &&
      answers.transaction_value === false,
  },
  {
    id: 'group_test',
    category: 'Group Test',
    question: 'Do the Group Test thresholds apply? (Group India assets ≥INR 100B OR turnover ≥INR 300B; OR worldwide assets USD 5B with India INR 12.5B; OR worldwide turnover USD 15B with India INR 37.5B)',
    explanation: 'Assets/turnover thresholds for the entire group including ultimate parents.',
    type: 'yes_no',
    condition: (answers) =>
      answers.small_target === false &&
      answers.transaction_value === false &&
      answers.parties_test === false,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction involve acquisition of control or minority stake with strategic rights?',
    explanation: 'Control includes material influence over management, affairs, or strategic decisions. Even minority stakes may be notifiable if PE investor has portfolio investments creating links with target.',
    type: 'yes_no',
    condition: (answers) =>
      answers.transaction_value === true ||
      answers.parties_test === true ||
      answers.group_test === true,
  },
  {
    id: 'jv_type',
    category: 'Joint Venture Type',
    question: 'Is this a greenfield or brownfield joint venture?',
    explanation: 'Greenfield JVs (new establishment) are exempt. Brownfield JVs (asset transfers) may be notifiable.',
    type: 'choice',
    options: [
      { label: 'Greenfield JV (exempt)', value: 'greenfield' },
      { label: 'Brownfield JV or Not a JV', value: 'brownfield' },
    ],
    condition: (answers) => answers.change_of_control === true,
  },
  {
    id: 'market_shares',
    category: 'Notification Form',
    question: 'Which notification form applies based on market shares?',
    explanation: 'Form II required if competitors with >15% combined share OR vertically integrated with >25% individual/combined share.',
    type: 'choice',
    options: [
      { label: 'Form I (standard, no significant overlaps)', value: 'form_i' },
      { label: 'Form II (complex, significant overlaps)', value: 'form_ii' },
      { label: 'Green Channel (no overlaps)', value: 'green_channel' },
    ],
    condition: (answers) =>
      answers.change_of_control === true &&
      answers.jv_type !== 'greenfield',
  },
];

const outcomes = {
  exempt: {
    title: 'Exempt - No Filing Required',
    description: 'Small Target Exemption applies.',
    recommendation: 'The transaction is exempt from notification under the De Minimis Rules. No merger control filing required with CCI.',
    status: 'success',
  },
  no_threshold: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Indian thresholds.',
    recommendation: 'No mandatory filing required. Note: No voluntary filing system in India.',
    status: 'success',
  },
  greenfield_exempt: {
    title: 'Greenfield JV - Exempt',
    description: 'Greenfield joint ventures are generally exempt.',
    recommendation: 'Greenfield JVs are exempt from notification. Note: Brownfield JVs (asset transfers) may be notifiable.',
    status: 'success',
  },
  form_i: {
    title: 'Form I Notification Required',
    description: 'Standard short-form notification.',
    recommendation: 'File Form I with CCI. Filing fee: INR 30 Lakhs. Timeline: Prima facie 30 days, Phase I 30 days. Standstill obligation applies - cannot implement before approval.',
    status: 'warning',
  },
  form_ii: {
    title: 'Form II Notification Required',
    description: 'Long-form notification for complex cases.',
    recommendation: 'File Form II with CCI. Filing fee: INR 90 Lakhs. Timeline: Prima facie 30 days, Phase I 30 days, Phase II extended if needed. Standstill obligation applies.',
    status: 'warning',
  },
  green_channel: {
    title: 'Green Channel Route',
    description: 'Deemed approval for non-problematic cases.',
    recommendation: 'File via Green Channel for deemed approval. Available if no horizontal, vertical, or complementary overlaps. File simplified Form I.',
    status: 'success',
  },
};

function IndiaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_small_target']);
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
      setOutcome(outcomes.form_i);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const smallTarget = currentAnswers.small_target;
    const transactionValue = currentAnswers.transaction_value;
    const partiesTest = currentAnswers.parties_test;
    const groupTest = currentAnswers.group_test;
    const control = currentAnswers.change_of_control;
    const jvType = currentAnswers.jv_type;
    const marketShares = currentAnswers.market_shares;

    if (smallTarget === true) {
      return { ...outcomes.exempt, id: 'exempt' };
    }

    if (transactionValue === false && partiesTest === false && groupTest === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    if (control === true && jvType === 'greenfield') {
      return { ...outcomes.greenfield_exempt, id: 'greenfield_exempt' };
    }

    if (marketShares === 'form_i') {
      return { ...outcomes.form_i, id: 'form_i' };
    }
    if (marketShares === 'form_ii') {
      return { ...outcomes.form_ii, id: 'form_ii' };
    }
    if (marketShares === 'green_channel') {
      return { ...outcomes.green_channel, id: 'green_channel' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      exempt: 'outcome_exempt',
      no_threshold: 'outcome_no_filing',
      greenfield_exempt: 'outcome_greenfield',
      form_i: 'info_form_i',
      form_ii: 'info_form_ii',
      green_channel: 'info_green_channel',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      small_target: 'q1_small_target',
      transaction_value: 'q2_transaction_value',
      parties_test: 'q3_parties_test',
      group_test: 'q4_group_test',
      change_of_control: 'q5_change_of_control',
      jv_type: 'q6_jv_type',
      market_shares: 'q7_notification_form',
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
        <h3>India Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if India merger control applies.
              India has a mandatory pre-merger notification regime with Small Target Exemption.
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

export default IndiaCaseAnalysis;
