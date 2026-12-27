# Official fee source refresh review

This weekly GitHub Actions workflow supplements the existing static evidence inventory with real retrieval of two published sources and comparison against the data currently served by GyanSetu. It does not update live fees, applicant eligibility, credentials, databases, or WhatsApp. It replaces the previous unattended FRA publish job (which held write permission and pushed directly to the production data branch) with review artifacts, because even structurally-valid data can change meaning, remove rows, or include invalid institution names. Existing `institutions/test_fra.py` regression coverage and the weekly schedule remain in place.

| Public source | Existing snapshot | Method |
| --- | --- | --- |
| Maharashtra Fees Regulating Authority, 2026–27 Engineering report | `fee-evidence-data:fra-fees.json` | Validate academic year, exact columns, serial sequence, institution IDs, assembly of total tuition/development fees, duplicates, approval status, dates and minimum row count. Compare additions, removals and field-level revisions. Invalid names are quarantined. |
| COMEDK 14 July 2026 Round 1 engineering fee PDF | `comedk-fee-data:comedk-fees.json` | Confirm same dated PDF, compare complete document SHA-256 with recorded source input hash. A changed hash warrants manual assessment; it is not itself evidence that fees changed. |

Run `python -m unittest discover -s tests -p test_fee_source_refresh.py -v` to validate the parser and failure handling without network calls. A maintainer may run `python scripts/check_fee_sources.py --output fee-source-review --strict` from a network-enabled workstation. URL choices are fixed in code; access is unauthenticated, response sizes and requests are bounded; no raw provider content is executed or printed. Output is local-only.

### Review steps

1. Open the most recent **Official fee source refresh review** GitHub Actions job and download the `fee-source-review` artifact. `report.json` has retrieval timestamp and status per source (unchanged / drift-review / unavailable / validation-failed). The job summary has counts; `fra-candidate.json` appears only when validated FRA observations differ from baseline. The candidate contains only valid named rows and the published scope; quarantined codes stay in the report. A zero count is never substituted when source retrieval fails.
2. Check official meeting dates, new/missing rows, scope, institution names, source values and revised programme classification. Resolve any unexpectedly large removal before approval. Zero source tuition and development components with a positive published total are represented as unknown components, not a zero-fee claim.
3. Re-run the existing institution/fee/browser validation against an explicitly reviewed candidate release before updating the public snapshot. The workflow never changes branches or writes snapshots back; it has read-only repository permission.
4. A drift, unavailability or validation failure fails main/scheduled/dispatch runs **after** evidence upload, allowing maintainers who subscribe to failed workflow notifications to follow up. Pull requests test the code and surface a non-gating live source report, so third-party outages do not block unrelated work.

Coverage is deliberately narrow: same 2026–27 Maharashtra Engineering schedule and same dated COMEDK PDF. New academic cycle and counselling rounds, other streams and providers, and source data extraction require separate validated adapters. A successful run does not verify personal admission chances, current seat availability, or all India fees. The live site keeps the dated last-good snapshot until a reviewed change is promoted.
