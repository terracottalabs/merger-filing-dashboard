// Colombia Merger Control Decision Tree
// Based on: Kimi_Agent/colombia_merger_control_research.md

const VERTICAL_GAP = 250;
const HORIZONTAL_GAP = 450;
const CENTER_X = 600;

export const initialNodes = [
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'Colombia Merger Control Assessment',
      description: 'Determine if Colombian merger control rules apply under Law 1340 of 2009.',
    },
  },

  {
    id: 'q1_concentration',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Is this a concentration affecting Colombia?',
      description: 'Transactions resulting in change of "competitive control" in Colombia.',
      details: 'Concentrations include:\n- Mergers\n- Acquisitions of control\n- Joint ventures meeting full-function test\n- Control = influencing corporate policy/strategy/asset disposal\n\nForeign-to-foreign with Colombian effects are caught.',
    },
  },

  {
    id: 'outcome_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'Transaction does not qualify as a concentration.',
    },
  },

  {
    id: 'q2_economic_threshold',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does the economic threshold apply?',
      description: '2025 threshold: COP 81.7 billion (~USD 20 million).',
      details: 'ECONOMIC THRESHOLD (2025):\n- Parties individually or jointly had:\n  - Operating income OR total assets > COP 81,722,399,431\n\nCalculation:\n- Usually based on Colombian income/assets\n- If no direct Colombia presence: worldwide basis',
      thresholds: [
        { condition: 'Operating income or assets', requirement: '> COP 81.7 billion (~USD 20M)' },
      ],
    },
  },

  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction below threshold - general authorization presumption.',
      details: 'Transaction below economic threshold.\n\nNote: Conglomerate mergers with no overlap may also be exempt.',
    },
  },

  {
    id: 'q3_overlap_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is there horizontal or vertical overlap?',
      description: 'Same economic activity or value chain connection.',
      details: 'SUBJECTIVE THRESHOLD:\n- Same economic activity (horizontal), OR\n- Different levels of same value chain (vertical)\n\nMarket share determines filing type.',
    },
  },

  {
    id: 'outcome_exempt_overlap',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Exempt - No Overlap',
      status: 'success',
      description: 'Conglomerate merger - no filing required.',
    },
  },

  {
    id: 'q4_market_share',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'What is the combined market share?',
      description: '20% threshold determines filing type.',
      options: ['Below 20%', '20% or above'],
      details: 'Market Share Test:\n- Below 20%: Short-form notification\n- 20% or above: Full filing/Pre-assessment',
    },
  },

  {
    id: 'info_short_form',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Short-Form Notification',
      description: 'Non-suspensory notification for below 20% share.',
      details: 'Type: Non-suspensory\nTimeline: 10 business days for acknowledgment\nFiling Fee (2025): COP 3,596,000 (~USD 883)\n\nEffect: Deemed authorized upon receipt acknowledgment\nDocuments: Tax ID, financials, transaction description, market shares',
      thresholds: [
        { condition: 'Timeline', requirement: '10 business days' },
        { condition: 'Filing fee', requirement: 'COP 3,596,000 (~USD 883)' },
      ],
    },
  },

  {
    id: 'info_full_filing',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Full Filing / Pre-Assessment',
      description: 'Suspensory filing for 20%+ market share.',
      details: 'Phase I: 30 business days\nFiling Fee (2025): COP 19,491,650 (~USD 4,788)\n\nPhase II (if concerns):\n- 3 months (extendable once)\n- Fee: COP 35.9M - 51.3M (~USD 8,821 - 12,603)\n\nLanguage: Spanish\n\nNote: If SIC exceeds deadline, transaction deemed approved.',
      thresholds: [
        { condition: 'Phase I', requirement: '30 business days' },
        { condition: 'Phase II', requirement: '3 months (extendable)' },
      ],
    },
  },

  {
    id: 'q5_sector',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Is this a special sector?',
      description: 'Financial and aviation sectors have special rules.',
      options: ['Financial', 'Aviation', 'Other'],
      details: 'Financial Sector: Superintendence of Finance reviews (must request SIC opinion)\nAviation Sector: Aerocivil reviews (may consult SIC)\nOther: SIC has exclusive jurisdiction',
    },
  },

  {
    id: 'info_financial',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Financial Sector',
      description: 'Superintendence of Finance has primary jurisdiction.',
      details: 'Authority: Superintendencia Financiera\nProcess: Must request non-binding SIC opinion\nSIC Role: Advisory only for financial institutions',
    },
  },

  {
    id: 'info_aviation',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Aviation Sector',
      description: 'Aerocivil has primary jurisdiction.',
      details: 'Authority: Unidad Administrativa Especial de Aeronautica Civil\nProcess: May consult SIC as common practice\nNote: SIC still has gun-jumping enforcement power',
    },
  },

  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'SIC authorizes the transaction.',
    },
  },

  {
    id: 'outcome_cleared_remedies',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Cleared with Remedies',
      status: 'warning',
      description: 'Approved subject to conditions.',
      details: 'SIC can impose:\n- Behavioral remedies (conduct commitments)\n- Structural remedies (divestitures - preferred by SIC)',
    },
  },

  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Strict standstill for full filings.',
      details: 'SANCTIONS:\n- Companies: Up to ~USD 20 million\n- Individuals: Up to ~USD 500,000\n- Structural: Reversal of transaction possible\n- Nullity: Transaction may be declared void\n\nStatute of Limitations: 5 years',
    },
  },

  {
    id: 'info_jv_test',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Joint Venture Full-Function Test',
      description: 'JVs must meet criteria to be concentrations.',
      details: 'Full-Function JV Requirements:\n1. Permanent/long-lasting (not temporary)\n2. Non-complementary activity development\n3. Fully functional - autonomous capacity\n\nCooperative JVs assessed under anti-competitive agreements rules.',
    },
  },
];

export const initialEdges = [
  { id: 'e1', source: 'start', target: 'q1_concentration', type: 'smoothstep' },
  { id: 'e2', source: 'q1_concentration', target: 'outcome_not_concentration', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_concentration', target: 'q2_economic_threshold', label: 'Yes', type: 'smoothstep' },
  { id: 'e4', source: 'q2_economic_threshold', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e5', source: 'q2_economic_threshold', target: 'q3_overlap_test', label: 'Yes', type: 'smoothstep' },
  { id: 'e6', source: 'q3_overlap_test', target: 'outcome_exempt_overlap', label: 'No overlap', type: 'smoothstep' },
  { id: 'e7', source: 'q3_overlap_test', target: 'q4_market_share', label: 'Has overlap', type: 'smoothstep' },
  { id: 'e8', source: 'q4_market_share', target: 'info_short_form', label: 'Below 20%', type: 'smoothstep' },
  { id: 'e9', source: 'q4_market_share', target: 'info_full_filing', label: '20%+', type: 'smoothstep' },
  { id: 'e10', source: 'info_short_form', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e11', source: 'info_full_filing', target: 'q5_sector', type: 'smoothstep' },
  { id: 'e12', source: 'q5_sector', target: 'info_financial', label: 'Financial', type: 'smoothstep' },
  { id: 'e13', source: 'q5_sector', target: 'info_aviation', label: 'Aviation', type: 'smoothstep' },
  { id: 'e14', source: 'q5_sector', target: 'outcome_cleared_remedies', label: 'Other', type: 'smoothstep' },
  { id: 'e15', source: 'info_financial', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e16', source: 'info_aviation', target: 'outcome_cleared', type: 'smoothstep' },
  { id: 'e17', source: 'info_full_filing', target: 'info_gun_jumping', type: 'smoothstep' },
  { id: 'e18', source: 'q3_overlap_test', target: 'info_jv_test', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
