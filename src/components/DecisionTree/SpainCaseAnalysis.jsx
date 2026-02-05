import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Company-specific questions (not legal questions)
// We ask about turnover/market share data the user has, then determine legal implications
const questionFlow = [
  {
    id: 'combined_turnover',
    category: 'Combined Spanish Turnover',
    question: 'What is the combined Spanish turnover of all parties in the last financial year?',
    explanation: 'Aggregate net revenue from ordinary activities in Spain for all participating undertakings (after VAT and intra-group deductions).',
    type: 'choice',
    options: [
      { label: 'More than EUR 240 million', value: 'above_240m' },
      { label: 'EUR 240 million or less', value: 'below_240m' },
      { label: 'Unknown / Not applicable (using market share threshold)', value: 'unknown' },
    ],
  },
  {
    id: 'individual_turnover',
    category: 'Individual Spanish Turnover',
    question: 'How many parties have Spanish turnover exceeding EUR 60 million?',
    explanation: 'Count the number of undertakings with more than EUR 60 million turnover in Spain in the last financial year.',
    type: 'choice',
    options: [
      { label: 'At least 2 parties', value: 'two_or_more' },
      { label: 'Only 1 party', value: 'one_only' },
      { label: 'None', value: 'none' },
    ],
    condition: (answers) => answers.combined_turnover === 'above_240m',
  },
  {
    id: 'market_share',
    category: 'Market Share',
    question: 'Will the transaction result in the acquirer holding what share of any relevant Spanish market?',
    explanation: 'Consider any product or service markets in Spain where the parties currently operate or will operate post-transaction.',
    type: 'choice',
    options: [
      { label: '30% or more', value: '30_or_more' },
      { label: 'Less than 30%', value: 'below_30' },
      { label: 'Unknown / Not applicable (already met turnover threshold)', value: 'unknown' },
    ],
    condition: (answers) =>
      answers.combined_turnover === 'below_240m' ||
      answers.combined_turnover === 'unknown' ||
      (answers.combined_turnover === 'above_240m' && answers.individual_turnover !== 'two_or_more'),
  },
  {
    id: 'target_turnover',
    category: 'Target Spanish Turnover',
    question: 'What is the target\'s Spanish turnover in the last financial year?',
    explanation: 'The de minimis exemption applies only if target turnover is below EUR 10 million.',
    type: 'choice',
    options: [
      { label: 'Less than EUR 10 million', value: 'below_10m' },
      { label: 'EUR 10 million or more', value: '10m_or_more' },
    ],
    condition: (answers) => answers.market_share === '30_or_more',
  },
  {
    id: 'acquirer_market_share',
    category: 'Acquirer Market Share',
    question: 'Does the acquirer already have 50% or more market share in any affected market?',
    explanation: 'The de minimis exemption (target < EUR 10M) does not apply if the acquirer has 50%+ share in any relevant market.',
    type: 'yes_no',
    condition: (answers) => answers.target_turnover === 'below_10m',
  },
  {
    id: 'horizontal_overlap',
    category: 'Horizontal Overlap',
    question: 'Are the parties active on the same market in Spain?',
    explanation: 'Horizontal overlap means both parties supply/acquire the same goods or services in Spain.',
    type: 'yes_no',
    condition: (answers) => {
      // Show if thresholds are met
      if (answers.combined_turnover === 'above_240m' && answers.individual_turnover === 'two_or_more') {
        return true;
      }
      if (answers.market_share === '30_or_more' && answers.target_turnover === '10m_or_more') {
        return true;
      }
      if (answers.market_share === '30_or_more' && answers.target_turnover === 'below_10m' && answers.acquirer_market_share === true) {
        return true;
      }
      return false;
    },
  },
  {
    id: 'combined_horizontal_share',
    category: 'Combined Market Share',
    question: 'What is the parties\' combined market share in Spain for overlapping markets?',
    explanation: 'If no overlap or unsure, select "No overlap / Not applicable".',
    type: 'choice',
    options: [
      { label: 'No overlap / Not applicable', value: 'no_overlap' },
      { label: '15% or less', value: '15_or_less' },
      { label: '15-30% with increment of 2% or less', value: '15_30_low_increment' },
      { label: 'More than 30%', value: 'above_30' },
    ],
    condition: (answers) => answers.horizontal_overlap === true,
  },
  {
    id: 'vertical_relationship',
    category: 'Vertical Relationship',
    question: 'Are the parties active on vertically connected markets in Spain?',
    explanation: 'Vertical relationship means one party is upstream/downstream of the other (e.g., supplier-customer relationship).',
    type: 'yes_no',
    condition: (answers) =>
      answers.horizontal_overlap === false ||
      answers.combined_horizontal_share === 'no_overlap' ||
      answers.combined_horizontal_share === '15_or_less' ||
      answers.combined_horizontal_share === '15_30_low_increment',
  },
  {
    id: 'vertical_shares',
    category: 'Vertical Market Shares',
    question: 'Does either party have more than 25% market share on any vertically connected markets?',
    explanation: 'The simplified procedure requires neither party to exceed 25% on vertically connected markets.',
    type: 'yes_no',
    condition: (answers) => answers.vertical_relationship === true,
  },
  {
    id: 'joint_venture',
    category: 'Joint Venture',
    question: 'Is this a joint venture transaction?',
    explanation: 'Joint ventures have specific criteria for simplified procedure eligibility.',
    type: 'yes_no',
    condition: (answers) => {
      // Show if we're determining simplified vs normal
      const thresholdsMet =
        (answers.combined_turnover === 'above_240m' && answers.individual_turnover === 'two_or_more') ||
        (answers.market_share === '30_or_more' && answers.target_turnover === '10m_or_more') ||
        (answers.market_share === '30_or_more' && answers.target_turnover === 'below_10m' && answers.acquirer_market_share === true);
      return thresholdsMet;
    },
  },
  {
    id: 'jv_activities',
    category: 'JV Activities in Spain',
    question: 'What is the JV\'s annual turnover or activity level in Spain?',
    explanation: 'Marginal activities (≤ EUR 6 million) may qualify for simplified procedure.',
    type: 'choice',
    options: [
      { label: 'No activities in Spain', value: 'no_activities' },
      { label: 'EUR 6 million or less (marginal)', value: 'marginal' },
      { label: 'More than EUR 6 million', value: 'significant' },
    ],
    condition: (answers) => answers.joint_venture === true,
  },
  {
    id: 'sole_from_joint',
    category: 'Sole from Joint Control',
    question: 'Is this an acquisition of sole control from joint control?',
    explanation: 'Acquiring sole control of an undertaking where you previously had joint control qualifies for simplified procedure.',
    type: 'yes_no',
    condition: (answers) =>
      answers.joint_venture === false &&
      (answers.horizontal_overlap === false ||
        answers.combined_horizontal_share === 'no_overlap' ||
        answers.combined_horizontal_share === '15_or_less' ||
        answers.combined_horizontal_share === '15_30_low_increment'),
  },
];

const outcomes = {
  no_filing: {
    title: 'No Filing Required',
    description: 'Spanish merger control thresholds not met.',
    recommendation: 'No mandatory filing required. The transaction does not meet the turnover thresholds (combined > EUR 240M with 2 parties > EUR 60M each) or market share threshold (30%+ with de minimis exemption applicable). Note: Spain does not have a voluntary filing option if thresholds are not met.',
    status: 'success',
  },
  simplified: {
    title: 'Simplified Procedure Filing Required',
    description: 'File using simplified notification form.',
    recommendation: 'File simplified notification with CNMC. Fee: EUR 1,576.51. Timeline: 15 working days if pre-notification submitted, otherwise 1 month. Language: Spanish. Required documents: transaction agreements, annual reports, proof of payment. Gun-jumping is prohibited - do not implement before approval.',
    status: 'warning',
  },
  normal: {
    title: 'Normal Procedure Filing Required',
    description: 'File using ordinary notification form.',
    recommendation: 'File ordinary notification with CNMC. Fee: EUR 5,502.15 to EUR 109,806 (based on combined turnover). Timeline: 1 month (Phase I), extendable to 3 months (Phase II) if competition concerns arise. Language: Spanish. Required documents: detailed notification form, transaction agreements, market analysis, annual reports, powers of attorney. Gun-jumping is prohibited - do not implement before approval.',
    status: 'warning',
  },
};

function SpainCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_thresholds']);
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
    const combinedTurnover = currentAnswers.combined_turnover;
    const individualTurnover = currentAnswers.individual_turnover;
    const marketShare = currentAnswers.market_share;
    const targetTurnover = currentAnswers.target_turnover;
    const acquirerMarketShare = currentAnswers.acquirer_market_share;

    // Determine if thresholds are met
    let turnoverThresholdMet = false;
    let marketShareThresholdMet = false;

    // Turnover threshold: combined > 240M AND at least 2 parties > 60M each
    if (combinedTurnover === 'above_240m' && individualTurnover === 'two_or_more') {
      turnoverThresholdMet = true;
    }

    // Market share threshold: 30%+ share
    if (marketShare === '30_or_more') {
      // Check de minimis exemption
      if (targetTurnover === 'below_10m') {
        // De minimis only applies if acquirer doesn't have 50%+ share
        if (acquirerMarketShare === true) {
          marketShareThresholdMet = true;
        }
        // If acquirerMarketShare is false, de minimis applies = no filing
      } else if (targetTurnover === '10m_or_more') {
        marketShareThresholdMet = true;
      }
    }

    // If neither threshold met, no filing required
    if (!turnoverThresholdMet && !marketShareThresholdMet) {
      // Only show outcome if we've gathered enough info to determine this
      if (combinedTurnover === 'below_240m' ||
          (combinedTurnover === 'above_240m' && individualTurnover !== 'two_or_more' && marketShare !== '30_or_more') ||
          (marketShare === 'below_30') ||
          (marketShare === '30_or_more' && targetTurnover === 'below_10m' && acquirerMarketShare === false)) {
        return { ...outcomes.no_filing, id: 'no_filing' };
      }
      return null;
    }

    // Thresholds are met - determine simplified vs normal
    const horizontalOverlap = currentAnswers.horizontal_overlap;
    const combinedHorizontalShare = currentAnswers.combined_horizontal_share;
    const verticalRelationship = currentAnswers.vertical_relationship;
    const verticalShares = currentAnswers.vertical_shares;
    const jointVenture = currentAnswers.joint_venture;
    const jvActivities = currentAnswers.jv_activities;
    const soleFromJoint = currentAnswers.sole_from_joint;

    // Simplified criteria check
    let simplifiedApplies = false;

    if (horizontalOverlap === false || combinedHorizontalShare === 'no_overlap') {
      // No horizontal overlap - check vertical
      if (verticalRelationship === false) {
        simplifiedApplies = true;
      } else if (verticalRelationship === true && verticalShares === false) {
        simplifiedApplies = true;
      }
    } else if (combinedHorizontalShare === '15_or_less') {
      simplifiedApplies = true;
    } else if (combinedHorizontalShare === '15_30_low_increment') {
      simplifiedApplies = true;
    }

    // Joint venture specific checks
    if (jointVenture === true) {
      if (jvActivities === 'no_activities' || jvActivities === 'marginal') {
        simplifiedApplies = true;
      } else if (jvActivities === 'significant') {
        // Need other criteria
      }
    }

    // Sole from joint control
    if (soleFromJoint === true) {
      simplifiedApplies = true;
    }

    // If we have enough info to determine procedure type
    if (simplifiedApplies) {
      return { ...outcomes.simplified, id: 'simplified' };
    } else if (
      horizontalOverlap === true &&
      (combinedHorizontalShare === 'above_30' ||
        (verticalRelationship === true && verticalShares === true) ||
        (jointVenture === true && jvActivities === 'significant'))
    ) {
      return { ...outcomes.normal, id: 'normal' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_filing',
      simplified: 'outcome_simplified',
      normal: 'outcome_normal',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      combined_turnover: 'q1_thresholds',
      individual_turnover: 'q1_thresholds',
      market_share: 'q1_thresholds',
      target_turnover: 'q1_thresholds',
      acquirer_market_share: 'q1_thresholds',
      horizontal_overlap: 'q6_change_of_control',
      combined_horizontal_share: 'q7_procedure_type',
      vertical_relationship: 'q7_procedure_type',
      vertical_shares: 'q7_procedure_type',
      joint_venture: 'q3_jv',
      jv_activities: 'q7_procedure_type',
      sole_from_joint: 'q7_procedure_type',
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
        <h3>Spain Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your company's Spanish turnover and market position
              to determine if Spanish merger control applies. This assessment will help
              identify whether filing is required and which procedure applies.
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
                {outcome.id !== 'no_filing' && (
                  <div className="recommendation-section">
                    <h5>Important Notes</h5>
                    <p>Gun-jumping is prohibited - implementation before approval is not allowed. Penalties up to 5% of worldwide turnover. Foreign Investment Screening may also be required for non-EU investors in strategic sectors.</p>
                  </div>
                )}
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

export default SpainCaseAnalysis;
