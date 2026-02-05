// China Merger Control Decision Tree
// Based on: Kimi_Agent/china_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'China Merger Control Assessment',
      description: 'Determine if Chinese merger control rules apply under the Anti-Monopoly Law (AML).',
    },
  },

  {
    id: 'q1_concentration',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Is this a "concentration of undertakings"?',
      description: 'Article 2 of State Council Provisions defines concentrations.',
      details: 'Concentrations include:\n1. Merger of undertakings\n2. Acquisition of control via equities/assets\n3. Acquisition of control or decisive influence via contract/other means',
    },
  },
  {
    id: 'outcome_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'Transaction does not qualify as a concentration under AML.',
    },
  },

  {
    id: 'q2_global_threshold',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do GLOBAL thresholds apply?',
      description: 'Alternative threshold test (as of January 22, 2024).',
      details: 'GLOBAL THRESHOLD:\n- Combined worldwide turnover > RMB 12 billion (~USD 1.73B)\n- AND at least 2 undertakings: > RMB 800 million each in China (~USD 115M)',
      thresholds: [
        { condition: 'Combined worldwide', requirement: '> RMB 12 billion' },
        { condition: 'Individual in China (2+)', requirement: '> RMB 800 million each' },
      ],
    },
  },

  {
    id: 'q3_china_threshold',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'Do CHINA-ONLY thresholds apply?',
      description: 'Alternative threshold test.',
      details: 'CHINA-ONLY THRESHOLD:\n- Combined turnover within China > RMB 4 billion (~USD 580M)\n- AND at least 2 undertakings: > RMB 800 million each in China (~USD 115M)',
      thresholds: [
        { condition: 'Combined within China', requirement: '> RMB 4 billion' },
        { condition: 'Individual in China (2+)', requirement: '> RMB 800 million each' },
      ],
    },
  },

  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.8, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Thresholds not met - mandatory filing not required.',
      details: 'Transaction does not meet notification thresholds.\n\nNote: SAMR has "call-in" power under Article 26 to require notification for below-threshold concentrations with anti-competitive effects.',
    },
  },

  {
    id: 'outcome_mandatory_filing',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'MANDATORY Filing Required',
      status: 'error',
      description: 'Transaction must be notified to SAMR before implementation.',
      details: 'Article 25 AML: No concentration may be implemented without clearance.\n\nGun-jumping penalties:\n- Fines up to RMB 5 million\n- Possible unwinding of transaction\n\nReview by SAMR Antitrust Enforcement Division II.',
    },
  },

  {
    id: 'q4_simple_case',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.7 },
    data: {
      label: 'Does "Simple Case" procedure apply?',
      description: 'Streamlined procedure for non-problematic transactions.',
      details: 'Simple Case Criteria:\n- No horizontal overlap\n- Combined market share < 15% (safe harbor)\n- No vertical concerns\n- ~91% of cases qualify\n- Average review: ~24.7 days',
    },
  },

  {
    id: 'info_simple_case',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Simple Case Procedure',
      description: 'Streamlined review for qualifying transactions.',
      details: 'Timeline: ~24.7 days average\nFiling Fee: None\nLanguage: Chinese (documents in other languages need translation)\n\nCriteria:\n- Horizontal: Combined share < 15%\n- Non-horizontal: Combined share < 25%',
      thresholds: [
        { condition: 'Review period', requirement: '~25 days average' },
        { condition: 'Filing fee', requirement: 'None' },
      ],
    },
  },

  {
    id: 'info_ordinary',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Ordinary Procedure',
      description: 'Standard review for complex transactions.',
      details: 'Phase I: 30 days from acceptance\nPhase II: 90 days (if concerns arise)\nExtension: Up to 60 days\n\nTotal max: 180 days\nFiling Fee: None',
      thresholds: [
        { condition: 'Phase I', requirement: '30 days' },
        { condition: 'Phase II', requirement: '90 days' },
        { condition: 'Extension', requirement: 'Up to 60 days' },
      ],
    },
  },

  {
    id: 'q5_outcome',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'SAMR Decision',
      description: 'Possible outcomes of merger review.',
      options: ['Unconditional Clearance', 'Conditional Clearance', 'Prohibition'],
      details: 'Outcomes:\n1. Unconditional Clearance (~97% of cases)\n2. Conditional Clearance (remedies required)\n3. Prohibition (rare - only 3 cases in history)',
    },
  },

  {
    id: 'outcome_unconditional',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Unconditional Clearance',
      status: 'success',
      description: 'Transaction approved without conditions.',
    },
  },

  {
    id: 'outcome_conditional',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Conditional Clearance',
      status: 'warning',
      description: 'Approved subject to remedies.',
      details: 'Remedy Types:\n- Structural: Divestitures\n- Behavioral: Licensing, non-discrimination\n- Mixed: Combination of both',
    },
  },

  {
    id: 'outcome_prohibition',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Prohibition',
      status: 'error',
      description: 'Transaction prohibited.',
      details: 'SAMR may prohibit if concentration eliminates/restricts competition.\n\nRare outcome - only 3 cases in history as of 2025.',
    },
  },

  {
    id: 'info_call_in',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4 },
    data: {
      label: 'SAMR Call-In Power',
      description: 'Article 26 allows SAMR to review below-threshold transactions.',
      details: 'SAMR may require notification for concentrations that:\n- Do NOT meet turnover thresholds\n- Have/may have anti-competitive effects\n\nActively used in sensitive sectors:\n- Semiconductors\n- Pharmaceuticals\n- High-tech\n- Natural monopolies',
    },
  },

  {
    id: 'info_enforcement_focus',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4 },
    data: {
      label: '2025 Enforcement Focus',
      description: 'Priority sectors for SAMR review.',
      details: 'Enhanced scrutiny:\n- Sensitive sectors (semiconductors, pharma, high-tech)\n- Active call-in powers\n- Post-clearance monitoring\n- First court challenge (Tobishi v. SAMR, 2024)',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_concentration', type: 'smoothstep' },
  { id: 'e2', source: 'q1_concentration', target: 'outcome_not_concentration', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_concentration', target: 'q2_global_threshold', label: 'Yes', type: 'smoothstep' },
  { id: 'e4', source: 'q2_global_threshold', target: 'outcome_mandatory_filing', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_global_threshold', target: 'q3_china_threshold', label: 'No', type: 'smoothstep' },
  { id: 'e6', source: 'q3_china_threshold', target: 'outcome_mandatory_filing', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_china_threshold', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e8', source: 'outcome_mandatory_filing', target: 'q4_simple_case', type: 'smoothstep' },
  { id: 'e9', source: 'q4_simple_case', target: 'info_simple_case', label: 'Yes', type: 'smoothstep' },
  { id: 'e10', source: 'q4_simple_case', target: 'info_ordinary', label: 'No', type: 'smoothstep' },
  { id: 'e11', source: 'info_simple_case', target: 'q5_outcome', type: 'smoothstep' },
  { id: 'e12', source: 'info_ordinary', target: 'q5_outcome', type: 'smoothstep' },
  { id: 'e13', source: 'q5_outcome', target: 'outcome_unconditional', label: 'Clearance', type: 'smoothstep' },
  { id: 'e14', source: 'q5_outcome', target: 'outcome_conditional', label: 'Conditions', type: 'smoothstep' },
  { id: 'e15', source: 'q5_outcome', target: 'outcome_prohibition', label: 'Prohibition', type: 'smoothstep' },
  { id: 'e16', source: 'outcome_no_filing', target: 'info_call_in', type: 'smoothstep' },
  { id: 'e17', source: 'outcome_mandatory_filing', target: 'info_enforcement_focus', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
