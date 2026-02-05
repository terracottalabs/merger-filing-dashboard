// European Union (EU) Merger Control Decision Tree
// Based on: data/Europe/European_Union_EU_20260106.md

// Spacing constants for better readability
const VERTICAL_GAP = 280;
const HORIZONTAL_GAP = 500;
const CENTER_X = 700;

export const initialNodes = [
  // LEVEL 0: START NODE
  {
    id: 'start',
    type: 'start',
    position: { x: CENTER_X, y: 0 },
    data: {
      label: 'EU Merger Control Assessment',
      description: 'Determine if EU merger control rules apply under Council Regulation (EC) No 139/2004 (the EU Merger Regulation).',
    },
  },

  // LEVEL 1: PRIMARY THRESHOLDS (Most important check)
  {
    id: 'q1_primary_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do PRIMARY EU thresholds apply?',
      description: 'First check: Combined worldwide turnover and individual EU-wide turnover.',
      details: 'PRIMARY thresholds (ALL must be met):\n1. Combined worldwide turnover > EUR 5 billion\n2. EU-wide turnover of each of at least 2 parties > EUR 250 million\n\nEXCEPT: If each party achieves more than 2/3 of its EU-wide turnover in one Member State.',
      thresholds: [
        { condition: 'Worldwide combined', requirement: '> EUR 5 billion' },
        { condition: 'EU-wide (each of 2)', requirement: '> EUR 250 million' },
        { condition: '2/3 rule exception', requirement: 'Not in same Member State' },
      ],
    },
  },

  // LEVEL 2: ALTERNATIVE THRESHOLDS
  {
    id: 'q2_alt_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP },
    data: {
      label: 'Do ALTERNATIVE EU thresholds apply?',
      description: 'Second check: Lower worldwide threshold but presence in 3+ Member States.',
      details: 'ALTERNATIVE thresholds (ALL must be met):\n1. Combined worldwide turnover > EUR 2.5 billion\n2. In each of at least 3 Member States: combined turnover > EUR 100 million\n3. In each of those 3 States: turnover of each of at least 2 parties > EUR 25 million\n4. EU-wide turnover of each of at least 2 parties > EUR 100 million\n\nEXCEPT: If each party achieves more than 2/3 of its EU-wide turnover in one Member State.',
      thresholds: [
        { condition: 'Worldwide combined', requirement: '> EUR 2.5 billion' },
        { condition: 'In 3+ Member States (combined)', requirement: '> EUR 100 million each' },
        { condition: 'In 3+ Member States (each of 2)', requirement: '> EUR 25 million each' },
        { condition: 'EU-wide (each of 2)', requirement: '> EUR 100 million' },
      ],
    },
  },

  // NO EU DIMENSION - CHECK REFERRALS
  {
    id: 'q3_article22_referral',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 1.7 },
    data: {
      label: 'Could Article 22 referral apply?',
      description: 'Commission may accept referrals from Member States for mergers below thresholds.',
      details: 'Article 22 referrals are encouraged for:\n- Digital economy transactions\n- Pharma/biotech (innovation-driven)\n- Transactions involving valuable data/IP/infrastructure\n- "Killer acquisitions" of nascent competitors\n\nMember States have 15 working days from when merger is "made known" to request referral.\n\nNote: Parties may voluntarily inform Commission about intended transactions.',
    },
  },
  {
    id: 'outcome_no_eu_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2.2, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No EU Filing Required',
      status: 'success',
      description: 'Transaction does not have EU dimension and no Article 22 referral.',
      details: 'The transaction is not subject to EU merger control.\n\nCheck national filing requirements - the merger may still need to be notified to one or more Member State competition authorities.\n\nNote: DMA gatekeepers must inform Commission of digital sector transactions.',
    },
  },

  // LEVEL 2: 2/3 RULE CHECK
  {
    id: 'q2_twothirds_rule',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does the 2/3 rule apply?',
      description: 'Exception: If each party achieves more than 2/3 of EU turnover in one same Member State.',
      details: 'The 2/3 rule means that even if turnover thresholds are met, there is NO EU dimension if each party achieves more than two-thirds of its EU-wide turnover in one and the same Member State.\n\nIn this case, file with the relevant national competition authority instead.',
    },
  },
  {
    id: 'outcome_national_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'File with National Authority',
      status: 'warning',
      description: 'The 2/3 rule applies - file with national competition authority.',
      details: 'Although turnover thresholds are met, each party achieves more than 2/3 of its EU-wide turnover in one same Member State.\n\nFile with that Member State\'s competition authority.\n\nYou may request referral to Commission if merger is notifiable in 3+ Member States.',
    },
  },

  // LEVEL 3: TRANSACTION TYPE
  {
    id: 'q4_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'What type of concentration is this?',
      description: 'Determine if the transaction constitutes a "concentration" under the EU Merger Regulation.',
      options: ['Merger', 'Acquisition of control', 'Full-function JV'],
      details: 'A concentration exists where change of control on a lasting basis results from:\n1. Merger of 2+ independent undertakings\n2. Acquisition of direct/indirect control (sole or joint)\n3. Creation of full-function joint venture\n\n"Control" = possibility to exercise decisive influence on strategic commercial decisions.',
    },
  },

  // LEVEL 3B: CONTROL CHECK
  {
    id: 'q4b_control_check',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.7 },
    data: {
      label: 'Does the transaction result in change of control?',
      description: 'Only transactions resulting in lasting change of control are concentrations.',
      details: 'Control can arise from:\n- Shares/voting rights (majority or minority with veto rights)\n- Contractual rights\n- De facto control (e.g., dispersed shareholding)\n\nChanges that constitute a concentration:\n- Sole to joint control (or vice versa)\n- Increase in number of controlling shareholders\n- Acquisition of additional control rights',
    },
  },
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 3.7 },
    data: {
      label: 'Not a Concentration',
      status: 'success',
      description: 'No change of control - transaction is not subject to EU merger control.',
      details: 'The transaction does not result in a lasting change of control and therefore does not constitute a concentration under the EU Merger Regulation.\n\nNote: Article 101/102 TFEU may still apply to the arrangement.',
    },
  },

  // LEVEL 4: JV FULL FUNCTION TEST
  {
    id: 'q5_jv_full_function',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Is the joint venture "full-function"?',
      description: 'Only full-function JVs performing as autonomous economic entities are concentrations.',
      details: 'Full-function test:\n- Performs all functions of an autonomous economic entity\n- Has sufficient resources (staff, assets, funding)\n- Not dependent on parents for supplies/sales\n- Operates on a lasting basis (8-10+ years typically)\n\nNon-full-function JVs (cooperative JVs) are NOT concentrations but may be assessed under Article 101 TFEU.',
    },
  },
  {
    id: 'outcome_jv_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.3, y: VERTICAL_GAP * 5.2 },
    data: {
      label: 'JV Not a Concentration',
      status: 'success',
      description: 'Non-full-function JV is not subject to EU merger control.',
      details: 'Cooperative joint ventures that are not "full-function" are not concentrations under the EU Merger Regulation.\n\nHowever, the JV may be subject to:\n- Article 101 TFEU (anti-competitive agreements)\n- National merger control rules',
    },
  },

  // LEVEL 5: EXEMPTIONS CHECK
  {
    id: 'q6_exemptions',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5.2 },
    data: {
      label: 'Do any exemptions apply?',
      description: 'Certain transactions are explicitly excluded from EU merger control.',
      details: 'Exemptions:\n1. Financial institutions holding securities temporarily (max 1 year) for resale, not exercising voting rights\n2. Office-holders in insolvency/liquidation proceedings\n3. Holding companies (as defined in Accounts Directive) not determining competitive behavior\n4. Temporary change of control (not lasting)',
    },
  },
  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5.8 },
    data: {
      label: 'Transaction Exempt',
      status: 'success',
      description: 'Transaction falls within an exemption - no EU filing required.',
      details: 'The transaction meets one of the specified exemptions from EU merger control.\n\nNote: Ensure the conditions for exemption are strictly met. The exemption for financial institutions requires disposal within 1 year.',
    },
  },

  // LEVEL 6: NOTIFICATION PROCEDURE
  {
    id: 'q7_notification_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Which notification procedure applies?',
      description: 'Determine if simplified/super-simplified procedure or full Form CO applies.',
      details: 'SHORT FORM CO available when:\n- JV with no/negligible EEA activities\n- Horizontal overlap with combined share <20%, OR <50% with HHI delta <150\n- Acquisition of sole control over existing JV\n\nSUPER-SIMPLIFIED (no pre-notification needed):\n- JV with no EEA activities\n- No horizontal overlaps\n\nOtherwise: FULL FORM CO required.',
    },
  },
  {
    id: 'info_simplified',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Simplified / Super-Simplified',
      description: 'Lighter filing requirements for non-problematic cases.',
      details: 'SHORT FORM CO:\n- Reduced information requirements\n- Pre-notification still recommended (except super-simplified)\n\nSUPER-SIMPLIFIED:\n- No pre-notification contacts needed\n- Direct notification\n- Target clearance: <25 working days (16 day minimum)\n\nFee: NONE\nLanguage: Any EU official language',
      thresholds: [
        { condition: 'Super-simplified target', requirement: '< 25 working days' },
        { condition: 'Filing fee', requirement: 'NONE' },
      ],
    },
  },
  {
    id: 'info_full_form',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 7.2 },
    data: {
      label: 'Full Form CO',
      description: 'Standard notification for complex transactions.',
      details: 'FULL FORM CO requires:\n- Detailed market information\n- Internal documents (board presentations)\n- Annual reports and accounts\n- Transaction documents\n\nPre-notification:\n- Required in practice\n- Start at least 2 weeks before intended filing\n- Complex cases: start significantly earlier\n\nFee: NONE\nLanguage: Any EU official language',
      thresholds: [
        { condition: 'Pre-notification', requirement: 'Required (2+ weeks)' },
        { condition: 'Filing fee', requirement: 'NONE' },
      ],
    },
  },

  // LEVEL 7: PHASE I
  {
    id: 'q8_phase1',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 8.2 },
    data: {
      label: 'Phase I Review',
      description: 'Commission assesses whether merger raises "serious doubts".',
      details: 'Phase I duration: 25 working days from complete notification\n\nExtension to 35 working days if:\n- Parties offer commitments, OR\n- Member State requests referral\n\nTest: Does the merger raise "serious doubts" as to compatibility?\n\nOutcomes:\n- Clearance (no serious doubts)\n- Clearance with commitments\n- Phase II (serious doubts)',
      thresholds: [
        { condition: 'Phase I standard', requirement: '25 working days' },
        { condition: 'With commitments/referral', requirement: '35 working days' },
      ],
    },
  },
  {
    id: 'outcome_phase1_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 8.2 },
    data: {
      label: 'Cleared in Phase I',
      status: 'success',
      description: 'Merger approved - may proceed with implementation.',
      details: 'The Commission has cleared the merger in Phase I.\n\nThe merger can now be implemented.\n\nNote: Clearance also covers ancillary restraints (restrictions directly related and necessary to implementation) - self-assessment required.',
    },
  },
  {
    id: 'outcome_phase1_commitments',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.7, y: VERTICAL_GAP * 8.7 },
    data: {
      label: 'Cleared with Phase I Commitments',
      status: 'warning',
      description: 'Merger approved subject to commitments offered by the parties.',
      details: 'Phase I commitments are accepted only where:\n- Competition problem is straightforward\n- Remedies are clear-cut\n\nCommitments typically structural (e.g., divestiture).\n\nThe merger can proceed upon compliance with commitments.',
    },
  },

  // LEVEL 8: PHASE II
  {
    id: 'q9_phase2',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 9.1 },
    data: {
      label: 'Phase II In-Depth Investigation',
      description: 'Extended review for mergers raising serious doubts.',
      details: 'Phase II duration: 90 working days\n\nExtension to 105 working days if:\n- Commitments offered (unless offered <55 days after Phase II start)\n\n"Stop-the-clock": Period suspended if parties cause delay (RFI response, inspections)\n\nTest: Would the merger "significantly impede effective competition" (SIEC)?\n\nOutcomes:\n- Clearance\n- Clearance with commitments\n- Prohibition',
      thresholds: [
        { condition: 'Phase II standard', requirement: '90 working days' },
        { condition: 'With commitments', requirement: '105 working days' },
      ],
    },
  },
  {
    id: 'outcome_phase2_result',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 10 },
    data: {
      label: 'Phase II Decision',
      status: 'warning',
      description: 'Clearance, conditional clearance, or prohibition.',
      details: 'SIEC Test: Would the merger significantly impede effective competition, in particular through creation/strengthening of dominance?\n\nStructural commitments preferred (durable solution).\n\nProhibition: Merger cannot proceed.\n\nAppeals: General Court of the EU (2 months + 10 days from notification/publication).\n\nGun-jumping penalty: Up to 10% worldwide turnover.',
    },
  },

  // GUN-JUMPING INFO
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 8.2 },
    data: {
      label: 'Standstill Obligation',
      description: 'Implementation before clearance is prohibited.',
      details: 'MANDATORY: Merger must not be implemented before Commission clearance.\n\nExceptions:\n- Public bids/stock acquisitions: can acquire securities but cannot exercise voting rights\n- Derogation may be granted on request (exceptional circumstances)\n\nPenalties:\n- Fines up to 10% of worldwide turnover\n- Commission may order dissolution\n\nCarve-out NOT possible - implementation outside EU also prohibited.',
    },
  },
];

export const initialEdges = [
  // Start to primary thresholds
  { id: 'e1', source: 'start', target: 'q1_primary_thresholds', type: 'smoothstep' },

  // Primary thresholds
  { id: 'e2', source: 'q1_primary_thresholds', target: 'q2_twothirds_rule', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_primary_thresholds', target: 'q2_alt_thresholds', label: 'No', type: 'smoothstep' },

  // Alternative thresholds
  { id: 'e4', source: 'q2_alt_thresholds', target: 'q2_twothirds_rule', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_alt_thresholds', target: 'q3_article22_referral', label: 'No', type: 'smoothstep' },

  // Article 22 referral
  { id: 'e6', source: 'q3_article22_referral', target: 'q4_transaction_type', label: 'Yes (accepted)', type: 'smoothstep' },
  { id: 'e7', source: 'q3_article22_referral', target: 'outcome_no_eu_filing', label: 'No', type: 'smoothstep' },

  // 2/3 rule
  { id: 'e8', source: 'q2_twothirds_rule', target: 'outcome_national_filing', label: 'Yes', type: 'smoothstep' },
  { id: 'e9', source: 'q2_twothirds_rule', target: 'q4_transaction_type', label: 'No', type: 'smoothstep' },

  // Transaction type
  { id: 'e10', source: 'q4_transaction_type', target: 'q6_exemptions', label: 'Merger', type: 'smoothstep' },
  { id: 'e11', source: 'q4_transaction_type', target: 'q4b_control_check', label: 'Acquisition', type: 'smoothstep' },
  { id: 'e12', source: 'q4_transaction_type', target: 'q5_jv_full_function', label: 'JV', type: 'smoothstep' },

  // Control check
  { id: 'e13', source: 'q4b_control_check', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },
  { id: 'e14', source: 'q4b_control_check', target: 'q6_exemptions', label: 'Yes', type: 'smoothstep' },

  // JV full function
  { id: 'e15', source: 'q5_jv_full_function', target: 'outcome_jv_not_concentration', label: 'No', type: 'smoothstep' },
  { id: 'e16', source: 'q5_jv_full_function', target: 'q6_exemptions', label: 'Yes', type: 'smoothstep' },

  // Exemptions
  { id: 'e17', source: 'q6_exemptions', target: 'outcome_exempt', label: 'Yes', type: 'smoothstep' },
  { id: 'e18', source: 'q6_exemptions', target: 'q7_notification_type', label: 'No', type: 'smoothstep' },

  // Notification type
  { id: 'e19', source: 'q7_notification_type', target: 'info_simplified', label: 'Simplified', type: 'smoothstep' },
  { id: 'e20', source: 'q7_notification_type', target: 'info_full_form', label: 'Full', type: 'smoothstep' },

  // To Phase I
  { id: 'e21', source: 'info_simplified', target: 'q8_phase1', type: 'smoothstep' },
  { id: 'e22', source: 'info_full_form', target: 'q8_phase1', type: 'smoothstep' },
  { id: 'e23', source: 'info_full_form', target: 'info_gun_jumping', type: 'smoothstep' },

  // Phase I outcomes
  { id: 'e24', source: 'q8_phase1', target: 'outcome_phase1_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e25', source: 'q8_phase1', target: 'outcome_phase1_commitments', label: 'Commitments', type: 'smoothstep' },
  { id: 'e26', source: 'q8_phase1', target: 'q9_phase2', label: 'Phase II', type: 'smoothstep' },

  // Phase II outcome
  { id: 'e27', source: 'q9_phase2', target: 'outcome_phase2_result', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
