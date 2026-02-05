import React, { useState } from 'react';
import { DecisionTreeFlow } from './components/DecisionTree';
import './App.css';
import './components/DecisionTree/DecisionTree.css';

const jurisdictions = [
  { id: 'eu', name: 'European Union', flag: '🇪🇺' },
  { id: 'france', name: 'France', flag: '🇫🇷' },
  { id: 'hongKong', name: 'Hong Kong', flag: '🇭🇰' },
  { id: 'us', name: 'United States', flag: '🇺🇸' },
  { id: 'argentina', name: 'Argentina', flag: '🇦🇷' },
  { id: 'australia', name: 'Australia', flag: '🇦🇺' },
  { id: 'belgium', name: 'Belgium', flag: '🇧🇪' },
  { id: 'brazil', name: 'Brazil', flag: '🇧🇷' },
  { id: 'china', name: 'China', flag: '🇨🇳' },
  { id: 'colombia', name: 'Colombia', flag: '🇨🇴' },
  { id: 'chile', name: 'Chile', flag: '🇨🇱' },
  { id: 'ecuador', name: 'Ecuador', flag: '🇪🇨' },
  { id: 'finland', name: 'Finland', flag: '🇫🇮' },
  { id: 'germany', name: 'Germany', flag: '🇩🇪' },
  { id: 'guinea', name: 'Guinea', flag: '🇬🇳' },
  { id: 'iceland', name: 'Iceland', flag: '🇮🇸' },
  { id: 'india', name: 'India', flag: '🇮🇳' },
  { id: 'indonesia', name: 'Indonesia', flag: '🇮🇩' },
  { id: 'japan', name: 'Japan', flag: '🇯🇵' },
  { id: 'kazakhstan', name: 'Kazakhstan', flag: '🇰🇿' },
  { id: 'laoPDR', name: 'Lao PDR', flag: '🇱🇦' },
  { id: 'madagascar', name: 'Madagascar', flag: '🇲🇬' },
  { id: 'mongolia', name: 'Mongolia', flag: '🇲🇳' },
  { id: 'netherlands', name: 'Netherlands', flag: '🇳🇱' },
  { id: 'newZealand', name: 'New Zealand', flag: '🇳🇿' },
  { id: 'peru', name: 'Peru', flag: '🇵🇪' },
  { id: 'philippines', name: 'Philippines', flag: '🇵🇭' },
  { id: 'papuaNewGuinea', name: 'Papua New Guinea', flag: '🇵🇬' },
  { id: 'rwanda', name: 'Rwanda', flag: '🇷🇼' },
  { id: 'serbia', name: 'Serbia', flag: '🇷🇸' },
  { id: 'southAfrica', name: 'South Africa', flag: '🇿🇦' },
  { id: 'spain', name: 'Spain', flag: '🇪🇸' },
  { id: 'zambia', name: 'Zambia', flag: '🇿🇲' },
  { id: 'switzerland', name: 'Switzerland', flag: '🇨🇭' },
  { id: 'uk', name: 'United Kingdom', flag: '🇬🇧' },
];

function App() {
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('eu');
  const [caseAnalysisMode, setCaseAnalysisMode] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const isEU = selectedJurisdiction === 'eu';

  const toggleCaseAnalysis = () => {
    if (!isEU) {
      setShowComingSoon(true);
      setTimeout(() => setShowComingSoon(false), 2000);
      return;
    }
    setCaseAnalysisMode(!caseAnalysisMode);
  };

  const handleJurisdictionChange = (e) => {
    const newJurisdiction = e.target.value;
    setSelectedJurisdiction(newJurisdiction);
    if (newJurisdiction !== 'eu') {
      setCaseAnalysisMode(false);
    }
  };

  return (
    <div className="app-fullscreen">
      <div className="fullscreen-toolbar">
        <h1 className="toolbar-title">Merger Filing</h1>
        <div className="toolbar-controls">
          <div className="jurisdiction-selector">
            <label htmlFor="jurisdiction">Jurisdiction:</label>
            <select
              id="jurisdiction"
              className="jurisdiction-select"
              value={selectedJurisdiction}
              onChange={handleJurisdictionChange}
            >
              {jurisdictions.map(j => (
                <option key={j.id} value={j.id}>{j.flag} {j.name}</option>
              ))}
            </select>
          </div>
          <div className="case-analysis-toggle-wrapper toolbar-toggle">
            <label className={`case-analysis-toggle ${!isEU ? 'disabled' : ''}`} onClick={!isEU ? toggleCaseAnalysis : undefined}>
              <input
                type="checkbox"
                checked={caseAnalysisMode}
                onChange={toggleCaseAnalysis}
                disabled={!isEU}
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">Case Analysis</span>
            </label>
            {showComingSoon && (
              <div className="case-analysis-tooltip visible">Coming Soon</div>
            )}
          </div>
        </div>
      </div>
      <DecisionTreeFlow
        jurisdiction={selectedJurisdiction}
        caseAnalysisMode={caseAnalysisMode}
        setCaseAnalysisMode={setCaseAnalysisMode}
      />
      <div className="fullscreen-disclaimer">
        This tool does not constitute legal advice.
      </div>
      <a
        href="https://terracotta.dev?utm_source=merger-filing&utm_medium=attribution&utm_campaign=app"
        target="_blank"
        rel="noopener noreferrer"
        className="fullscreen-attribution"
      >
        Built with ❤️ by Terracotta
      </a>
    </div>
  );
}

export default App;
