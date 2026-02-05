// France Merger Control Decision Tree
// Based on: data/Europe/France_20260106.md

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
      label: 'France Merger Control Assessment',
      description: 'Determine if French merger control rules apply to your transaction under the French Commercial Code (art. L.430-1 et seq.).',
    },
  },

  // LEVEL 1: EU JURISDICTION CHECK (Most important - one-stop shop)
  {
    id: 'q1_eu_jurisdiction',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does the transaction meet EU merger thresholds?',
      description: 'CRITICAL: If EU thresholds are met, French rules do NOT apply (one-stop shop principle).',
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
      description: 'File with European Commission, not French Competition Authority.',
      details: 'Under the EU "one-stop shop" principle, French merger control rules do not apply if EU thresholds are exceeded.\n\nYou may request referral to France if the merger affects competition in a distinct French market.',
    },
  },

  // LEVEL 2: STANDARD THRESHOLDS CHECK
  {
    id: 'q2_standard_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do standard French thresholds apply?',
      description: 'Check if standard turnover thresholds are met.',
      details: 'Standard thresholds (ALL must be met):\n1. Combined worldwide turnover > EUR 150 million\n2. French turnover of each of at least 2 parties > EUR 50 million',
      thresholds: [
        { condition: 'Worldwide combined', requirement: '> EUR 150 million' },
        { condition: 'France (each of 2 parties)', requirement: '> EUR 50 million' },
      ],
    },
  },

  // LEVEL 2B: SPECIAL THRESHOLDS
  {
    id: 'q2b_special_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'Do special sector thresholds apply?',
      description: 'Lower thresholds apply to retail and French overseas territories.',
      details: 'RETAIL SECTOR thresholds:\n- Worldwide combined > EUR 75 million\n- French retail turnover (each of 2 parties) > EUR 15 million\n\nOVERSEAS TERRITORIES thresholds:\n- Worldwide combined > EUR 75 million\n- Territory turnover (each of 2 parties) > EUR 15 million (or EUR 5 million for retail)',
    },
  },
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.8, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Thresholds not met - no French merger control filing required.',
      details: 'The FCA will only handle a merger notification if thresholds are met.\n\nNote: The FCA is considering introducing a call-in power for mergers below thresholds (public consultation opened January 2025).',
    },
  },

  // LEVEL 3: TRANSACTION TYPE CHECK
  {
    id: 'q3_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.3 },
    data: {
      label: 'What type of transaction is this?',
      description: 'Determine if the transaction constitutes a "merger" under French law.',
      options: ['Amalgamation', 'Acquisition of control', 'Full-function JV'],
      details: 'A merger under French law (art. L.430-1) occurs when:\n1. Two+ independent undertakings amalgamate\n2. Acquisition of direct/indirect control (sole or joint)\n3. Creation of full-function joint venture\n\n"Control" = ability to exert decisive influence on operations.',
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
      details: 'The acquisition of a minority interest which does not result in a change of control is NOT subject to French merger control.\n\nHowever, if the minority stake confers de facto control (e.g., through board seats, veto rights, or dispersed shareholding), it may be caught.',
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
      details: 'French merger control only applies to transactions resulting in a change of control on a lasting basis.',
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
      details: 'A full-function JV must:\n- Perform on a lasting basis all functions of an autonomous economic entity\n- Have sufficient resources (staff, assets, funding)\n- Operate in a market, not just serve parent companies\n\nJV transactions that may trigger filing:\n- Creation of JV\n- Change from joint to sole control\n- Dissolution\n- Change in activities or shareholders',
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
      details: 'This JV does not meet the "full-function" test.\n\nNote: The transaction may still be subject to Article 101 TFEU / L.420-1 (anti-competitive agreements) if it coordinates the competitive behavior of the parent companies.',
    },
  },

  // LEVEL 5: SIMPLIFIED VS FULL PROCEDURE
  {
    id: 'q5_simplified',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'Does simplified procedure apply?',
      description: 'Simplified procedure has shorter review period and lighter filing requirements.',
      details: 'Simplified procedure available when:\n- Combined market share < 25% (no overlap)\n- Combined market share < 50% with addition < 2% (overlap)\n- Vertical market share < 30%\n- Acquisition of sole control where acquirer had joint control\n- Full-function JV active only outside France\n\nSince July 2024, pre-notification is not required for simplified cases.',
    },
  },
  {
    id: 'info_simplified',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.7 },
    data: {
      label: 'Simplified Procedure',
      description: 'Lighter filing requirements and faster review.',
      details: 'Timeline: 15 working days (Phase I)\nFiling form: Online simplified form\nPre-notification: Not required (since July 2024)\nFee: FREE\nLanguage: French',
      thresholds: [
        { condition: 'Phase I', requirement: '15 working days' },
        { condition: 'Filing fee', requirement: 'FREE' },
      ],
    },
  },
  {
    id: 'info_full',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 5.7 },
    data: {
      label: 'Full Notification',
      description: 'Standard procedure with comprehensive filing.',
      details: 'Timeline: 25 working days (Phase I)\nFiling form: Full notification form\nPre-notification: Encouraged (but optional)\nFee: FREE\nLanguage: French\n\nRequired documents:\n- Mandate of advisors\n- Transaction documents\n- Accounts and annual reports\n- Financial data summary (3 years)\n- Declaration of completeness',
      thresholds: [
        { condition: 'Phase I', requirement: '25 working days' },
        { condition: 'Filing fee', requirement: 'FREE' },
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
      description: 'FCA assesses whether merger may impede competition.',
      details: 'FCA test: Whether the merger is likely to impede competition, in particular by:\n- Creating or strengthening a dominant position\n- Creating or strengthening buyer power\n\nPhase I may be extended by 15 working days if commitments are offered.',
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
      details: 'The merger has been approved by the FCA.\n\nNote: Gun-jumping prohibition applies until clearance. Parties may be fined up to 5% of French turnover for early implementation.',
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
      details: 'The FCA has approved the merger subject to commitments offered by the parties.\n\nCommitments may include:\n- Divestiture of businesses/assets\n- Behavioral remedies\n- Access commitments',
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
      details: 'Duration: 65 working days\nExtension: Up to 85 days if commitments submitted late\n\nDuring Phase II:\n- Market testing of concerns\n- Third party consultations\n- Potential involvement of sector regulators (banking, audiovisual)\n\nOutcomes:\n- Approval\n- Approval with commitments\n- Prohibition',
      thresholds: [
        { condition: 'Phase II', requirement: '65 working days' },
        { condition: 'With late commitments', requirement: 'Up to 85 days' },
      ],
    },
  },

  // LEVEL 8: MINISTER CALL-IN
  {
    id: 'q8_minister',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 8.2 },
    data: {
      label: 'Minister of Economy Call-in (Phase III)',
      description: 'The Minister may review merger for non-competition reasons.',
      details: 'The Minister of the Economy has a call-in power for reasons of general interest:\n- Industrial development\n- Competitiveness\n- Employment\n\nDuration: 25 working days\n\nThe Minister may:\n- Confirm FCA decision\n- Override FCA decision for general interest reasons\n- Impose additional conditions',
    },
  },
  {
    id: 'outcome_final',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 9.2 },
    data: {
      label: 'Final Decision',
      status: 'warning',
      description: 'Merger approved, conditionally approved, or prohibited.',
      details: 'Appeals may be made to the French Administrative Supreme Court (Council of State).\n\nGun-jumping penalties:\n- Natural persons: up to EUR 1.5 million\n- Legal entities: up to 5% of French turnover',
    },
  },

  // GUN-JUMPING INFO
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Implementation before approval is prohibited.',
      details: 'MANDATORY: Businesses must be run separately until approval.\n\nExemption may be requested from FCA.\n\nPenalties for early implementation:\n- Natural persons: up to EUR 1.5 million\n- Legal entities: up to 5% of French turnover\n\nStandard due diligence and "ordinary course of business" clauses are generally acceptable.',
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
  { id: 'e5', source: 'q2_standard_thresholds', target: 'q2b_special_thresholds', label: 'No', type: 'smoothstep' },

  // Special thresholds
  { id: 'e6', source: 'q2b_special_thresholds', target: 'q3_transaction_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q2b_special_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Transaction type
  { id: 'e8', source: 'q3_transaction_type', target: 'q5_simplified', label: 'Amalgamation', type: 'smoothstep' },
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
  { id: 'e16', source: 'q5_simplified', target: 'info_full', label: 'No', type: 'smoothstep' },

  // To Phase I
  { id: 'e17', source: 'info_simplified', target: 'q6_phase1_outcome', type: 'smoothstep' },
  { id: 'e18', source: 'info_full', target: 'q6_phase1_outcome', type: 'smoothstep' },
  { id: 'e19', source: 'info_full', target: 'info_gun_jumping', type: 'smoothstep' },

  // Phase I outcomes
  { id: 'e20', source: 'q6_phase1_outcome', target: 'outcome_approved', label: 'Cleared', type: 'smoothstep' },
  { id: 'e21', source: 'q6_phase1_outcome', target: 'outcome_approved_conditions', label: 'Commitments', type: 'smoothstep' },
  { id: 'e22', source: 'q6_phase1_outcome', target: 'q7_phase2', label: 'Phase II', type: 'smoothstep' },

  // Phase II to Minister
  { id: 'e23', source: 'q7_phase2', target: 'q8_minister', type: 'smoothstep' },

  // Final outcome
  { id: 'e24', source: 'q8_minister', target: 'outcome_final', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
