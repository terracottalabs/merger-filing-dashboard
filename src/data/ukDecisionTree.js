// UK Merger Control Decision Tree
// Based on: data/Europe/UnitedKingdom_20251202.md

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
      label: 'UK Merger Control Assessment',
      description: 'Determine if UK merger control rules apply under the Enterprise Act 2002.',
    },
  },

  // LEVEL 1: JURISDICTIONAL THRESHOLDS
  {
    id: 'q1_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Are jurisdictional thresholds met?',
      description: 'UK merger control is voluntary but CMA can investigate if thresholds are met.',
      details: `TURNOVER TEST:\n- Target UK turnover > GBP 100 million\n\nSHARE OF SUPPLY TEST:\n- Parties both supply/acquire same goods/services in UK\n- Combined share ≥ 25% in UK or substantial part\n- De minimis: Exempt if both parties\' UK turnover < GBP 10 million\n\nHYBRID TEST (for "killer acquisitions"):\n- One party supplies/acquires ≥33% of goods/services in UK\n- AND that party has UK turnover > GBP 350 million\n- AND other party is UK entity or has UK activities\n\nNote: Filing is VOLUNTARY even if thresholds are met.`,
      thresholds: [
        { condition: 'Turnover test', requirement: 'Target UK turnover > £100M' },
        { condition: 'Share of supply', requirement: 'Combined ≥ 25% (same goods/services)' },
        { condition: 'Hybrid test', requirement: '33% share + £350M turnover' },
      ],
    },
  },

  // BELOW THRESHOLDS
  {
    id: 'outcome_below_thresholds',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 1.3 },
    data: {
      label: 'Below Thresholds - No Jurisdiction',
      status: 'success',
      description: 'CMA unlikely to have jurisdiction to investigate.',
      details: `The transaction does not appear to meet the UK jurisdictional thresholds.\n\nHowever, note:\n- CMA may assert jurisdiction if it considers thresholds "may be met"\n- Share of supply test is flexible and broadly interpreted\n- Special rules apply for water/energy mergers\n- Secretary of State can intervene in special merger situations\n\nParties may submit a Briefing Paper to CMA\'s Mergers Intelligence Committee to confirm no jurisdiction.`,
    },
  },

  // LEVEL 2: CHANGE OF CONTROL
  {
    id: 'q2_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Enterprises must cease to be distinct through common ownership or control.',
      details: `CONTROL LEVELS (ascending):\n\n1. MATERIAL INFLUENCE:\n- Ability to materially influence policy\n- Typically >25% voting rights\n- Can be lower with other factors (board representation, expertise, etc.)\n- Rarely found below 15%\n\n2. DE FACTO CONTROL:\n- Ability unilaterally to determine policy\n- Less than majority but controls votes cast\n- Industry expertise may give additional influence\n\n3. CONTROLLING INTEREST (>50%):\n- De jure/legal control\n- Majority of voting rights`,
    },
  },

  // NO CONCENTRATION
  {
    id: 'outcome_no_concentration',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Not a Relevant Merger Situation',
      status: 'success',
      description: 'No change of control - not subject to merger control.',
      details: `The transaction does not result in enterprises ceasing to be distinct.\n\nNote: Joint ventures are treated differently than under EU law - no "full function" concept.`,
    },
  },

  // LEVEL 3: JOINT VENTURE
  {
    id: 'q3_jv',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Is this a joint venture transaction?',
      description: 'JVs are assessed based on contribution of existing enterprises.',
      details: `JV CONSTITUTES MERGER IF:\n- Involves contribution of existing enterprise(s)\n- Previous sole control becomes joint control\n\nGREENFIELD JV:\n- New business activity only\n- No existing enterprise contributed\n- Generally NOT a merger\n\nUnlike EU law, there is NO "full function" test in UK merger control.`,
    },
  },

  // JV NOT CONCENTRATION
  {
    id: 'outcome_jv_not_concentration',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 3.5 },
    data: {
      label: 'Greenfield JV - Not a Merger',
      status: 'success',
      description: 'Pure greenfield JV not subject to merger control.',
      details: `A true greenfield joint venture (new business activity only, no existing enterprise contributed) does not constitute a merger under UK law.\n\nHowever, may be assessed under Chapter I of the Competition Act 1998 (prohibition on anti-competitive agreements).`,
    },
  },

  // LEVEL 4: VOLUNTARY FILING
  {
    id: 'q4_voluntary_filing',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Will you notify the transaction voluntarily?',
      description: 'UK has voluntary filing regime but notification provides certainty.',
      details: `VOLUNTARY FILING RECOMMENDED WHEN:\n- Transaction meets thresholds\n- Potential competition concerns exist\n- Want certainty before completion\n\nRISKS OF NOT NOTIFYING:\n- CMA can investigate up to 4 months post-completion\n- Can issue initial enforcement orders (freeze integration)\n- May ultimately require unwinding\n- Mergers Intelligence Committee monitors transactions\n\nNOTIFICATION POSSIBLE EVEN IF BELOW THRESHOLDS:\n- Via Briefing Paper to Mergers Intelligence Committee\n- CMA may confirm no jurisdiction or concerns`,
      options: ['Notify voluntarily', 'Do not notify'],
    },
  },

  // DO NOT NOTIFY
  {
    id: 'outcome_do_not_notify',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Proceed Without Notification',
      status: 'warning',
      description: 'Transaction can proceed but with regulatory risk.',
      details: `Parties may complete without CMA clearance, but:\n\nRISKS:\n- CMA can investigate for up to 4 months post-completion\n- May impose initial enforcement orders freezing integration\n- Could ultimately require divestment/unwinding\n- Increasingly active CMA scrutiny of unnotified mergers\n\nMITIGATION:\n- Consider Briefing Paper to Mergers Intelligence Committee\n- Monitor for third party complaints\n- Be prepared to engage quickly if CMA makes enquiries`,
    },
  },

  // LEVEL 5: PRE-NOTIFICATION
  {
    id: 'info_prenotification',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Pre-Notification Phase',
      description: 'CMA encourages pre-notification discussions.',
      details: `PRE-NOTIFICATION PROCESS:\n\nRequirements:\n- Submit Case Team Allocation Form\n- Provide evidence of good faith intention (heads of terms acceptable)\n- Submit draft Merger Notice\n\nPurpose:\n- Clarify information/evidence required\n- Informal dialogue on likely approach\n- Early discussion of potential remedies\n\nDuration:\n- No legal maximum\n- Average: ~60 working days\n- CMA informal "KPI": 40 working days (can opt out)\n\nPublication:\n- CMA typically publishes Invitation to Comment\n- Case page created on CMA website`,
    },
  },

  // LEVEL 6: FILING FEES
  {
    id: 'info_filing_fees',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Filing Fees',
      description: 'Fees based on target UK turnover.',
      details: `FILING FEE SCHEDULE:\n\n- £0 - £20 million: £40,000\n- £20 - £70 million: £80,000\n- £70 - £120 million: £120,000\n- Over £120 million: £160,000\n\nPayable by: Person(s) submitting notification`,
      thresholds: [
        { condition: 'Target turnover £0-20M', requirement: '£40,000' },
        { condition: 'Target turnover £20-70M', requirement: '£80,000' },
        { condition: 'Target turnover £70-120M', requirement: '£120,000' },
        { condition: 'Target turnover >£120M', requirement: '£160,000' },
      ],
    },
  },

  // LEVEL 7: PHASE 1
  {
    id: 'info_phase1',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.5, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Phase 1 Review',
      description: 'CMA determines whether to refer to Phase 2.',
      details: `PHASE 1 TIMELINE:\n\n- Standard: 40 working days from complete notification\n- Clock can stop for information requests\n- Target for straightforward cases: 25 working days\n\nPROCESS:\n- Information gathering from parties and third parties\n- Issues Meeting by day 25 (complex cases)\n- Parties can offer undertakings in lieu of reference\n\nTEST:\n- "Realistic prospect" of substantial lessening of competition\n\nOUTCOMES:\n- Clearance (no duty to refer)\n- Undertakings in lieu accepted\n- Reference to Phase 2`,
    },
  },

  // LEVEL 8: INTERIM MEASURES
  {
    id: 'info_interim_measures',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Interim Measures',
      description: 'Restrictions during CMA investigation.',
      details: `INITIAL ENFORCEMENT ORDERS (IEOs):\n\nTypical restrictions:\n- Prevent integration of businesses\n- Prevent transfer of control\n- Prevent impairment of target\'s competitive capability\n- Prevent pre-emptive action\n\nIncreasingly issued for anticipated mergers\n\nDEROGATIONS:\n- Possible for specific actions\n- Must be requested from CMA\n- May appoint independent manager\n\nPENALTIES:\n- Up to 5% of worldwide group turnover for breach`,
    },
  },

  // LEVEL 9: OUTCOMES
  {
    id: 'outcome_cleared',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Transaction Cleared',
      status: 'success',
      description: 'CMA clears the transaction unconditionally.',
      details: `The CMA has cleared the transaction at Phase 1 or Phase 2.\n\nThe merger can now proceed/be completed without conditions.`,
    },
  },

  {
    id: 'outcome_cleared_conditions',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Cleared with Conditions',
      status: 'warning',
      description: 'Approved subject to undertakings/remedies.',
      details: `The CMA has approved the transaction subject to conditions.\n\nUNDERTAKINGS IN LIEU (Phase 1):\n- Must be "clear cut"\n- CMA preference for structural remedies\n- Up to 5 working days after Phase 1 decision to offer\n\nPHASE 2 REMEDIES:\n- Structural or behavioural\n- CMA preference for structural\n- Public consultation on draft undertakings\n\nFailure to comply can result in enforcement action.`,
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7.5 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'CMA prohibits the transaction at Phase 2.',
      details: `Only possible at end of Phase 2 investigation.\n\nAPPEAL:\n- Competition Appeal Tribunal\n- Judicial review basis (not merits review)\n- Then Court of Appeal and Supreme Court\n\nMust show decision-making process was flawed.`,
    },
  },

  // PHASE 2 INFO
  {
    id: 'info_phase2',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6.3 },
    data: {
      label: 'Phase 2 Review',
      description: 'In-depth investigation by independent panel.',
      details: `PHASE 2 TIMELINE:\n\n- Standard: 24 weeks from initiation\n- Extendable by up to 8 weeks (special reasons)\n- Clock can stop for information requests\n\nPROCESS:\n- Independent panel (not CMA staff)\n- Extensive questionnaires\n- Formal hearings\n- Economist reports, surveys, site visits\n- Interim report at weeks 12-14\n- Remedies discussions throughout\n\nTEST:\n- "Balance of probabilities" of SLC\n\nREMEDIES IMPLEMENTATION:\n- 12 weeks from decision (extendable by 6 weeks)`,
    },
  },

  // NSIA NOTE
  {
    id: 'info_nsia',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'National Security and Investment Act (NSIA)',
      description: 'Separate mandatory regime for national security.',
      details: `MANDATORY NOTIFICATION REQUIRED FOR:\n\n- Qualifying entity (UK or carrying on UK activities)\n- Acquisition of control (>25%, >50%, or 75% thresholds)\n- Target carries on notifiable activity in 17 sensitive sectors\n\n17 SENSITIVE SECTORS:\nAdvanced materials, AI, civil nuclear, communications, computing hardware, critical suppliers to government, cryptographic authentication, data infrastructure, defence, energy, military and dual-use, quantum technologies, satellite and space, suppliers to emergency services, synthetic biology, transport, advanced robotics\n\nTIMELINE:\n- 30 working days initial review\n- 30 working days assessment (if called in)\n- Extendable by 45 working days\n\nSANCTIONS:\n- Criminal offence: up to 5 years imprisonment\n- Unlimited fines\n- Civil penalties up to £10M or 5% turnover\n- Transaction void`,
    },
  },
];

export const initialEdges = [
  // Start to thresholds
  { id: 'e1', source: 'start', target: 'q1_thresholds', type: 'smoothstep' },

  // Thresholds
  { id: 'e2', source: 'q1_thresholds', target: 'q2_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_thresholds', target: 'outcome_below_thresholds', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e4', source: 'q2_change_of_control', target: 'q3_jv', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // JV
  { id: 'e6', source: 'q3_jv', target: 'outcome_jv_not_concentration', label: 'Greenfield', type: 'smoothstep' },
  { id: 'e7', source: 'q3_jv', target: 'q4_voluntary_filing', label: 'Existing enterprise', type: 'smoothstep' },

  // Voluntary filing
  { id: 'e8', source: 'q4_voluntary_filing', target: 'outcome_do_not_notify', label: 'Do not notify', type: 'smoothstep' },
  { id: 'e9', source: 'q4_voluntary_filing', target: 'info_prenotification', label: 'Notify', type: 'smoothstep' },

  // From pre-notification
  { id: 'e10', source: 'info_prenotification', target: 'info_phase1', type: 'smoothstep' },
  { id: 'e11', source: 'info_prenotification', target: 'info_filing_fees', type: 'smoothstep' },

  // From do not notify
  { id: 'e12', source: 'outcome_do_not_notify', target: 'info_interim_measures', type: 'smoothstep' },

  // Phase 1 outcomes
  { id: 'e13', source: 'info_phase1', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e14', source: 'info_phase1', target: 'outcome_cleared_conditions', label: 'UIL accepted', type: 'smoothstep' },
  { id: 'e15', source: 'info_phase1', target: 'info_phase2', label: 'Referred', type: 'smoothstep' },

  // Phase 2 outcomes
  { id: 'e16', source: 'info_phase2', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e17', source: 'info_phase2', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e18', source: 'info_phase2', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // NSIA note
  { id: 'e19', source: 'q1_thresholds', target: 'info_nsia', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
