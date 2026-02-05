// United States (US) HSR Merger Control Decision Tree
// Based on: data/North_Central_America/UnitedStates_20260120.md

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
      label: 'US HSR Merger Control Assessment',
      description: 'Determine if Hart-Scott-Rodino (HSR) premerger notification is required under US federal antitrust law.',
    },
  },

  // LEVEL 1: SIZE-OF-TRANSACTION THRESHOLD
  {
    id: 'q1_size_of_transaction',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Size-of-Transaction Test: Is the transaction value > USD 126.4 million?',
      description: 'The Size-of-Transaction test requires that the value of voting securities, non-corporate interests, or assets to be held as a result of an acquisition exceed USD 126.4 million.',
      details: 'Transaction value includes:\n- Value of voting securities acquired\n- Value of non-corporate interests (LLC, partnership)\n- Value of assets including exclusive licenses\n\nNote: For voting securities, additional filings may be required at incremental thresholds (>$252.9M, >$1.264B, etc.)',
      thresholds: [
        { condition: 'Size-of-Transaction', requirement: '> USD 126.4 million' },
      ],
    },
  },

  // LEVEL 2: SIZE-OF-TRANSACTION OUTCOMES
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP },
    data: {
      label: 'No HSR Filing Required',
      status: 'success',
      description: 'Transaction value does not meet HSR threshold.',
      details: 'The transaction is below the HSR Size-of-Transaction threshold (USD 126.4 million).\n\nNote: The FTC and DOJ may still investigate any transaction under Section 7 of the Clayton Act, even if HSR notification is not required.',
    },
  },

  // LEVEL 3: SIZE-OF-PERSON TEST
  {
    id: 'q2_size_of_person',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Size-of-Person Test Required?',
      description: 'If transaction is between USD 126.4M and USD 505.8M, the Size-of-Person test applies.',
      details: 'Size-of-Person Test (must be met if transaction ≤ USD 505.8M):\n\nOne person must have:\n- Annual net sales ≥ USD 12.7 million (worldwide), OR\n- Total assets ≥ USD 12.7 million (worldwide)\n\nAND the other person must have:\n- Annual net sales ≥ USD 127 million (worldwide), OR\n- Total assets ≥ USD 127 million (worldwide)',
      thresholds: [
        { condition: 'Transaction > USD 505.8M', requirement: 'No Size-of-Person test needed' },
        { condition: 'Transaction USD 126.4M - 505.8M', requirement: 'Size-of-Person test REQUIRED' },
        { condition: 'One party', requirement: 'Sales/Assets ≥ USD 12.7M' },
        { condition: 'Other party', requirement: 'Sales/Assets ≥ USD 127M' },
      ],
    },
  },

  {
    id: 'q2a_meets_size_of_person',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does Size-of-Person test pass?',
      description: 'Check if one party meets USD 12.7M threshold and the other meets USD 127M threshold.',
      details: 'If transaction > USD 505.8M: Automatic filing requirement (unless exempt)\n\nIf USD 126.4M - 505.8M: Must pass Size-of-Person test',
    },
  },

  {
    id: 'outcome_no_filing_size_person',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 2 },
    data: {
      label: 'No HSR Filing Required',
      status: 'success',
      description: 'Size-of-Person test not met.',
      details: 'Neither party meets the required Size-of-Person thresholds.\n\nNote: The FTC and DOJ may still investigate under Section 7 of the Clayton Act.',
    },
  },

  // LEVEL 4: EXEMPTIONS CHECK
  {
    id: 'q3_exemptions',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Do any HSR exemptions apply?',
      description: 'Check for exemptions that may apply even if thresholds are met.',
      details: 'Common HSR exemptions include:\n\n1. Foreign-to-Foreign (Acquirer and Target both foreign):\n   - Foreign assets with ≤ USD 126.4M US sales\n   - Minority interest in foreign issuer\n\n2. Acquisition solely for investment (<10% with no intent to influence)\n\n3. Acquisitions in ordinary course (goods, supplies)\n\n4. Certain real property acquisitions\n\n5. Stock dividends and splits\n\n6. Intra-company transactions\n\n7. Acquisitions by federal/state agencies',
    },
  },

  {
    id: 'outcome_exempt',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.2 },
    data: {
      label: 'Exempt from HSR Filing',
      status: 'success',
      description: 'Transaction meets an HSR exemption.',
      details: 'An applicable exemption removes the HSR filing obligation.\n\nNote: Ensure the exemption conditions are strictly met. The Agencies may still investigate under Section 7 of the Clayton Act.',
    },
  },

  // LEVEL 5: TRANSACTION TYPE
  {
    id: 'q4_transaction_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.3 },
    data: {
      label: 'What type of transaction is this?',
      description: 'Determine the structure of the acquisition.',
      options: ['Voting securities', 'Non-corporate interests', 'Assets'],
      details: 'HSR applies to three types of acquisitions:\n\n1. Voting securities of a corporation\n2. Controlling non-corporate interests (LLC, LP)\n3. Assets including exclusive licenses\n\nNote: Minority acquisitions of corporations are reportable if thresholds are met. Change of control is only required for non-corporate entities.',
    },
  },

  // LEVEL 6: CONTROL DEFINITION
  {
    id: 'q5_control_check',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5.2 },
    data: {
      label: 'Does the transaction involve control?',
      description: 'Control is defined differently for corporations vs non-corporate entities.',
      details: 'For CORPORATIONS:\nControl = 50%+ of voting securities OR contractual right to designate 50%+ of directors\n\nFor NON-CORPORATE entities:\nControl = right to 50%+ of profits OR right to 50%+ of assets on dissolution\n\nNote: For corporations, minority interests are reportable without control. For non-corporate entities, control is required.',
    },
  },

  // LEVEL 7: CFIUS CHECK
  {
    id: 'q6_cfius',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Could CFIUS review apply?',
      description: 'Foreign investment control review by Committee on Foreign Investment in the United States.',
      details: 'CFIUS reviews foreign investments in US businesses for national security concerns.\n\nMandatory filing required for:\n1. Critical technology TID US business requiring US regulatory authorization\n2. Foreign government acquiring 49%+ voting interest when foreign person gets 25%+\n\nVoluntary filings also permitted.',
    },
  },

  {
    id: 'info_cfius_mandatory',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'CFIUS Mandatory Filing',
      description: 'Certain transactions require mandatory CFIUS filing.',
      details: 'CFIUS filing fees (based on transaction value):\n\n| Transaction Value | Filing Fee |\n|-------------------|------------|\n| <$500,000 | $0 |\n| $500K-$4.99M | $750 |\n| $5M-$49.99M | $7,500 |\n| $50M-$249.99M | $75,000 |\n| $250M-$749.99M | $150,000 |\n| ≥$750M | $300,000 |',
    },
  },

  // LEVEL 8: FILING REQUIREMENTS
  {
    id: 'q7_filing_required',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.3 },
    data: {
      label: 'HSR Filing Required',
      status: 'error',
      description: 'Both parties must file HSR notification forms and wait for clearance.',
      details: 'HSR filing fees (based on transaction value):\n\n| Transaction Value | Filing Fee |\n|-------------------|------------|\n| $126.4M-$179.4M | $30,000 |\n| $179.4M-$555.5M | $105,000 |\n| $555.5M-$1.111B | $265,000 |\n| $1.111B-$2.222B | $425,000 |\n| $2.222B-$5.555B | $850,000 |\n| ≥$5.555B | $2,390,000 |',
    },
  },

  // LEVEL 9: WAITING PERIOD
  {
    id: 'q8_waiting_period',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.3 },
    data: {
      label: 'HSR Waiting Period',
      description: 'Parties must wait before consummating the transaction.',
      details: 'Initial waiting period:\n- 30 calendar days (standard)\n- 15 calendar days (cash tender offers/bankruptcy)\n\nSecond Request (if issued):\n- Additional 30 days after compliance\n- 15 days for cash tender offers\n\nEarly termination may be granted and will be published.',
      thresholds: [
        { condition: 'Standard waiting period', requirement: '30 days' },
        { condition: 'Cash tender offers', requirement: '15 days' },
        { condition: 'Second Request', requirement: '+30 days' },
      ],
    },
  },

  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 8.3 },
    data: {
      label: 'Gun-Jumping Prohibition',
      description: 'Implementation before clearance is prohibited.',
      details: 'Parties cannot close the transaction until the waiting period expires or terminates.\n\nViolations subject to fines:\n- Up to USD 53,088 per day of violation\n\nCarve-outs not permitted - cannot implement outside US before clearance.',
    },
  },

  // LEVEL 10: OUTCOMES
  {
    id: 'outcome_wait_for_clearance',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 9.3 },
    data: {
      label: 'Wait for HSR Clearance',
      status: 'warning',
      description: 'Parties must not close until waiting period expires or early termination is granted.',
      details: 'Outcomes after review:\n- No action (transaction may proceed)\n- Early termination granted (published)\n- Second Request issued (extended review)\n- Challenge in federal court (to block)\n\nParties may negotiate remedies to avoid litigation.',
    },
  },
];

export const initialEdges = [
  // Start to size of transaction
  { id: 'e1', source: 'start', target: 'q1_size_of_transaction', type: 'smoothstep' },

  // Size of transaction outcomes
  { id: 'e2', source: 'q1_size_of_transaction', target: 'q2_size_of_person', label: 'Yes (>$126.4M)', type: 'smoothstep' },
  { id: 'e3', source: 'q1_size_of_transaction', target: 'outcome_no_filing', label: 'No (≤$126.4M)', type: 'smoothstep' },

  // Size of person test
  { id: 'e4', source: 'q2_size_of_person', target: 'q2a_meets_size_of_person', label: '$126.4M-$505.8M', type: 'smoothstep' },
  { id: 'e5', source: 'q2_size_of_person', target: 'q3_exemptions', label: '>$505.8M', type: 'smoothstep' },
  { id: 'e6', source: 'q2a_meets_size_of_person', target: 'q3_exemptions', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q2a_meets_size_of_person', target: 'outcome_no_filing_size_person', label: 'No', type: 'smoothstep' },

  // Exemptions
  { id: 'e8', source: 'q3_exemptions', target: 'q4_transaction_type', label: 'No exemption', type: 'smoothstep' },
  { id: 'e9', source: 'q3_exemptions', target: 'outcome_exempt', label: 'Exemption applies', type: 'smoothstep' },

  // Transaction type
  { id: 'e10', source: 'q4_transaction_type', target: 'q5_control_check', label: 'Non-corporate', type: 'smoothstep' },
  { id: 'e11', source: 'q4_transaction_type', target: 'q6_cfius', label: 'Voting securities/Assets', type: 'smoothstep' },

  // Control check
  { id: 'e12', source: 'q5_control_check', target: 'outcome_no_filing', label: 'No control', type: 'smoothstep' },
  { id: 'e13', source: 'q5_control_check', target: 'q6_cfius', label: 'Has control', type: 'smoothstep' },

  // CFIUS check
  { id: 'e14', source: 'q6_cfius', target: 'q7_filing_required', label: 'No CFIUS req', type: 'smoothstep' },
  { id: 'e15', source: 'q6_cfius', target: 'info_cfius_mandatory', label: 'CFIUS mandatory', type: 'smoothstep' },

  // To filing required
  { id: 'e16', source: 'info_cfius_mandatory', target: 'q7_filing_required', type: 'smoothstep' },

  // To waiting period info
  { id: 'e17', source: 'q7_filing_required', target: 'q8_waiting_period', type: 'smoothstep' },
  { id: 'e18', source: 'q7_filing_required', target: 'info_gun_jumping', type: 'smoothstep' },

  // To final outcome
  { id: 'e19', source: 'q8_waiting_period', target: 'outcome_wait_for_clearance', type: 'smoothstep' },
  { id: 'e20', source: 'info_gun_jumping', target: 'outcome_wait_for_clearance', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
