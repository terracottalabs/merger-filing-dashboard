import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'concentration',
    category: 'Transaction Type',
    question: 'Is this a "concentration of undertakings"?',
    explanation: 'Concentrations include: mergers, acquisitions of control via equities/assets, or acquisition of control/decisive influence via contract/other means.',
    type: 'yes_no',
  },
  {
    id: 'global_threshold',
    category: 'Global Threshold Test',
    question: 'Do GLOBAL thresholds apply?',
    explanation: 'Combined worldwide turnover > RMB 12 billion AND at least 2 undertakings each > RMB 800 million in China.',
    type: 'yes_no',
    condition: (answers) => answers.concentration === true,
  },
  {
    id: 'china_threshold',
    category: 'China-Only Threshold Test',
    question: 'Do CHINA-ONLY thresholds apply?',
    explanation: 'Combined turnover within China > RMB 4 billion AND at least 2 undertakings each > RMB 800 million in China.',
    type: 'yes_no',
    condition: (answers) => answers.concentration === true && answers.global_threshold === false,
  },
  {
    id: 'simple_case',
    category: 'Procedure Type',
    question: 'Does "Simple Case" procedure apply?',
    explanation: 'Simple case criteria: No horizontal overlap, combined market share < 15%, no vertical concerns. Applies to ~91% of cases with ~24.7 days average review.',
    type: 'yes_no',
    condition: (answers) =>
      (answers.global_threshold === true || answers.china_threshold === true),
  },
];

const outcomes = {
  not_concentration: {
    title: 'Not a Concentration',
    description: 'Transaction does not qualify as a concentration under AML.',
    recommendation: 'Chinese merger control does not apply. Consider other jurisdictions.',
    status: 'success',
  },
  no_filing: {
    title: 'No Filing Required',
    description: 'Thresholds not met - mandatory filing not required.',
    recommendation: 'Transaction does not meet notification thresholds. Note: SAMR has "call-in" power under Article 26 to require notification for below-threshold concentrations with anti-competitive effects, especially in sensitive sectors.',
    status: 'success',
  },
  simple_case: {
    title: 'Mandatory Filing - Simple Case',
    description: 'Transaction must be notified to SAMR. Simple case procedure applies.',
    recommendation: 'File with SAMR using simple case procedure. Timeline: ~25 days average. No filing fees. Prepare Chinese language documentation. Ensure no implementation before clearance (gun-jumping penalties up to RMB 5 million).',
    status: 'warning',
  },
  ordinary_procedure: {
    title: 'Mandatory Filing - Ordinary Procedure',
    description: 'Transaction must be notified to SAMR. Ordinary procedure applies.',
    recommendation: 'File with SAMR. Timeline: Phase I 30 days, Phase II 90 days (if concerns), Extension up to 60 days. No filing fees. Prepare Chinese language documentation. Enhanced scrutiny possible for complex cases.',
    status: 'error',
  },
};

function ChinaCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_concentration']);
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
      setOutcome(outcomes.ordinary_procedure);
      setShowOutcome(true);
    }
  };

  const determineOutcome = (currentAnswers) => {
    if (currentAnswers.concentration === false) {
      return { ...outcomes.not_concentration, id: 'not_concentration' };
    }

    if (currentAnswers.global_threshold === false && currentAnswers.china_threshold === false) {
      return { ...outcomes.no_filing, id: 'no_filing' };
    }

    if (currentAnswers.simple_case === true) {
      return { ...outcomes.simple_case, id: 'simple_case' };
    }
    if (currentAnswers.simple_case === false) {
      return { ...outcomes.ordinary_procedure, id: 'ordinary_procedure' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      not_concentration: 'outcome_not_concentration',
      no_filing: 'outcome_no_filing',
      simple_case: 'outcome_mandatory_filing',
      ordinary_procedure: 'outcome_mandatory_filing',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      concentration: 'q1_concentration',
      global_threshold: 'q2_global_threshold',
      china_threshold: 'q3_china_threshold',
      simple_case: 'q4_simple_case',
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
        <h3>China Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer a few simple questions about your transaction to determine if Chinese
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
                    Question {currentQuestionIndex + 1} of {visibleQuestions.length || '~4'}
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

export default ChinaCaseAnalysis;
