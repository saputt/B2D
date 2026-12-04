# Erratum 01 — P2 v1 dangling research reference

> Stage: P2 Business Research · Version 1 (approved 2026-12-03)
> Recorded: 2026-12-03 during P3 preparation
> Type: reference-integrity correction. No approved content has been edited.

## Issue

`research/business_analysis.json` → `dimensions.customer_experience.findingIds` lists **`R-016`**, but no `R-016` finding exists in the `findings` array. The defined set is `R-001` … `R-015`.

## Assessment

- The dangling reference is a typographical or indexing error, not a withheld finding.
- The dimension summary and every conclusion it supports are also carried by `R-010` (recurring DM questions) and `R-015` (price hesitation), which are defined and cited elsewhere.
- No conclusion in P2 depends solely on `R-016`.

## Ruling

1. `R-016` is treated as **non-existent**. No future stage may cite it.
2. P3 and later stages cite `R-010` and `R-015` for the customer-experience dimension instead.
3. No substitution is invented for `R-016`; the intended referent is not recoverable from the record.
4. The approved P2 gate and its artifacts are preserved unchanged for audit. This erratum is the authoritative correction record.

## Effect on prior approvals

None. The P2 approval covers the findings `R-001`–`R-015` and the report text, all of which remain intact and traceable. This erratum should be read alongside `internal/stages/P2-research/v1/gate.json`.
