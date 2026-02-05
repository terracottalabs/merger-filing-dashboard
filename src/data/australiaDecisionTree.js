// Australia Merger Control Decision Tree
// Based on: data/Asia_Oceania/Australia_20251104.md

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
      label: 'Australia Merger Control Assessment',
      description: 'Determine if Australia merger control rules apply under the Competition and Consumer Act 2010 (CCA).',
    },
  },

  // LEVEL 1: REGIME TYPE
  {
    id: 'q1_regime_type',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Which regime applies?',
      description: 'Australia is transitioning from voluntary to mandatory merger control.',
      details: 'VOLUNTARY REGIME (until 31 Dec 2025):\n- No mandatory filing requirement\n- ACCC expects notification for mergers where:\n  * Products are substitutes/complements\n  * Post-merger share >20% in relevant markets\n\nMANDATORY REGIME (from 1 Jan 2026):\n- Mandatory notification for acquisitions exceeding monetary thresholds\n- Available voluntarily from 1 July 2025\n- Prohibited from implementing before approval\n\nNote: New regime thresholds not yet finalized at time of writing.',
      options: ['Voluntary (pre-2026)', 'Mandatory (post-2026)'],
    },
  },

  // LEVEL 2: VOLUNTARY THRESHOLDS
  {
    id: 'q2_voluntary_thresholds',
    type: 'decision',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do voluntary notification thresholds apply?',
      description: 'ACCC expects notification for certain mergers.',
      details: 'ACCC expects to be notified when:\n\n1. Products of merger parties are substitutes OR complements\nAND\n2. Merged firm will have post-merger market share >20% in relevant markets\n\nNote: No statutory deadline for voluntary filing. Common to seek informal clearance pre-completion.',
      thresholds: [
        { condition: 'Product relationship', requirement: 'Substitutes or complements' },
        { condition: 'Post-merger market share', requirement: '> 20%' },
      ],
    },
  },

  // LEVEL 2B: MANDATORY THRESHOLDS
  {
    id: 'q2b_mandatory_thresholds',
    type: 'decision',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.8, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do mandatory notification thresholds apply?',
      description: 'New regime thresholds (from 1 Jan 2026).',
      details: `Under the Treasury Laws Amendment (Mergers and Acquisitions Reform) Act 2024:

NOTIFICATION THRESHOLDS (effective 1 January 2026):

1. LARGE CORPORATE GROUPS:
   - Combined Australian revenue ≥ AUD $200 million
   - AND (Target revenue ≥ AUD $50 million OR Transaction value ≥ AUD $250 million)

2. VERY LARGE ACQUIRERS:
   - Acquirer Australian revenue ≥ AUD $500 million
   - AND Target revenue ≥ AUD $10 million

3. SERIAL ACQUISITIONS:
   - Cumulative acquisitions ≥ AUD $50 million over 3 years
   - (Or ≥ AUD $10 million for very large acquirers)

4. DESIGNATED CLASSES:
   - Major supermarkets and other high-risk acquisitions`,
      thresholds: [
        { condition: 'Large corporate groups', requirement: 'Combined ≥$200M AND (Target ≥$50M OR Value ≥$250M)' },
        { condition: 'Very large acquirers', requirement: 'Acquirer ≥$500M AND Target ≥$10M' },
        { condition: 'Serial acquisitions', requirement: 'Cumulative ≥$50M over 3 years' },
      ],
    },
  },

  // NO FILING OUTCOMES
  {
    id: 'outcome_no_voluntary_filing',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Voluntary Filing Expected',
      status: 'success',
      description: 'Transaction below ACCC voluntary notification thresholds.',
      details: 'The transaction does not meet the ACCC\'s voluntary notification thresholds (post-merger share <20% or no overlap).\n\nHowever, the ACCC can still investigate and enforce section 50 regardless of whether thresholds are met.\n\nRecommendation: Monitor for any competition concerns that may arise.',
    },
  },

  {
    id: 'outcome_no_mandatory_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 2.5 },
    data: {
      label: 'No Mandatory Filing Required',
      status: 'success',
      description: 'Transaction does not meet mandatory notification thresholds.',
      details: 'The transaction is below the mandatory notification thresholds under the new regime.\n\nNote: ACCC retains power to investigate acquisitions below thresholds.\n\nVoluntary notification remains available if competition concerns exist.',
    },
  },

  // LEVEL 3: SUBSTANTIVE TEST
  {
    id: 'q3_substantive_test',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Does Section 50 prohibition apply?',
      description: 'Substantial lessening of competition test.',
      details: 'Section 50 prohibits acquisitions of shares or assets that have the effect or likely effect of SUBSTANTIALLY LESSENING COMPETITION in a market in Australia.\n\nAssessment considers:\n- Level of import competition\n- Barriers to entry\n- Market concentration\n- Countervailing power\n- Likelihood of price/margin increases\n- Availability of substitutes\n- Market growth and innovation\n- Removal of vigorous competitor\n- Vertical integration\n\nNEW REGIME (from 2026):\nAlso considers creation/strengthening/entrenching of substantial market power.',
    },
  },

  // NO SLC OUTCOME
  {
    id: 'outcome_no_slc',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 3.8 },
    data: {
      label: 'No Section 50 Concerns',
      status: 'success',
      description: 'Transaction unlikely to substantially lessen competition.',
      details: 'Based on the assessment, the transaction is unlikely to have the effect or likely effect of substantially lessening competition in any Australian market.\n\nThe merger can proceed.\n\nNote: In voluntary regime, parties may proceed without ACCC clearance if confident no breach.',
    },
  },

  // LEVEL 4: REVIEW PROCESS
  {
    id: 'q4_review_process',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'Which review process to use?',
      description: 'Choose between informal clearance and authorization.',
      details: 'INFORMAL CLEARANCE:\n- Most common approach\n- Scaled information requirements\n- Pre-assessment (2-4 weeks) for straightforward cases\n- Public review (6-12 weeks) for complex cases\n- No statutory deadline\n\nAUTHORIZATION:\n- Statutory process with formal determination\n- Must demonstrate no SLC OR public benefit outweighs detriment\n- Can include Section 87B undertakings\n\nNEW REGIME (from 1 Jan 2026):\n- Short form and long form notification\n- Phase 1: 30 business days\n- Phase 2: 90 business days\n- Public benefit phase: 50 business days',
      options: ['Informal Clearance', 'Authorization'],
    },
  },

  // INFO: INFORMAL CLEARANCE
  {
    id: 'info_informal',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Informal Clearance Process',
      description: 'Standard voluntary review process.',
      details: 'TIMELINE:\n- Pre-assessment: ~2-4 weeks\n- Confidential review: ~2-4 weeks\n- Public Review Phase I: ~6-12 weeks\n- Public Review Phase II: ~6-12 weeks\n\nNo forms required - scaled approach to information\n\nFILING FEE: None\n\nLANGUAGE: English\n\nTypical information:\n- Party details and ownership\n- Transaction description\n- Australian business operations\n- Market information\n- Market shares\n- Customer/supplier contacts',
      thresholds: [
        { condition: 'Pre-assessment', requirement: '2-4 weeks' },
        { condition: 'Public Phase I', requirement: '6-12 weeks' },
        { condition: 'Public Phase II', requirement: '6-12 weeks' },
        { condition: 'Filing fee', requirement: 'None' },
      ],
    },
  },

  // INFO: AUTHORIZATION
  {
    id: 'info_authorization',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 5.3 },
    data: {
      label: 'Authorization Process',
      description: 'Formal statutory process with undertakings.',
      details: `Pre-notification discussions strongly encouraged

Must demonstrate:
1. No substantial lessening of competition, OR
2. Public benefit outweighs public detriment

Section 87B undertakings may be offered:
- Structural (divestitures)
- Behavioral commitments

NEW REGIME FILING FEES (from 1 Jan 2026):
- Phase 1: $56,800
- Phase 2: $475,000 - $1,595,000 (based on transaction size)

Register of undertakings maintained on ACCC website`,
      thresholds: [
        { condition: 'Pre-notification', requirement: 'Strongly recommended' },
        { condition: 'Phase 1 fee', requirement: '$56,800' },
        { condition: 'Phase 2 fee', requirement: '$475,000 - $1,595,000' },
      ],
    },
  },

  // INFO: NEW REGIME PHASES
  {
    id: 'info_new_regime_phases',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 4.5 },
    data: {
      label: 'New Regime Timeline & Fees (from 1 Jan 2026)',
      description: 'Mandatory notification process phases and filing fees.',
      details: `PRE-NOTIFICATION:
- At least 2 weeks (varies by transaction)

PHASE 1:
- 30 business days
- Early determination possible after 15 days for simple cases
- Filing fee: $56,800

PHASE 2:
- 90 business days
- Filing fee: $475,000 - $1,595,000 (based on transaction size)

PUBLIC BENEFIT PHASE:
- 50 business days

TRIBUNAL REVIEW:
- 90 calendar days

SUSPENSORY REGIME:
- Prohibited from implementing before approval
- Transaction void if implemented without approval
- Penalties apply for gun-jumping`,
      thresholds: [
        { condition: 'Phase 1', requirement: '30 business days / $56,800' },
        { condition: 'Phase 2', requirement: '90 business days / $475K-$1.595M' },
        { condition: 'Public benefit', requirement: '50 business days' },
      ],
    },
  },

  // LEVEL 5: FOREIGN INVESTMENT
  {
    id: 'q5_firb',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Is FIRB approval required?',
      description: 'Foreign Investment Review Board approval for foreign persons.',
      details: 'Foreign persons must notify FIRB and obtain approval for:\n\n1. Acquisitions of interest in Australian land\n2. Interest of ≥20% in Australian entity\n3. Direct interest in Australian agribusiness/media business\n\nNATIONAL SECURITY:\n- Direct interest in national security business\n- National security land\n\nFOREIGN GOVERNMENTS:\n- Must notify for any direct investment (≥10%)\n- Regardless of value\n\nNote: FIRB consults ACCC on competition aspects.',
      thresholds: [
        { condition: 'Land acquisition', requirement: 'Any interest' },
        { condition: 'Entity acquisition', requirement: '≥20% interest' },
        { condition: 'Agribusiness/media', requirement: 'Direct interest' },
        { condition: 'Foreign governments', requirement: '≥10% (any value)' },
      ],
    },
  },

  // FIRB OUTCOMES
  {
    id: 'outcome_firb_required',
    type: 'outcome',
    position: { x: CENTER_X - HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'FIRB Approval Required',
      status: 'warning',
      description: 'Foreign investment approval needed.',
      details: 'Foreign persons must notify FIRB and obtain Federal Treasurer approval.\n\nTreasurer may refuse if investment is contrary to:\n- National security\n- National interest\n\nConsiderations include:\n- Competition\n- Government policy\n- Tax revenues\n- Community impact\n- Economy and employment\n- Character of investor\n\nFIRB consults ACCC on competition aspects.',
    },
  },

  {
    id: 'outcome_no_firb',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 7 },
    data: {
      label: 'No FIRB Requirement',
      status: 'success',
      description: 'Foreign investment approval not required.',
      details: 'The transaction does not meet the thresholds for FIRB notification.\n\nNote: Treasurer retains "call-in" power for national security concerns even where notification not compulsory.',
    },
  },

  // LEVEL 6: GUN JUMPING
  {
    id: 'info_gun_jumping',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 6.2 },
    data: {
      label: 'Gun-Jumping Risks',
      description: 'Pre-completion conduct restrictions.',
      details: 'VOLUNTARY REGIME:\n- Completion not prohibited before ACCC approval\n- BUT implementation steps (information sharing, integration) may breach cartel/anticompetitive conduct rules\n- ACCC may seek injunction if concerns exist\n\nNEW REGIME (from 1 Jan 2026):\n- PROHIBITED from implementing before approval\n- Acquisition VOID if put into effect during review\n- PENALTIES apply\n\nPRE-CLOSING:\n- Parties must continue to operate independently\n- Acquirer should not interfere in target\'s competitive activities\n- Competition protocols recommended for due diligence',
    },
  },

  // LEVEL 7: PENALTIES
  {
    id: 'info_penalties',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 2, y: VERTICAL_GAP * 7 },
    data: {
      label: 'Penalties',
      description: 'Consequences of breaching Section 50.',
      details: 'Maximum penalty for breach of Section 50:\n\nCORPORATIONS:\n- Greater of:\n  * AUD 50 million\n  * 3x benefit gained\n  * 30% of adjusted turnover during breach period\n\nINDIVIDUALS:\n- AUD 2.5 million per contravention\n\nOTHER ORDERS:\n- Injunctions\n- Contract variations/voiding\n- Divestiture orders\n- Compensation orders\n\nNEW REGIME:\n- Transaction void if implemented without approval\n- Additional penalties apply',
    },
  },

  // FINAL OUTCOMES
  {
    id: 'outcome_accc_cleared',
    type: 'outcome',
    position: { x: CENTER_X, y: VERTICAL_GAP * 8 },
    data: {
      label: 'ACCC Clearance',
      status: 'success',
      description: 'Transaction cleared by ACCC.',
      details: 'The ACCC has cleared the transaction.\n\nThe merger can proceed.\n\nNote: In voluntary regime, clearance is informal and not legally binding but ACCC typically will not challenge cleared transactions.',
    },
  },
];

export const initialEdges = [
  // Start to regime type
  { id: 'e1', source: 'start', target: 'q1_regime_type', type: 'smoothstep' },

  // Regime type branches
  { id: 'e2', source: 'q1_regime_type', target: 'q2_voluntary_thresholds', label: 'Voluntary', type: 'smoothstep' },
  { id: 'e3', source: 'q1_regime_type', target: 'q2b_mandatory_thresholds', label: 'Mandatory', type: 'smoothstep' },

  // Voluntary thresholds
  { id: 'e4', source: 'q2_voluntary_thresholds', target: 'q3_substantive_test', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_voluntary_thresholds', target: 'outcome_no_voluntary_filing', label: 'No', type: 'smoothstep' },

  // Mandatory thresholds
  { id: 'e6', source: 'q2b_mandatory_thresholds', target: 'q3_substantive_test', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q2b_mandatory_thresholds', target: 'outcome_no_mandatory_filing', label: 'No', type: 'smoothstep' },

  // Substantive test
  { id: 'e8', source: 'q3_substantive_test', target: 'outcome_no_slc', label: 'No SLC', type: 'smoothstep' },
  { id: 'e9', source: 'q3_substantive_test', target: 'q4_review_process', label: 'Potential SLC', type: 'smoothstep' },

  // Review process
  { id: 'e10', source: 'q4_review_process', target: 'info_informal', label: 'Informal', type: 'smoothstep' },
  { id: 'e11', source: 'q4_review_process', target: 'info_authorization', label: 'Authorization', type: 'smoothstep' },

  // To new regime phases
  { id: 'e12', source: 'q2b_mandatory_thresholds', target: 'info_new_regime_phases', type: 'smoothstep' },

  // To FIRB
  { id: 'e13', source: 'info_informal', target: 'q5_firb', type: 'smoothstep' },
  { id: 'e14', source: 'info_authorization', target: 'q5_firb', type: 'smoothstep' },

  // FIRB outcomes
  { id: 'e15', source: 'q5_firb', target: 'outcome_firb_required', label: 'Yes', type: 'smoothstep' },
  { id: 'e16', source: 'q5_firb', target: 'outcome_no_firb', label: 'No', type: 'smoothstep' },

  // To gun jumping
  { id: 'e17', source: 'info_informal', target: 'info_gun_jumping', type: 'smoothstep' },

  // To penalties
  { id: 'e18', source: 'outcome_firb_required', target: 'info_penalties', type: 'smoothstep' },
  { id: 'e19', source: 'outcome_no_firb', target: 'outcome_accc_cleared', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
