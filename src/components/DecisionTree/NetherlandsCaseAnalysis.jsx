import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'eu_thresholds',
    category: 'EU One-Stop Shop',
    question: 'Do EU merger thresholds apply?',
    explanation: 'If EU thresholds are met, Dutch rules do not apply (one-stop shop principle).',
    type: 'yes_no',
  },
  {
    id: 'dutch_thresholds',
    category: 'Dutch Turnover Thresholds',
    question: 'Do Dutch turnover thresholds apply? (Combined worldwide >EUR 150M, at least two parties ≥EUR 30M in Netherlands)',
    explanation: 'Both conditions must be met for Dutch merger control to apply.',
    type: 'yes_no',
    condition: (answers) => answers.eu_thresholds === false,
  },
  {
    id: 'change_of_control',
    category: 'Control Assessment',
    question: 'Does the transaction result in a change of control?',
    explanation: 'Control means ability to exercise decisive influence over activities.',
    type: 'yes_no',
    condition: (answers) =>
      answers.eu_thresholds === false && answers.dutch_thresholds === true,
  },
  {
    id: 'sector_requirements',
    category: 'Sector-Specific Requirements',
    question: 'Are there sector-specific requirements?',
    explanation: 'Healthcare, energy/LNG, and telecom sectors have additional approval requirements.',
    type: 'choice',
    options: [
      { label: 'Healthcare (NZa approval required)', value: 'healthcare' },
      { label: 'Energy/LNG', value: 'energy' },
      { label: 'Telecommunications', value: 'telecom' },
      { label: 'Other/None', value: 'other' },
    ],
    condition: (answers) =>
      answers.eu_thresholds === false &&
      answers.dutch_thresholds === true &&
      answers.change_of_control === true,
  },
];

const outcomes = {
  eu_jurisdiction: {
    title: 'EU Jurisdiction Applies',
    description: 'File with European Commission only.',
    recommendation: 'EU one-stop shop applies. Dutch merger control rules do not apply. File notification with European Commission.',
    status: 'success',
  },
  no_threshold: {
    title: 'No Filing Required',
    description: 'Transaction does not meet Dutch thresholds.',
    recommendation: 'No mandatory filing required. Note: No voluntary filing option available in Netherlands.',
    status: 'success',
  },
  no_concentration: {
    title: 'Not a Concentration',
    description: 'No change of control.',
    recommendation: 'The transaction does not result in a change of control. Not subject to merger control.',
    status: 'success',
  },
  healthcare: {
    title: 'Healthcare Sector - Dual Approval Required',
    description: 'Both NZa and ACM approval required.',
    recommendation: 'Obtain approval from Dutch Healthcare Authority (NZa) BEFORE notifying ACM. Then file with ACM (Phase I: 4 weeks, Phase II: 13 weeks). Filing fees: EUR 17,450 (Phase I), EUR 52,350 (Phase II).',
    status: 'warning',
  },
  energy: {
    title: 'Energy/LNG Sector - Additional Requirements',
    description: 'Minister notification may be required.',
    recommendation: 'For electricity production >250 MW or LNG installations, notify Minister of Economic Affairs. Then file with ACM if thresholds met.',
    status: 'warning',
  },
  telecom: {
    title: 'Telecommunications Sector - Minister Notification',
    description: 'Minister notification required for predominant control.',
    recommendation: 'Notify Minister of Economic Affairs for acquisitions of predominant control with relevant influence. Then file with ACM if thresholds met.',
    status: 'warning',
  },
  standard: {
    title: 'Standard ACM Notification Required',
    description: 'File with Authority for Consumers and Markets (ACM).',
    recommendation: 'File notification with ACM. Phase I: 4 weeks (EUR 17,450), Phase II: 13 weeks additional (EUR 34,900). Standstill obligation applies. Language: Dutch.',
    status: 'warning',
  },
};

function NetherlandsCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_eu_thresholds']);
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
    const euThresholds = currentAnswers.eu_thresholds;
    const dutchThresholds = currentAnswers.dutch_thresholds;
    const control = currentAnswers.change_of_control;
    const sector = currentAnswers.sector_requirements;

    if (euThresholds === true) {
      return { ...outcomes.eu_jurisdiction, id: 'eu_jurisdiction' };
    }

    if (dutchThresholds === false) {
      return { ...outcomes.no_threshold, id: 'no_threshold' };
    }

    if (control === false) {
      return { ...outcomes.no_concentration, id: 'no_concentration' };
    }

    if (sector === 'healthcare') {
      return { ...outcomes.healthcare, id: 'healthcare' };
    }
    if (sector === 'energy') {
      return { ...outcomes.energy, id: 'energy' };
    }
    if (sector === 'telecom') {
      return { ...outcomes.telecom, id: 'telecom' };
    }
    if (sector === 'other') {
      return { ...outcomes.standard, id: 'standard' };
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      eu_jurisdiction: 'outcome_eu_jurisdiction',
      no_threshold: 'outcome_no_filing',
      no_concentration: 'outcome_no_concentration',
      healthcare: 'outcome_healthcare',
      energy: 'outcome_energy',
      telecom: 'outcome_telecom',
      standard: 'outcome_standard',
    };
    return mapping[outcomeId] || 'outcome_no_filing';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      eu_thresholds: 'q1_eu_thresholds',
      dutch_thresholds: 'q2_dutch_thresholds',
      change_of_control: 'q3_change_of_control',
      sector_requirements: 'q4_sector_requirements',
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
        <h3>Netherlands Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine if Netherlands merger control applies.
              The Netherlands has a mandatory pre-merger notification regime with EU one-stop shop principle.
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

export default NetherlandsCaseAnalysis;
