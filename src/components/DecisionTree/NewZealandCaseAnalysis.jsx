import React, { useState, useMemo } from 'react';
import './DecisionTree.css';

const questionFlow = [
  {
    id: 'nz_market_impact',
    category: 'NZ Market Impact',
    question: 'Will the transaction affect a market in New Zealand?',
    explanation: 'NZ Commerce Commission jurisdiction requires NZ market impact. Pure foreign-to-foreign mergers with no NZ nexus are outside jurisdiction.',
    type: 'yes_no',
  },
  {
    id: 'competition_concern',
    category: 'Competition Assessment',
    question: 'Is the merger likely to substantially lessen competition?',
    explanation: 'Consider market concentration, barriers to entry, countervailing power, and whether combined market share raises concerns.',
    type: 'yes_no',
    condition: (answers) => answers.nz_market_impact === true,
  },
  {
    id: 'filing_approach',
    category: 'Filing Decision',
    question: 'What filing approach will you take?',
    explanation: 'Options: Formal Clearance (binding), Courtesy Letter (informal indication), Authorization (public benefits), or Proceed Without Filing (risk-based).',
    type: 'choice',
    options: [
      { label: 'Formal Clearance', value: 'clearance' },
      { label: 'Courtesy Letter', value: 'courtesy' },
      { label: 'Authorization', value: 'authorization' },
      { label: 'Proceed Without Filing', value: 'no_filing' },
    ],
    condition: (answers) => answers.nz_market_impact === true,
  },
  {
    id: 'safe_harbor',
    category: 'Safe Harbor',
    question: 'Do market share safe harbors apply?',
    explanation: 'Scenario A: Top 3 <70% combined AND merged firm <40%. Scenario B: Top 3 ≥70% combined AND merged firm <20%.',
    type: 'choice',
    options: [
      { label: 'Scenario A applies (low concern)', value: 'scenario_a' },
      { label: 'Scenario B applies (low concern)', value: 'scenario_b' },
      { label: 'Neither scenario applies', value: 'no_safe_harbor' },
      { label: 'Uncertain', value: 'uncertain' },
    ],
    condition: (answers) => answers.filing_approach === 'no_filing',
  },
  {
    id: 'foreign_investment',
    category: 'Foreign Investment',
    question: 'Is foreign investment approval (OIO) required?',
    explanation: 'Required for significant business assets >NZD $100M, sensitive land, fishing quota, or strategically important businesses.',
    type: 'yes_no',
    condition: (answers) => answers.nz_market_impact === true,
  },
];

const outcomes = {
  no_nz_impact: {
    title: 'No NZ Market Impact',
    description: 'Jurisdiction not triggered without NZ market impact.',
    recommendation: 'The New Zealand Commerce Commission\'s jurisdiction is limited to transactions that affect markets in New Zealand. Pure foreign-to-foreign mergers with no NZ nexus are outside jurisdiction.',
    status: 'success',
  },
  clearance_granted: {
    title: 'Clearance Granted',
    description: 'NZCC grants clearance - no substantial lessening of competition.',
    recommendation: 'File formal clearance application (Fee: NZD $3,680). Timeline: 40 working days statutory (often extended). Pre-notification highly recommended.',
    status: 'success',
  },
  courtesy_letter: {
    title: 'Courtesy Letter Path',
    description: 'Informal notification for indication of NZCC views.',
    recommendation: 'Submit courtesy letter to NZCC for informal indication on whether formal clearance is advisable. No statutory deadline. NZCC reserves right to investigate if circumstances change.',
    status: 'warning',
  },
  authorization: {
    title: 'Authorization Path',
    description: 'For mergers with public benefits that outweigh anti-competitive effects.',
    recommendation: 'File authorization application (Fee: NZD $36,800). Considers efficiency/economic benefits. Longer process than clearance.',
    status: 'warning',
  },
  proceed_low_risk: {
    title: 'Proceed Without Filing - Low Risk',
    description: 'Safe harbor thresholds suggest low competition concern.',
    recommendation: 'Market share indicators suggest low likelihood of NZCC concern. However, NZCC can still investigate pre or post-closing. Document your competition assessment.',
    status: 'success',
  },
  proceed_risk: {
    title: 'Proceed Without Filing - Risk',
    description: 'No safe harbor - NZCC may investigate.',
    recommendation: 'Without safe harbor protection, NZCC may investigate if competition concerns arise. Consider formal clearance for certainty. Risk of divestment/penalties if SLC found post-completion.',
    status: 'warning',
  },
  declined: {
    title: 'Clearance Likely Declined',
    description: 'SLC likely - NZCC would decline clearance.',
    recommendation: 'NZCC would likely decline clearance due to substantial lessening of competition. Options: (1) Restructure transaction, (2) Offer divestments, (3) Proceed without clearance (risk of injunction/penalties), (4) Seek Authorization if public benefits exist.',
    status: 'error',
  },
};

function NewZealandCaseAnalysis({ activePath, setActivePath, nodes }) {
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
    setActivePath(['start', 'q1_nz_market_impact']);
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
    const nzImpact = currentAnswers.nz_market_impact;
    const competitionConcern = currentAnswers.competition_concern;
    const filingApproach = currentAnswers.filing_approach;
    const safeHarbor = currentAnswers.safe_harbor;

    if (nzImpact === false) {
      return { ...outcomes.no_nz_impact, id: 'no_nz_impact' };
    }

    if (competitionConcern === true) {
      return { ...outcomes.declined, id: 'declined' };
    }

    if (filingApproach === 'clearance') {
      return { ...outcomes.clearance_granted, id: 'clearance_granted' };
    }
    if (filingApproach === 'courtesy') {
      return { ...outcomes.courtesy_letter, id: 'courtesy_letter' };
    }
    if (filingApproach === 'authorization') {
      return { ...outcomes.authorization, id: 'authorization' };
    }

    if (filingApproach === 'no_filing') {
      if (safeHarbor === 'scenario_a' || safeHarbor === 'scenario_b') {
        return { ...outcomes.proceed_low_risk, id: 'proceed_low_risk' };
      }
      if (safeHarbor === 'no_safe_harbor' || safeHarbor === 'uncertain') {
        return { ...outcomes.proceed_risk, id: 'proceed_risk' };
      }
    }

    return null;
  };

  const getOutcomeNodeId = (outcomeId) => {
    const mapping = {
      no_nz_impact: 'outcome_no_nz_impact',
      clearance_granted: 'outcome_cleared',
      courtesy_letter: 'outcome_cleared',
      authorization: 'outcome_cleared',
      proceed_low_risk: 'outcome_cleared',
      proceed_risk: 'outcome_declined',
      declined: 'outcome_declined',
    };
    return mapping[outcomeId] || 'outcome_cleared';
  };

  const updatePathForQuestion = (question) => {
    if (!question) return;
    const mapping = {
      nz_market_impact: 'q1_nz_market_impact',
      competition_concern: 'q3_competition_assessment',
      filing_approach: 'q4_filing_decision',
      safe_harbor: 'q5_safe_harbor',
      foreign_investment: 'info_oio',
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
        <h3>New Zealand Case Analysis</h3>
        <button className="case-analysis-reset" onClick={handleReset} title="Reset Analysis">
          ↺
        </button>
      </div>

      <div className="case-analysis-content">
        {activePath.length === 0 ? (
          <div className="case-analysis-intro">
            <p>
              Answer questions about your transaction to determine New Zealand merger control filing approach.
              New Zealand has a voluntary regime - parties decide whether to notify based on risk assessment.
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
                {answers.foreign_investment === true && (
                  <div className="recommendation-section">
                    <h5>Foreign Investment</h5>
                    <p>Remember: Overseas Investment Office (OIO) approval may also be required for significant business assets greater than NZD $100M, sensitive land, or fishing quota.</p>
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

export default NewZealandCaseAnalysis;
