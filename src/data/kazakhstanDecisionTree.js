// Kazakhstan Merger Control Decision Tree
// Based on: Kimi_Agent/kazakhstan_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Kazakhstan Merger Control Assessment',
      description: 'Determine if Kazakh merger control applies under Entrepreneurial Code No. 375-V ZRK.',
    },
  },

  {
    id: 'q1_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'What type of transaction is this?',
      description: 'Kazakhstan has a two-pillar system with different filing requirements.',
      options: ['Merger/Accession', '>50% Share Acquisition', 'Asset Acquisition', 'Control Rights', 'Management Overlap'],
      details: 'EX-ANTE (Pre-merger, SUSPENSORY):\n1. Corporate reorganization by merger/accession\n2. Acquisition of >50% voting shares\n\nEX-POST (Post-merger, within 45 days):\n3. Acquisition of main assets/intangibles (>20% of book value)\n4. Acquisition of control rights\n5. Same individuals in management bodies',
    },
  },

  {
    id: 'q2_threshold',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2.2 },
    data: {
      label: 'Does the threshold apply?',
      description: 'Global aggregate threshold for economic concentration.',
      details: 'THRESHOLD (2024): 10,000,000 MCI\n- MCI 2024: 3,692 KZT\n- Threshold: ~36,920,000,000 KZT (~USD 77-80 million)\n\nApplies to GLOBAL aggregate of:\n- Book value of assets (including group companies), OR\n- Aggregate turnover for last financial year',
      thresholds: [
        { condition: 'Global assets or turnover', requirement: '> 10M MCI (~USD 77-80M)' },
      ],
    },
  },

  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.2 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Below threshold - no notification required.',
      details: 'Transaction does not meet the 10M MCI threshold.\n\nNote: Dominant entities must file regardless of threshold.',
    },
  },

  {
    id: 'q3_dominant',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Are any parties in the Register of Dominant Undertakings?',
      description: 'Dominant entities must file regardless of thresholds.',
      details: 'Entities listed in the Register of Dominant Undertakings must file for ANY economic concentration, regardless of value thresholds.',
    },
  },

  {
    id: 'q4_exemptions',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'Does an exemption apply?',
      description: 'Certain transactions are exempt from merger control.',
      details: 'EXEMPTIONS:\n- Group internal transactions\n- Financial institutions (shares for resale, no voting)\n- Bankruptcy administrator appointments\n- New entity incorporation (JVs/subsidiaries, except state enterprises)\n- State-mandated transactions\n\nForeign-to-foreign: Generally exempt unless involves Kazakh assets/shares or restricts competition in Kazakhstan.',
    },
  },

  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Exempt from Filing',
      status: 'success',
      description: 'Transaction qualifies for exemption.',
    },
  },

  {
    id: 'info_ex_ante',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.1 },
    data: {
      label: 'Ex-Ante Filing (Suspensory)',
      description: 'Pre-merger approval required for Types 1 & 2.',
      details: 'Types:\n- Corporate merger/accession\n- >50% voting share acquisition\n\nTIMELINE (2024):\n- Completeness check: 5 business days\n- Phase I: 15 business days\n- Phase II: Suspended (if market analysis needed)\n- Maximum: 12 months (including suspensions)\n- Practical: 3-4 months\n\nCANNOT close before approval',
      thresholds: [
        { condition: 'Completeness check', requirement: '5 business days' },
        { condition: 'Phase I', requirement: '15 business days' },
        { condition: 'Maximum', requirement: '12 months' },
      ],
    },
  },

  {
    id: 'info_ex_post',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.1 },
    data: {
      label: 'Ex-Post Filing (Non-Suspensory)',
      description: 'Post-merger notification for Types 3, 4 & 5.',
      details: 'Types:\n- Asset acquisition (>20% of book value)\n- Control rights acquisition\n- Management overlap\n\nDEADLINE: Within 45 calendar days after completion\n\nTransaction CAN close before notification',
    },
  },

  {
    id: 'info_penalties',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Penalties for Non-Compliance',
      description: 'Sanctions for violations.',
      details: 'Failure to file/Late notification:\n- Up to 1,600 MCI (~USD 12,000)\n\nImplementing without approval (ex-ante):\n- Transaction may be invalidated by court\n\n2024 MCI: 3,692 KZT\n2025 MCI: 3,932 KZT',
    },
  },

  {
    id: 'info_digital',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.5 },
    data: {
      label: '2024 Digital Reforms',
      description: 'Recent improvements to merger control process.',
      details: 'June 2024 Amendments:\n- Shorter deadlines\n- Reduced information requirements\n- Fully digital filing system\n- Asset acquisitions moved to ex-post regime\n\nFiling fee: None (free)',
    },
  },

  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'APDC has authorized the transaction.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_transaction_type', type: 'smoothstep' },
  { id: 'e2', source: 'q1_transaction_type', target: 'q2_threshold', type: 'smoothstep' },
  { id: 'e3', source: 'q2_threshold', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e4', source: 'q2_threshold', target: 'q3_dominant', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q3_dominant', target: 'q4_exemptions', label: 'No', type: 'smoothstep' },
  { id: 'e6', source: 'q3_dominant', target: 'q4_exemptions', label: 'Yes (file required)', type: 'smoothstep' },
  { id: 'e7', source: 'q4_exemptions', target: 'outcome_exempt', label: 'Yes', type: 'smoothstep' },
  { id: 'e8', source: 'q4_exemptions', target: 'info_ex_ante', label: 'No', type: 'smoothstep' },
  { id: 'e9', source: 'q4_exemptions', target: 'info_ex_post', type: 'smoothstep' },
  { id: 'e10', source: 'info_ex_ante', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e11', source: 'info_ex_post', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e12', source: 'q2_threshold', target: 'info_penalties', type: 'smoothstep' },
  { id: 'e13', source: 'info_ex_ante', target: 'info_digital', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
