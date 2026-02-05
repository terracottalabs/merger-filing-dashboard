import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'eu_thresholds',
    category: 'EU Jurisdiction Check',
    question: 'Does the transaction meet EU merger thresholds?',
    explanation: 'If EU thresholds are met, Belgian rules do NOT apply (one-stop shop principle). EU thresholds: Combined worldwide > EUR 5B AND each of 2 parties > EUR 250M EU-wide; OR Combined > EUR 2.5B with specific 3+ Member State requirements.',
    type: 'yes_no',
  },
  {
    id: 'belgium_combined',
    category: 'Standard Thresholds',
    question: 'Does the combined turnover in Belgium of all parties exceed EUR 100 million?',
    explanation: 'Add up the Belgium-specific turnover of all parties to the transaction.',
    type: 'yes_no',
    condition: (answers) => answers.eu_thresholds === false,
  },
  {
    id: 'belgium_individual',
    category: 'Standard Thresholds',
    question: 'Do at least 2 parties each have Belgian turnover exceeding EUR 40 million?',
    explanation: 'Check the Belgium-specific revenue for each party individually. At least 2 parties must exceed EUR 40M each.',
    type: 'yes_no',
    condition: (answers) => answers.belgium_combined === true,
  },
  {
    id: 'hospital_sector',
    category: 'Special Sector Thresholds',
    question: 'Is this a hospital merger?',
    explanation: 'Hospital mergers have higher thresholds (EUR 900M combined, EUR 250M individual) but are generally exempted under the Act of 28 March 2024.',
    type: 'yes_no',
    condition: (answers) =>
      answers.eu_thresholds === false &&
      (answers.belgium_combined === false || answers.belgium_individual === false),
  },
  {
    id: 'hospital_thresholds_met',
    category: 'Special Sector Thresholds',
    question: 'Do the hospital merger thresholds apply?',
    explanation: 'Hospital thresholds: Combined Belgium turnover > EUR 900M AND at least 2 hospitals each > EUR 250M in Belgium.',
    type: 'yes_no',
    condition: (answers) => answers.hospital_sector === true,
  },
  {
    id: 'transaction_type',
    category: 'Transaction Type',
    question: 'What type of transaction is this?',
    explanation: 'Belgian merger control applies to amalgamations, acquisitions of control, and full-function JVs.',
    type: 'choice',
    options: [
      { label: 'Merger/amalgamation of undertakings', value: 'merger' },
      { label: 'Acquisition of control', value: 'acquisition' },
      { label: 'Creation of a joint venture', value: 'jv' },
    ],
    condition: (answers) => {
      const standardMet =
        answers.belgium_combined === true && answers.belgium_individual === true;
      const hospitalMet =
        answers.hospital_sector === true && answers.hospital_thresholds_met === true;
      return standardMet || hospitalMet;
    },
  },
  {
    id: 'minority_control',
    category: 'Control Assessment',
    question: 'Does the minority stake confer de facto control?',
    explanation: 'Control can arise through board seats, veto rights, or dispersed shareholding even without majority ownership.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'acquisition',
  },
  {
    id: 'jv_full_function',
    category: 'Joint Venture Assessment',
    question: 'Is the joint venture "full-function"?',
    explanation: 'A full-function JV performs all functions of an autonomous economic entity on a lasting basis with sufficient resources and market presence.',
    type: 'yes_no',
    condition: (answers) => answers.transaction_type === 'jv',
  },
  {
    id: 'simplified_procedure',
    category: 'Procedure Type',
    question: 'Does the simplified procedure apply?',
    explanation: 'Simplified procedure (15 working days) applies when: JVs have negligible Belgium activities (<EUR 40M); Parties not on same/vertically related markets; Combined share < 25%; Sole control where acquirer had joint control; Horizontal overlap with combined share <50% and HHI delta <150. Applies to >80% of Belgian notifications.',
    type: 'yes_no',
    condition: (answers) => {
      if (answers.minority_control === false) return false;
      if (answers.jv_full_function === false) return false;
      return true;
    },
  },
];

const outcomes = {
  eu_jurisdiction: {
    title: 'EU Merger Control Applies',
    description: 'Under the EU "one-stop shop" principle, Belgian merger control rules do not apply.',
    recommendation: 'File with the European Commission, not the Belgian Competition Authority (BCA). You may request referral to Belgium if the merger affects competition in a distinct Belgian market.',
    status: 'warning',
  },
  no_filing: {
    title: 'No Belgian Filing Required',
    description: 'The transaction does not meet Belgian turnover thresholds.',
    recommendation: 'No filing required with the BCA. Note: The BCA has call-in powers for transactions below thresholds that may affect competition.',
    status: 'success',
  },
  no_control: {
    title: 'No Filing Required',
    description: 'No change of control - transaction not subject to merger control.',
    recommendation: 'Belgian merger control only applies to transactions resulting in a change of control on a lasting basis.',
    status: 'success',
  },
  jv_not_merger: {
    title: 'JV Not Subject to Merger Control',
    description: 'Non-full-function JVs are not caught by merger control.',
    recommendation: 'This JV does not meet the "full-function" test. Note: The transaction may still be subject to Article 101 TFEU / Belgian Competition Act (anti-competitive agreements).',
    status: 'success',
  },
  simplified_procedure: {
    title: 'Simplified Procedure',
    description: 'Faster review with lighter filing requirements.',
    recommendation: 'Timeline: 15 working days (Phase I). Filing form: Form CONC C/C-V/S (simplified). Filing fee: EUR 17,450. Language: Dutch, French, or German.',
    status: 'success',
  },
  standard_procedure: {
    title: 'Standard Notification Required',
    description: 'Standard procedure with comprehensive filing requirements.',
    recommendation: 'Timeline: 40 working days (Phase I), extendable to 55 with commitments. Filing fee: EUR 52,350. Language: Dutch, French, or German. Prepare transaction documents, accounts, annual reports, and financial data summary (3 years).',
    status: 'warning',
  },
};

function BelgiumCaseAnalysis({ activePath, setActivePath, nodes }) {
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
      setOutcome(outcomes.standard_procedure);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.eu_thresholds === true) {
      return { ...outcomes.eu_jurisdiction, id: 'eu_jurisdiction' };
    }

    const standardMet =
      currentAnswers.belgium_combined === true &&
      currentAnswers.belgium_individual === true;
    const hospitalMet =
      currentAnswers.hospital_sector === true &&
      currentAnswers.hospital_thresholds_met === true;

    if (
      currentAnswers.eu_thresholds === false &&
      !standardMet &&
      !hospitalMet &&
      (currentAnswers.hospital_sector === false || currentAnswers.hospital_thresholds_met === false)
    ) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    if (currentAnswers.minority_control === false && currentAnswers.transaction_type === 'acquisition') {
      return { ...outcomes.no_control, id: 'no_control' };
    }

    if (currentAnswers.jv_full_function === false && currentAnswers.transaction_type === 'jv') {
      return { ...outcomes.jv_not_merger, id: 'jv_not_merger' };
    }

    if (currentAnswers.simplified_procedure === true) {
      return { ...outcomes.simplified_procedure, id: 'simplified_procedure' };
    }
    if (currentAnswers.simplified_procedure === false) {
      return { ...outcomes.standard_procedure, id: 'standard_procedure' };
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
      standard_procedure: 'info_standard',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      eu_thresholds: 'q1_eu_jurisdiction',
      belgium_combined: 'q2_standard_thresholds',
      belgium_individual: 'q2_standard_thresholds',
      hospital_sector: 'q2b_hospital_thresholds',
      hospital_thresholds_met: 'q2b_hospital_thresholds',
      transaction_type: 'q3_transaction_type',
      minority_control: 'q3b_minority',
      jv_full_function: 'q4_jv_full_function',
      simplified_procedure: 'q5_simplified',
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
        <h3>Belgium Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Belgian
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

export default BelgiumCaseAnalysis;
