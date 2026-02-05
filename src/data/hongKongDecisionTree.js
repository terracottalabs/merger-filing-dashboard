// Hong Kong Merger Control Decision Tree
// Based on: data/Asia_Oceania/HongKong_20210518.md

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
      label: 'Hong Kong Merger Control Assessment',
      description: 'Determine if Hong Kong merger control rules apply to your transaction under the Competition Ordinance (Cap 619).',
    },
  },

  // LEVEL 1: CARRIER LICENSE CHECK (Most important gateway question)
  {
    id: 'q1_carrier_license',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does any party hold a Carrier License in Hong Kong?',
      description: 'This is the KEY threshold question. The Merger Rule ONLY applies to transactions involving Carrier License holders.',
      details: 'A Carrier License is issued to network operators including:\n- Local fixed network operators\n- External fixed network operators\n- Mobile network operators\n\nThese licensees establish and maintain wired or wireless transmission facilities that carry communications between locations.',
    },
  },

  // LEVEL 2: Secondary carrier check OR transaction type
  {
    id: 'q1a_indirect_control',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Does any party control a Carrier License holder?',
      description: 'Check if any party directly or indirectly controls an undertaking that holds a Carrier License.',
      details: '"Control" means having "decisive influence" over strategic commercial decisions such as budget, business plan, major investments, or appointment of senior management.',
    },
  },
  {
    id: 'outcome_not_applicable',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP },
    data: {
      label: 'Merger Rule Does NOT Apply',
      status: 'success',
      description: 'Hong Kong merger control only applies to transactions involving Carrier License holders.',
      details: 'No filing is required under the Competition Ordinance. However, consider:\n- Foreign investment restrictions for broadcasting licenses\n- Other regulatory approvals may still apply',
    },
  },

  // LEVEL 2: MANDATORY CHECK (Second most important - only mandatory scenario)
  {
    id: 'q4_mgo',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Will this trigger a Mandatory General Offer (MGO)?',
      description: 'CRITICAL: This is the ONLY scenario where filing becomes MANDATORY.',
      details: 'An MGO is required when a person acquires 30% or more of voting rights in a listed company, or when a person holding 30-50% acquires more than 2% in any 12-month period.',
    },
  },
  {
    id: 'q4a_mgo_carrier_change',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'Will MGO result in change to Carrier Licensee?',
      description: 'Determine if the MGO will result in a "change" affecting control of a Carrier License holder.',
      details: 'A "change" means any alteration to the ownership or control structure of the Carrier Licensee.',
    },
  },
  {
    id: 'outcome_mandatory_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'MANDATORY Filing Required',
      status: 'error',
      description: 'Must obtain prior formal consent from Communications Authority BEFORE triggering MGO.',
      details: 'This is the ONLY circumstance where merger filing is mandatory in Hong Kong.\n\nFailure to obtain consent may result in:\n- Public apology\n- Public censure\n- Requirements not to act or implement the merger\n\nContact the Communications Authority immediately.',
    },
  },

  // LEVEL 3: TRANSACTION TYPE
  {
    id: 'q2_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'What type of transaction is this?',
      description: 'Select the structure that best describes your transaction.',
      options: ['Merger of equals', 'Acquisition of control', 'Asset acquisition'],
      details: 'A "merger" under the Competition Ordinance includes:\n1. Two+ independent undertakings ceasing to be independent\n2. Acquisition of direct/indirect control of another undertaking\n3. Asset acquisition enabling replacement of target undertaking',
    },
  },

  // LEVEL 4: JOINT VENTURE PATH
  {
    id: 'q3_is_jv',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Is this a Joint Venture?',
      description: 'Determine if the acquisition involves creation of a joint venture.',
      details: 'Joint ventures are caught by the Merger Rule only if they perform all functions of an autonomous economic entity on a lasting basis.',
    },
  },
  {
    id: 'q3a_jv_autonomous',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 4.7 },
    data: {
      label: 'Is the JV an autonomous economic entity?',
      description: 'Does the JV operate as a full-function autonomous economic entity?',
      details: 'The JV must have:\n- Dedicated management for day-to-day operations\n- Access to sufficient resources (finance, staff, assets)\n- Market presence performing normal undertaking functions\n- Intent to operate for a sufficiently long period\n\nA JV that only takes over a specific function without market access is NOT caught.',
    },
  },
  {
    id: 'outcome_jv_not_merger',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 2.3, y: VERTICAL_GAP * 5.4 },
    data: {
      label: 'JV Not a Merger',
      status: 'success',
      description: 'Non-autonomous JVs are not caught by the Merger Rule.',
      details: 'This JV only performs a specific function within the parent companies\' activities without market presence. It falls outside the Merger Rule.\n\nNote: The First Conduct Rule (anticompetitive agreements) may still apply.',
    },
  },

  // LEVEL 5: SAFE HARBOR CHECK
  {
    id: 'q5_safe_harbor',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.7 },
    data: {
      label: 'Check Safe Harbor Thresholds',
      description: 'Safe harbors indicate mergers unlikely to substantially lessen competition.',
      details: 'Two tests available:\n1. CR4 Test (Concentration Ratio)\n2. HHI Test (Herfindahl-Hirschman Index)\n\nMeeting either test suggests the Competition Authority is unlikely to investigate.',
    },
  },
  {
    id: 'q5a_cr4_check',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'CR4 Safe Harbor Test',
      description: 'Based on combined market share of 4 largest firms.',
      details: 'CR4 = Sum of market shares of the 4 largest firms in the relevant market\n\nSafe if:\n- CR4 < 75% AND merged entity share < 40%\n- CR4 >= 75% AND merged entity share < 15%',
      thresholds: [
        { condition: 'CR4 < 75%', requirement: 'Merged share < 40%' },
        { condition: 'CR4 >= 75%', requirement: 'Merged share < 15%' },
      ],
    },
  },
  {
    id: 'q5c_hhi_check',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'HHI Safe Harbor Test',
      description: 'Based on Herfindahl-Hirschman Index calculation.',
      details: 'HHI = Sum of squared market shares of all firms\nDelta = Change in HHI from the merger\n\nSafe if ANY of:\n- Post-merger HHI < 1,000\n- HHI 1,000-1,800 with delta < 100\n- HHI > 1,800 with delta < 50',
      thresholds: [
        { condition: 'HHI < 1,000', requirement: 'Automatically safe' },
        { condition: 'HHI 1,000-1,800', requirement: 'Delta < 100' },
        { condition: 'HHI > 1,800', requirement: 'Delta < 50' },
      ],
    },
  },
  {
    id: 'outcome_safe_harbor',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Within Safe Harbor',
      status: 'success',
      description: 'Competition Authority unlikely to investigate.',
      details: 'The merger falls within safe harbor thresholds, indicating it is unlikely to substantially lessen competition.\n\nHowever, the Competition Authority retains discretion to investigate in "appropriate circumstances".\n\nVoluntary filing is still an option for legal certainty.',
    },
  },

  // LEVEL 6: FILING ROUTE CHOICE
  {
    id: 'q6_filing_route',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Choose Filing Route',
      description: 'Two routes available for seeking Competition Authority\'s view.',
      options: ['Informal Advice', 'Decision Route'],
      details: 'Both routes lead to the Communications Authority (which takes the lead role on Merger Rule matters).',
    },
  },
  {
    id: 'info_informal_advice',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Informal Advice Route',
      description: 'Free, confidential, non-binding advice.',
      details: 'Fee: FREE\nBinding: No (non-binding, confidential)\nForm: No prescribed form\nDocuments: Heads of agreement / term sheet / SPA\nTimeline: No fixed timeline\n\nThe Competition Authority will advise whether the merger is likely to raise concerns under the Merger Rule.',
    },
  },
  {
    id: 'info_decision_route',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Decision Route',
      description: 'Formal binding decision for legal certainty.',
      details: 'Fee: HKD 500,000 (capped for Communications Authority)\nBinding: Yes (provides immunity if favorable)\nForm: Form M required\nProcess: Public notice with 30-day comment period\nTimeline: No statutory timeline\n\nA favorable Decision provides immunity from Competition Authority action.',
    },
  },
  {
    id: 'outcome_voluntary_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 8.1 },
    data: {
      label: 'Voluntary Filing Recommended',
      status: 'warning',
      description: 'Filing is voluntary but encouraged for transactions that may raise competition concerns.',
      details: 'The Guideline encourages merging parties to contact the Competition Authority "at an early stage" to understand whether there are any concerns.\n\nKey considerations:\n- Anticompetitive mergers could be unwound\n- Filing provides certainty\n- Competition Authority can investigate within 30 days of awareness\n- Can bring proceedings within 6 months of completion',
    },
  },
];

export const initialEdges = [
  // From start to carrier license check
  { id: 'e1', source: 'start', target: 'q1_carrier_license', label: '', type: 'smoothstep' },

  // Carrier license check - most important gateway
  { id: 'e2', source: 'q1_carrier_license', target: 'q4_mgo', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_carrier_license', target: 'q1a_indirect_control', label: 'No', type: 'smoothstep' },
  { id: 'e4', source: 'q1a_indirect_control', target: 'q4_mgo', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q1a_indirect_control', target: 'outcome_not_applicable', label: 'No', type: 'smoothstep' },

  // MGO check - second most important (only mandatory scenario)
  { id: 'e6', source: 'q4_mgo', target: 'q4a_mgo_carrier_change', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q4_mgo', target: 'q2_transaction_type', label: 'No', type: 'smoothstep' },
  { id: 'e8', source: 'q4a_mgo_carrier_change', target: 'outcome_mandatory_filing', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4a_mgo_carrier_change', target: 'q2_transaction_type', label: 'No', type: 'smoothstep' },

  // Transaction type paths
  { id: 'e10', source: 'q2_transaction_type', target: 'q5_safe_harbor', label: 'Merger', type: 'smoothstep' },
  { id: 'e11', source: 'q2_transaction_type', target: 'q3_is_jv', label: 'Acquisition', type: 'smoothstep' },
  { id: 'e12', source: 'q2_transaction_type', target: 'q5_safe_harbor', label: 'Asset Deal', type: 'smoothstep' },

  // JV path
  { id: 'e13', source: 'q3_is_jv', target: 'q3a_jv_autonomous', label: 'Yes', type: 'smoothstep' },
  { id: 'e14', source: 'q3_is_jv', target: 'q5_safe_harbor', label: 'No', type: 'smoothstep' },
  { id: 'e15', source: 'q3a_jv_autonomous', target: 'q5_safe_harbor', label: 'Yes', type: 'smoothstep' },
  { id: 'e16', source: 'q3a_jv_autonomous', target: 'outcome_jv_not_merger', label: 'No', type: 'smoothstep' },

  // Safe harbor paths
  { id: 'e17', source: 'q5_safe_harbor', target: 'q5a_cr4_check', label: 'CR4 Test', type: 'smoothstep' },
  { id: 'e18', source: 'q5_safe_harbor', target: 'q5c_hhi_check', label: 'HHI Test', type: 'smoothstep' },
  { id: 'e19', source: 'q5a_cr4_check', target: 'outcome_safe_harbor', label: 'Within', type: 'smoothstep' },
  { id: 'e20', source: 'q5a_cr4_check', target: 'q6_filing_route', label: 'Exceeds', type: 'smoothstep' },
  { id: 'e21', source: 'q5c_hhi_check', target: 'outcome_safe_harbor', label: 'Within', type: 'smoothstep' },
  { id: 'e22', source: 'q5c_hhi_check', target: 'q6_filing_route', label: 'Exceeds', type: 'smoothstep' },

  // Filing route paths
  { id: 'e23', source: 'q6_filing_route', target: 'info_informal_advice', label: 'Informal', type: 'smoothstep' },
  { id: 'e24', source: 'q6_filing_route', target: 'info_decision_route', label: 'Formal', type: 'smoothstep' },
  { id: 'e25', source: 'info_informal_advice', target: 'outcome_voluntary_filing', type: 'smoothstep' },
  { id: 'e26', source: 'info_decision_route', target: 'outcome_voluntary_filing', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
