// Chile Merger Control Decision Tree
// Based on: data/South_America/Chile_20230912.md

// Spacing constants for better readability
const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  // LEVEL 0: START NODE
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Chile Merger Control Assessment',
      description: 'Determine if Chile merger control rules apply under the Chilean Competition Act (Decree Law No. 211).',
    },
  },

  // LEVEL 1: TURNOVER THRESHOLDS
  {
    id: 'q1_turnover_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do turnover thresholds apply?',
      description: 'Combined and individual Chilean turnover thresholds must both be met.',
      details: 'CUMULATIVE thresholds (ALL must be met):\n\n1. Combined Chilean sales ≥ 2,500,000 Unidades de Fomento (UF)\n   (~USD 115 million / ~CLP 104 billion)\n\n2. Each of at least 2 parties ≥ 450,000 UF\n   (~USD 20.7 million / ~CLP 18.7 billion)\n\nNote: Based on fiscal year immediately prior to filing.',
      thresholds: [
        { condition: 'Combined Chilean sales', requirement: '≥ 2,500,000 UF (~USD 115M)' },
        { condition: 'Each of 2 parties', requirement: '≥ 450,000 UF (~USD 20.7M)' },
      ],
    },
  },

  // NO FILING - THRESHOLDS NOT MET
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 1.3 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Chilean turnover thresholds.',
      details: 'The transaction is not subject to mandatory merger control filing in Chile.\n\nNote: General competition rules still apply to any anti-competitive conduct.\n\nVoluntary filing is possible if parties wish to obtain certainty.',
    },
  },

  // LEVEL 2: CHANGE OF CONTROL
  {
    id: 'q2_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control means possibility of exercising decisive influence.',
      details: 'Types of control:\n- Sole control (majority or de facto)\n- Joint control (veto rights on strategic decisions)\n- Positive control: Can impose will\n- Negative control: Can block key decisions\n\nTransactions include:\n- Mergers\n- Share acquisitions with control\n- Asset acquisitions with control\n- Creation of joint ventures',
    },
  },

  // NO CONCENTRATION
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'No change of control - not subject to merger control.',
      details: 'The transaction does not result in a lasting change of control.\n\nNote: Minority shareholdings without control may still require ex post filing if >10% in competing firm (100,000 UF threshold).',
    },
  },

  // LEVEL 3: FULL-FUNCTION JV TEST
  {
    id: 'q3_full_function',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is the joint venture "full-function"?',
      description: 'Only full-function JVs performing as autonomous economic entities are concentrations.',
      details: 'Full-function test:\n- Performs all functions of autonomous economic entity\n- Has sufficient resources (staff, assets, funding)\n- Not dependent on parents for supplies/sales\n- Operates on lasting basis\n\nNon-full-function JVs (cooperative JVs) are NOT concentrations but may be assessed under general prohibition on anti-competitive agreements.',
    },
  },

  // JV NOT CONCENTRATION
  {
    id: 'outcome_jv_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'JV Not a Concentration',
      status: 'success',
      description: 'Non-full-function JV not subject to merger control.',
      details: 'Cooperative joint ventures that are not "full-function" are not concentrations under Chilean merger control.\n\nHowever, the JV may be subject to general prohibition on anti-competitive agreements.',
    },
  },

  // LEVEL 4: TEMPORARY CHANGE OF CONTROL
  {
    id: 'q4_temporary_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Is change of control only temporary?',
      description: 'Filing only required for lasting change of control.',
      details: 'Temporary change of control exemption applies when:\n- Financial institutions hold securities temporarily for resale\n- Do not exercise voting rights to determine competitive conduct\n- Transfer shares within one year\n\nAlso: Failing bank exemption under Article 115 of Banking Law.',
    },
  },

  // TEMPORARY EXEMPT
  {
    id: 'outcome_temporary_exempt',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Temporary Control Exemption',
      status: 'success',
      description: 'Temporary change of control - no filing required.',
      details: 'The transaction involves only temporary change of control for resale purposes.\n\nConditions:\n- No exercise of voting rights for competitive conduct\n- Transfer within one year',
    },
  },

  // LEVEL 5: NOTIFICATION TYPE
  {
    id: 'q5_notification_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Which notification form applies?',
      description: 'Determine if simplified or ordinary notification.',
      details: 'SIMPLIFIED notification possible when:\n- No horizontal or vertical overlap\n- Joint to sole control\n- Horizontal overlap <20% AND vertical <30%\n- HHI delta <150 with combined share <50%\n- New JV activity different from parents\n\nORDINARY/Full notification required for:\n- Significant overlaps\n- Complex market conditions\n- Markets with known competition problems',
      options: ['Simplified', 'Ordinary/Full'],
    },
  },

  // INFO: SIMPLIFIED
  {
    id: 'info_simplified',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Simplified Notification',
      description: 'Streamlined process for non-problematic cases.',
      details: 'FORM: Simplified notification form\n\nTimeline:\n- Completeness assessment: 10 working days\n- Phase I: 30 working days from complete notification\n\nSuspensions possible:\n- 10 working days if commitments offered\n- Up to 30 days by agreement\n\nFiling fee: None\n\nLanguage: Spanish',
      thresholds: [
        { condition: 'Phase I', requirement: '30 working days' },
        { condition: 'Suspension (commitments)', requirement: '+10 working days' },
        { condition: 'Filing fee', requirement: 'None' },
      ],
    },
  },

  // INFO: ORDINARY
  {
    id: 'info_ordinary',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Ordinary/Full Notification',
      description: 'Standard process for complex transactions.',
      details: 'FORM: Ordinary/Full notification form\n\nTimeline:\n- Completeness assessment: 10 working days\n- Phase I: 30 working days\n- Phase II: 90 working days (if initiated)\n\nSuspensions possible:\n- Phase I: 10 days (commitments) + 30 days (agreement)\n- Phase II: 15 days (commitments) + 60 days (agreement)\n\nFiling fee: None\n\nLanguage: Spanish',
      thresholds: [
        { condition: 'Phase I', requirement: '30 working days' },
        { condition: 'Phase II', requirement: '90 working days' },
        { condition: 'Filing fee', requirement: 'None' },
      ],
    },
  },

  // LEVEL 6: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Implementation before approval is prohibited.',
      details: 'STANDSTILL OBLIGATION:\n- Transaction may not be implemented before approval\n- Merging businesses must be run separately\n- Normal preparatory reversible steps allowed\n\nCarve-outs:\n- No specific rules on carve-outs\n- FNE does not consider carve-outs as viable mechanism to avoid merger control\n\nPenalties:\n- Fines up to 30% of sales in affected product line\n- Or double of economic benefit\n- Or up to ~CLP 43.8 billion (60,000 UTAs)\n- May be imposed on legal persons, directors, administrators',
    },
  },

  // LEVEL 7: OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'FNE authorizes the transaction.',
      details: 'The National Economic Prosecutor\'s Office has authorized the transaction.\n\nThe merger can now proceed.',
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments/remedies.',
      details: 'The FNE has approved the transaction subject to conditions.\n\nRemedies may be:\n- Structural (divestitures)\n- Behavioral\n- With or without time limitations\n\nFailure to comply can result in prohibition or dissolution.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'FNE proposes prohibition to Competition Court.',
      details: 'The FNE may propose prohibition to the Chilean Competition Court if merger would substantially reduce competition.\n\nAPPEAL:\n- Parties may appeal prohibition before Chilean Competition Court\n- If Court approves with different remedies than offered, appeal to Supreme Court possible\n\nThird parties cannot appeal.',
    },
  },

  // MINORITY SHAREHOLDING NOTE
  {
    id: 'info_minority',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Minority Shareholdings Note',
      description: 'Ex post filing for competing firm stakes.',
      details: 'Ex post filing required within 60 days when:\n- Acquire >10% in competing firm\n- Both parties have sales >100,000 UF\n\nFNE may investigate for anticompetitive effects.',
    },
  },
];

export const initialEdges = [
  // Start to thresholds
  { id: 'e1', source: 'start', target: 'q1_turnover_thresholds', type: 'smoothstep' },

  // Thresholds
  { id: 'e2', source: 'q1_turnover_thresholds', target: 'q2_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_turnover_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e4', source: 'q2_change_of_control', target: 'q3_full_function', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // Full function
  { id: 'e6', source: 'q3_full_function', target: 'q4_temporary_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_full_function', target: 'outcome_jv_not_concentration', label: 'No', type: 'smoothstep' },

  // Temporary control
  { id: 'e8', source: 'q4_temporary_control', target: 'outcome_temporary_exempt', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4_temporary_control', target: 'q5_notification_type', label: 'No', type: 'smoothstep' },

  // Notification type
  { id: 'e10', source: 'q5_notification_type', target: 'info_simplified', label: 'Simplified', type: 'smoothstep' },
  { id: 'e11', source: 'q5_notification_type', target: 'info_ordinary', label: 'Ordinary', type: 'smoothstep' },

  // To outcomes
  { id: 'e12', source: 'info_simplified', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e13', source: 'info_simplified', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },

  { id: 'e14', source: 'info_ordinary', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e15', source: 'info_ordinary', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e16', source: 'info_ordinary', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // To gun jumping
  { id: 'e17', source: 'info_ordinary', target: 'info_gun_jumping', type: 'smoothstep' },

  // To minority note
  { id: 'e18', source: 'info_simplified', target: 'info_minority', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
