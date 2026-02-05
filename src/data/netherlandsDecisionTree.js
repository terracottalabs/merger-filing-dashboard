// Netherlands Merger Control Decision Tree
// Based on: data/Europe/Netherlands_20260106.md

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
      label: 'Netherlands Merger Control Assessment',
      description: 'Determine if Dutch merger control rules apply under the Dutch Competition Act (DCA).',
    },
  },

  // LEVEL 1: EU ONE-STOP SHOP
  {
    id: 'q1_eu_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP },
    data: {
      label: 'Do EU merger thresholds apply?',
      description: 'EU one-stop shop principle - if EU thresholds met, Dutch rules do not apply.',
      details: `EU "ONE-STOP SHOP" PRINCIPLE:

If EU merger control thresholds are met:
- Dutch merger control rules DO NOT apply
- File with European Commission only

EU Thresholds:
- Combined worldwide > EUR 5 billion
- EU-wide each > EUR 250 million
- OR alternative thresholds for 3+ Member States

Netherlands falls under EU jurisdiction if thresholds met.`,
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
      details: `EU one-stop shop applies - Dutch merger control rules do not apply.

File notification with European Commission.

See EU decision tree for details.`,
    },
  },

  // LEVEL 2: DUTCH TURNOVER THRESHOLDS
  {
    id: 'q2_dutch_thresholds',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 2 },
    data: {
      label: 'Do Dutch turnover thresholds apply?',
      description: 'Combined worldwide and individual Dutch turnover thresholds.',
      details: `DUTCH TURNOVER THRESHOLDS (ALL must be met):

1. Combined worldwide turnover > EUR 150 million

2. At least TWO undertakings each had:
   - Turnover ≥ EUR 30 million in Netherlands

PENSION FUNDS (special thresholds):
- Combined gross premiums > EUR 500 million
- At least two each received ≥ EUR 100 million from Dutch residents

Note: No market share or transaction value thresholds`,
      thresholds: [
        { condition: 'Combined worldwide turnover', requirement: '> EUR 150 million' },
        { condition: 'Each of 2 parties (Netherlands)', requirement: '≥ EUR 30 million' },
      ],
    },
  },

  // NO FILING
  {
    id: 'outcome_no_filing',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP, y: VERTICAL_GAP * 2 },
    data: {
      label: 'No Filing Required',
      status: 'success',
      description: 'Transaction does not meet Dutch thresholds.',
      details: `The transaction is not subject to mandatory merger control filing in the Netherlands.

Note: No voluntary filing option available in Netherlands.`,
    },
  },

  // LEVEL 3: CHANGE OF CONTROL
  {
    id: 'q3_change_of_control',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 3 },
    data: {
      label: 'Does transaction result in change of control?',
      description: 'Control means ability to exercise decisive influence.',
      details: `CONTROL DEFINITION:

Ability to exercise decisive influence over activities, based on:
- Factual circumstances, OR
- Legal circumstances

May be:
- Sole control, OR
- Joint control

Interpreted similarly to European Commission's Consolidated Jurisdictional Notice.

Transactions include:
- Merger of undertakings
- Acquisition of control
- Full-function joint venture establishment`,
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
      details: 'The transaction does not result in a change of control.\n\nNot subject to merger control.',
    },
  },

  // LEVEL 4: SECTOR-SPECIFIC REQUIREMENTS
  {
    id: 'q4_sector_requirements',
    type: 'decision',
    position: { x: CENTER_X, y: VERTICAL_GAP * 4 },
    data: {
      label: 'Are there sector-specific requirements?',
      description: 'Certain sectors require additional approvals.',
      details: `SECTOR-SPECIFIC REQUIREMENTS:

HEALTHCARE:
- Approval from Dutch Healthcare Authority (NZa) required
- Must obtain BEFORE notifying ACM

ELECTRICITY PRODUCTION:
- >250 MW production installations
- Notify Minister of Economic Affairs

LNG INSTALLATIONS:
- Notify Minister 4 months before change of control

TELECOMMUNICATIONS:
- "Predominant control" with "relevant influence"
- Notify Minister`,
      options: ['Healthcare', 'Energy/LNG', 'Telecom', 'Other/None'],
    },
  },

  // LEVEL 5: FILING FEES
  {
    id: 'q5_filing_fees',
    type: 'info',
    position: { x: CENTER_X, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Filing Fees',
      description: 'ACM filing fees for merger notification.',
      details: `FILING FEES:

Phase I:
- EUR 17,450

Phase II (if initiated):
- Additional EUR 34,900
- Total: EUR 52,350

Note:
- Withdrawal does NOT release obligation to pay
- Fees must be paid with submission`,
      thresholds: [
        { condition: 'Phase I', requirement: 'EUR 17,450' },
        { condition: 'Phase II', requirement: 'Additional EUR 34,900' },
      ],
    },
  },

  // INFO: TIMELINE
  {
    id: 'info_timeline',
    type: 'info',
    position: { x: CENTER_X - HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Review Timeline',
      description: 'ACM review process and deadlines.',
      details: `TIMELINE:

Pre-notification:
- No set duration
- Highly recommended

Phase I:
- 4 weeks (20 working days)
- Extendable by 4 weeks once upon request
- Suspension for information requests

Phase II:
- 13 weeks (65 working days)
- Suspension for information requests

Deadline missed:
- Merger deemed cleared

Note: If ACM doesn't decide within deadline, merger is cleared`,
      thresholds: [
        { condition: 'Phase I', requirement: '4 weeks (extendable +4 weeks)' },
        { condition: 'Phase II', requirement: '13 weeks' },
      ],
    },
  },

  // INFO: FOREIGN INVESTMENT
  {
    id: 'info_foreign_investment',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 0.7, y: VERTICAL_GAP * 6 },
    data: {
      label: 'Foreign Investment Control (Vifo Act)',
      description: 'Additional screening for foreign investments.',
      details: `SECURITY REVIEW (Vifo Act):

Entered into force: 1 June 2023
(Retroactive from 8 September 2020)

Covers:
- Vital providers (heating, nuclear, Schiphol, Port of Rotterdam, banks)
- Managers of corporate campuses
- Sensitive technology (dual use, military goods)

Timeline:
- Phase I: 8 weeks (extendable to 6 months)
- Phase II: 8 weeks (extendable to 6 months)

Stop-the-clock for information requests`,
    },
  },

  // INFO: STANDSTILL
  {
    id: 'info_standstill',
    type: 'info',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 5 },
    data: {
      label: 'Standstill Obligation',
      description: 'Implementation before approval is prohibited.',
      details: `STANDSTILL OBLIGATION:

Implementation before approval PROHIBITED
(Article 34(1) and 41(1) DCA)

Exceptions:
- Public bid implementation (if ACM notified immediately and voting rights not exercised)
- Exemption for "significant reasons" (imminent bankruptcy)

Consequences of gun-jumping:
- Fine up to EUR 900,000 OR 10% of annual turnover
- Order subject to penalty
- Transaction may be void`,
      thresholds: [
        { condition: 'Gun-jumping fine', requirement: 'Up to EUR 900,000 or 10% turnover' },
      ],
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
      description: 'ACM approves the transaction.',
      details: 'The Authority for Consumers and Markets has cleared the transaction.',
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
      details: `The ACM has approved the transaction subject to conditions/commitments.

Remedies may be:
- Structural (preferred by ACM)
- Behavioral

Parties must comply with commitments.`,
    },
  },

  {
    id: 'outcome_prohibited',
    type: 'outcome',
    position: { x: CENTER_X + HORIZONTAL_GAP * 1.5, y: VERTICAL_GAP * 8 },
    data: {
      label: 'Transaction Prohibited',
      status: 'error',
      description: 'ACM prohibits the merger.',
      details: `The ACM may prohibit mergers that significantly impede effective competition.

APPEAL:
- District Court of Rotterdam
- Trade and Industry Appeals Tribunal`,
    },
  },
];

export const initialEdges = [
  // Start to EU check
  { id: 'e1', source: 'start', target: 'q1_eu_thresholds', type: 'smoothstep' },

  // EU check
  { id: 'e2', source: 'q1_eu_thresholds', target: 'outcome_eu_jurisdiction', label: 'Yes', type: 'smoothstep' },
  { id: 'e3', source: 'q1_eu_thresholds', target: 'q2_dutch_thresholds', label: 'No', type: 'smoothstep' },

  // Dutch thresholds
  { id: 'e4', source: 'q2_dutch_thresholds', target: 'q3_change_of_control', label: 'Yes', type: 'smoothstep' },
  { id: 'e5', source: 'q2_dutch_thresholds', target: 'outcome_no_filing', label: 'No', type: 'smoothstep' },

  // Change of control
  { id: 'e6', source: 'q3_change_of_control', target: 'q4_sector_requirements', label: 'Yes', type: 'smoothstep' },
  { id: 'e7', source: 'q3_change_of_control', target: 'outcome_no_concentration', label: 'No', type: 'smoothstep' },

  // Sector requirements to filing fees
  { id: 'e8', source: 'q4_sector_requirements', target: 'q5_filing_fees', type: 'smoothstep' },

  // Filing fees to timeline
  { id: 'e9', source: 'q5_filing_fees', target: 'info_timeline', type: 'smoothstep' },

  // Timeline to outcomes
  { id: 'e10', source: 'info_timeline', target: 'outcome_cleared', label: 'Cleared', type: 'smoothstep' },
  { id: 'e11', source: 'info_timeline', target: 'outcome_cleared_conditions', label: 'Conditions', type: 'smoothstep' },
  { id: 'e12', source: 'info_timeline', target: 'outcome_prohibited', label: 'Prohibited', type: 'smoothstep' },

  // Foreign investment
  { id: 'e13', source: 'q5_filing_fees', target: 'info_foreign_investment', type: 'smoothstep' },

  // Standstill
  { id: 'e14', source: 'q5_filing_fees', target: 'info_standstill', type: 'smoothstep' },
];

export default { initialNodes, initialEdges };
