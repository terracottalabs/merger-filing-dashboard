import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

// Company-specific questions (not legal questions)
const questionFlow = [
  {
    id: 'carrier_license',
    category: 'Carrier License',
    question: 'Does any party to the transaction hold a Carrier License in Hong Kong?',
    explanation: 'Carrier Licenses are held by telecommunications network operators (e.g., mobile network operators, fixed network operators).',
    type: 'yes_no',
  },
  {
    id: 'controls_carrier',
    category: 'Indirect Control',
    question: 'Does any party directly or indirectly control a company that holds a Carrier License in Hong Kong?',
    explanation: 'Control means having decisive influence over strategic decisions such as budget, business plan, or senior management appointments.',
    type: 'yes_no',
    condition: (answers) => answers.carrier_license === false,
  },
  {
    id: 'voting_rights',
    category: 'Voting Rights Acquisition',
    question: 'What percentage of voting rights will the acquirer hold after the transaction?',
    explanation: 'The Mandatory General Offer (MGO) threshold is triggered at 30% of voting rights.',
    type: 'choice',
    options: [
      { label: '30% or more', value: '30_or_more' },
      { label: 'Between 30-50% and acquiring more than 2% in any 12-month period', value: '30_50_increase' },
      { label: 'Less than 30%', value: 'below_30' },
    ],
    condition: (answers) => answers.carrier_license === true || answers.controls_carrier === true,
  },
  {
    id: 'carrier_change',
    category: 'Carrier License Impact',
    question: 'Will the transaction result in a change to the ownership or control structure of a Carrier License holder?',
    explanation: 'This includes any change to shareholding, board composition, or voting rights of a Carrier License holder.',
    type: 'yes_no',
    condition: (answers) => answers.voting_rights === '30_or_more' || answers.voting_rights === '30_50_increase',
  },
  {
    id: 'market_overlap',
    category: 'Market Overlap',
    question: 'Are the parties active in the same relevant market in Hong Kong?',
    explanation: 'Consider whether both parties supply/acquire the same goods or services in Hong Kong.',
    type: 'yes_no',
    condition: (answers) =>
      answers.voting_rights === 'below_30' ||
      (answers.voting_rights === '30_or_more' && answers.carrier_change === false) ||
      (answers.voting_rights === '30_50_increase' && answers.carrier_change === false),
  },
  {
    id: 'combined_market_share',
    category: 'Combined Market Share',
    question: 'What is the parties\' combined market share in overlapping Hong Kong markets?',
    explanation: 'If no overlap, select "No overlap". This helps determine if safe harbor applies.',
    type: 'choice',
    options: [
      { label: 'No overlap', value: 'no_overlap' },
      { label: 'CR4 < 75% AND combined share < 40%', value: 'cr4_low' },
      { label: 'CR4 >= 75% AND combined share < 15%', value: 'cr4_high' },
      { label: 'Post-merger HHI < 1,000', value: 'hhi_low' },
      { label: 'HHI 1,000-1,800 with delta < 100', value: 'hhi_moderate' },
      { label: 'HHI > 1,800 with delta < 50', value: 'hhi_high_low_delta' },
      { label: 'None of the above (higher concentration)', value: 'high_concentration' },
    ],
    condition: (answers) => answers.market_overlap === true,
  },
  {
    id: 'jv_transaction',
    category: 'Joint Venture',
    question: 'Is this a joint venture transaction?',
    explanation: 'Joint ventures are assessed differently - only autonomous JVs are subject to the Merger Rule.',
    type: 'yes_no',
    condition: (answers) => {
      const hasCarrier = answers.carrier_license === true || answers.controls_carrier === true;
      const mgoNotTriggering =
        answers.voting_rights === 'below_30' ||
        (answers.carrier_change === false);
      return hasCarrier && mgoNotTriggering;
    },
  },
  {
    id: 'jv_management',
    category: 'JV Management',
    question: 'Will the JV have its own dedicated management team?',
    explanation: 'An autonomous JV must have dedicated management, not just parent company employees.',
    type: 'yes_no',
    condition: (answers) => answers.jv_transaction === true,
  },
  {
    id: 'jv_resources',
    category: 'JV Resources',
    question: 'Will the JV have sufficient resources (finance, staff, assets) to operate independently?',
    explanation: 'An autonomous JV needs its own resources and cannot be dependent on parents for all supplies/sales.',
    type: 'yes_no',
    condition: (answers) => answers.jv_management === true,
  },
  {
    id: 'jv_duration',
    category: 'JV Duration',
    question: 'Is the JV intended to operate for a sufficiently long period (typically 8-10+ years)?',
    explanation: 'Short-term arrangements or project-based vehicles are not considered "on a lasting basis".',
    type: 'yes_no',
    condition: (answers) => answers.jv_resources === true,
  },
];

const outcomes = {
  not_applicable: {
    title: 'Merger Rule Does NOT Apply',
    description: 'Hong Kong merger control only applies to transactions involving Carrier License holders.',
    recommendation: 'No filing is required under the Competition Ordinance. However, consider foreign investment restrictions for broadcasting licenses and other regulatory approvals that may still apply.',
    status: 'success',
  },
  mandatory_filing: {
    title: 'MANDATORY Filing Required',
    description: 'Must obtain prior formal consent from Communications Authority BEFORE triggering MGO.',
    recommendation: 'This is the ONLY circumstance where merger filing is mandatory in Hong Kong. Failure to obtain consent may result in public apology, public censure, or requirements not to act or implement the merger. Contact the Communications Authority immediately.',
    status: 'error',
  },
  jv_not_merger: {
    title: 'JV Not a Merger',
    description: 'Non-autonomous JVs are not caught by the Merger Rule.',
    recommendation: 'This JV only performs a specific function within the parent companies\' activities without market presence. Note: The First Conduct Rule (anticompetitive agreements) may still apply.',
    status: 'success',
  },
  safe_harbor: {
    title: 'Within Safe Harbor',
    description: 'Competition Authority unlikely to investigate.',
    recommendation: 'The merger falls within safe harbor thresholds (CR4 or HHI tests), indicating it is unlikely to substantially lessen competition. However, the Competition Authority retains discretion to investigate in "appropriate circumstances". Voluntary filing is still an option for legal certainty.',
    status: 'success',
  },
  voluntary_informal: {
    title: 'Voluntary Filing - Informal Advice Route',
    description: 'Free, confidential, non-binding advice from the Competition Authority.',
    recommendation: 'Fee: FREE. Binding: No (non-binding, confidential). Form: No prescribed form. Documents: Heads of agreement / term sheet / SPA. Timeline: No fixed timeline. The Competition Authority will advise whether the merger is likely to raise concerns under the Merger Rule.',
    status: 'warning',
  },
  voluntary_decision: {
    title: 'Voluntary Filing - Decision Route',
    description: 'Formal binding decision for legal certainty.',
    recommendation: 'Fee: HKD 500,000 (capped for Communications Authority). Binding: Yes (provides immunity if favorable). Form: Form M required. Process: Public notice with 30-day comment period. A favorable Decision provides immunity from Competition Authority action.',
    status: 'warning',
  },
};

function HongKongCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_carrier_license']);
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
      setOutcome(outcomes.voluntary_informal);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    const carrierLicense = currentAnswers.carrier_license;
    const controlsCarrier = currentAnswers.controls_carrier;
    const votingRights = currentAnswers.voting_rights;
    const carrierChange = currentAnswers.carrier_change;
    const marketOverlap = currentAnswers.market_overlap;
    const combinedShare = currentAnswers.combined_market_share;
    const jvTransaction = currentAnswers.jv_transaction;
    const jvManagement = currentAnswers.jv_management;
    const jvResources = currentAnswers.jv_resources;
    const jvDuration = currentAnswers.jv_duration;

    // Not applicable - no carrier license involved
    if (carrierLicense === false && controlsCarrier === false) {
      return { ...outcomes.not_applicable, id: 'not_applicable' };
    }

    // Mandatory filing - MGO triggering with carrier change
    if (
      (votingRights === '30_or_more' || votingRights === '30_50_increase') &&
      carrierChange === true
    ) {
      return { ...outcomes.mandatory_filing, id: 'mandatory_filing' };
    }

    // JV not autonomous
    if (jvTransaction === true) {
      if (jvManagement === false || jvResources === false || jvDuration === false) {
        return { ...outcomes.jv_not_merger, id: 'jv_not_merger' };
      }
    }

    // Safe harbor check
    if (marketOverlap === false || combinedShare === 'no_overlap') {
      return { ...outcomes.safe_harbor, id: 'safe_harbor' };
    }

    const safeHarborShares = [
      'cr4_low',
      'cr4_high',
      'hhi_low',
      'hhi_moderate',
      'hhi_high_low_delta',
    ];
    if (safeHarborShares.includes(combinedShare)) {
      return { ...outcomes.safe_harbor, id: 'safe_harbor' };
    }

    if (combinedShare === 'high_concentration') {
      // Return null to continue to voluntary filing choice
      return null;
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      not_applicable: 'outcome_not_applicable',
      mandatory_filing: 'outcome_mandatory_filing',
      jv_not_merger: 'outcome_jv_not_merger',
      safe_harbor: 'outcome_safe_harbor',
      voluntary_informal: 'info_informal_advice',
      voluntary_decision: 'info_decision_route',
    };
    return mapping[outcomeId] || 'outcome_not_applicable';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      carrier_license: 'q1_carrier_license',
      controls_carrier: 'q1a_indirect_control',
      voting_rights: 'q4_mgo',
      carrier_change: 'q4a_mgo_carrier_change',
      market_overlap: 'q2_transaction_type',
      combined_market_share: 'q5_safe_harbor',
      jv_transaction: 'q3_is_jv',
      jv_management: 'q3a_jv_autonomous',
      jv_resources: 'q3a_jv_autonomous',
      jv_duration: 'q3a_jv_autonomous',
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
        <h3>Hong Kong Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your company's telecommunications licenses and transaction
              structure to determine if Hong Kong's Merger Rule applies.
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

export default HongKongCaseAnalysis;
