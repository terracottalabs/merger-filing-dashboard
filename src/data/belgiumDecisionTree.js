// Belgium Merger Control Decision Tree
// Based on: Kimi_Agent/belgium_merger_control_research.md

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
      label: 'Belgium Merger Control Assessment',
      description: 'Determine if Belgian merger control rules apply to your transaction under the Belgian Code of Economic Law (Book IV, Articles IV.1 to IV.94).',
    },
  },

  // LEVEL 1: EU JURISDICTION CHECK (Most important - one-stop shop)
  {
    id: 'q1_eu_jurisdiction',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does the transaction meet EU merger thresholds?',
      description: 'CRITICAL: If EU thresholds are met, Belgian rules do NOT apply (one-stop shop principle).',
      details: 'EU thresholds (EUMR):\n- Combined worldwide turnover > EUR 5 billion, AND\n- EU-wide turnover of each of at least 2 parties > EUR 250 million\n\nOR\n- Combined worldwide turnover > EUR 2.5 billion, AND\n- Combined turnover in each of at least 3 Member States > EUR 100 million, AND\n- Individual turnover in each of those 3 States > EUR 25 million, AND\n- EU-wide turnover of each of at least 2 parties > EUR 100 million\n\nUnless each party achieves more than 2/3 of EU turnover in one Member State.',
    },
  },
  {
    id: 'outcome_eu_jurisdiction',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'EU Merger Control Applies',
      status: 'warning',
      description: 'File with European Commission, not Belgian Competition Authority.',
      details: 'Under the EU "one-stop shop" principle, Belgian merger control rules do not apply if EU thresholds are exceeded.\n\nYou may request referral to Belgium if the merger affects competition in a distinct Belgian market.',
    },
  },

  // LEVEL 2: STANDARD THRESHOLDS CHECK
  {
    id: 'q2_standard_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do standard Belgian thresholds apply?',
      description: 'Check if standard turnover thresholds are met (Article IV.7 CEL).',
      details: 'Standard thresholds (BOTH must be met):\n1. Combined turnover in Belgium of all parties > EUR 100 million\n2. At least 2 undertakings each achieve turnover > EUR 40 million in Belgium',
      thresholds: [
        { condition: 'Combined Belgium turnover', requirement: '> EUR 100 million' },
        { condition: 'Individual Belgium turnover (2+ parties)', requirement: '> EUR 40 million each' },
      ],
    },
  },

  // LEVEL 2B: HOSPITAL SPECIAL THRESHOLDS
  {
    id: 'q2b_hospital_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'Do special hospital thresholds apply?',
      description: 'Higher thresholds apply to hospital mergers (Act of 28 March 2024).',
      details: 'HOSPITAL SECTOR thresholds (exempted with exceptions):\n- Combined turnover in Belgium > EUR 900 million\n- At least 2 hospitals each have turnover > EUR 250 million in Belgium',
      thresholds: [
        { condition: 'Combined Belgium turnover (hospitals)', requirement: '> EUR 900 million' },
        { condition: 'Individual hospital turnover (2+)', requirement: '> EUR 250 million each' },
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
      description: 'Thresholds not met - no Belgian merger control filing required.',
      details: 'The BCA will only handle a merger notification if thresholds are met.\n\nNote: The BCA has call-in powers for transactions below thresholds that may affect competition.',
    },
  },

  // LEVEL 3: TRANSACTION TYPE CHECK
  {
    id: 'q3_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.3 },
    data: {
      label: 'What type of transaction is this?',
      description: 'Determine if the transaction constitutes a "concentration" under Belgian law.',
      options: ['Merger', 'Acquisition of control', 'Full-function JV'],
      details: 'A concentration under Belgian law (Article IV.7 CEL) occurs when:\n1. Two+ independent undertakings amalgamate\n2. Acquisition of direct/indirect control (sole or joint)\n3. Creation of a full-function joint venture\n\n"Control" = ability to exert decisive influence on operations.',
    },
  },

  // LEVEL 3B: MINORITY INTEREST
  {
    id: 'q3b_minority',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.3 },
    data: {
      label: 'Is this a minority interest acquisition?',
      description: 'Minority stakes without control are not subject to merger control.',
      details: 'The acquisition of a minority interest which does not result in a change of control is NOT subject to Belgian merger control.\n\nHowever, if the minority stake confers de facto control (e.g., through board seats, veto rights, or dispersed shareholding), it may be caught.',
    },
  },
  {
    id: 'outcome_no_control',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 3.3 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'No change of control - transaction not subject to merger control.',
      details: 'Belgian merger control only applies to transactions resulting in a change of control on a lasting basis.',
    },
  },

  // LEVEL 4: JV ASSESSMENT
  {
    id: 'q4_jv_full_function',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 4.2 },
    data: {
      label: 'Is the joint venture "full-function"?',
      description: 'Only full-function JVs are subject to merger control.',
      details: 'A full-function JV must:\n- Perform on a lasting basis all functions of an autonomous economic entity\n- Have sufficient resources (staff, assets, funding)\n- Operate in a market, not just serve parent companies\n\nJV transactions that may trigger filing:\n- Creation of JV\n- Change from joint to sole control\n- Change in activities or shareholders',
    },
  },
  {
    id: 'outcome_jv_not_merger',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'JV Not Subject to Merger Control',
      status: 'success',
      description: 'Non-full-function JVs are not caught by merger control.',
      details: 'This JV does not meet the "full-function" test.\n\nNote: The transaction may still be subject to Article 101 TFEU / Belgian Competition Act (anti-competitive agreements) if it coordinates the competitive behavior of the parent companies.',
    },
  },

  // LEVEL 5: SIMPLIFIED VS STANDARD PROCEDURE
  {
    id: 'q5_simplified',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Does simplified procedure apply?',
      description: 'Simplified procedure has shorter review period (15 working days).',
      details: 'Simplified procedure available when:\n- JVs have negligible activities in Belgium (turnover/assets < EUR 40 million)\n- Parties not active on same or vertically related markets\n- Combined market shares do not exceed 25% on any market\n- Acquisition of sole control where acquirer had joint control\n- Horizontal overlap: combined share <50%, HHI delta <150, or increase <2%\n- No serious doubts about admissibility with market shares 25-40%\n\nApplies to >80% of Belgian notifications.',
    },
  },
  {
    id: 'info_simplified',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.7 },
    data: {
      label: 'Simplified Procedure',
      description: 'Faster review with lighter filing requirements.',
      details: 'Timeline: 15 working days (Phase I)\nFiling form: Form CONC C/C-V/S (simplified)\nPre-notification: Encouraged\nFiling fee: EUR 17,450 (introduced March 2022)\nLanguage: Dutch, French, or German',
      thresholds: [
        { condition: 'Phase I', requirement: '15 working days' },
        { condition: 'Filing fee', requirement: 'EUR 17,450' },
      ],
    },
  },
  {
    id: 'info_standard',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.7 },
    data: {
      label: 'Standard Notification',
      description: 'Standard procedure with comprehensive filing.',
      details: 'Timeline: 40 working days (Phase I), extendable by 15 days if commitments\nFiling form: Form CONC C/C (standard)\nPre-notification: Encouraged\nFiling fee: EUR 52,350 (introduced March 2022)\nLanguage: Dutch, French, or German\n\nRequired documents:\n- Mandate of advisors\n- Transaction documents\n- Accounts and annual reports\n- Financial data summary (3 years)\n- Declaration of completeness',
      thresholds: [
        { condition: 'Phase I', requirement: '40 working days' },
        { condition: 'With commitments', requirement: 'Up to 55 working days' },
        { condition: 'Filing fee', requirement: 'EUR 52,350' },
      ],
    },
  },

  // LEVEL 6: PHASE I OUTCOME
  {
    id: 'q6_phase1_outcome',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Phase I Outcome',
      description: 'BCA assesses whether merger raises serious doubts about competition.',
      details: 'BCA test: Whether the merger significantly impedes effective competition, in particular by creating or strengthening a dominant position.\n\nPhase I may be extended by 15 working days if commitments are offered.',
    },
  },
  {
    id: 'outcome_approved',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Approved (Phase I)',
      status: 'success',
      description: 'Merger cleared - may proceed with implementation.',
      details: 'The merger has been approved by the BCA.\n\nNote: Gun-jumping prohibition applies until clearance. Parties may be fined up to 10% of annual turnover for early implementation.',
    },
  },
  {
    id: 'outcome_approved_conditions',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Approved with Commitments',
      status: 'warning',
      description: 'Merger cleared subject to conditions/commitments.',
      details: 'The BCA has approved the merger subject to commitments offered by the parties.\n\nCommitments may include:\n- Divestiture of businesses/assets\n- Behavioral remedies\n- Access commitments',
    },
  },

  // LEVEL 7: PHASE II
  {
    id: 'q7_phase2',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 7.3 },
    data: {
      label: 'Phase II (In-depth Review)',
      description: 'Extended review for mergers raising serious competition concerns.',
      details: 'Duration: 60 working days from decision to open Phase II\nExtensions: Possible for commitments\n\nDuring Phase II:\n- Market testing of concerns\n- Third party consultations\n- Potential involvement of sector regulators\n\nOutcomes:\n- Approval\n- Approval with commitments\n- Prohibition',
      thresholds: [
        { condition: 'Phase II', requirement: '60 working days' },
        { condition: 'With commitments', requirement: 'Extendable' },
      ],
    },
  },

  // LEVEL 8: TACIT APPROVAL
  {
    id: 'q8_tacit',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 8.2 },
    data: {
      label: 'Has the BCA exceeded review deadlines?',
      description: 'Tacit approval applies if BCA fails to issue decision within timelines.',
      details: 'If the BCA fails to issue a decision within the statutory deadlines:\n- Phase I: 40 working days (or 55 with commitments)\n- Phase II: 60 working days (extendable)\n\nThe transaction is deemed approved (tacit approval).',
    },
  },
  {
    id: 'outcome_tacit_approval',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 9.2 },
    data: {
      label: 'Tacit Approval',
      status: 'warning',
      description: 'Transaction deemed approved due to expired deadlines.',
      details: 'The BCA failed to issue a decision within the statutory timelines.\n\nThe transaction is deemed approved and may proceed.',
    },
  },

  // GUN-JUMPING INFO
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Implementation before approval is prohibited (suspensory regime).',
      details: 'MANDATORY: Parties cannot implement the merger until BCA clearance (Article IV.10(4) CEL).\n\nDerogations: The President of the BCA may grant exemptions to the standstill obligation (e.g., financial difficulties of target).\n\nPenalties for early implementation:\n- Up to 10% of annual turnover (gun-jumping)\n- Up to 1% of annual turnover (failure to notify)\n- Up to 5% of average daily turnover (periodic penalty)',
    },
  },
];

export const initialEdges = [
  // From start to EU check
  { id: 'e1', source: 'start', target: 'q1_eu_jurisdiction', type: 'smoothstep' },

  // EU jurisdiction check
  { id: 'e2', source: 'q1_eu_jurisdiction', target: 'outcome_eu_jurisdiction', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_eu_jurisdiction', target: 'q2_standard_thresholds', label: 'No', type: 'smoothstep' },

  // Standard thresholds
  { id: 'e4', source: 'q2_standard_thresholds', target: 'q3_transaction_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_standard_thresholds', target: 'q2b_hospital_thresholds', label: 'No', type: 'smoothstep' },

  // Hospital thresholds
  { id: 'e6', source: 'q2b_hospital_thresholds', target: 'q3_transaction_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q2b_hospital_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Transaction type
  { id: 'e8', source: 'q3_transaction_type', target: 'q5_simplified', label: 'Merger', type: 'smoothstep' },
  { id: 'e9', source: 'q3_transaction_type', target: 'q3b_minority', label: 'Acquisition', type: 'smoothstep' },
  { id: 'e10', source: 'q3_transaction_type', target: 'q4_jv_full_function', label: 'JV', type: 'smoothstep' },

  // Minority check
  { id: 'e11', source: 'q3b_minority', target: 'outcome_no_control', label: 'Yes (no control)', type: 'smoothstep' },
  { id: 'e12', source: 'q3b_minority', target: 'q5_simplified', label: 'No (has control)', type: 'smoothstep' },

  // JV check
  { id: 'e13', source: 'q4_jv_full_function', target: 'q5_simplified', label: 'Yes', type: 'smoothstep' },
  { id: 'e14', source: 'q4_jv_full_function', target: 'outcome_jv_not_merger', label: 'No', type: 'smoothstep' },

  // Simplified procedure
  { id: 'e15', source: 'q5_simplified', target: 'info_simplified', label: 'Yes', type: 'smoothstep' },
  { id: 'e16', source: 'q5_simplified', target: 'info_standard', label: 'No', type: 'smoothstep' },

  // To Phase I
  { id: 'e17', source: 'info_simplified', target: 'q6_phase1_outcome', type: 'smoothstep' },
  { id: 'e18', source: 'info_standard', target: 'q6_phase1_outcome', type: 'smoothstep' },
  { id: 'e19', source: 'info_standard', target: 'info_gun_jumping', type: 'smoothstep' },

  // Phase I outcomes
  { id: 'e20', source: 'q6_phase1_outcome', target: 'outcome_approved', label: 'Cleared', type: 'smoothstep' },
  { id: 'e21', source: 'q6_phase1_outcome', target: 'outcome_approved_conditions', label: 'Commitments', type: 'smoothstep' },
  { id: 'e22', source: 'q6_phase1_outcome', target: 'q7_phase2', label: 'Phase II', type: 'smoothstep' },

  // Phase II to tacit approval check
  { id: 'e23', source: 'q7_phase2', target: 'q8_tacit', type: 'smoothstep' },

  // Tacit approval
  { id: 'e24', source: 'q8_tacit', target: 'outcome_tacit_approval', label: 'Yes', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
