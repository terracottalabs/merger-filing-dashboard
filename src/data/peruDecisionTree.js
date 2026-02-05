// Peru Merger Control Decision Tree
// Based on: data/South_America/Peru_20250923.md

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
      label: 'Peru Merger Control Assessment',
      description: 'Determine if Peru merger control rules apply under Law No. 31112 (Peruvian Merger Control Law).',
    },
  },

  // LEVEL 1: TURNOVER OR ASSETS THRESHOLDS
  {
    id: 'q1_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do turnover OR assets thresholds apply?',
      description: 'Turnover and assets thresholds are ALTERNATIVE (either can trigger filing).',
      details: `TURNOVER THRESHOLDS (both must be met):
- Combined Peruvian sales ≥ 118,000 Tax Units
- At least 2 parties each ≥ 18,000 Tax Units

ASSETS THRESHOLDS (both must be met):
- Combined assets in Peru ≥ 118,000 Tax Units
- At least 2 parties each ≥ 18,000 Tax Units

Note: 1 Tax Unit ≈ PEN 4,950 (~USD 1,300)
Thresholds apply to fiscal year immediately prior to concentration.`,
      thresholds: [
        { condition: 'Combined turnover OR assets', requirement: '≥ 118,000 Tax Units (~PEN 584M)' },
        { condition: 'Each of 2 parties', requirement: '≥ 18,000 Tax Units (~PEN 89M)' },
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
      description: 'Transaction does not meet Peruvian thresholds.',
      details: `The transaction is not subject to mandatory merger control filing in Peru.

Note: INDECOPI may still investigate ex officio for up to 1 year post-closing if there are reasonable indications of competition concerns (horizontal concentrations in concentrated markets, acquisition of innovative entrants, etc.).

Voluntary filing is possible if parties wish to obtain certainty.`,
    },
  },

  // LEVEL 2: CHANGE OF CONTROL
  {
    id: 'q2_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control means ability to exercise decisive and continuous influence.',
      details: `CONTROL is defined as ability to exercise decisive and continuous influence through:
- Rights of ownership or use over assets
- Rights or contractual arrangements over governing body decisions
- Ability to determine competitive strategy

Types of control:
- Sole control (majority or de facto)
- Joint control (veto rights on strategic decisions)

Transactions include:
- Mergers of independent undertakings
- Share/asset acquisitions with control
- Creation of joint ventures with joint control`,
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
      details: `The transaction does not result in a lasting change of control.

Note: Minority interests with veto rights over strategic decisions may constitute control.`,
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
      details: `Full-function test requires BOTH:

FUNCTIONAL AUTONOMY:
- Possesses human, operational, financial resources
- Can engage in economic activity independently
- Income generation from third parties is indicator

OPERATIONAL AUTONOMY:
- Conducts activities independently from parents
- Not solely providing services to parents

Examples of concentrations:
- Formation of jointly controlled enterprises
- Contractual joint ventures
- Consortiums
- Risk service contracts in mining`,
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
      details: `Joint ventures that are not "full-function" are not concentrations under Peruvian merger control.

However, the JV may be subject to general prohibition on anti-competitive agreements under Peruvian Competition Law.`,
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
      details: `Temporary change of control exemption applies when:
- Financial institutions hold securities temporarily for resale
- Do not exercise voting rights to determine competitive conduct
- Transfer shares within specified timeframe

Also: Professional insolvency administrators/liquidators`,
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
      details: `The transaction involves only temporary change of control for resale purposes.

Conditions:
- No exercise of voting rights for competitive conduct
- Transfer within specified timeframe`,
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
      details: `SIMPLIFIED notification possible when:
- No horizontal nor vertical overlap
- Acquisition of sole control by party already exercising joint control

ORDINARY/Full notification required for:
- Significant overlaps
- Complex market conditions

Note: Simplified form does NOT result in fast-track - same timelines apply.`,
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
      description: 'Streamlined form for non-problematic cases.',
      details: `FORM: Simplified notification form

Timeline:
- Completeness assessment: 10 working days
- Phase I: 30 working days from complete notification

Phase II (if initiated): 90 working days

Suspensions possible:
- 15 working days if commitments offered
- Extendable once for additional 15 working days

Filing fee: PEN 91,629.40 (~USD 24,000)

Language: Spanish (documents in other languages need simple translation)`,
      thresholds: [
        { condition: 'Phase I', requirement: '30 working days' },
        { condition: 'Phase II', requirement: '90 working days' },
        { condition: 'Filing fee', requirement: 'PEN 91,629.40' },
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
      description: 'Standard form for complex transactions.',
      details: `FORM: Ordinary/Full notification form

Timeline:
- Completeness assessment: 10 working days
- Phase I: 30 working days
- Phase II: 90 working days (if initiated)

Suspensions possible:
- 15 working days (commitments)
- Extendable once for additional 30 working days

Filing fee: PEN 91,629.40 (~USD 24,000)

Language: Spanish (documents in other languages need simple translation)`,
      thresholds: [
        { condition: 'Phase I', requirement: '30 working days' },
        { condition: 'Phase II', requirement: '90 working days' },
        { condition: 'Filing fee', requirement: 'PEN 91,629.40' },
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
      details: `STANDSTILL OBLIGATION:
- Transaction CANNOT be implemented before approval
- Must file PRIOR to execution
- No carve-out provisions

Consequences of implementation without approval:
- All acts performed are without legal effect
- Fine up to 1,000 Tax Units (~PEN 4.95M)
  OR up to 10% of gross sales/income
- Corrective measures: dissolution or divestiture`,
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
      description: 'Commission authorizes the transaction.',
      details: `The Competition Commission has authorized the transaction.

The merger can now proceed.`,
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
      details: `The Commission has approved the transaction subject to conditions.

Remedies may be:
- Structural (divestitures)
- Behavioral
- With or without time limitations

Failure to comply can result in prohibition or dissolution.`,
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'Commission prohibits the transaction.',
      details: `The Commission may prohibit if merger would create dominant position or adversely affect effective competition.

APPEAL:
- Parties may appeal to Competition Tribunal within 15 working days
- Tribunal decision may be subject to judicial review within 3 months

Third parties cannot appeal.`,
    },
  },

  // SERIES OF TRANSACTIONS NOTE
  {
    id: 'info_series',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Series of Transactions',
      description: 'Multiple transactions treated as single concentration.',
      details: `Transactions by same economic agents within 2 years are deemed single concentration operation.

Must notify before execution of final act that causes thresholds to be surpassed.

Cannot apply different calculation criteria for different transactions in series.`,
    },
  },
];

export const initialEdges = [
  // Start to thresholds
  { id: 'e1', source: 'start', target: 'q1_thresholds', type: 'smoothstep' },

  // Thresholds
  { id: 'e2', source: 'q1_thresholds', target: 'q2_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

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

  // To series note
  { id: 'e18', source: 'info_simplified', target: 'info_series', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
