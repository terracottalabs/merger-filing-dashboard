// Rwanda Merger Control Decision Tree
// Based on: Kimi_Agent/rwanda_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Rwanda Merger Control Assessment',
      description: 'Triple regime: Domestic (RICA), COMESA regional, and EAC regional (from Nov 2025) may apply.',
    },
  },

  // LEVEL 1: Rwanda Domestic Regime
  {
    id: 'q1_domestic_nexus',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do the parties have a domestic nexus in Rwanda?',
      description: 'Domestic filing requires parties/assets in Rwanda.',
      details: 'DOMESTIC NEXUS TEST:\n- Parties domiciled or operating in Rwanda\n- Assets located in Rwanda\n- Business operations in Rwanda\n\nRICA became operational in January 2021.\nOnline filing available via IremboGov.',
    },
  },

  {
    id: 'outcome_no_domestic_nexus',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'No Domestic Filing Required',
      status: 'success',
      description: 'No domestic nexus - Rwanda domestic regime does not apply.',
      details: 'RICA jurisdiction requires:\n- At least one party operating in Rwanda, OR\n- Assets/business presence in Rwanda\n\nCheck regional regimes (COMESA/EAC) next.',
    },
  },

  // LEVEL 2: Domestic Thresholds
  {
    id: 'q2_domestic_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does RICA require notification?',
      description: 'RICA has NOT formally set specific notification thresholds.',
      details: 'CURRENT STATUS:\n- Law 36/2012 provides for thresholds but RICA has not yet prescribed them\n- Merger must be notified within 30 days from parties\' decision\n\nCALL-IN POWER:\nRICA may require notification if merger may:\n- Prevent or undermine competition\n- Negatively impact public interest\n\nPRACTICAL APPROACH:\nParties should consult RICA on a case-by-case basis.',
      options: [
        'Yes - RICA requires notification',
        'No - Below de facto thresholds',
        'Uncertain - Consult RICA',
      ],
    },
  },

  {
    id: 'outcome_no_domestic_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Domestic Filing Required',
      status: 'success',
      description: 'Below RICA notification thresholds.',
      details: 'No mandatory filing to RICA required.\n\nNote: Call-in power still applies if competition/public interest concerns exist.',
    },
  },

  {
    id: 'outcome_mandatory_domestic',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'RICA Filing Required',
      status: 'error',
      description: 'Mandatory notification to Rwanda Inspectorate, Competition and Consumer Protection Authority (RICA).',
      details: 'PRIOR AUTHORIZATION REQUIRED:\n- Suspensory regime\n- Cannot implement before approval\n- Notification within 30 days of decision\n\nREVIEW TIMELINE:\n- Initial: 30 working days\n- Extension: Up to 15 working days\n- NO tacit approval\n\nFILING FEE: Free (via IremboGov)\n\nPENALTIES:\n- 5-10% of annual turnover for violations',
    },
  },

  // LEVEL 3: COMESA Regional Regime
  {
    id: 'q3_comesa_dimension',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Does COMESA regional dimension apply?',
      description: 'CCCC has jurisdiction if parties operate in 2+ COMESA Member States.',
      details: 'COMESA MEMBER STATES (21):\nBurundi, Comoros, DR Congo, Djibouti, Egypt, Eritrea, Eswatini, Ethiopia, Kenya, Libya, Madagascar, Malawi, Mauritius, Rwanda, Seychelles, Somalia, Sudan, Tunisia, Uganda, Zambia, Zimbabwe.\n\nJurisdiction test: At least one party must operate in 2+ Member States.',
    },
  },

  {
    id: 'q4_comesa_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'Do COMESA thresholds apply?',
      description: 'CCCC mandatory notification thresholds (as of December 2025).',
      details: 'COMESA THRESHOLDS (either):\n\n1. GENERAL:\n   - Combined turnover/assets in Common Market >= COM$60M (USD 60M)\n   - AND 2+ parties each >= COM$10M (USD 10M)\n\n2. DIGITAL MARKET:\n   - Transaction value >= COM$250M (USD 250M)\n   - AND at least 1 party operates in 2+ Member States',
      thresholds: [
        { condition: 'Combined turnover/assets', requirement: '> USD 60M' },
        { condition: 'Individual (2+ parties)', requirement: '> USD 10M each' },
        { condition: 'Digital transactions', requirement: '> USD 250M value' },
      ],
    },
  },

  {
    id: 'outcome_no_comesa',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'No COMESA Filing Required',
      status: 'success',
      description: 'Below COMESA thresholds or no regional dimension.',
      details: 'CCCC notification not required.',
    },
  },

  {
    id: 'outcome_mandatory_comesa',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 5.4 },
    data: {
      label: 'COMESA Filing Required',
      status: 'error',
      description: 'Mandatory notification to CCCC (Lilongwe, Malawi).',
      details: 'PRIOR AUTHORIZATION REQUIRED:\n- Suspensory regime (as of Dec 2025)\n- Cannot implement before approval\n- Review period: 120 calendar days\n- "Stop the clock" applies for information requests\n\nFiling fee: 0.1% of combined turnover/assets (capped at USD 300,000)\nDigital mergers: 0.05% of transaction value (capped at USD 300,000)\n\nPenalty: Up to 10% of annual COMESA-wide revenue',
    },
  },

  // LEVEL 4: EAC Regional Regime (New from Nov 2025)
  {
    id: 'q5_eac_dimension',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Does EAC regional dimension apply?',
      description: 'EACCA has jurisdiction from November 1, 2025 for cross-border EAC mergers.',
      details: 'EAC MEMBER STATES (7):\nBurundi, DR Congo, Kenya, Rwanda, South Sudan, Tanzania, Uganda\n\nEACCA began accepting merger notifications on November 1, 2025.\n\nJurisdiction test: Parties operate in 2+ EAC Member States.',
    },
  },

  {
    id: 'q6_eac_thresholds',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'Do EAC thresholds apply?',
      description: 'EACCA mandatory notification thresholds (from November 1, 2025).',
      details: 'EAC THRESHOLDS:\n\n1. Combined annual turnover/assets in EAC > USD 35 million\n   AND at least 2 parties each > USD 20 million\n\n2. TWO-THIRDS RULE (Exception):\n   If 2/3 of turnover/assets of each party comes from same Member State,\n   EACCA does NOT have jurisdiction (domestic authority applies)',
      thresholds: [
        { condition: 'Combined EAC turnover/assets', requirement: '> USD 35M' },
        { condition: 'Individual EAC (2+ parties)', requirement: '> USD 20M each' },
      ],
    },
  },

  {
    id: 'outcome_no_eac',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'No EAC Filing Required',
      status: 'success',
      description: 'Below EAC thresholds, no regional dimension, or two-thirds rule applies.',
      details: 'EACCA notification not required.',
    },
  },

  {
    id: 'outcome_mandatory_eac',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5.4 },
    data: {
      label: 'EAC Filing Required',
      status: 'error',
      description: 'Mandatory notification to EAC Competition Authority (EACCA).',
      details: 'ONE-STOP SHOP PRINCIPLE:\n- Only EACCA notification required (no domestic filing)\n\nREVIEW TIMELINE:\n- Standard: 60 working days\n- Extension: Up to 30 working days for complex cases\n\nSUSPENSORY REGIME:\n- Cannot implement before approval\n\nFILING FEE:\n- Based on EAC regulations (check current fee schedule)',
    },
  },

  // Info nodes
  {
    id: 'info_concurrent_jurisdiction',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.3, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Concurrent Jurisdiction',
      description: 'Multiple filings may be required depending on transaction structure.',
      details: 'POSSIBLE SCENARIOS:\n\n1. EAC + COMESA: If transaction affects both regions\n2. Domestic + Regional: If not caught by EAC one-stop shop\n3. COMESA only: If EAC two-thirds rule applies\n\nPractical approach: Consult all relevant authorities early.',
    },
  },

  {
    id: 'info_timelines',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.3, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Review Timelines Comparison',
      description: 'Comparison of review periods across regimes.',
      details: 'RICA (Domestic):\n- 30 working days (+15 days extension)\n\nCOMESA (CCCC):\n- 120 calendar days (stop-the-clock)\n\nEAC (EACCA):\n- 60 working days (+30 days extension)',
      thresholds: [
        { condition: 'RICA', requirement: '30-45 days' },
        { condition: 'COMESA', requirement: '120 days' },
        { condition: 'EAC', requirement: '60-90 days' },
      ],
    },
  },

  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'All required approvals obtained.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_domestic_nexus', type: 'smoothstep' },
  { id: 'e2', source: 'q1_domestic_nexus', target: 'outcome_no_domestic_nexus', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_domestic_nexus', target: 'q2_domestic_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e4', source: 'q2_domestic_thresholds', target: 'outcome_no_domestic_filing', label: 'No', type: 'smoothstep' },
  { id: 'e5', source: 'q2_domestic_thresholds', target: 'outcome_mandatory_domestic', label: 'Yes / Uncertain', type: 'smoothstep' },
  { id: 'e6', source: 'outcome_mandatory_domestic', target: 'q3_comesa_dimension', type: 'smoothstep' },
  { id: 'e7', source: 'outcome_no_domestic_filing', target: 'q3_comesa_dimension', type: 'smoothstep' },
  { id: 'e8', source: 'outcome_no_domestic_nexus', target: 'q3_comesa_dimension', type: 'smoothstep' },
  { id: 'e9', source: 'q3_comesa_dimension', target: 'q4_comesa_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e10', source: 'q3_comesa_dimension', target: 'outcome_no_comesa', label: 'No', type: 'smoothstep' },
  { id: 'e11', source: 'q4_comesa_thresholds', target: 'outcome_mandatory_comesa', label: 'Yes', type: 'smoothstep' },
  { id: 'e12', source: 'q4_comesa_thresholds', target: 'outcome_no_comesa', label: 'No', type: 'smoothstep' },
  { id: 'e13', source: 'outcome_mandatory_domestic', target: 'q5_eac_dimension', type: 'smoothstep' },
  { id: 'e14', source: 'q5_eac_dimension', target: 'q6_eac_thresholds', label: 'Yes', type: 'smoothstep' },
  { id: 'e15', source: 'q5_eac_dimension', target: 'outcome_no_eac', label: 'No', type: 'smoothstep' },
  { id: 'e16', source: 'q6_eac_thresholds', target: 'outcome_mandatory_eac', label: 'Yes', type: 'smoothstep' },
  { id: 'e17', source: 'q6_eac_thresholds', target: 'outcome_no_eac', label: 'No / Two-thirds', type: 'smoothstep' },
  { id: 'e18', source: 'outcome_mandatory_comesa', target: 'info_concurrent_jurisdiction', type: 'smoothstep' },
  { id: 'e19', source: 'outcome_mandatory_eac', target: 'info_concurrent_jurisdiction', type: 'smoothstep' },
  { id: 'e20', source: 'outcome_mandatory_domestic', target: 'info_timelines', type: 'smoothstep' },
  { id: 'e21', source: 'info_concurrent_jurisdiction', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e22', source: 'info_timelines', target: 'outcome_cleared', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
