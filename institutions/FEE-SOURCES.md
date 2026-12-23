# Verified fees: source and maintenance register

## Scope

- Goa 2026–27: 32 published programme/rate rows from the DHE government and aided schedule. Each includes tuition, remainder, first-year total and the other printed year totals. Compare the applicable campus and programme; the calculator applies a first-year planning baseline across years, not a promise of a fixed bill.
- Goa 2026–27: 7 DTE government professional-course rates, annualized at two semesters of tuition plus development charges. Admission, institutional charges, deposits and other university/living costs are not included. Self-financed institutions are excluded.
- Karnataka: original 36 KLE 2025–26 rates and 11 COMEDK July 2026 observations remain available as fallback. The full Karnataka COMEDK July 14, 2026 Round 1 official PDF was downloaded and validated on 24 December 2026: 1,064 unique institution/course records across 151 institutions and 76 course codes, all 51 pages and 24,576 seats (20,837 GM + 3,739 KKR). The browser reader accepted the complete snapshot. Verified input SHA-256: `872dfc90bf54018a9473dfa037d56b533ed245710100e8e8487e5e0600d3b956`. CI rechecks the source and publishes only after validation. This is a dated matrix, not real-time seat availability.
- Maharashtra: existing independently refreshed FRA feed is preserved.
- These are dated fee observations, not a complete or current nationwide tuition database. Other admission routes, categories, institutions, school charges, private Goa programmes and revised notices still need official verified source coverage.

## Primary sources

- [Goa DHE UG admissions and 2026–27 approved fee structure](https://dhe.goa.gov.in/resource/getPage/ugadmissions)
- [Goa DHE fee schedule, pages 1–6](https://dhe.goa.gov.in/resource/getDocument/pdf%20%200%201480/)
- [Goa DTE professional prospectus, PDF page 38](https://dte.goa.gov.in/sites/default/files/cad2026/degprospectus2026.pdf#page=38)
- [COMEDK 2026 counselling documents](https://www.comedk.org/counselling-document-2026)

## Data refresh and safeguards

The COMEDK workflow checks the pinned official dated matrix weekly and on relevant changes. It does not silently infer a new fee year or different admission round. A changed notice needs its own approved source URL, date, academic year, page and seat totals, parser validation and browser-feed schema update. The workflow publishes only on the main branch and only after validation; its separate data branch avoids collisions with the existing FRA publication. Failed refreshes do not replace an existing valid snapshot. If a remote data feed is unavailable, the UI retains static examples and displays the source status. No WhatsApp configuration, runtime, ledger, or credentials are changed by this work.
