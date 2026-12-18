// Page ids the ported Ontology & scenarios pages navigate with, mapped onto this app's sidebar ids.
export type PageId = "model" | "snowflake" | "sense" | "sense-drafts" | "sense-ask" | "ask" | "scenario" | "ripple" | "mitigation" | "execute";

export const ONT_PAGE: Record<PageId, string> = {
  model: "ont-model", snowflake: "ont-agent", sense: "ont-sense", "sense-drafts": "ont-sense-drafts", "sense-ask": "ont-sense-ask",
  ask: "ask-cortex", scenario: "ont-scenario", ripple: "ont-ripple", mitigation: "ont-mitigation", execute: "ont-execute",
};

/** Suggested questions for the domain-wide Ask Cortex topic "ontology" and the Ask with Sense page. */
export const DOMAIN_SUGGESTIONS = [
  "Which entity has the longest cash conversion cycle, and which lever drives it?",
  "Which preset scenario ties up the most cash, and how much can the S/4HANA actions release?",
  "Which vendors pay us on shorter terms than they give another entity of the group?",
  "What does the ontology say Payment Terms are, and which data is bound to them?",
  "Which working capital actions does the ontology govern, and what must be true before each can run?",
];
