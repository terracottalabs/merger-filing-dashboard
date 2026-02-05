// Brazil Merger Control Decision Tree
// Based on: Kimi_Agent/brazil_merger_control_research.md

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
      label: 'Brazil Merger Control Assessment',
      description: 'Determine if Brazilian merger control rules apply to your transaction under Law No. 12,529/2011 (Brazilian Competition Act).',
    },
  },

  // LEVEL 1: EFFECTS TEST (Gateway question)
  {
    id: 'q1_effects_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Does the transaction produce or may produce effects in Brazil?',
      description: 'CRITICAL: This is the first threshold test. The transaction must have actual or potential effects in Brazil.',
      details: 'Effects Test:\n- Does the transaction impact Brazilian markets?\n- Are there sales, assets, or operations in Brazil?\n- Will the merged entity have market presence in Brazil?\n\nIf NO effects in Brazil, CADE has no jurisdiction.',
    },
  },
  {
    id: 'outcome_no_jurisdiction',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'No CADE Jurisdiction',
      status: 'success',
      description: 'CADE has no jurisdiction over transactions with no effects in Brazil.',
      details: 'If the transaction produces no effects in Brazil, Brazilian merger control does not apply.\n\nNote: Consider other jurisdictions where the transaction may have effects.',
    },
  },

  // LEVEL 2: CONCENTRATION ACT TEST
  {
    id: 'q2_concentration_act',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does the transaction qualify as a "concentration act"?',
      description: 'Article 90 of Law 12,529/2011 defines concentration acts.',
      details: 'Concentration acts include:\n1. Mergers of two or more formerly independent companies\n2. Acquisitions of control (sole or joint) or portions of companies\n3. Incorporations of one or more companies by another\n4. Associative agreements, consortia, or joint ventures\n\nMinority shareholding acquisitions may also qualify:\n- 5%+ involving competitors or vertically-related entities\n- 20%+ involving non-competitors/non-vertically-related entities',
    },
  },
  {
    id: 'outcome_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Not a Concentration Act',
      status: 'success',
      description: 'The transaction does not qualify as a concentration act under Brazilian law.',
      details: 'Only concentration acts as defined in Article 90 are subject to merger control.\n\nNote: Other antitrust provisions may still apply.',
    },
  },

  // LEVEL 3: REVENUE THRESHOLDS
  {
    id: 'q3_revenue_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Do the revenue thresholds apply?',
      description: 'Double Turnover Test: BOTH thresholds must be met.',
      details: 'Revenue Thresholds (Brazil gross revenues in prior fiscal year):\n\n1. At least ONE economic group: > BRL 750 million\n2. At least ONE OTHER economic group: > BRL 75 million\n\nNote: As of January 2025, thresholds may increase to BRL 1 billion and BRL 200 million.',
      thresholds: [
        { condition: 'One group in Brazil', requirement: '> BRL 750 million' },
        { condition: 'Another group in Brazil', requirement: '> BRL 75 million' },
      ],
    },
  },
  {
    id: 'q3a_first_threshold',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'Does any party/group exceed BRL 750 million in Brazil?',
      description: 'Check gross revenues in Brazil for the fiscal year prior to the transaction.',
      details: 'Calculate gross revenues for each economic group:\n- Includes the acquiring entity and its controlled entities\n- Includes target and its controlled entities\n- Based on consolidated financial statements\n- Excludes taxes and other deductions',
    },
  },
  {
    id: 'q3b_second_threshold',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'Does any other party/group exceed BRL 75 million in Brazil?',
      description: 'Check gross revenues in Brazil for the fiscal year prior to the transaction.',
      details: 'Second threshold test:\n- Must be a DIFFERENT economic group from the first threshold\n- Calculate gross revenues in Brazil\n- Includes all entities in the economic group',
    },
  },

  // LEVEL 4: NO FILING OUTCOME
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Revenue thresholds not met - mandatory filing not required.',
      details: 'The transaction does not meet the double turnover test.\n\nHowever, CADE has call-in power:\n- May require notification within ONE YEAR of closing if competition concerns arise\n- Parties may voluntarily file if uncertain',
    },
  },

  // LEVEL 5: MANDATORY FILING
  {
    id: 'outcome_mandatory_filing',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.8 },
    data: {
      label: 'MANDATORY Filing Required',
      status: 'error',
      description: 'Transaction must be notified to CADE before implementation.',
      details: 'ALL three criteria met:\n1. ✓ Effects in Brazil\n2. ✓ Concentration act\n3. ✓ Revenue thresholds (BRL 750M + BRL 75M)\n\nGun-jumping prohibition applies:\n- Parties cannot implement before CADE approval\n- Fines: BRL 60,000 to BRL 60,000,000\n- Transaction may be declared null and void',
    },
  },

  // LEVEL 6: FILING PROCEDURE TYPE
  {
    id: 'q4_procedure_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.7 },
    data: {
      label: 'Which review procedure applies?',
      description: 'CADE has two review tracks: Fast-Track or Ordinary.',
      options: ['Fast-Track', 'Ordinary'],
      details: 'Fast-Track (Summary Procedure):\n- Simple transactions without competition concerns\n- No horizontal overlaps\n- No vertical concerns\n- Minority acquisitions without control changes\n\nOrdinary Procedure:\n- Complex transactions with potential competition concerns\n- Horizontal overlaps\n- Vertical integration issues\n- Market concentration concerns',
    },
  },

  // LEVEL 7: FAST-TRACK INFO
  {
    id: 'info_fast_track',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Fast-Track Procedure',
      description: 'Expedited review for straightforward transactions.',
      details: 'Timeline: Up to 30 days (Resolution 16/2016)\n\nCriteria:\n- No horizontal overlaps\n- Combined market share < 20%\n- No vertically-related markets\n- Minority acquisitions without competitive concerns\n\nForm: Standard notification form\nFiling Fee: None (CADE does not charge filing fees)\nLanguage: Portuguese (recommended)',
      thresholds: [
        { condition: 'Review period', requirement: '30 days' },
        { condition: 'Filing fee', requirement: 'None' },
      ],
    },
  },

  // LEVEL 8: ORDINARY INFO
  {
    id: 'info_ordinary',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.6, y: VERTICAL_GAP * 6.5 },
    data: {
      label: 'Ordinary Procedure',
      description: 'Standard review for complex transactions.',
      details: 'Timeline: Up to 240 days\nExtensions:\n- +60 days at parties\' request\n- +90 days by CADE decision\nMaximum Total: 330 days\n\nProcess:\n1. General Superintendence (SG) review\n2. May refer to Administrative Tribunal for complex cases\n3. Tribunal issues final decision\n\nFiling Fee: None',
      thresholds: [
        { condition: 'Phase I (SG review)', requirement: 'Up to 240 days' },
        { condition: 'Maximum with extensions', requirement: '330 days' },
        { condition: 'Filing fee', requirement: 'None' },
      ],
    },
  },

  // LEVEL 9: SG DECISION
  {
    id: 'q5_sg_decision',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'General Superintendence Decision',
      description: 'SG reviews and issues first-instance decision.',
      details: 'SG Options:\n1. Clear the transaction (no competition concerns)\n2. Clear with remedies (commitments accepted)\n3. Challenge the transaction (refer to Tribunal)\n4. Request additional information',
    },
  },

  // LEVEL 10: OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Cleared by SG',
      status: 'success',
      description: 'Transaction approved - may proceed with implementation.',
      details: 'The General Superintendence has cleared the transaction.\n\nParties may proceed with closing after receiving clearance.',
    },
  },
  {
    id: 'outcome_cleared_remedies',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 8.2 },
    data: {
      label: 'Cleared with Remedies',
      status: 'warning',
      description: 'Transaction approved subject to commitments.',
      details: 'SG approves with structural or behavioral remedies:\n- Divestitures\n- Access commitments\n- Firewalls\n- Reporting obligations\n\nParties must comply with commitments before closing.',
    },
  },

  // LEVEL 11: TRIBUNAL REVIEW
  {
    id: 'q6_tribunal',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.5 },
    data: {
      label: 'Administrative Tribunal Review',
      description: 'Tribunal decides on challenged cases.',
      details: 'Tribunal Composition:\n- Six Commissioners + President\n- Final decision-making body\n\nProcess:\n- Formal proceeding\n- Hearing with parties\n- Third-party interventions\n- Economic analysis by DEE\n\nDecisions:\n- Clear the transaction\n- Clear with remedies\n- Block the transaction',
    },
  },

  // LEVEL 12: TRIBUNAL OUTCOME
  {
    id: 'outcome_tribunal_final',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 9.5 },
    data: {
      label: 'Tribunal Final Decision',
      status: 'warning',
      description: 'Final binding decision on the transaction.',
      details: 'The Administrative Tribunal issues final decision.\n\nAppeals:\n- Judicial review available\n- Limited grounds (procedural errors, constitutional issues)\n\nGun-jumping:\n- Wait for final clearance before closing',
    },
  },

  // GUN-JUMPING INFO
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Suspensory regime - no implementation before approval.',
      details: 'MANDATORY: Parties cannot implement the merger until CADE clearance.\n\nPenalties for Gun-Jumping:\n- Fines: BRL 60,000 to BRL 60,000,000\n- Transaction may be declared NULL AND VOID\n- Administrative proceeding for anticompetitive conduct\n\nNotable Case: IBM/Red Hat (2019) - BRL 57 million fine\n\nClean Team Protocols:\n- Exchange of competitively sensitive information restricted\n- Guidelines on Gun Jumping (2016) provide best practices',
    },
  },

  // SECTOR REGULATORS INFO
  {
    id: 'info_sector_regulators',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Sector-Specific Regulators',
      description: 'Additional approvals may be required for regulated sectors.',
      details: 'Concurrent Jurisdiction:\n\n- BACEN: Central Bank of Brazil (banking)\n- ANATEL: Telecommunications\n- ANEEL: Electric energy\n- ANP: Petroleum and gas\n- ANAC: Civil aviation\n- ANVISA: Health/pharmaceuticals\n\nCoordinate filings with sector regulators.',
    },
  },
];

export const initialEdges = [
  // From start to effects test
  { id: 'e1', source: 'start', target: 'q1_effects_test', type: 'smoothstep' },

  // Effects test
  { id: 'e2', source: 'q1_effects_test', target: 'outcome_no_jurisdiction', label: 'No', type: 'smoothstep' },
  { id: 'e3', source: 'q1_effects_test', target: 'q2_concentration_act', label: 'Yes', type: 'smoothstep' },

  // Concentration act test
  { id: 'e4', source: 'q2_concentration_act', target: 'outcome_not_concentration', label: 'No', type: 'smoothstep' },
  { id: 'e5', source: 'q2_concentration_act', target: 'q3_revenue_thresholds', label: 'Yes', type: 'smoothstep' },

  // Revenue thresholds
  { id: 'e6', source: 'q3_revenue_thresholds', target: 'q3a_first_threshold', label: 'Check', type: 'smoothstep' },
  { id: 'e7', source: 'q3a_first_threshold', target: 'q3b_second_threshold', label: 'Yes', type: 'smoothstep' },
  { id: 'e8', source: 'q3a_first_threshold', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e9', source: 'q3b_second_threshold', target: 'outcome_mandatory_filing', label: 'Yes', type: 'smoothstep' },
  { id: 'e10', source: 'q3b_second_threshold', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },
  { id: 'e11', source: 'q3_revenue_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // From mandatory filing to procedure type
  { id: 'e12', source: 'outcome_mandatory_filing', target: 'q4_procedure_type', type: 'smoothstep' },

  // Procedure type to info nodes
  { id: 'e13', source: 'q4_procedure_type', target: 'info_fast_track', label: 'Fast-Track', type: 'smoothstep' },
  { id: 'e14', source: 'q4_procedure_type', target: 'info_ordinary', label: 'Ordinary', type: 'smoothstep' },

  // To SG decision
  { id: 'e15', source: 'info_fast_track', target: 'q5_sg_decision', type: 'smoothstep' },
  { id: 'e16', source: 'info_ordinary', target: 'q5_sg_decision', type: 'smoothstep' },

  // SG decision outcomes
  { id: 'e17', source: 'q5_sg_decision', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e18', source: 'q5_sg_decision', target: 'outcome_cleared_remedies', label: 'Remedies', type: 'smoothstep' },
  { id: 'e19', source: 'q5_sg_decision', target: 'q6_tribunal', label: 'Challenged', type: 'smoothstep' },

  // Tribunal to final outcome
  { id: 'e20', source: 'q6_tribunal', target: 'outcome_tribunal_final', type: 'smoothstep' },

  // Additional info connections
  { id: 'e21', source: 'outcome_mandatory_filing', target: 'info_gun_jumping', type: 'smoothstep' },
  { id: 'e22', source: 'outcome_mandatory_filing', target: 'info_sector_regulators', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
