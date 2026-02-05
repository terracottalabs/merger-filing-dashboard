// Iceland Merger Control Decision Tree
// Based on: data/Europe/Iceland_20260128.md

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
      label: 'Iceland Merger Control Assessment',
      description: 'Determine if Icelandic merger control rules apply under the Icelandic Competition Act.',
    },
  },

  // LEVEL 1: EU ONE-STOP SHOP CHECK
  {
    id: 'q1_eu_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do EU merger thresholds apply?',
      description: 'EU one-stop shop principle - if EU thresholds met, Icelandic rules do not apply.',
      details: 'EU "one-stop shop" principle:\n\nIf EU merger control thresholds are met:\n- Icelandic merger control rules DO NOT apply\n- File with European Commission only\n\nIceland is part of the EEA and follows EU principles.',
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
      details: 'EU one-stop shop applies - Icelandic merger control rules do not apply.\n\nFile notification with European Commission.\n\nSee EU decision tree for details.',
    },
  },

  // LEVEL 2: TURNOVER THRESHOLDS
  {
    id: 'q2_turnover_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do turnover thresholds apply?',
      description: 'Combined and individual Icelandic turnover thresholds.',
      details: 'CUMULATIVE thresholds (ALL must be met):\n\n1. Combined turnover in Iceland ≥ ISK 3 billion\n   (~EUR 20 million / ~USD 22 million)\n\n2. At least TWO undertakings each have\n   turnover in Iceland ≥ ISK 300 million\n   (~EUR 2 million / ~USD 2.2 million)\n\nCALL-IN POWER:\nICA may require notification if:\n- Combined turnover > ISK 1.5 billion\n- AND merger may substantially impede competition',
      thresholds: [
        { condition: 'Combined Iceland turnover', requirement: '≥ ISK 3 billion (~EUR 20M)' },
        { condition: 'Each of 2 parties', requirement: '≥ ISK 300 million (~EUR 2M)' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.3 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Icelandic thresholds.',
      details: 'The transaction is not subject to mandatory merger control filing in Iceland.\n\nNote: ICA has call-in power if combined turnover > ISK 1.5B and competition concerns exist.\n\nVoluntary filing is possible if parties wish to obtain certainty.',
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
      details: 'Control is constituted by:\n- Rights, contracts or other means\n- Confer possibility of exercising decisive influence\n\nTransactions include:\n- Merger of independent undertakings\n- Acquisition of control\n- Acquisition of direct/indirect control\n- Establishment of full-function joint venture',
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
      details: 'The transaction does not result in a change of control.\n\nNote: Minority interests without control are generally not subject to merger control.',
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
      details: 'Full-function JV test:\n- Performs all functions of autonomous economic entity\n- Has sufficient resources to operate independently\n- Not dependent on parents for key decisions\n- Operates on lasting basis\n\nNon-full-function JVs are not concentrations but may be assessed under general prohibition on anti-competitive agreements.',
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
      details: 'The joint venture is not full-function and therefore not a concentration under Icelandic merger control.\n\nHowever, coordination between JV parents may be assessed under general competition rules.',
    },
  },

  // LEVEL 5: MEDIA THRESHOLD
  {
    id: 'q5_media_threshold',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Does media service provider threshold apply?',
      description: 'Special threshold for media sector.',
      details: 'All mergers involving at least one media service provider with:\n- Annual turnover ≥ ISK 100 million\n\nMust be notified regardless of other thresholds.',
      thresholds: [
        { condition: 'Media service provider', requirement: '≥ ISK 100 million' },
      ],
    },
  },

  // LEVEL 6: NOTIFICATION TYPE
  {
    id: 'q6_notification_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Which notification type applies?',
      description: 'Simplified or full notification.',
      details: 'SIMPLIFIED filing allowed when:\n- Parties not active on same markets\n- Horizontal merger with combined share < 20%\n- Vertical merger with individual share < 40%\n\nFULL notification required for:\n- Significant overlaps\n- Complex market conditions',
      options: ['Simplified', 'Full'],
    },
  },

  // INFO: SIMPLIFIED
  {
    id: 'info_simplified',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Simplified Notification',
      description: 'Streamlined process for non-problematic cases.',
      details: 'FILING FEE: ISK 200,000 (~EUR 1,300)\n\nTimeline:\n- Phase I: 25 working days\n- Phase II: 90 working days (if initiated)\n\nLANGUAGE:\n- Notification in Icelandic\n- Documents may be in English',
      thresholds: [
        { condition: 'Filing fee', requirement: 'ISK 200,000' },
        { condition: 'Phase I', requirement: '25 working days' },
        { condition: 'Phase II', requirement: '90 working days' },
      ],
    },
  },

  // INFO: FULL
  {
    id: 'info_full',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Full Notification',
      description: 'Standard process for complex transactions.',
      details: 'FILING FEE: ISK 500,000 (~EUR 3,300)\n\nTimeline:\n- Phase I: 25 working days\n- Phase II: 90 working days (if initiated)\n\nLANGUAGE:\n- Notification in Icelandic\n- Documents may be in English\n\nDocuments required:\n- Transaction documents\n- Annual accounts (2 years)\n- Analyses and reports',
      thresholds: [
        { condition: 'Filing fee', requirement: 'ISK 500,000' },
        { condition: 'Phase I', requirement: '25 working days' },
        { condition: 'Phase II', requirement: '90 working days' },
      ],
    },
  },

  // LEVEL 7: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Gun-Jumping and Penalties',
      description: 'Implementation before approval and fines.',
      details: 'STANDSTILL OBLIGATION:\n- Implementation before approval prohibited\n- Merging businesses must be run separately\n\nEXCEPTION:\n- ICA can grant exception if delay would harm undertakings\n\nPENALTIES:\n- Fines up to 10% of worldwide turnover\n- Merger may be prohibited\n- Dissolution may be ordered',
    },
  },

  // OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'ICA approves the transaction.',
      details: 'The Icelandic Competition Authority has cleared the transaction.\n\nThe merger can now be implemented.',
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments.',
      details: 'The ICA has approved the transaction subject to conditions/commitments.\n\nRemedies may be structural or behavioral.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'ICA prohibits the merger.',
      details: 'The ICA may prohibit mergers that significantly impede effective competition.\n\nAPPEAL:\n- Decisions can be appealed to Icelandic Competition Appeals Committee\n- Within 4 weeks',
    },
  },

  // PRE-NOTIFICATION
  {
    id: 'info_pre_notification',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Pre-Notification',
      description: 'Early engagement with ICA encouraged.',
      details: 'The ICA encourages pre-notification talks.\n\nBenefits:\n- Clarify notification requirements\n- Discuss market definition\n- Identify potential issues early\n\nNo set duration for pre-notification phase.',
    },
  },
];

export const initialEdges = [
  // Start to EU check
  { id: 'e1', source: 'start', target: 'q1_eu_thresholds', type: 'smoothstep' },

  // EU check
  { id: 'e2', source: 'q1_eu_thresholds', target: 'outcome_eu_jurisdiction', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_eu_thresholds', target: 'q2_turnover_thresholds', label: 'No', type: 'smoothstep' },

  // Turnover thresholds
  { id: 'e4', source: 'q2_turnover_thresholds', target: 'q3_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_turnover_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e6', source: 'q3_change_of_control', target: 'q4_full_function', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // Full function
  { id: 'e8', source: 'q4_full_function', target: 'q6_notification_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q4_full_function', target: 'outcome_jv_not_concentration', label: 'No', type: 'smoothstep' },

  // Media threshold
  { id: 'e10', source: 'q4_full_function', target: 'q5_media_threshold', type: 'smoothstep' },
  { id: 'e11', source: 'q5_media_threshold', target: 'q6_notification_type', label: 'Not media', type: 'smoothstep' },

  // Notification type
  { id: 'e12', source: 'q6_notification_type', target: 'info_simplified', label: 'Simplified', type: 'smoothstep' },
  { id: 'e13', source: 'q6_notification_type', target: 'info_full', label: 'Full', type: 'smoothstep' },

  // To outcomes
  { id: 'e14', source: 'info_simplified', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e15', source: 'info_simplified', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },

  { id: 'e16', source: 'info_full', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e17', source: 'info_full', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e18', source: 'info_full', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // To gun jumping
  { id: 'e19', source: 'info_full', target: 'info_gun_jumping', type: 'smoothstep' },

  // To pre-notification
  { id: 'e20', source: 'info_simplified', target: 'info_pre_notification', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
