# Working Capital Enterprise — public demo

A static, no-login build of the **Working Capital Enterprise** app (manufacturing use case 13), deployed to GitHub Pages:

**https://sfc-gh-dfreriks.github.io/mfg-working-capital-enterprise-public/**

Across every entity and ERP, how much cash is tied up in receivables, inventory and payables, why does the cash conversion cycle differ
by entity, and which collections, payment, terms, inventory and treasury actions release the most cash first? The live version runs on
Snowflake (dbt on Snowflake, dynamic tables, a semantic view and a Cortex Agent). This site is a read-only snapshot of it. **All data is
synthetic.**

## Landscape

Apex Flow Technologies, five company codes, group currency USD. Two SAP instances feed one canonical model; each slot can be switched
between SAP ECC, SAP S/4HANA and SAP Business Data Cloud (BDC data products, optional).

| Slot | In this snapshot | Company codes | Main tables |
|---|---|---|---|
| SAP B | S/4HANA group system with FSCM | US01 Houston (USD), DE01 Stuttgart (EUR), MX01 Monterrey (MXN) | ACDOCA joined to BSEG for payment terms and cash discount, KNA1/KNB1, LFA1/LFB1, BUT000, T052, FSCM credit (UKMBP_CMS, UKMBP_CMS_SGM) and dispute management (SCMG_T_CASE_ATTR, UDMCASEATTR00, FDM_DCOBJ), REGUH/REGUP, MHNK/MHND, MARC, MBEW, MATDOC, FEBKO/FEBEP/FEBRE |
| SAP A | ECC 6.0 of the acquired Fortaleza group, no FSCM | BR01 Campinas (BRL), CA01 Toronto (CAD) | BKPF/BSEG, BSID/BSAD, BSIK/BSAK, KNKK legacy credit limits, REGUH/REGUP, MHNK/MHND, MARC, MBEW, MKPF/MSEG, FEBKO/FEBEP/FEBRE |

**Augmentation sources** (vendor examples; every feed is synthetic): AR automation (HighRadius / Billtrust style: collector activities,
disputes and deductions, promises to pay, cash application), supply chain finance and dynamic discounting (SAP Taulia / C2FO style),
treasury management with a 13-week cash forecast (Kyriba style), bank statements (ISO 20022 camt.053), customer credit (D&B: PAYDEX,
failure score), inventory targets from the planning system (SAP IBP / Kinaxis style) and FX rates.

Data flow: native-shaped source tables -> spec-generated dbt adapters -> a canonical silver layer (25 objects) -> 21 gold marts -> a
semantic view and a Cortex Agent -> this app.

## Pages

Executive Overview, Cash Conversion Cycle, Receivables & DSO, Collections Worklist, Disputes & Deductions, Credit Risk, Cash Application,
Payables & DPO, Payment Timing & Terms, Early Payment & SCF, Inventory & DIO, Excess & Obsolete, Cash & Liquidity, Cash Release
Opportunities, plus Data Sources, Field Mapping, SAP Metadata, Sources & Lineage (dbt) and Pipeline in 3D. Every page has an Ask Cortex
panel; in this snapshot the answers to the suggested questions are pre-generated.

## Ontology & scenarios

A governed **Working Capital Enterprise** Business Ontology domain (26 concepts, 4 working capital Actions plus approval) and three
shocks run on it: customers pay later (DSO), suppliers shorten terms (DPO) and stock builds (DIO), alone or together. Each shows
the cash tied up per entity and the change in the cash conversion cycle, and a mitigation plan made of governed S/4HANA actions
(payment terms changes, dunning level raises, payment blocks on early payments, safety stock reductions). This site ships the six
preset scenarios and a recorded write-back example; building your own scenario and executing it need the live app.

## What the data shows

- Group cash conversion cycle of 86.5 days on USD 261M of net working capital, with about USD 163M of one-off cash to release.
- BR01, on ECC without FSCM, has the slowest collections (DSO 84 days).
- MX01 kept buying components and spares after demand fell (DIO 102 days, the largest excess stock).
- US01 pays suppliers before the due date without a discount; eight global suppliers sit on different terms across company codes.
- DE01 carries a backlog of pricing disputes.
- Ironbridge Mining is USD 6.3M against a USD 4M credit limit while its PAYDEX falls from 78 to 45.
- MX01 and BR01 pay discount invoices at the net due date and lose the discount.
- BR01's 13-week receipts forecast, built on due dates, is the least accurate and over-forecasts receipts.
- MX01's bank statement carries a fee and an incoming wire that are not booked in SAP.

## Filters in this snapshot

All companies or one, each for all fiscal years or one. Switching source systems and free-text Ask Cortex questions need the live
deployment.

## Build locally

```bash
npm ci
VITE_STATIC=1 BASE_PATH=/mfg-working-capital-enterprise-public/ npx vite build
```
