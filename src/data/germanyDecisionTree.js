// Germany Merger Control Decision Tree
// Based on: data/Europe/Germany_20260127.md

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
      label: 'Germany Merger Control Assessment',
      description: 'Determine if German merger control rules apply under the Act against Restraints of Competition (ARC).',
    },
  },

  // LEVEL 1: EU ONE-STOP SHOP CHECK
  {
    id: 'q1_eu_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do EU merger thresholds apply?',
      description: 'EU one-stop shop principle - if EU thresholds met, German rules do not apply.',
      details: 'EU "one-stop shop" principle:\n\nIf EU merger control thresholds are met:\n- German merger control rules DO NOT apply\n- File with European Commission only\n\nUnless European Commission refers transaction to FCO.',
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
      details: 'EU one-stop shop applies - German merger control rules do not apply.\n\nFile notification with European Commission.\n\nSee EU decision tree for details.',
    },
  },

  // LEVEL 2: TURNOVER THRESHOLDS
  {
    id: 'q2_turnover_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do turnover thresholds apply?',
      description: 'Combined worldwide and German turnover thresholds.',
      details: 'CUMULATIVE thresholds (ALL must be met):\n\n1. Combined worldwide turnover > EUR 500 million\n\n2. One undertaking > EUR 50 million in Germany\n\n3. Another undertaking > EUR 17.5 million in Germany\n\nNote: Based on last business year before closing.',
      thresholds: [
        { condition: 'Combined worldwide', requirement: '> EUR 500 million' },
        { condition: 'One party in Germany', requirement: '> EUR 50 million' },
        { condition: 'Another party in Germany', requirement: '> EUR 17.5 million' },
      ],
    },
  },

  // LEVEL 3: TRANSACTION VALUE THRESHOLD
  {
    id: 'q3_transaction_value',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 2.3 },
    data: {
      label: 'Does transaction value threshold apply?',
      description: 'Alternative threshold for acquisitions without significant German turnover.',
      details: 'CUMULATIVE conditions:\n\n1. Combined worldwide > EUR 500 million\n\n2. One undertaking > EUR 50 million in Germany\n\n3. NO undertaking > EUR 17.5 million in Germany\n\n4. Consideration > EUR 400 million\n\n5. Target has substantial operations in Germany\n\nNote: "Substantial operations" assessed case-by-case, not just turnover.',
      thresholds: [
        { condition: 'Combined worldwide', requirement: '> EUR 500 million' },
        { condition: 'One party Germany', requirement: '> EUR 50 million' },
        { condition: 'Consideration', requirement: '> EUR 400 million' },
        { condition: 'Target operations', requirement: 'Substantial in Germany' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet German thresholds.',
      details: 'The transaction is not subject to mandatory merger control filing in Germany.\n\nNote: FCO can issue notification order for specific sectors after sector inquiry (3 years, renewable).',
    },
  },

  // LEVEL 4: TYPE OF CONCENTRATION
  {
    id: 'q4_concentration_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'What type of concentration?',
      description: 'German law covers various types of concentrations including minority stakes.',
      details: 'Types of concentrations:\n\n1. Acquisition of assets (substantial part)\n2. Acquisition of control (direct/indirect)\n3. Acquisition of 25% or 50% of shares\n4. Acquisition of material competitive influence (<25%)\n5. Joint ventures (regardless of full-function)\n\nNote: German law is BROADER than EU - covers non-full-function JVs and minority stakes.',
      options: ['Asset acquisition', 'Share acquisition (25%/50%)', 'Control acquisition', 'Joint venture', 'Material influence (<25%)'],
    },
  },

  // LEVEL 5: DOMESTIC EFFECTS TEST
  {
    id: 'q5_domestic_effects',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Are there sufficient domestic effects in Germany?',
      description: 'Transaction must have domestic effects to be subject to German merger control.',
      details: 'DOMESTIC EFFECTS TEST:\n\nCLEAR domestic effects:\n- Two-party merger meeting thresholds\n- JV active in Germany with turnover > EUR 17.5M\n\nNO domestic effects (cumulative):\n- JV not active/potential in Germany\n- Not more than one parent active in same market\n- Not more than one parent upstream/downstream\n\nAll other cases: Case-by-case assessment\n\nSee FCO "Guidance on Domestic Effects in Merger Control"',
    },
  },

  // NO DOMESTIC EFFECTS
  {
    id: 'outcome_no_domestic_effects',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'No Domestic Effects',
      status: 'success',
      description: 'Transaction lacks sufficient domestic effects in Germany.',
      details: 'The transaction does not have sufficient domestic effects to be subject to German merger control.\n\nThis typically applies to joint ventures with no German activities where parents are not active in the same markets.',
    },
  },

  // LEVEL 6: NOTIFICATION PROCESS
  {
    id: 'q6_notification',
    type: 'info',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Notification Requirements',
      description: 'Standstill obligation and notification timing.',
      details: 'STANDSTILL OBLIGATION:\n- Transaction may NOT be implemented before approval\n- Legal transactions invalid under German civil law until approval\n\nWHEN TO NOTIFY:\n- No specific deadline\n- Must be filed prior to implementation\n- Can file before binding agreement if structure agreed\n\nPRE-NOTIFICATION:\n- Advisable in complex cases\n- Not necessary for straightforward Phase I cases',
    },
  },

  // LEVEL 7: REVIEW PROCESS
  {
    id: 'q7_review_process',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Review Process Phases',
      description: 'Two-phase review system with possible extensions.',
      details: 'Phase I:\n- 1 month from complete notification\n- Either approved or moved to Phase II\n\nPhase II:\n- 5 months from complete notification\n- Extensible by 1 month (initial commitments)\n- Further extension by agreement\n\n"Stop the clock":\n- If parties fail to respond to information requests\n- Clock paused until information provided\n\nFILING FEES:\n- Up to EUR 100,000 maximum\n- Phase I straightforward: EUR 5,000-10,000',
      thresholds: [
        { condition: 'Phase I', requirement: '1 month' },
        { condition: 'Phase II', requirement: '5 months' },
        { condition: 'Extension (commitments)', requirement: '+1 month' },
        { condition: 'Filing fee (typical)', requirement: 'EUR 5,000-10,000' },
      ],
    },
  },

  // LEVEL 8: SUBSTANTIVE TEST
  {
    id: 'q8_substantive_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Substantive Assessment (SIEC test)',
      description: 'Significant Impediment to Effective Competition test.',
      details: 'SIEC TEST:\n"Significantly impede effective competition, in particular due to creation or strengthening of dominant position"\n\nEXCEPTIONS to prohibition:\n- Efficiencies outweigh impediment\n- Market < EUR 20M for 5+ years (unless free services or transaction value threshold applies)\n- Failing firm defense (newspaper/magazine publishers)\n\nMINISTERIAL AUTHORIZATION:\n- Federal Ministry for Economic Affairs may authorize\n- If restraint outweighed by economic advantages\n- Or overriding public interest',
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
      description: 'FCO approves the transaction.',
      details: 'The Federal Cartel Office has cleared the transaction.\n\nThe merger can now be implemented.',
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to commitments/remedies.',
      details: 'The FCO has approved the transaction subject to conditions.\n\nRemedies:\n- Structural preferred (divestitures)\n- Behavioral only if no permanent monitoring needed\n\nNote: Commitments must be offered before deadline expiry.',
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'FCO prohibits the merger.',
      details: 'The FCO may prohibit mergers that significantly impede competition.\n\nAPPEAL:\n- Higher Regional Court Düsseldorf\n- Federal Court of Justice (final appeal)\n\nMINISTERIAL AUTHORIZATION:\n- Federal Ministry for Economic Affairs may override\n- If economic advantages outweigh or public interest justifies',
    },
  },

  // FOREIGN INVESTMENT
  {
    id: 'info_foreign_investment',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Foreign Investment Control',
      description: 'Screening of foreign direct investments.',
      details: 'CROSS-SECTOR REVIEW (non-EU/EFTA):\n- 10% threshold: Critical infrastructure, media, healthcare\n- 20% threshold: Innovative tech (AI, semiconductors, quantum, etc.)\n- 25% threshold: Other companies relevant to public security\n\nSECTOR-SPECIFIC (all foreigners):\n- Weapons and defense technology\n\nAUTHORITY:\nFederal Ministry of Economics and Climate Protection (BMWK)\n\nFEES:\nEUR 800 - EUR 30,000 depending on complexity',
      thresholds: [
        { condition: 'Critical sectors', requirement: '≥10% voting rights' },
        { condition: 'Innovation sectors', requirement: '≥20% voting rights' },
        { condition: 'Other sectors', requirement: '≥25% voting rights' },
      ],
    },
  },

  // GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.5 },
    data: {
      label: 'Gun-Jumping and Penalties',
      description: 'Standstill obligation and fines.',
      details: 'STANDSTILL OBLIGATION:\n- Strict prohibition on implementation\n- Legal transactions invalid under German civil law\n- Even preparatory steps anticipating merger effects prohibited\n\nCARVE-OUT:\n- No specific rules\n- FCO takes strict stance\n- Case-by-case assessment\n\nPENALTIES:\n- Fines up to 10% of worldwide group turnover\n- Prohibition and dissolution possible',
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
      details: 'REFERRAL FROM EU:\n- European Commission may refer to FCO\n- If merger significantly affects competition in Germany\n\nREFERRAL TO EU:\n- Parties may request referral to Commission\n- If thresholds met in ≥3 Member States\n\nFCO may also request Commission examine merger under Article 22',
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
  { id: 'e4', source: 'q2_turnover_thresholds', target: 'q4_concentration_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_turnover_thresholds', target: 'q3_transaction_value', label: 'No', type: 'smoothstep' },

  // Transaction value threshold
  { id: 'e6', source: 'q3_transaction_value', target: 'q4_concentration_type', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_transaction_value', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Concentration type to domestic effects
  { id: 'e8', source: 'q4_concentration_type', target: 'q5_domestic_effects', type: 'smoothstep' },

  // Domestic effects
  { id: 'e9', source: 'q5_domestic_effects', target: 'q6_notification', label: 'Yes', type: 'smoothstep' },
  { id: 'e10', source: 'q5_domestic_effects', target: 'outcome_no_domestic_effects', label: 'No', type: 'smoothstep' },

  // To review process
  { id: 'e11', source: 'q6_notification', target: 'q7_review_process', type: 'smoothstep' },

  // To substantive test
  { id: 'e12', source: 'q7_review_process', target: 'q8_substantive_test', type: 'smoothstep' },

  // Outcomes
  { id: 'e13', source: 'q8_substantive_test', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e14', source: 'q8_substantive_test', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e15', source: 'q8_substantive_test', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // To foreign investment
  { id: 'e16', source: 'q6_notification', target: 'info_foreign_investment', type: 'smoothstep' },

  // To gun jumping
  { id: 'e17', source: 'q6_notification', target: 'info_gun_jumping', type: 'smoothstep' },

  // To referral
  { id: 'e18', source: 'q1_eu_thresholds', target: 'info_referral', label: 'Referral?', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
