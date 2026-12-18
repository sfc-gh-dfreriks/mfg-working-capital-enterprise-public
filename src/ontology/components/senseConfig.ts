// Generated from ontology/domain.yml and profile.yml. Do not edit: change the spec and regenerate.
export const SENSE_PREVIEW = {
  "domain": "Working Capital Enterprise",
  "contextName": "WORKING_CAPITAL_ENTERPRISE",
  "contextFqn": "MFG_WORKING_CAPITAL_ENT.PUBLIC.WORKING_CAPITAL_ENTERPRISE",
  "semanticView": "WORKING_CAPITAL_ENTERPRISE",
  "scope": [
    {
      "kind": "Ontology views",
      "pattern": "MFG_WORKING_CAPITAL_ENT.ONTOLOGY.*",
      "why": "the entity views and scenario inputs the governed concepts are bound to"
    },
    {
      "kind": "Consumption layer",
      "pattern": "MFG_WORKING_CAPITAL_ENT.GOLD.*",
      "why": "the marts every page and metric is built on"
    },
    {
      "kind": "Write-back",
      "pattern": "MFG_WORKING_CAPITAL_ENT.S4_WRITEBACK.*",
      "why": "the simulated S/4HANA tables the governed actions change"
    },
    {
      "kind": "Semantic view",
      "pattern": "MFG_WORKING_CAPITAL_ENT.SEMANTIC.WORKING_CAPITAL_ENTERPRISE",
      "why": "governed metrics and dimensions, with verified queries"
    },
    {
      "kind": "Query history",
      "pattern": "MFG_WORKING_CAPITAL_ENT.*",
      "why": "how people actually query and join these objects"
    }
  ],
  "questions": [
    "Which customers are overdue enough for the next dunning level and not in dispute?",
    "Which materials carry the most excess stock over their target days of supply?",
    "Which customers are past due at more than one company code?"
  ],
  "ungoverned": [
    "FCT_AP_AGING",
    "FCT_AR_AGING",
    "FCT_BANK_TO_BOOK",
    "FCT_BANK_UNRECONCILED",
    "FCT_CASH_APPLICATION",
    "FCT_CASH_FORECAST_13W",
    "FCT_CASH_RELEASE_LEVERS",
    "FCT_DISCOUNT_CAPTURE",
    "FCT_DISPUTE_CASES",
    "FCT_EXCESS_OBSOLETE",
    "FCT_INVENTORY_TREND",
    "FCT_SCF_PROGRAM",
    "MART_FORECAST_ACCURACY"
  ]
} as const;
