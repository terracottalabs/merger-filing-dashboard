import React, { useState, useMemo, useCallback } from 'react';
import './DecisionTree.css';
import { initialNodes, initialEdges } from '../../data/euDecisionTree';

// User-friendly questions that collect data
// The system determines thresholds, not the user

// Helper to check if we need to ask alternative threshold questions
function needsAlternativeThresholds(data) {
  const ww = parseFloat(data.worldwide_turnover) || 0;
  const euParties = parseInt(data.eu_turnover_parties) || 0;

  // Primary thresholds: ww >= 5B AND euParties >= 2
  const primaryMet = ww >= 5000 && euParties >= 2;

  // If primary met, no need for alternative
  if (primaryMet) return false;

  // If ww < 2.5B, alternative thresholds cannot be met
  if (ww < 2500) return false;

  // Need to check alternative thresholds
  return true;
}

// Helper to check if alternative thresholds are met
function checkAlternativeThresholds(data) {
  const ww = parseFloat(data.worldwide_turnover) || 0;
  const threeStates = parseInt(data.three_states_count) || 0;
  const eachInStates = parseInt(data.each_in_three_states) || 0;
  const altEuParties = parseInt(data.alt_eu_wide_parties) || 0;

  return ww >= 2500 && threeStates >= 3 && eachInStates >= 2 && altEuParties >= 2;
}

const DATA_COLLECTION_FLOW = [
  {
    id: 'worldwide_turnover',
    question: 'What is the combined worldwide turnover of all parties?',
    explanation: 'Enter the total global turnover (net revenue) from the last financial year for all participating undertakings.',
    inputType: 'number',
    placeholder: 'e.g., 5000',
    unit: 'EUR millions',
    threshold: 5000, // EUR 5 billion
    altThreshold: 2500 // EUR 2.5 billion
  },
  {
    id: 'eu_turnover_parties',
    question: 'How many parties have EU-wide turnover exceeding EUR 250 million?',
    explanation: 'Count the number of undertakings with more than EUR 250 million turnover in the EU.',
    inputType: 'number',
    placeholder: 'e.g., 2',
    unit: 'parties',
    threshold: 2,
    condition: (data) => parseFloat(data.worldwide_turnover) >= 2500
  },
  // Alternative threshold questions - shown when primary thresholds are NOT met
  {
    id: 'three_states_count',
    question: 'In how many EU Member States do the parties have combined turnover exceeding EUR 100 million?',
    explanation: 'Count the number of Member States where the combined turnover exceeds EUR 100 million.',
    inputType: 'number',
    placeholder: 'e.g., 3',
    unit: 'Member States',
    condition: (data) => needsAlternativeThresholds(data)
  },
  {
    id: 'each_in_three_states',
    question: 'In those Member States, how many parties have turnover exceeding EUR 25 million in each state?',
    explanation: 'For the alternative threshold, at least 2 parties must exceed EUR 25M in the same 3+ Member States.',
    inputType: 'number',
    placeholder: 'e.g., 2',
    unit: 'parties',
    condition: (data) => needsAlternativeThresholds(data) && parseInt(data.three_states_count) >= 3
  },
  {
    id: 'alt_eu_wide_parties',
    question: 'How many parties have total EU-wide turnover exceeding EUR 100 million each?',
    explanation: 'For the alternative threshold, at least 2 parties must exceed EUR 100M EU-wide.',
    inputType: 'number',
    placeholder: 'e.g., 2',
    unit: 'parties',
    condition: (data) => needsAlternativeThresholds(data) && parseInt(data.each_in_three_states) >= 2
  },
  // 2/3 rule - asked when EU dimension is established
  {
    id: 'twothirds_same_state',
    question: 'Do the two largest parties each achieve more than 2/3 of their EU turnover in the same Member State?',
    explanation: 'This is the "2/3 rule" exception. If yes, there is NO EU dimension and you file with the national authority instead.',
    inputType: 'yes_no_unknown'
  },
  // Transaction type questions
  {
    id: 'transaction_type',
    question: 'What type of transaction is this?',
    explanation: 'Select the transaction type that best describes this deal.',
    inputType: 'choice',
    options: [
      { label: 'Merger', value: 'merger' },
      { label: 'Acquisition of control', value: 'acquisition' },
      { label: 'Joint Venture', value: 'jv' }
    ]
  },
  {
    id: 'change_of_control',
    question: 'Does this transaction result in a lasting change of control?',
    explanation: 'Control can arise from shares/voting rights, contractual rights, or de facto control.',
    inputType: 'yes_no_unknown',
    condition: (data) => data.transaction_type === 'acquisition'
  },
  {
    id: 'jv_full_function',
    question: 'Will the JV perform all functions of an autonomous economic entity?',
    explanation: 'Full-function test: dedicated management, sufficient resources, not dependent on parents for supplies/sales, operates on lasting basis.',
    inputType: 'yes_no_unknown',
    condition: (data) => data.transaction_type === 'jv'
  },
  {
    id: 'exemption_applies',
    question: 'Does this transaction fall within any exemption?',
    explanation: 'Exemptions: Financial institutions holding securities temporarily (max 1 year), office-holders in insolvency, holding companies, temporary change of control.',
    inputType: 'yes_no_unknown'
  }
];

// Outcome nodes
const OUTCOMES = {
  no_eu_dimension: {
    title: 'No EU Dimension',
    status: 'success',
    description: 'The transaction does not meet EU turnover thresholds.',
    recommendation: 'No EU filing required. Check national filing requirements in Member States where parties operate.'
  },
  national_filing: {
    title: 'File with National Authority',
    status: 'warning',
    description: 'The 2/3 rule applies - each party achieves >2/3 of EU turnover in the same Member State.',
    recommendation: 'File with that Member State\'s competition authority. You may request referral to Commission if notifiable in 3+ Member States.'
  },
  not_concentration: {
    title: 'Not a Concentration',
    status: 'success',
    description: 'No lasting change of control - not subject to EU merger control.',
    recommendation: 'Article 101/102 TFEU may still apply. Consider seeking legal advice.'
  },
  jv_not_concentration: {
    title: 'JV Not Full-Function',
    status: 'success',
    description: 'The joint venture is not full-function and not subject to EU merger control.',
    recommendation: 'The JV may be subject to Article 101 TFEU or national merger control rules.'
  },
  exempt: {
    title: 'Transaction Exempt',
    status: 'success',
    description: 'Transaction falls within an exemption.',
    recommendation: 'Ensure exemption conditions are strictly met. Financial institution exemption requires disposal within 1 year.'
  },
  full_form: {
    title: 'Full Form CO Required',
    status: 'warning',
    description: 'Standard notification procedure applies.',
    recommendation: 'Begin pre-notification contacts at least 2 weeks before filing. Prepare detailed market info, internal documents, and transaction documents.'
  }
};

// Calculate which path to take based on collected data
function calculatePath(data) {
  const ww = parseFloat(data.worldwide_turnover) || 0;
  const euParties = parseInt(data.eu_turnover_parties) || 0;

  // Check primary thresholds (Worldwide > 5B AND at least 2 parties > 250M EU)
  const primaryMet = ww >= 5000 && euParties >= 2;

  // Check alternative thresholds (only if primary not met and ww >= 2.5B)
  let altMet = false;
  if (!primaryMet && ww >= 2500) {
    // Only check if all alternative threshold data is available
    if (data.three_states_count !== undefined &&
        data.each_in_three_states !== undefined &&
        data.alt_eu_wide_parties !== undefined) {
      const threeStates = parseInt(data.three_states_count) || 0;
      const eachInStates = parseInt(data.each_in_three_states) || 0;
      const altEuParties = parseInt(data.alt_eu_wide_parties) || 0;
      altMet = threeStates >= 3 && eachInStates >= 2 && altEuParties >= 2;
    }
  }

  // Determine if we have enough info to decide EU dimension
  let euDimensionEstablished = false;

  if (primaryMet) {
    euDimensionEstablished = true;
  } else if (ww < 2500) {
    // Below minimum for any EU dimension
    return { outcome: 'no_eu_dimension', path: ['outcome_no_eu_filing'] };
  } else if (ww >= 2500 && euParties >= 0) {
    // Need to check if alternative thresholds are met
    // If we have all the data, determine; otherwise need more info
    if (data.three_states_count !== undefined &&
        data.each_in_three_states !== undefined &&
        data.alt_eu_wide_parties !== undefined) {
      if (altMet) {
        euDimensionEstablished = true;
      } else {
        // Alternative thresholds not met
        return { outcome: 'no_eu_dimension', path: ['outcome_no_eu_filing'] };
      }
    } else {
      // Need more data to determine alternative thresholds
      return null;
    }
  }

  // Check 2/3 rule (only if EU dimension is established)
  if (euDimensionEstablished && data.twothirds_same_state === true) {
    return { outcome: 'national_filing', path: ['outcome_national_filing'] };
  }

  // Check transaction type outcomes
  if (data.transaction_type === 'acquisition' && data.change_of_control === false) {
    return { outcome: 'not_concentration', path: ['outcome_no_concentration'] };
  }

  if (data.transaction_type === 'jv' && data.jv_full_function === false) {
    return { outcome: 'jv_not_concentration', path: ['outcome_jv_not_concentration'] };
  }

  // Check exemptions
  if (data.exemption_applies === true) {
    return { outcome: 'exempt', path: ['outcome_exempt'] };
  }

  // Default: Full Form CO required
  if (data.exemption_applies === false) {
    return { outcome: 'full_form', path: ['info_full_form'] };
  }

  // If we reach here, we need more data
  return null;
}

// Get next question based on current data
function getNextQuestion(data, currentIndex) {
  // Find the next question that should be asked
  for (let i = currentIndex + 1; i < DATA_COLLECTION_FLOW.length; i++) {
    const q = DATA_COLLECTION_FLOW[i];
    if (!q.condition || q.condition(data)) {
      return i;
    }
  }
  return null;
}

function EUCaseAnalysis({ activePath, setActivePath, nodes }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [data, setData] = useState({});
  const [showOutcome, setShowOutcome] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [inputValue, setInputValue] = useState('');

  const currentQuestion = DATA_COLLECTION_FLOW[currentQuestionIndex];
  const answeredQuestions = DATA_COLLECTION_FLOW.slice(0, currentQuestionIndex);

  // Update path for visualization
  React.useEffect(() => {
    if (!showOutcome && currentQuestion) {
      setActivePath(prev => {
        const nodeId = mapQuestionToNode(currentQuestion.id);
        if (prev.includes(nodeId)) {
          return prev.slice(0, prev.indexOf(nodeId) + 1);
        }
        return [...prev, nodeId];
      });
    }
  }, [currentQuestionIndex, showOutcome, setActivePath]);

  // Map data collection question to decision tree node
  function mapQuestionToNode(questionId) {
    const mapping = {
      worldwide_turnover: 'q1_primary_thresholds',
      eu_turnover_parties: 'q1_primary_thresholds',
      three_states_count: 'q2_alt_thresholds',
      each_in_three_states: 'q2_alt_thresholds',
      alt_eu_wide_parties: 'q2_alt_thresholds',
      twothirds_same_state: 'q2_twothirds_rule',
      transaction_type: 'q4_transaction_type',
      change_of_control: 'q4b_control_check',
      jv_full_function: 'q5_jv_full_function',
      exemption_applies: 'q6_exemptions'
    };
    return mapping[questionId] || 'start';
  }

  const handleStart = () => {
    setCurrentQuestionIndex(0);
    setData({});
    setShowOutcome(false);
    setOutcome(null);
    setInputValue('');
    setActivePath(['start']);
  };

  const handleNumberSubmit = () => {
    if (!inputValue || isNaN(inputValue)) return;

    const newData = { ...data, [currentQuestion.id]: parseFloat(inputValue) };
    setData(newData);
    setInputValue('');

    // Check if we can determine an outcome
    const result = calculatePath(newData);
    if (result) {
      setOutcome(OUTCOMES[result.outcome]);
      setShowOutcome(true);
      setActivePath(prev => [...prev, ...result.path]);
      return;
    }

    // Move to next question
    const nextIndex = getNextQuestion(newData, currentQuestionIndex);
    if (nextIndex !== null) {
      setCurrentQuestionIndex(nextIndex);
    } else {
      // Should have outcome by now
      setOutcome(OUTCOMES.full_form);
      setShowOutcome(true);
    }
  };

  const handleYesNo = (value) => {
    const newData = { ...data, [currentQuestion.id]: value };
    setData(newData);

    // Check if we can determine an outcome
    const result = calculatePath(newData);
    if (result) {
      setOutcome(OUTCOMES[result.outcome]);
      setShowOutcome(true);
      setActivePath(prev => [...prev, ...result.path]);
      return;
    }

    // Move to next question
    const nextIndex = getNextQuestion(newData, currentQuestionIndex);
    if (nextIndex !== null) {
      setCurrentQuestionIndex(nextIndex);
    } else {
      setOutcome(OUTCOMES.full_form);
      setShowOutcome(true);
    }
  };

  const handleChoice = (value) => {
    const newData = { ...data, [currentQuestion.id]: value };
    setData(newData);

    // Check if we can determine an outcome
    const result = calculatePath(newData);
    if (result) {
      setOutcome(OUTCOMES[result.outcome]);
      setShowOutcome(true);
      setActivePath(prev => [...prev, ...result.path]);
      return;
    }

    // Move to next question
    const nextIndex = getNextQuestion(newData, currentQuestionIndex);
    if (nextIndex !== null) {
      setCurrentQuestionIndex(nextIndex);
    }
  };

  const handleUnknown = () => {
    setOutcome({
      title: 'Cannot Determine - More Information Needed',
      status: 'warning',
      description: `We need to know the answer to "${currentQuestion.question}" to determine the correct path.`,
      recommendation: 'Please consult with legal counsel or gather more information before proceeding.'
    });
    setShowOutcome(true);
  };

  const handleBack = () => {
    if (showOutcome) {
      setShowOutcome(false);
      setOutcome(null);
      setActivePath(prev => prev.slice(0, -1));
      return;
    }

    if (currentQuestionIndex > 0) {
      const prevQuestion = DATA_COLLECTION_FLOW[currentQuestionIndex - 1];
      if (!prevQuestion.condition || prevQuestion.condition(data)) {
        const newData = { ...data };
        delete newData[currentQuestion.id];
        setData(newData);
        setCurrentQuestionIndex(currentQuestionIndex - 1);
      }
    }
  };

  const handleReset = () => {
    setCurrentQuestionIndex(0);
    setData({});
    setShowOutcome(false);
    setOutcome(null);
    setInputValue('');
    setActivePath([]);
  };

  // Progress calculation
  const progress = useMemo(() => {
    const total = DATA_COLLECTION_FLOW.length;
    return Math.min(Math.round((currentQuestionIndex / total) * 100), 95);
  }, [currentQuestionIndex]);

  // Format answer for display
  const formatAnswer = (questionId, value) => {
    if (value === true) return 'Yes';
    if (value === false) return 'No';
    const q = DATA_COLLECTION_FLOW.find(x => x.id === questionId);
    if (q?.inputType === 'number') return `${value} ${q.unit}`;
    if (q?.inputType === 'choice') {
      const opt = q.options.find(o => o.value === value);
      return opt?.label || value;
    }
    return value;
  };

  if (!currentQuestion) {
    return (
      <div className="case-analysis-panel">
        <div className="case-analysis-header">
          <h3>EU Case Analysis</h3>
        </div>
        <div className="case-analysis-content">
          <div className="case-analysis-intro">
            <p>Answer a few questions about your transaction to determine EU filing requirements.</p>
            <button className="case-analysis-start-btn" onClick={handleStart}>
              Start Analysis
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="case-analysis-panel">
      <div className="case-analysis-header">
        <h3>EU Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {/* Progress Bar */}
        {!showOutcome && (
          <div className="progress-bar-container">
            <div className="progress-bar-info">
              <span className="progress-label">Progress</span>
              <span className="progress-percentage">{progress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {/* Previous Answers Summary */}
        {answeredQuestions.length > 0 && (
          <div className="answers-summary">
            <div className="answers-summary-title">Information provided:</div>
            {answeredQuestions.map((q, idx) => (
              <div key={q.id} className="answer-item">
                <span className="answer-question">{q.question}</span>
                <span className="answer-value">{formatAnswer(q.id, data[q.id])}</span>
              </div>
            ))}
          </div>
        )}

        {/* Question or Outcome */}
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
        ) : (
          <div className="question-section">
            <div className="question-category">
              {currentQuestion.threshold ? 'Threshold Check' : 'Information Needed'}
            </div>
            <h4 className="question-title">{currentQuestion.question}</h4>

            {/* Show threshold info if applicable */}
            {currentQuestion.threshold && (
              <div className="thresholds-info">
                <div className="thresholds-title">Threshold:</div>
                <div className="threshold-item">
                  <span className="threshold-label">Required:</span>
                  <span className="threshold-value">
                    {currentQuestion.id === 'worldwide_turnover'
                      ? `> EUR ${currentQuestion.threshold} million (Primary) or > EUR ${currentQuestion.altThreshold} million (Alternative)`
                      : `> ${currentQuestion.threshold} ${currentQuestion.unit}`}
                  </span>
                </div>
              </div>
            )}

            <p className="question-explanation">{currentQuestion.explanation}</p>

            {/* Number Input */}
            {currentQuestion.inputType === 'number' && (
              <div className="number-input-container">
                <div className="number-input-wrapper">
                  <input
                    type="number"
                    className="number-input"
                    placeholder={currentQuestion.placeholder}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleNumberSubmit();
                    }}
                    min="0"
                  />
                  <span className="number-unit">{currentQuestion.unit}</span>
                </div>
                <div className="number-actions">
                  <button className="submit-number-btn" onClick={handleNumberSubmit}>
                    Continue
                  </button>
                  <button className="unknown-btn" onClick={handleUnknown}>
                    Unknown
                  </button>
                </div>
              </div>
            )}

            {/* Yes/No/Unknown */}
            {currentQuestion.inputType === 'yes_no_unknown' && (
              <div className="yes-no-unknown-buttons">
                <button className="yes-btn" onClick={() => handleYesNo(true)}>
                  Yes
                </button>
                <button className="no-btn" onClick={() => handleYesNo(false)}>
                  No
                </button>
                <button className="unknown-btn standalone" onClick={handleUnknown}>
                  Unknown
                </button>
              </div>
            )}

            {/* Choice */}
            {currentQuestion.inputType === 'choice' && (
              <div className="option-buttons">
                {currentQuestion.options?.map((option, index) => (
                  <button
                    key={index}
                    className="option-btn"
                    onClick={() => handleChoice(option.value)}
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
        )}
      </div>
    </div>
  );
}

export default EUCaseAnalysis;
