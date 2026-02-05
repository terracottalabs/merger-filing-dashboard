import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Questions that collect COMPANY DATA (not legal analysis)
const questionFlow = [
  {
    id: 'transaction_date',
    category: 'Transaction Timing',
    question: 'When will the transaction complete?',
    explanation: 'Australia changed from voluntary to mandatory regime on 1 January 2026.',
    type: 'choice',
    options: [
      { label: 'Before 1 January 2026', value: 'pre_2026' },
      { label: 'On or after 1 January 2026', value: 'post_2026' },
    ],
  },
  {
    id: 'acquirer_au_revenue',
    category: 'Acquirer Information',
    question: 'What is the acquirer\'s Australian revenue (last financial year)?',
    explanation: 'Australian revenue of the acquiring party in AUD. Used to determine if thresholds are met.',
    type: 'number',
    placeholder: 'Enter amount in AUD (e.g., 1000000000 for $1 billion)',
    unit: 'AUD',
  },
  {
    id: 'target_au_revenue',
    category: 'Target Information',
    question: 'What is the target\'s Australian revenue (last financial year)?',
    explanation: 'Australian revenue of the target company in AUD. Enter 0 if the target has no Australian revenue.',
    type: 'number',
    placeholder: 'Enter amount in AUD (e.g., 50000000 for $50 million)',
    unit: 'AUD',
  },
  {
    id: 'transaction_value',
    category: 'Transaction Details',
    question: 'What is the transaction value?',
    explanation: 'Total value of the acquisition in AUD.',
    type: 'number',
    placeholder: 'Enter amount in AUD (e.g., 500000000 for $500 million)',
    unit: 'AUD',
  },
  {
    id: 'target_australia_operations',
    category: 'Target Operations',
    question: 'Does the target carry on business in Australia?',
    explanation: 'This includes having Australian sales, contracts, assets, employees, or any business presence in Australia.',
    type: 'yes_no',
  },
  {
    id: 'acquirer_foreign',
    category: 'Acquirer Status',
    question: 'Is the acquirer a foreign person or entity?',
    explanation: 'Foreign person = any person/entity that is not ordinarily resident in Australia or not incorporated in Australia.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_date === 'post_2026',
  },
  {
    id: 'parties_compete_au',
    category: 'Competition Assessment',
    question: 'Do the parties currently compete in any Australian markets?',
    explanation: 'This helps assess if the transaction may raise competition concerns under Section 50.',
    type: 'yes_no',
    condition: (answers) => {
      // Only ask if thresholds might be met
      const acquirerRev = answers.acquirer_au_revenue || 0;
      const targetRev = answers.target_au_revenue || 0;
      const transValue = answers.transaction_value || 0;

      // Check if thresholds might be met
      const largeCorporate = (acquirerRev + targetRev) >= 200000000 &&
                            (targetRev >= 50000000 || transValue >= 250000000);
      const veryLargeAcquirer = acquirerRev >= 500000000 && targetRev >= 10000000;

      return largeCorporate || veryLargeAcquirer;
    },
  },
];

// Calculate outcome based on company data
const calculateOutcome = (answers) => {
  const regime = answers.transaction_date;
  const acquirerRev = Number(answers.acquirer_au_revenue) || 0;
  const targetRev = Number(answers.target_au_revenue) || 0;
  const transValue = Number(answers.transaction_value) || 0;
  const hasAuOperations = answers.target_australia_operations;
  const isForeign = answers.acquirer_foreign;
  const compete = answers.parties_compete_au;

  // Pre-2026 voluntary regime
  if (regime === 'pre_2026') {
    if (hasAuOperations === false) {
      return {
        id: 'no_australia_nexus',
        title: 'No Australian Nexus',
        description: 'The target does not carry on business in Australia.',
        recommendation: 'Australian merger control does not apply. No filing required. Note: Section 50A (extraterritorial) has never been invoked.',
        status: 'success',
      };
    }

    return {
      id: 'voluntary_analysis',
      title: 'Voluntary Regime Analysis',
      description: 'Pre-1 January 2026: Voluntary notification regime applies.',
      recommendation: `The ACCC expects notification when:
• Products are substitutes or complements AND
• Post-merger market share >20%

Consider filing if the parties compete in Australian markets. No filing fee for informal clearance. Timeline: 6-12 weeks for public review.`,
      status: 'warning',
      details: {
        acquirerRevenue: acquirerRev,
        targetRevenue: targetRev,
        combinedRevenue: acquirerRev + targetRev,
      },
    };
  }

  // Post-2026 mandatory regime
  if (regime === 'post_2026') {
    // Check thresholds
    const largeCorporate = (acquirerRev + targetRev) >= 200000000 &&
                          (targetRev >= 50000000 || transValue >= 250000000);
    const veryLargeAcquirer = acquirerRev >= 500000000 && targetRev >= 10000000;

    // No connection to Australia
    if (hasAuOperations === false && targetRev === 0) {
      return {
        id: 'no_mandatory_filing',
        title: 'No Mandatory Filing Required',
        description: 'No connection to Australia - mandatory thresholds do not apply.',
        recommendation: 'Australian merger control does not apply to this transaction. The target has no Australian business presence or revenue.',
        status: 'success',
        details: {
          acquirerRevenue: acquirerRev,
          targetRevenue: targetRev,
        },
      };
    }

    // Below thresholds
    if (!largeCorporate && !veryLargeAcquirer) {
      return {
        id: 'below_thresholds',
        title: 'Below Mandatory Thresholds',
        description: 'Transaction does not meet mandatory notification thresholds.',
        recommendation: `No mandatory filing required. Thresholds not met:
• Large Corporate Groups: Combined ≥$200M AND (Target ≥$50M OR Value ≥$250M)
• Very Large Acquirers: Acquirer ≥$500M AND Target ≥$10M

Your transaction:
• Combined revenue: $${((acquirerRev + targetRev) / 1000000).toFixed(1)}M
• Acquirer revenue: $${(acquirerRev / 1000000).toFixed(1)}M
• Target revenue: $${(targetRev / 1000000).toFixed(1)}M
• Transaction value: $${(transValue / 1000000).toFixed(1)}M

Voluntary notification remains available if competition concerns exist.`,
        status: 'success',
        details: {
          acquirerRevenue: acquirerRev,
          targetRevenue: targetRev,
          combinedRevenue: acquirerRev + targetRev,
          transactionValue: transValue,
        },
      };
    }

    // Thresholds met
    if (largeCorporate || veryLargeAcquirer) {
      let thresholdMet = '';
      if (veryLargeAcquirer) thresholdMet = 'Very Large Acquirer (≥$500M acquirer + ≥$10M target)';
      else if (largeCorporate) thresholdMet = 'Large Corporate Groups (≥$200M combined + ≥$50M target or ≥$250M value)';

      const competeWarning = compete === true
        ? '\n\n⚠️ COMPETITION CONCERN: Parties compete in Australian markets - Phase 2 review likely.'
        : '';

      const firbWarning = isForeign === true
        ? '\n\n⚠️ FIRB: Foreign acquirer - FIRB approval may also be required (in addition to ACCC).'
        : '';

      return {
        id: 'mandatory_filing',
        title: 'MANDATORY FILING REQUIRED',
        description: `Transaction meets ${thresholdMet} threshold.`,
        recommendation: `MANDATORY NOTIFICATION TO ACCC REQUIRED

Threshold met: ${thresholdMet}

FILING FEES:
• Phase 1: $56,800 (30 business days)
• Phase 2: $475,000 - $1,595,000 (90 business days)

SUSPENSORY REGIME:
• Cannot implement before approval
• Transaction VOID if implemented without approval
• Penalties apply for gun-jumping

NEXT STEPS:
1. Pre-notification consultation with ACCC (recommended: 2+ weeks)
2. Prepare notification form (short or long form)
3. File with ACCC before closing
4. Wait for approval before implementing${competeWarning}${firbWarning}`,
        status: 'error',
        details: {
          acquirerRevenue: acquirerRev,
          targetRevenue: targetRev,
          combinedRevenue: acquirerRev + targetRev,
          transactionValue: transValue,
          thresholdMet,
          partiesCompete: compete,
        },
      };
    }
  }

  return null;
};

function AustraliaCaseAnalysis({ activePath, setActivePath, nodes }) {
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showOutcome, setShowOutcome] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [inputValue, setInputValue] = useState('');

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
    setActivePath(['start', 'q1_regime_type']);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setShowOutcome(false);
    setOutcome(null);
    setInputValue('');
  };

  const handleAnswer = (value) => {
    if (!currentQuestion) return;

    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);
    setInputValue('');

    // Check if we have enough data to determine outcome
    const result = calculateOutcome(newAnswers);

    if (result && shouldShowOutcome(newAnswers, currentQuestionIndex, visibleQuestions)) {
      setOutcome(result);
      setShowOutcome(true);
      const outcomeNodeId = getOutcomeNodeId(result.id);
      setActivePath((prev) => [...prev, outcomeNodeId]);
    } else if (currentQuestionIndex < visibleQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      updatePathForQuestion(visibleQuestions[currentQuestionIndex + 1]);
    } else {
      // No more questions - show default outcome
      const defaultOutcome = result || {
        id: 'analysis_complete',
        title: 'Analysis Complete',
        description: 'Based on the information provided, the transaction does not appear to trigger mandatory filing requirements.',
        recommendation: 'Review the details above. If uncertain, consider voluntary pre-notification discussions with the ACCC.',
        status: 'success',
      };
      setOutcome(defaultOutcome);
      setShowOutcome(true);
    }
  };

  const shouldShowOutcome = (currentAnswers, currentIndex, questions) => {
    // Show outcome if we've collected the essential data
    const hasDate = currentAnswers.transaction_date !== undefined;
    const hasAcquirerRev = currentAnswers.acquirer_au_revenue !== undefined;
    const hasTargetRev = currentAnswers.target_au_revenue !== undefined;
    const hasTransValue = currentAnswers.transaction_value !== undefined;
    const hasOperations = currentAnswers.target_australia_operations !== undefined;

    // For pre-2026, need less info
    if (hasDate && currentAnswers.transaction_date === 'pre_2026' && hasOperations) {
      return true;
    }

    // For post-2026, need all threshold data
    if (hasDate && hasAcquirerRev && hasTargetRev && hasTransValue && hasOperations) {
      return true;
    }

    return false;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_australia_nexus: 'outcome_no_mandatory_filing',
      voluntary_analysis: 'info_informal',
      no_mandatory_filing: 'outcome_no_mandatory_filing',
      below_thresholds: 'outcome_no_mandatory_filing',
      mandatory_filing: 'info_new_regime_phases',
      analysis_complete: 'outcome_accc_cleared',
    };
    return mapping[outcomeId] || 'outcome_accc_cleared';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      transaction_date: 'q1_regime_type',
      acquirer_au_revenue: 'q2b_mandatory_thresholds',
      target_au_revenue: 'q2b_mandatory_thresholds',
      transaction_value: 'q2b_mandatory_thresholds',
      target_australia_operations: 'q3_substantive_test',
      acquirer_foreign: 'q5_firb',
      parties_compete_au: 'q3_substantive_test',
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
      if (prevQuestion.type === 'number') {
        setInputValue(newAnswers[prevQuestion.id] || '');
      }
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
    setInputValue('');
  };

  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return '$0';
    if (amount >= 1000000000) {
      return `$${(amount / 1000000000).toFixed(2)} billion`;
    } else if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)} million`;
    } else {
      return `$${amount.toLocaleString()}`;
    }
  };

  const answeredQuestions = visibleQuestions
    .slice(0, currentQuestionIndex)
    .filter((q) => answers[q.id] !== undefined);

  return (
    <div className="case-analysis-panel">
      <div className="case-analysis-header">
        <h3>Australia Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Provide information about your transaction to determine if Australia
              merger control applies. We will calculate whether the mandatory
              notification thresholds are met based on your data.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length}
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
                <div className="answers-summary-title">Information provided:</div>
                {answeredQuestions.map((q) => (
                  <div key={q.id} className="answer-item">
                    <span className="answer-question">{q.category}:</span>
                    <span className="answer-value">
                      {q.type === 'number'
                        ? formatCurrency(answers[q.id])
                        : typeof answers[q.id] === 'boolean'
                        ? answers[q.id]
                          ? 'Yes'
                          : 'No'
                        : answers[q.id] === 'pre_2026'
                        ? 'Before 1 Jan 2026'
                        : answers[q.id] === 'post_2026'
                        ? 'On or after 1 Jan 2026'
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

                {outcome.details && (
                  <div className="details-section">
                    <h5>Transaction Details</h5>
                    {outcome.details.acquirerRevenue !== undefined && (
                      <p>Acquirer revenue: {formatCurrency(outcome.details.acquirerRevenue)}</p>
                    )}
                    {outcome.details.targetRevenue !== undefined && (
                      <p>Target revenue: {formatCurrency(outcome.details.targetRevenue)}</p>
                    )}
                    {outcome.details.combinedRevenue !== undefined && (
                      <p>Combined revenue: {formatCurrency(outcome.details.combinedRevenue)}</p>
                    )}
                    {outcome.details.transactionValue !== undefined && (
                      <p>Transaction value: {formatCurrency(outcome.details.transactionValue)}</p>
                    )}
                    {outcome.details.thresholdMet && (
                      <p><strong>Threshold met:</strong> {outcome.details.thresholdMet}</p>
                    )}
                  </div>
                )}

                <div className="recommendation-section">
                  <h5>What to do next</h5>
                  <pre className="recommendation-text" style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                    {outcome.recommendation}
                  </pre>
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
                ) : currentQuestion.type === 'number' ? (
                  <div className="number-input-container">
                    <div className="input-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                      <span className="currency-symbol" style={{ fontWeight: 'bold' }}>{currentQuestion.unit}</span>
                      <input
                        type="number"
                        className="number-input"
                        placeholder={currentQuestion.placeholder}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && inputValue) {
                            handleAnswer(Number(inputValue));
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '10px',
                          fontSize: '16px',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                        }}
                      />
                    </div>
                    <button
                      className="submit-btn"
                      onClick={() => handleAnswer(Number(inputValue))}
                      disabled={!inputValue}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: inputValue ? '#1890ff' : '#ccc',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: inputValue ? 'pointer' : 'not-allowed',
                      }}
                    >
                      Continue
                    </button>
                    <p className="input-hint" style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                      Enter the amount in AUD (numbers only, no commas)
                    </p>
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

export default AustraliaCaseAnalysis;
