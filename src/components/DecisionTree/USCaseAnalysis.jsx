import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'transaction_value',
    category: 'Size-of-Transaction Test',
    question: 'Is the transaction value greater than USD 126.4 million?',
    explanation: 'Transaction value includes voting securities acquired, non-corporate interests (LLC, partnership), and assets including exclusive licenses.',
    type: 'yes_no',
  },
  {
    id: 'transaction_size_range',
    category: 'Transaction Size',
    question: 'What is the transaction value range?',
    explanation: 'This determines if the Size-of-Person test is required.',
    type: 'choice',
    options: [
      { label: 'USD 126.4M - 505.8M', value: 'mid' },
      { label: 'Greater than USD 505.8M', value: 'large' },
    ],
    condition: (answers) => answers.transaction_value === true,
  },
  {
    id: 'size_of_person',
    category: 'Size-of-Person Test',
    question: 'Does the Size-of-Person test pass?',
    explanation: 'One person must have sales/assets ≥ USD 12.7M, AND the other must have sales/assets ≥ USD 127M.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_size_range === 'mid',
  },
  {
    id: 'exemptions',
    category: 'Exemptions',
    question: 'Do any HSR exemptions apply?',
    explanation: 'Common exemptions: Foreign-to-foreign (with limits); Acquisition for investment (<10%, no intent to influence); Ordinary course acquisitions; Stock dividends/splits; Intra-company transactions.',
    type: 'yes_no',
    condition: (answers) => {
      if (answers.transaction_size_range === 'mid' && answers.size_of_person === false) return false;
      return answers.transaction_value === true;
    },
  },
  {
    id: 'transaction_type',
    category: 'Transaction Type',
    question: 'What type of acquisition is this?',
    explanation: 'HSR applies to voting securities, non-corporate interests, and assets. Minority acquisitions of corporations are reportable without control.',
    type: 'choice',
    options: [
      { label: 'Voting securities of a corporation', value: 'voting_securities' },
      { label: 'Non-corporate interests (LLC, LP)', value: 'non_corporate' },
      { label: 'Assets', value: 'assets' },
    ],
    condition: (answers) => answers.exemptions === false,
  },
  {
    id: 'control_non_corporate',
    category: 'Control Assessment',
    question: 'Does the transaction result in control of the non-corporate entity?',
    explanation: 'For non-corporate entities, control = right to 50%+ of profits OR right to 50%+ of assets on dissolution.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'non_corporate',
  },
  {
    id: 'cfius_required',
    category: 'CFIUS Review',
    question: 'Could CFIUS review apply to this transaction?',
    explanation: 'CFIUS reviews foreign investments for national security concerns. Mandatory filing for: critical technology TID US businesses; foreign government acquiring 49%+ when foreign person gets 25%+.',
    type: 'yes_no',
    condition: (answers) => {
      if (answers.transaction_type === 'non_corporate' && answers.control_non_corporate === false) return false;
      return answers.exemptions === false;
    },
  },
];

const outcomes = {
  no_filing: {
    title: 'No HSR Filing Required',
    description: 'Transaction value is below the HSR Size-of-Transaction threshold.',
    recommendation: 'The transaction is below USD 126.4 million. Note: The FTC and DOJ may still investigate any transaction under Section 7 of the Clayton Act, even if HSR notification is not required.',
    status: 'success',
  },
  no_filing_size_person: {
    title: 'No HSR Filing Required',
    description: 'Size-of-Person test not met.',
    recommendation: 'Neither party meets the required Size-of-Person thresholds (one party ≥ USD 12.7M and other ≥ USD 127M). Note: The FTC and DOJ may still investigate under Section 7 of the Clayton Act.',
    status: 'success',
  },
  exempt: {
    title: 'Exempt from HSR Filing',
    description: 'Transaction meets an HSR exemption.',
    recommendation: 'An applicable exemption removes the HSR filing obligation. Ensure the exemption conditions are strictly met. The Agencies may still investigate under Section 7 of the Clayton Act.',
    status: 'success',
  },
  no_control: {
    title: 'No HSR Filing Required',
    description: 'No control acquired for non-corporate entity.',
    recommendation: 'For non-corporate entities, HSR only applies to acquisitions of control. Consider if other antitrust laws apply.',
    status: 'success',
  },
  cfius_mandatory: {
    title: 'CFIUS Mandatory Filing Required',
    description: 'Certain transactions require mandatory CFIUS filing.',
    recommendation: 'CFIUS filing fees range from $0 (for transactions <$500K) up to $300,000 (for transactions ≥$750M). File through the online CFIUS system. This is separate from and in addition to any HSR filing requirement.',
    status: 'error',
  },
  hsr_filing_required: {
    title: 'HSR Filing Required',
    description: 'Both parties must file HSR notification forms and wait for clearance.',
    recommendation: 'HSR filing fees based on transaction value: $30,000 (>$126.4M), $105,000 (>$179.4M), $265,000 (>$555.5M), $425,000 (>$1.111B), $850,000 (>$2.222B), $2.39M (≥$5.555B). Both parties must file. Wait 30 days (15 for cash tender offers) before closing.',
    status: 'error',
  },
};

function USCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_size_of_transaction']);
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
      setOutcome(outcomes.hsr_filing_required);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.transaction_value === false) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    if (currentAnswers.transaction_size_range === 'mid' && currentAnswers.size_of_person === false) {
      return { ...outcomes.no_filing_size_person, id: 'no_filing_size_person' };
    }

    if (currentAnswers.exemptions === true) {
      return { ...outcomes.exempt, id: 'exempt' };
    }

    if (currentAnswers.transaction_type === 'non_corporate' && currentAnswers.control_non_corporate === false) {
      return { ...outcomes.no_control, id: 'no_control' };
    }

    if (currentAnswers.cfius_required === true) {
      return { ...outcomes.cfius_mandatory, id: 'cfius_mandatory' };
    }

    if (
      currentAnswers.exemptions === false &&
      currentAnswers.cfius_required === false &&
      (currentAnswers.transaction_type !== 'non_corporate' || currentAnswers.control_non_corporate === true)
    ) {
      return { ...outcomes.hsr_filing_required, id: 'hsr_filing_required' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_filing',
      no_filing_size_person: 'outcome_no_filing_size_person',
      exempt: 'outcome_exempt',
      no_control: 'outcome_no_filing',
      cfius_mandatory: 'info_cfius_mandatory',
      hsr_filing_required: 'q7_filing_required',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      transaction_value: 'q1_size_of_transaction',
      transaction_size_range: 'q2_size_of_person',
      size_of_person: 'q2a_meets_size_of_person',
      exemptions: 'q3_exemptions',
      transaction_type: 'q4_transaction_type',
      control_non_corporate: 'q5_control_check',
      cfius_required: 'q6_cfius',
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
        <h3>US HSR Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if HSR
              premerger notification is required under US federal antitrust law.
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~6'}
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

export default USCaseAnalysis;
