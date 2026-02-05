import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'threshold_type',
    category: 'Threshold Type',
    question: 'Which threshold applies to your transaction?',
    explanation: 'Swiss merger control has turnover thresholds and a dominance threshold alternative.',
    type: 'choice',
    options: [
      { label: 'Turnover Thresholds', value: 'turnover' },
      { label: 'Dominance Threshold', value: 'dominance' },
    ],
  },
  {
    id: 'combined_worldwide',
    category: 'Combined Turnover',
    question: 'Is combined worldwide >CHF 2 billion OR Swiss >CHF 500 million?',
    explanation: 'First part of turnover test - combined total.',
    type: 'yes_no',
    condition: (answers) => answers.threshold_type === 'turnover',
  },
  {
    id: 'individual_swiss',
    category: 'Individual Swiss Turnover',
    question: 'Do at least 2 parties each have >CHF 100 million in Switzerland?',
    explanation: 'Second part of turnover test - both combined and individual tests must be met.',
    type: 'yes_no',
    condition: (answers) =>
      answers.threshold_type === 'turnover' && answers.combined_worldwide === true,
  },
  {
    id: 'dominance_check',
    category: 'Dominance Threshold',
    question: 'Is one party dominant in a Swiss market per final ComCo decision?',
    explanation: 'Alternative threshold: one party dominant in Swiss market (final ComCo decision) AND merger concerns that/adjacent/upstream/downstream market.',
    type: 'yes_no',
    condition: (answers) => answers.threshold_type === 'dominance',
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control = ability to exercise decisive influence. Full-function JV test applies for joint ventures.',
    type: 'yes_no',
    condition: (answers) => {
      if (answers.threshold_type === 'turnover') {
        return answers.individual_swiss === true;
      }
      return answers.dominance_check === true;
    },
  },
  {
    id: 'foreign_investment',
    category: 'Foreign Investment Screening',
    question: 'Is foreign investment screening (FDFA) required?',
    explanation: 'Non-EU/EFTA investors may need FDI authorization for strategic sectors.',
    type: 'yes_no',
    condition: (answers) => answers.change_of_control === true,
  },
];

const outcomes = {
  no_filing: {
    title: 'No Filing Required',
    description: 'Swiss merger control thresholds not met.',
    recommendation: 'No mandatory filing required. Note: Switzerland does not have a voluntary filing option, but parties may request guidance from ComCo\'s Secretariat if unclear whether thresholds are met.',
    status: 'success',
  },
  filing_required: {
    title: 'Filing Required with ComCo',
    description: 'Mandatory notification to Competition Commission.',
    recommendation: 'File notification with ComCo Secretariat. Pre-notification highly recommended (2-3 weeks). Completeness check: 10 calendar days. Phase I: 1 month. Language: German, French, or Italian. Estimated fees: CHF 20,000-25,000 for Phase I. Gun-jumping is prohibited - implementation before approval is void and may result in fines up to CHF 1 million.',
    status: 'warning',
  },
};

function SwitzerlandCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_threshold_type']);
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
    const thresholdType = currentAnswers.threshold_type;
    const combinedWorldwide = currentAnswers.combined_worldwide;
    const individualSwiss = currentAnswers.individual_swiss;
    const dominanceCheck = currentAnswers.dominance_check;
    const changeOfControl = currentAnswers.change_of_control;

    if (thresholdType === 'turnover') {
      if (combinedWorldwide === false || individualSwiss === false) {
        return { ...outcomes.no_filing, id: 'no_filing' };
      }
      if (individualSwiss === true) {
        if (changeOfControl === true) {
          return { ...outcomes.filing_required, id: 'filing_required' };
        }
        if (changeOfControl === false) {
          return { ...outcomes.no_filing, id: 'no_filing' };
        }
      }
    }

    if (thresholdType === 'dominance') {
      if (dominanceCheck === false) {
        return { ...outcomes.no_filing, id: 'no_filing' };
      }
      if (dominanceCheck === true) {
        if (changeOfControl === true) {
          return { ...outcomes.filing_required, id: 'filing_required' };
        }
        if (changeOfControl === false) {
          return { ...outcomes.no_filing, id: 'no_filing' };
        }
      }
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_filing: 'outcome_no_filing',
      filing_required: 'outcome_filing_required',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      threshold_type: 'q2_threshold_type',
      combined_worldwide: 'q3_combined_worldwide',
      individual_swiss: 'q4_individual_swiss',
      dominance_check: 'q5_dominance',
      change_of_control: 'q6_change_of_control',
      foreign_investment: 'info_fdi',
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
        <h3>Switzerland Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Swiss merger control applies.
              Switzerland has mandatory filing thresholds based on turnover or dominance.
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
                {answers.foreign_investment === true && (
                  <div className="recommendation-section">
                    <h5>Foreign Investment Screening</h5>
                    <p>FDFA screening may be required for non-EU/EFTA investors in strategic sectors (energy, telecom, transport, etc.). Timeline: Up to 60 working days.</p>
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

export default SwitzerlandCaseAnalysis;
