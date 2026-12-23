# Nationwide institution evidence layer

The website currently links to official searches; it does not imply that a locally hosted complete or current directory exists. AISHE is a directory, not proof of recognition; UDISE+ school search is a separate source. No child records, user profiles, WhatsApp records or credentials belong in this dataset.

## Import and verification

- Use AISHE's official directory (https://dashboard.aishe.gov.in/hedirectory/#/institutionDirectory) and licensed, dated official export. Record the download source, survey year, checksum and attribution. Never bypass CAPTCHA, authentication, or terms.
- An independent MIT-licensed candidate, https://github.com/arpitagarwala/indian-institutions-data, advertises 53,366 colleges and 72,703 total rows. The extraction script specifies 2020 but sampled entries are newer; actual survey year is unverified. Do not label it current or import into a current directory without reconciliation. Verify underlying government-data redistribution terms independently of the code license.
- UDISE+: https://kys.udiseplus.gov.in/home/ for public search; request licensed bulk microdata via https://microdata.udiseplus.gov.in/. Do not collect student-level data.
- For a dated, rights-cleared CSV with the canonical columns, run:
  `python institutions/normalize.py export.csv snapshot --source https://official.example/export --year 2025-26`
  The importer rejects malformed records/conflicting identifiers, writes deterministic state shards and manifest with source, survey year, row counts and SHA-256 hashes. The command's URL is illustrative; supply the real verified source. Review coverage by state/district and compare counts against the same official survey before publishing.

## Structured data (separate records, not inferred from embeddings)

- Institution: AISHE code, official name, state, district, category, survey year, source artifact.
- Program approval: institution ID, course identifier, regulator, year, sanctioned intake, recognition status, source/page.
- Admission: institution/course, admission authority, quota/category, cycle, seat matrix, cutoff round, notice link.
- Cost observation: institution/course, admission quota/domicile, year, amount, unit (term/year/one-time), component, refundable flag, provisional/final, source/page, retrieval date. Do not default missing to zero.
- Living quote: locality, accommodation type, travel route/pass, dates and units; household-confirmed values stay on device. Household expenditure survey averages are NOT student-specific rents.
- Scholarship: scheme, eligibility criteria, verified award vs possible aid, disbursement timing.
- Financing: loan principal, approved rate, tenure, moratorium, lender conditions and collateral separately from grants.

Vector retrieval may help map questions to official evidence; it must not invent tuition, eligibility, approval or scholarship amounts. Filter by institution/course/academic year first, then use exact structured amounts for arithmetic. No vector service or paid infrastructure required for the initial directory.
