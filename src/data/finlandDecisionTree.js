// Finland Merger Control Decision Tree
// Based on: data/Europe/Finland_20260106_new.md
// Primary Legislation: Competition Act (Kilpailulaki) 948/2011
// Latest Amendment: 749/2024 (effective 1 January 2025)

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
      label: 'Finland Merger Control Assessment',
      description: `Determine if Finland merger control rules apply under the Finnish Competition Act (Kilpailulaki 948/2011).

LATEST AMENDMENT: 749/2024 (effective 1 January 2025)
- Adds information exchange with Food Market Ombudsman

THRESHOLDS (effective 1.1.2023 via amendment 920/2022):
- Combined Finnish turnover ≥ EUR 100 million
- At least two parties each ≥ EUR 10 million

Official sources:
- Finnish: https://www.finlex.fi/fi/lainsaadanto/2011/948
- English (unofficial, outdated): https://www.finlex.fi/en/legislation/translations/2011/eng/948
- FCCA: https://www.kkv.fi/en/competition-affairs/competition-act/`,
    },
  },

  // LEVEL 1: EU ONE-STOP SHOP CHECK
  {
    id: 'q1_eu_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do EU merger thresholds apply?',
      description: 'EU one-stop shop principle - if EU thresholds met, Finnish rules do not apply.',
      details: 'EU "one-stop shop" principle:\n\nIf EU merger control thresholds are met:\n- Finnish merger control rules DO NOT apply\n- File with European Commission only\n\nCheck EU thresholds:\n- Combined worldwide > EUR 5 billion\n- EU-wide each of 2 parties > EUR 250 million\n\nOR alternative thresholds:\n- Combined worldwide > EUR 2.5 billion\n- 3+ Member States with combined > EUR 100M each\n- Each of 2 parties > EUR 25M in those 3 States',
    },
  },

  // EU JURISDICTION
  {
    id: 'outcome_eu_jurisdiction',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'EU Jurisdiction Applies',
      status: 'success',
      description: 'File with European Commission only.',
      details: 'EU one-stop shop applies - Finnish merger control rules do not apply.\n\nFile notification with European Commission.\n\nSee EU decision tree for details.',
    },
  },

  // LEVEL 2: FINNISH TURNOVER THRESHOLDS
  {
    id: 'q2_finland_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do Finnish turnover thresholds apply?',
      description: 'Both cumulative thresholds must be met ("100+10" rule effective 1.1.2023).',
      details: `CUMULATIVE thresholds (ALL must be met):

1. Combined total annual turnover in Finland ≥ EUR 100 million

2. At least TWO undertakings each have turnover in Finland ≥ EUR 10 million

NOTE: These thresholds were revised by amendment 920/2022, effective 1 January 2023 (the "100+10" rule).

Turnover calculation:
- Based on most recent audited accounts
- Net turnover from sale of products/services
- After deduction of VAT and taxes
- After deduction of turnover between associated undertakings
- Finnish turnover = sales to customers resident in Finland

Primary Legislation: Competition Act (Kilpailulaki) 948/2011
Latest Amendment: 749/2024 (information exchange with Food Market Ombudsman, effective 1.1.2025)
English Translation Note: Unofficial translation last updated 14.9.2023 (does not include amendment 749/2024)`,
      thresholds: [
        { condition: 'Combined Finnish turnover', requirement: '≥ EUR 100 million' },
        { condition: 'Each of 2 parties', requirement: '≥ EUR 10 million' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Finnish turnover thresholds.',
      details: 'The transaction is not subject to mandatory merger control filing in Finland.\n\nNote: Finnish Competition and Consumer Authority will only handle notification if thresholds are met or if referral from European Commission allows it.',
    },
  },

  // LEVEL 3: CHANGE OF CONTROL
  {
    id: 'q3_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control means possibility of exercising decisive influence.',
      details: 'Control defined as:\n- Possibility of exercising decisive influence over actions and competitive behavior\n- May be held by one or more persons/businesses jointly\n- Interpreted according to EU competition law\n\nTransactions include:\n- Acquisition of control\n- Acquisition of whole or part of business\n- Merger\n- Creation of full-function joint venture',
    },
  },

  // NO CONCENTRATION
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'No change of control - not subject to merger control.',
      details: 'The transaction does not result in a lasting change of control.\n\nNote: Minority interests without control are generally not subject to merger control, unless de facto control exists.',
    },
  },

  // LEVEL 4: FULL-FUNCTION JV
  {
    id: 'q4_full_function',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Is the joint venture "full-function"?',
      description: 'Only full-function JVs are concentrations under merger control.',
      details: 'Full-function JV test:\n- Performs on lasting basis all functions of autonomous economic entity\n- Has sufficient resources to operate independently\n- Not dependent on parents for key business decisions\n\nTransactions regarding JVs subject to merger control:\n- Establishment of JV\n- Change from joint to sole control\n- Dissolution (if business transferred)\n- Change in activities (with asset transfer)\n- Change in participants/owners',
    },
  },

  // JV NOT CONCENTRATION
  {
    id: 'outcome_jv_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'JV Not a Concentration',
      status: 'success',
      description: 'Non-full-function JV not subject to merger control.',
      details: 'The joint venture is not full-function and therefore not a concentration under Finnish merger control.\n\nHowever, coordination between JV parents may be assessed under general prohibition on anti-competitive agreements.',
    },
  },

  // LEVEL 5: NOTIFICATION TIMING
  {
    id: 'q5_notification_timing',
    type: 'info',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Notification Requirements',
      description: 'When and how to notify.',
      details: 'WHEN TO NOTIFY:\n- When binding agreement concluded\n- When takeover bid published\n- When controlling interest acquired\n\nSTANDSTILL OBLIGATION:\n- Transaction may NOT be implemented before approval\n- Normal preparatory reversible steps allowed\n\nPRE-NOTIFICATION:\n- Finnish Competition and Consumer Authority encourages pre-notification consultations',
    },
  },

  // LEVEL 6: REVIEW PROCESS
  {
    id: 'q6_review_process',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Review Process Phases',
      description: 'Two-phase review system.',
      details: 'Phase I:\n- 23 working days\n- Initial assessment of competition concerns\n\nPhase II (if initiated):\n- 69 working days\n- Extendable by max 46 working days\n- In-depth investigation\n\nMarket Court (if referred):\n- 69 working days\n\nTotal procedure may be up to 207 working days',
      thresholds: [
        { condition: 'Phase I', requirement: '23 working days' },
        { condition: 'Phase II', requirement: '69 working days' },
        { condition: 'Phase II extension', requirement: '+46 working days' },
        { condition: 'Market Court', requirement: '69 working days' },
      ],
    },
  },

  // LEVEL 7: SUBSTANTIVE TEST
  {
    id: 'q7_substantive_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Substantive Assessment',
      description: 'Significant impediment to effective competition test.',
      details: 'Test applied:\n"Significantly impede effective competition in Finnish markets or substantial part thereof, in particular as a result of creation or strengthening of dominant position"\n\nFactors considered:\n- Market shares and concentration\n- Competitive constraints\n- Entry barriers\n- Countervailing buyer power\n- Efficiencies (efficiency defense)\n- Failing firm defense',
    },
  },

  // OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'Authority approves the transaction.',
      details: 'The Finnish Competition and Consumer Authority has cleared the transaction.\n\nThe merger can now be implemented.',
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments.',
      details: 'The Authority has approved the transaction subject to conditions/commitments.\n\nRemedies may be structural or behavioral.\n\nFailure to comply can result in divestiture orders or other measures.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'Market Court may prohibit merger.',
      details: 'Only Market Court of Finland may prohibit merger or order dissolution.\n\nFinnish Competition and Consumer Authority may propose prohibition to Market Court.\n\nAPPEAL:\n- Market Court decisions may be appealed to Supreme Administrative Court if leave to appeal granted',
    },
  },

  // FOREIGN INVESTMENT
  {
    id: 'info_foreign_investment',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Foreign Investment Control',
      description: 'Screening of foreign acquisitions.',
      details: 'Act on Monitoring of Foreign Corporate Acquisitions applies:\n\nFOREIGN OWNER:\n- Entity not domiciled in EU/EFTA Member State\n- Or controlled by such entity (≥10% votes)\n\nOWNERSHIP THRESHOLDS for notification:\n- 10%, 33%, or 50% of votes\n\nSCOPE:\n- National defense\n- Security of supply\n- Functions fundamental to society\n\nAUTHORITY:\nMinistry of Economic Affairs and Employment',
      thresholds: [
        { condition: 'Foreign owner', requirement: 'Non-EU/EFTA entity' },
        { condition: 'Control threshold', requirement: '≥10% votes' },
      ],
    },
  },

  // GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Gun-Jumping and Penalties',
      description: 'Implementation before approval and fines.',
      details: 'STANDSTILL OBLIGATION:\n- Implementation before approval prohibited\n- Normal preparatory reversible steps allowed\n- Exemption may be granted by Authority or Market Court\n\nPENALTIES for implementing without approval:\n- Fine up to 10% of parties\' worldwide turnover\n- Market Court may prohibit or order dissolution\n\nDUE DILIGENCE:\n- Must prevent exchange of competitively-sensitive information\n- Competition protocols recommended',
    },
  },

  // REFERRAL
  {
    id: 'info_referral',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 1.5 },
    data: {
      label: 'Referral to/from EU',
      description: 'Possible referral mechanisms.',
      details: 'REFERRAL FROM EU:\n- European Commission may refer merger to Finnish Authority\n\nREFERRAL TO EU:\n- If thresholds met in ≥3 EU Member States, parties may request single notification to Commission\n- Finnish Authority may also request Commission examine merger that affects trade between Member States',
    },
  },
];

export const initialEdges = [
  // Start to EU check
  { id: 'e1', source: 'start', target: 'q1_eu_thresholds', type: 'smoothstep' },

  // EU check
  { id: 'e2', source: 'q1_eu_thresholds', target: 'outcome_eu_jurisdiction', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_eu_thresholds', target: 'q2_finland_thresholds', label: 'No', type: 'smoothstep' },

  // Finland thresholds
  { id: 'e4', source: 'q2_finland_thresholds', target: 'q3_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_finland_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e6', source: 'q3_change_of_control', target: 'q4_full_function', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // Full function
  { id: 'e8', source: 'q4_full_function', target: 'q5_notification_timing', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4_full_function', target: 'outcome_jv_not_concentration', label: 'No', type: 'smoothstep' },

  // To review process
  { id: 'e10', source: 'q5_notification_timing', target: 'q6_review_process', type: 'smoothstep' },

  // To substantive test
  { id: 'e11', source: 'q6_review_process', target: 'q7_substantive_test', type: 'smoothstep' },

  // Outcomes
  { id: 'e12', source: 'q7_substantive_test', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e13', source: 'q7_substantive_test', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e14', source: 'q7_substantive_test', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // To foreign investment
  { id: 'e15', source: 'q6_review_process', target: 'info_foreign_investment', type: 'smoothstep' },

  // To gun jumping
  { id: 'e16', source: 'q5_notification_timing', target: 'info_gun_jumping', type: 'smoothstep' },

  // To referral
  { id: 'e17', source: 'q1_eu_thresholds', target: 'info_referral', label: 'Referral?', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
