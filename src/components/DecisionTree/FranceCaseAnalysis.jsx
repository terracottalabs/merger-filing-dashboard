import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Company-specific questions (not legal questions)
const questionFlow = [
  {
    id: 'worldwide_turnover',
    category: 'Combined Worldwide Turnover',
    question: 'What is the combined worldwide turnover of all parties in the last financial year?',
    explanation: 'Add up the global turnover of all participating undertakings.',
    type: 'choice',
    options: [
      { label: 'More than EUR 150 million', value: 'above_150m' },
      { label: 'EUR 75 million to EUR 150 million', value: '75m_to_150m' },
      { label: 'Less than EUR 75 million', value: 'below_75m' },
    ],
  },
  {
    id: 'french_turnover',
    category: 'Individual French Turnover',
    question: 'How many parties have French turnover exceeding EUR 50 million each?',
    explanation: 'Count the number of undertakings with more than EUR 50 million turnover in France.',
    type: 'choice',
    options: [
      { label: 'At least 2 parties', value: 'two_or_more' },
      { label: 'Only 1 party', value: 'one_only' },
      { label: 'None', value: 'none' },
    ],
    condition: (answers) => answers.worldwide_turnover === 'above_150m',
  },
  {
    id: 'retail_sector',
    category: 'Sector Check',
    question: 'Does either party operate in the retail sector in France?',
    explanation: 'Retail businesses have lower filing thresholds.',
    type: 'yes_no',
    condition: (answers) =>
      answers.worldwide_turnover === '75m_to_150m' ||
      (answers.worldwide_turnover === 'above_150m' && answers.french_turnover !== 'two_or_more'),
  },
  {
    id: 'overseas_territories',
    category: 'Overseas Territories',
    question: 'Does either party operate in French overseas territories (e.g., French Guiana, Guadeloupe, Martinique, Réunion, Mayotte)?',
    explanation: 'Overseas territories have lower filing thresholds.',
    type: 'yes_no',
    condition: (answers) =>
      (answers.worldwide_turnover === '75m_to_150m' ||
        (answers.worldwide_turnover === 'above_150m' && answers.french_turnover !== 'two_or_more')) &&
      answers.retail_sector === false,
  },
  {
    id: 'special_sector_turnover',
    category: 'Special Sector Turnover',
    question: 'What is the combined worldwide turnover of the parties?',
    explanation: 'For retail or overseas territories, the threshold is EUR 75 million worldwide.',
    type: 'choice',
    options: [
      { label: 'More than EUR 75 million', value: 'above_75m' },
      { label: 'EUR 75 million or less', value: 'below_75m' },
    ],
    condition: (answers) => answers.retail_sector === true || answers.overseas_territories === true,
  },
  {
    id: 'special_sector_french',
    category: 'French Turnover (Special Sectors)',
    question: 'How many parties have French turnover exceeding EUR 15 million each (or EUR 5 million for retail in overseas territories)?',
    explanation: 'For retail/overseas sectors, at least 2 parties must exceed EUR 15M in France.',
    type: 'choice',
    options: [
      { label: 'At least 2 parties', value: 'two_or_more' },
      { label: 'Only 1 party', value: 'one_only' },
      { label: 'None', value: 'none' },
    ],
    condition: (answers) => answers.special_sector_turnover === 'above_75m',
  },
  {
    id: 'horizontal_overlap',
    category: 'Horizontal Overlap',
    question: 'Are the parties active on the same product/geographic markets in France?',
    explanation: 'Horizontal overlap means both parties supply/acquire the same goods/services in France.',
    type: 'yes_no',
    condition: (answers) => {
      const standardMet =
        answers.worldwide_turnover === 'above_150m' && answers.french_turnover === 'two_or_more';
      const specialMet =
        answers.special_sector_turnover === 'above_75m' &&
        answers.special_sector_french === 'two_or_more';
      return standardMet || specialMet;
    },
  },
  {
    id: 'combined_horizontal_share',
    category: 'Combined Market Share',
    question: 'What is the parties\' combined market share in overlapping French markets?',
    explanation: 'If no overlap, select "No overlap".',
    type: 'choice',
    options: [
      { label: 'No overlap', value: 'no_overlap' },
      { label: 'Less than 25%', value: 'below_25' },
      { label: '25-50% with increment less than 2%', value: '25_50_low_increment' },
      { label: 'More than 50%', value: 'above_50' },
    ],
    condition: (answers) => answers.horizontal_overlap === true,
  },
  {
    id: 'vertical_relationship',
    category: 'Vertical Relationship',
    question: 'Are the parties in a supplier-customer relationship in France?',
    explanation: 'Vertical relationship means one party is upstream/downstream of the other.',
    type: 'yes_no',
    condition: (answers) =>
      answers.horizontal_overlap === false ||
      answers.combined_horizontal_share === 'no_overlap' ||
      answers.combined_horizontal_share === 'below_25',
  },
  {
    id: 'vertical_shares',
    category: 'Vertical Market Shares',
    question: 'Does either party have more than 30% market share on any vertically connected markets?',
    explanation: 'The simplified procedure requires neither party to exceed 30% on vertically connected markets.',
    type: 'yes_no',
    condition: (answers) => answers.vertical_relationship === true,
  },
  {
    id: 'jv_transaction',
    category: 'Joint Venture',
    question: 'Is this a joint venture transaction?',
    explanation: 'Joint ventures are assessed differently - only full-function JVs constitute concentrations.',
    type: 'yes_no',
    condition: (answers) => {
      const standardMet =
        answers.worldwide_turnover === 'above_150m' && answers.french_turnover === 'two_or_more';
      const specialMet =
        answers.special_sector_turnover === 'above_75m' &&
        answers.special_sector_french === 'two_or_more';
      return standardMet || specialMet;
    },
  },
  {
    id: 'jv_france_activities',
    category: 'JV Activities in France',
    question: 'Will the JV have activities in France?',
    explanation: 'If the JV has no French activities, the simplified procedure may apply.',
    type: 'yes_no',
    condition: (answers) => answers.jv_transaction === true,
  },
  {
    id: 'jv_autonomous',
    category: 'JV Autonomy',
    question: 'Will the JV have dedicated management, resources, and operate independently from parents?',
    explanation: 'A "full-function" JV performs all functions of an autonomous economic entity on a lasting basis.',
    type: 'yes_no',
    condition: (answers) => answers.jv_france_activities === true,
  },
  {
    id: 'sole_from_joint',
    category: 'Sole from Joint Control',
    question: 'Is this an acquisition of sole control from joint control?',
    explanation: 'Acquiring sole control of an undertaking where you previously had joint control qualifies for simplified procedure.',
    type: 'yes_no',
    condition: (answers) =>
      answers.jv_transaction === false &&
      (answers.horizontal_overlap === false ||
        answers.combined_horizontal_share === 'no_overlap' ||
        answers.combined_horizontal_share === 'below_25' ||
        answers.combined_horizontal_share === '25_50_low_increment'),
  },
];

const outcomes = {
  eu_jurisdiction: {
    title: 'EU Merger Control Applies',
    description: 'Under the EU "one-stop shop" principle, French merger control rules do not apply.',
    recommendation: 'File with the European Commission, not the French Competition Authority (FCA). You may request referral to France if the merger affects competition in a distinct French market.',
    status: 'warning',
  },
  no_filing: {
    title: 'No French Filing Required',
    description: 'The transaction does not meet French turnover thresholds.',
    recommendation: 'No filing required with the FCA. Note: The FCA is considering introducing a call-in power for mergers below thresholds (public consultation opened January 2025).',
    status: 'success',
  },
  no_control: {
    title: 'No Filing Required',
    description: 'No change of control - transaction not subject to merger control.',
    recommendation: 'French merger control only applies to transactions resulting in a change of control on a lasting basis.',
    status: 'success',
  },
  jv_not_merger: {
    title: 'JV Not Subject to Merger Control',
    description: 'Non-full-function JVs are not caught by merger control.',
    recommendation: 'This JV does not meet the "full-function" test. Note: The transaction may still be subject to Article 101 TFEU / L.420-1 (anti-competitive agreements).',
    status: 'success',
  },
  simplified_procedure: {
    title: 'Simplified Procedure',
    description: 'Lighter filing requirements and faster review.',
    recommendation: 'Timeline: 15 working days (Phase I). Filing form: Online simplified form. Pre-notification: Not required (since July 2024). Fee: FREE. Language: French.',
    status: 'success',
  },
  full_procedure: {
    title: 'Full Notification Required',
    description: 'Standard procedure with comprehensive filing requirements.',
    recommendation: 'Timeline: 25 working days (Phase I). Pre-notification encouraged but optional. Fee: FREE. Language: French. Prepare transaction documents, accounts, annual reports, and financial data summary (3 years).',
    status: 'warning',
  },
};

function FranceCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_eu_jurisdiction']);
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
      setOutcome(outcomes.full_procedure);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const worldwide = currentAnswers.worldwide_turnover;
    const frenchTurnover = currentAnswers.french_turnover;
    const retailSector = currentAnswers.retail_sector;
    const overseasTerritories = currentAnswers.overseas_territories;
    const specialTurnover = currentAnswers.special_sector_turnover;
    const specialFrench = currentAnswers.special_sector_french;
    const horizontalOverlap = currentAnswers.horizontal_overlap;
    const combinedShare = currentAnswers.combined_horizontal_share;
    const verticalRel = currentAnswers.vertical_relationship;
    const verticalShares = currentAnswers.vertical_shares;
    const jvTransaction = currentAnswers.jv_transaction;
    const jvFranceActivities = currentAnswers.jv_france_activities;
    const jvAutonomous = currentAnswers.jv_autonomous;
    const soleFromJoint = currentAnswers.sole_from_joint;

    // Check if thresholds are met
    let standardMet = false;
    let specialMet = false;

    // Standard thresholds: worldwide > EUR 150M AND 2 parties > EUR 50M each in France
    if (worldwide === 'above_150m' && frenchTurnover === 'two_or_more') {
      standardMet = true;
    }

    // Special sector thresholds: retail or overseas territories
    if ((retailSector === true || overseasTerritories === true) && specialTurnover === 'above_75m' && specialFrench === 'two_or_more') {
      specialMet = true;
    }

    // No filing required
    if (!standardMet && !specialMet) {
      if (
        worldwide === 'below_75m' ||
        (worldwide === 'above_150m' && frenchTurnover !== 'two_or_more' && !specialMet) ||
        (worldwide === '75m_to_150m' && retailSector === false && overseasTerritories === false) ||
        (specialTurnover === 'below_75m')
      ) {
        return { ...outcomes.no_filing, id: 'no_filing' };
      }
    }

    // JV assessment
    if (jvTransaction === true) {
      if (jvFranceActivities === false) {
        return { ...outcomes.simplified_procedure, id: 'simplified_procedure' };
      }
      if (jvAutonomous === false) {
        return { ...outcomes.jv_not_merger, id: 'jv_not_merger' };
      }
    }

    // Determine procedure type based on overlaps
    if (standardMet || specialMet) {
      // Simplified criteria
      if (horizontalOverlap === false || combinedShare === 'no_overlap') {
        if (verticalRel === false || verticalShares === false) {
          return { ...outcomes.simplified_procedure, id: 'simplified_procedure' };
        }
      }
      if (combinedShare === 'below_25') {
        return { ...outcomes.simplified_procedure, id: 'simplified_procedure' };
      }
      if (combinedShare === '25_50_low_increment') {
        return { ...outcomes.simplified_procedure, id: 'simplified_procedure' };
      }
      if (soleFromJoint === true) {
        return { ...outcomes.simplified_procedure, id: 'simplified_procedure' };
      }
      if (combinedShare === 'above_50' || (verticalRel === true && verticalShares === true)) {
        return { ...outcomes.full_procedure, id: 'full_procedure' };
      }
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      eu_jurisdiction: 'outcome_eu_jurisdiction',
      no_filing: 'outcome_no_filing',
      no_control: 'outcome_no_control',
      jv_not_merger: 'outcome_jv_not_merger',
      simplified_procedure: 'info_simplified',
      full_procedure: 'info_full',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      worldwide_turnover: 'q1_eu_jurisdiction',
      french_turnover: 'q1_eu_jurisdiction',
      retail_sector: 'q2b_special_thresholds',
      overseas_territories: 'q2b_special_thresholds',
      special_sector_turnover: 'q2b_special_thresholds',
      special_sector_french: 'q2b_special_thresholds',
      horizontal_overlap: 'q3_transaction_type',
      combined_horizontal_share: 'q3_transaction_type',
      vertical_relationship: 'q3_transaction_type',
      vertical_shares: 'q3_transaction_type',
      jv_transaction: 'q4_jv_full_function',
      jv_france_activities: 'q4_jv_full_function',
      jv_autonomous: 'q4_jv_full_function',
      sole_from_joint: 'q5_simplified',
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
        <h3>France Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your company's French turnover and market position
              to determine if French merger control applies and which procedure to use.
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

export default FranceCaseAnalysis;
