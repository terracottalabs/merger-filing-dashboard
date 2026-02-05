// Argentina Merger Control Decision Tree
// Based on: data/South_America/Argentina_20260127.md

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
      label: 'Argentina Merger Control Assessment',
      description: 'Determine if Argentina merger control rules apply under the Defence of Competition Act No. 27,442.',
    },
  },

  // LEVEL 1: TURNOVER THRESHOLD
  {
    id: 'q1_turnover_threshold',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does the turnover threshold apply?',
      description: 'Combined Argentine turnover of involved businesses exceeds threshold.',
      details: 'Turnover threshold: Exceeds 100,000,000 adjustable units\n(Currently approx. ARS 145,005,000,000 or ~USD 140 million)\n\nTurnover includes total sales in Argentina by:\n- Target business (and controlled businesses)\n- Acquiring business (and controlled businesses)\n\nNote: Seller and its parents/affiliates are NOT included.',
      thresholds: [
        { condition: 'Combined Argentine turnover', requirement: '> 100M adjustable units (~ARS 145B)' },
        { condition: 'Seller turnover', requirement: 'NOT included in calculation' },
      ],
    },
  },

  // LEVEL 2: VALUE OF TRANSACTION THRESHOLD (DE MINIMIS)
  {
    id: 'q2_transaction_value',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Does de minimis exemption apply?',
      description: 'Transaction value exemption for small deals.',
      details: 'EXEMPT if BOTH:\n1. Total purchase price ≤ 20M adjustable units (~ARS 29B)\n2. Value of Argentine assets acquired ≤ 20M adjustable units\n\nUNLESS during preceding 12 months, acquirer was involved in transactions in same market that jointly exceed such amount OR 60M adjustable units in last 36 months.',
      thresholds: [
        { condition: 'Purchase price', requirement: '≤ 20M adjustable units (~ARS 29B)' },
        { condition: 'Asset value', requirement: '≤ 20M adjustable units (~ARS 29B)' },
        { condition: 'Series of transactions', requirement: '≤ 60M units in 36 months' },
      ],
    },
  },

  // NO FILING - THRESHOLDS NOT MET
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 1.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Argentine turnover thresholds.',
      details: 'The transaction is not subject to mandatory merger control filing in Argentina.\n\nNote: General competition rules (Defence of Competition Act) still apply to any anti-competitive conduct.',
    },
  },

  // LEVEL 3: CHANGE OF CONTROL CHECK
  {
    id: 'q3_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control means ability to influence competitively sensitive decisions.',
      details: 'Control includes:\n- Sole control: One entity has all powers to determine competitive strategy\n- Joint control: Two+ entities simultaneously influence competitively sensitive decisions\n- Substantial influence: Can veto decisions exceeding standard minority rights\n\nTransactions requiring control change:\n- Mergers between companies\n- Share acquisitions granting control\n- Asset transfers granting major influence\n- Any agreement transferring control factually or legally',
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
      details: 'The transaction does not result in a change of control and therefore does not constitute a concentration under Argentine merger control rules.\n\nNote: General competition rules may still apply to the arrangement.',
    },
  },

  // LEVEL 4: ONE PARTY EXEMPTION
  {
    id: 'q4_one_party_exemption',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Does one-party exemption apply?',
      description: 'Special exemption for foreign acquirers with no prior Argentina presence.',
      details: 'EXEMPT if:\n- Acquisition of only ONE company in Argentina\n- By foreign company with NO prior assets/shares in Argentina\n- AND exports to Argentina have NOT been significant, usual and frequent in last 36 months\n\nOR\n\n- Acquisition of company with NO activity in Argentina in last year\n- UNLESS main activities are the same as acquiring company',
    },
  },

  // EXEMPT - ONE PARTY
  {
    id: 'outcome_one_party_exempt',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Exempt - One Party Rule',
      status: 'success',
      description: 'Foreign acquirer with no prior Argentine presence.',
      details: 'The transaction is exempt under the one-party rule for foreign acquirers.\n\nThis exemption applies when a foreign company acquires its first business in Argentina and has not been significantly exporting to Argentina in the preceding 36 months.',
    },
  },

  // LEVEL 5: NOTIFICATION PROCEDURE
  {
    id: 'q5_notification_procedure',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Which notification procedure applies?',
      description: 'Determine if Summary (PROSUM) or Ordinary procedure applies.',
      details: 'SUMMARY PROCEDURE (PROSUM) - Form F0 only:\n- Conglomerates (no overlap)\n- Change from joint to sole control\n- Horizontal: Combined share <20%\n- Horizontal: Combined share <50% AND HHI delta <150\n- Vertical: Individual shares <30%\n\nExclusions from PROSUM:\n- Post-transaction HHI >2,500\n- Eliminates vigorous competitor\n- Combines major innovative entities\n- Portfolio effects\n- National regulator opposes\n\nORDINARY PROCEDURE - Forms F0 + F1 (+F2 if required)',
      options: ['Summary (PROSUM)', 'Ordinary Procedure'],
    },
  },

  // INFO: SUMMARY PROCEDURE
  {
    id: 'info_summary',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Summary Procedure (PROSUM)',
      description: 'Streamlined review for non-problematic cases.',
      details: 'FORM F0 only\n\nTimeline: 45 business days from complete filing\n(Note: In practice often longer due to information requests)\n\nFiling fee: Currently none (expected in future)\n\nLanguage: Spanish\n\nKey documents:\n- Power of attorney (notarized/legalized)\n- Transaction agreements\n- Corporate charts\n- Balance sheets',
      thresholds: [
        { condition: 'Review period', requirement: '45 business days' },
        { condition: 'Filing fee', requirement: 'None (currently)' },
        { condition: 'Form', requirement: 'F0 only' },
      ],
    },
  },

  // INFO: ORDINARY PROCEDURE
  {
    id: 'info_ordinary',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Ordinary Procedure',
      description: 'Standard review for complex transactions.',
      details: 'Forms F0 + F1 required\nForm F2 may be requested by Authority\n\nTimeline:\n- Phase I: 45 business days\n- Phase II: 120 additional business days\n\nFiling fee: Currently none (expected in future)\n\nLanguage: Spanish\n\nAdditional documents for F1:\n- Market analyses, reports, studies\n- Authorizations for foreign authority information sharing',
      thresholds: [
        { condition: 'Phase I', requirement: '45 business days' },
        { condition: 'Phase II', requirement: '+120 business days' },
        { condition: 'Filing fee', requirement: 'None (currently)' },
      ],
    },
  },

  // LEVEL 6: TIMING OF NOTIFICATION
  {
    id: 'q6_timing',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'When must notification be filed?',
      description: 'Current regime allows post-closing notification.',
      details: 'CURRENT REGIME:\nMust file within ONE WEEK of the earlier of:\n- Execution of agreement\n- Publication of tender offer\n- Actual acquisition of controlling interest\n\nEx-ante regime (expected Nov 2026):\nChange of control CANNOT take place before approval\n(One year after ANC implementation - ANC appointed 17 Nov 2025)\n\nNote: Parties can approach Authority for pre-notification consultations.',
    },
  },

  // LEVEL 7: OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 6.8 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'Authority authorizes the transaction.',
      details: 'The Antitrust Authority has authorized the transaction.\n\nThe merger can now proceed/continue.\n\nNote: Authority may revoke approval if incorrect/misleading information was provided or if parties do not comply with commitments.',
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.8 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments/conditions.',
      details: 'The Authority may impose structural or behavioral commitments to address competition concerns.\n\nCommitments may include:\n- Divestitures\n- Behavioral undertakings\n- Time-limited conditions\n\nFailure to comply can result in revocation of approval.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.8 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'Authority denies approval.',
      details: 'The Authority may prohibit transactions that:\n- Restrict or distort competition\n- Have adverse impact on general economic interest\n\nAPPEAL:\nNotifying parties may appeal to Federal Civil and Commercial Court of Appeals.',
    },
  },

  // LEVEL 8: TACIT APPROVAL
  {
    id: 'info_tacit_approval',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Tacit Approval',
      description: 'Silence equals consent if deadlines pass.',
      details: 'If the Antitrust Authority fails to resolve within the specified time limits (plus any suspensions), the transaction shall be deemed TACITLY APPROVED.\n\nNote: Deadlines can be suspended by:\n- Request for Form F2 filing\n- Request for missing information\n- Authority resolution on specified grounds',
    },
  },

  // GUN JUMPING INFO
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Gun-Jumping Penalties',
      description: 'Current penalties for failure to notify.',
      details: 'CURRENT REGIME:\nFailure to notify in due time: Daily fine up to 0.1% of consolidated national turnover\n(or max 750,000 adjustable units if criteria cannot be applied)\n\nFUTURE EX-ANTE REGIME (from Nov 2026):\nClosing without approval will be sanctioned as antitrust infringement\n- Authority may order reversal of transaction\n- Penalties for implementation without clearance',
    },
  },
];

export const initialEdges = [
  // Start to turnover threshold
  { id: 'e1', source: 'start', target: 'q1_turnover_threshold', type: 'smoothstep' },

  // Turnover threshold
  { id: 'e2', source: 'q1_turnover_threshold', target: 'q3_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_turnover_threshold', target: 'q2_transaction_value', label: 'No', type: 'smoothstep' },

  // Transaction value exemption
  { id: 'e4', source: 'q2_transaction_value', target: 'outcome_no_filing', label: 'Yes (exempt)', type: 'smoothstep' },
  { id: 'e5', source: 'q2_transaction_value', target: 'outcome_no_filing', label: 'No (thresholds not met)', type: 'smoothstep' },

  // Change of control
  { id: 'e6', source: 'q3_change_of_control', target: 'q4_one_party_exemption', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // One party exemption
  { id: 'e8', source: 'q4_one_party_exemption', target: 'outcome_one_party_exempt', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4_one_party_exemption', target: 'q5_notification_procedure', label: 'No', type: 'smoothstep' },

  // Notification procedure
  { id: 'e10', source: 'q5_notification_procedure', target: 'info_summary', label: 'Summary', type: 'smoothstep' },
  { id: 'e11', source: 'q5_notification_procedure', target: 'info_ordinary', label: 'Ordinary', type: 'smoothstep' },

  // To timing
  { id: 'e12', source: 'info_summary', target: 'q6_timing', type: 'smoothstep' },
  { id: 'e13', source: 'info_ordinary', target: 'q6_timing', type: 'smoothstep' },

  // To gun jumping info
  { id: 'e14', source: 'info_summary', target: 'info_gun_jumping', type: 'smoothstep' },

  // Outcomes
  { id: 'e15', source: 'q6_timing', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e16', source: 'q6_timing', target: 'outcome_cleared_conditions', label: 'With Conditions', type: 'smoothstep' },
  { id: 'e17', source: 'q6_timing', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // To tacit approval
  { id: 'e18', source: 'info_ordinary', target: 'info_tacit_approval', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
