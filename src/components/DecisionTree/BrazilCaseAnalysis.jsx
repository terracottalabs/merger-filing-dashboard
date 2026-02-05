import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'effects_test',
    category: 'Jurisdiction Test',
    question: 'Does the transaction produce or may produce effects in Brazil?',
    explanation: 'CADE only has jurisdiction over transactions that impact Brazilian markets. Check if there are sales, assets, operations, or market presence in Brazil.',
    type: 'yes_no',
  },
  {
    id: 'concentration_act',
    category: 'Transaction Type',
    question: 'Does the transaction qualify as a "concentration act"?',
    explanation: 'Concentration acts include: mergers, acquisitions of control (sole or joint), incorporations, associative agreements, consortia, or joint ventures. Minority shareholding acquisitions of 5%+ (competitors/vertical) or 20%+ (non-competitors) also qualify.',
    type: 'yes_no',
    condition: (answers) => answers.effects_test === true,
  },
  {
    id: 'first_threshold',
    category: 'Revenue Thresholds',
    question: 'Does any economic group have gross revenues in Brazil exceeding BRL 750 million?',
    explanation: 'Calculate gross revenues in Brazil for the fiscal year prior to the transaction for each economic group (including controlled entities).',
    type: 'yes_no',
    condition: (answers) => answers.concentration_act === true,
  },
  {
    id: 'second_threshold',
    category: 'Revenue Thresholds',
    question: 'Does any OTHER economic group have gross revenues in Brazil exceeding BRL 75 million?',
    explanation: 'This must be a DIFFERENT economic group from the one meeting the BRL 750M threshold. Calculate gross revenues in Brazil.',
    type: 'yes_no',
    condition: (answers) => answers.first_threshold === true,
  },
  {
    id: 'procedure_type',
    category: 'Procedure Type',
    question: 'Which review procedure is most appropriate?',
    explanation: 'Fast-Track: Simple transactions without competition concerns, no horizontal overlaps, combined market share <20%. Ordinary: Complex transactions with potential competition concerns or horizontal overlaps.',
    type: 'choice',
    options: [
      { label: 'Fast-Track (Summary Procedure)', value: 'fast_track' },
      { label: 'Ordinary Procedure', value: 'ordinary' },
    ],
    condition: (answers) =>
      answers.effects_test === true &&
      answers.concentration_act === true &&
      answers.first_threshold === true &&
      answers.second_threshold === true,
  },
];

const outcomes = {
  no_jurisdiction: {
    title: 'No CADE Jurisdiction',
    description: 'CADE has no jurisdiction over transactions with no effects in Brazil.',
    recommendation: 'The transaction does not produce effects in Brazil. Brazilian merger control does not apply. Consider other jurisdictions where the transaction may have effects.',
    status: 'success',
  },
  not_concentration: {
    title: 'Not a Concentration Act',
    description: 'The transaction does not qualify as a concentration act under Brazilian law.',
    recommendation: 'Only concentration acts as defined in Article 90 of Law 12,529/2011 are subject to merger control. Note: Other antitrust provisions may still apply.',
    status: 'success',
  },
  no_filing: {
    title: 'No Filing Required',
    description: 'Revenue thresholds not met - mandatory filing not required.',
    recommendation: 'The transaction does not meet the double turnover test (BRL 750M + BRL 75M). However, CADE has call-in power and may require notification within one year of closing if competition concerns arise.',
    status: 'success',
  },
  mandatory_fast_track: {
    title: 'Mandatory Filing - Fast-Track',
    description: 'Transaction must be notified to CADE before implementation. Fast-track procedure applies.',
    recommendation: 'File with CADE using the standard notification form. Timeline: Up to 30 days. No filing fees. Language: Portuguese (recommended). Ensure gun-jumping compliance - do not implement before clearance.',
    status: 'warning',
  },
  mandatory_ordinary: {
    title: 'Mandatory Filing - Ordinary Procedure',
    description: 'Transaction must be notified to CADE before implementation. Ordinary procedure applies.',
    recommendation: 'File with CADE using the standard notification form. Timeline: Up to 240 days (extendable to max 330 days). No filing fees. Language: Portuguese (recommended). Prepare for potential extended review and possible remedies.',
    status: 'error',
  },
};

function BrazilCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_effects_test']);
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
      setOutcome(outcomes.mandatory_ordinary);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.effects_test === false) {
      return { ...outcomes.no_jurisdiction, id: 'no_jurisdiction' };
    }

    if (currentAnswers.concentration_act === false) {
      return { ...outcomes.not_concentration, id: 'not_concentration' };
    }

    if (
      currentAnswers.first_threshold === false ||
      currentAnswers.second_threshold === false
    ) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    if (
      currentAnswers.effects_test === true &&
      currentAnswers.concentration_act === true &&
      currentAnswers.first_threshold === true &&
      currentAnswers.second_threshold === true
    ) {
      if (currentAnswers.procedure_type === 'fast_track') {
        return { ...outcomes.mandatory_fast_track, id: 'mandatory_fast_track' };
      }
      if (currentAnswers.procedure_type === 'ordinary') {
        return { ...outcomes.mandatory_ordinary, id: 'mandatory_ordinary' };
      }
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_jurisdiction: 'outcome_no_jurisdiction',
      not_concentration: 'outcome_not_concentration',
      no_filing: 'outcome_no_filing',
      mandatory_fast_track: 'outcome_mandatory_filing',
      mandatory_ordinary: 'outcome_mandatory_filing',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      effects_test: 'q1_effects_test',
      concentration_act: 'q2_concentration_act',
      first_threshold: 'q3a_first_threshold',
      second_threshold: 'q3b_second_threshold',
      procedure_type: 'q4_procedure_type',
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
        <h3>Brazil Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Brazilian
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

export default BrazilCaseAnalysis;
