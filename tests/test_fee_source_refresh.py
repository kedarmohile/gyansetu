import hashlib
import html
from datetime import date
import importlib.util
import json
import tempfile
import subprocess
import unittest
from unittest.mock import patch
from pathlib import Path

spec = importlib.util.spec_from_file_location('fee_sources', Path(__file__).resolve().parents[1] / 'scripts/check_fee_sources.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

HEADER = ''.join(f'<th>{x}</th>' for x in ('Sr. No.', 'Inst ID', 'Inst Name', 'District', 'Stream', 'Status', 'Date of Meeting', 'Tuition Fee', 'Development Fee', 'Total Fee'))

def rows_html(rows, year='2026-27'):
    body = ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in row) + '</tr>' for row in rows)
    return f'<h2>Fee Approved by Fees Regulating Authority, Maharashtra for Academic Year {year}</h2><table><tr>{HEADER}</tr>{body}</table>'.encode()


def row(n=1, code='EN1001', name='Example Institute', tuition=60000, other=10000, total=70000, date='02-03-2026'):
    return (n, code, name, 'Pune', 'ENGG', 'Approved', date, tuition, other, total)


def baseline(rows):
    return {'schema': 1, 'academicYear': m.YEAR, 'observed': '2026-12-23', 'source': m.FRA, 'rows': rows}


def comedk(pdf):
    return json.dumps({'schema': 1, 'source': m.COMEDK, 'academicYear': m.YEAR, 'noticeDate': '2026-07-14', 'inputType': 'pdf', 'inputSha256': hashlib.sha256(pdf).hexdigest(), 'rowCount': 500, 'records': [{}] * 500}).encode()


# Text fixture based on the reviewed official five-row table. Generated PDF uses
# standard-library byte construction, not a fake or downloaded institution document.
IMU_PAGE = """16. FEE STRUCTURE
Fee Payable by Students for various Programmes in IMU Campuses (Not applicable to Affiliated Institutes)
Fee Payable per Semester

   All B.Tech. Programmes
1. Residential 2,75,000 30,000 1,22,500 1,22,500
   B.Sc(NS), DNS

   All M. Tech Non-
2. 2,05,000 30,000 87,500 87,500
   Programmes Residential

   All BBA Non-
3. 1,05,000 30,000 25,000 50,000
   Programmes Residential

   All MBA Non-
4. 2,05,000 30,000 87,500 87,500
   Programmes Residential

5. PGDME Residential 3,55,000 30,000 1,62,500 1,62,500

38
"""


NALSAR_PAGE = '''FEE STRUCTURE FOR B.A., LL.B.(Hons.) 1st Year 2026-27
Fee Particulars
1.Tuition Fee                                  1,65,000
2.Other Academic Charges                         15,000
- Library Fee                                     5,000
3.User Charges                                   67,000
- Room Rent                                      24,000
4.One Time Payments                              10,000
5. Mess Advance                                  40,000
6.Refundable Deposits                            20,000
                             (Rs.14,000/- for SC/ST candidates)
- Hostel Deposit                                 10,000
- Mess Deposit                                    5,000
- Library Deposit                                 5,000
TOTAL                                          3,17,000
                             (Rs.3,11,000 for SC/ST candidates)
'''


NALSAR_FAQ = """<html><body><h1>Admission Notifications 2026-27</h1>
<h2>What are the first-year fees for the B.A., LL.B. (Hons.) programme?</h2>
<ul><li>Tuition Fee: INR 1,65,000</li><li>Other Academic Charges: INR 15,000</li>
<li>User Charges: INR 67,000</li><li>One-time Payments: INR 10,000</li>
<li>Mess Advance: INR 40,000</li><li>Refundable Deposit: INR 20,000 (INR 14,000 for SC/ST)</li>
<li>Total: INR 3,17,000 (INR 3,11,000 for SC/ST)</li></ul>
<h2>How much do I need to pay to NALSAR by the stated deadline?</h2></body></html>"""


# Small independently authored synthetic fixtures preserving the verified source
# headings, labels, units and scope; never downloaded official pages as fixtures.
NLSIU_PAGE = """<html><head><title>5-Year B.A., LL.B. (Hons.) - National Law School of India University</title></head><body>
<h3>Fee Structure | UG Programmes | AY 2027-28</h3><p>Total fee (including refundable deposits):</p>
<p>a. General Category: Rs. 5,38,000/-<br>b. SC/ST Category: Rs. 5,32,000/-</p>
<p>(Fees are subject to approval by the University’s Governing Bodies and further revision)</p>
<h3>Financial Aid</h3><p>Additional information.</p></body></html>"""
IGRUA_PAGE = """<html><head><title>Approved Courses | Official Website of Indira Gandhi Rashtriya Uran Akademi</title></head><body>
<h2>The Course Fee &amp; other Charges</h2><p>The Course Fee for Ab-initio to CPL Course with I/R and multi-engine endorsement is Rs. 55,00,000 and no GST is applicable on the same at present.</p>
<p>Additional expenditure for about Rs. 2.5 Lac is payable towards cost of Uniform, Study Material, Navigation Computer, Head Phones etc. DGCA/ RTR Examination and License fee will be payable by the trainee directly.</p>
<p>Separate Hostels are provided on twin sharing basis against subsidized charges of Rs. 2000/- per head per month. Messing Charges are on actual consumption and may cost approximately Rs. 15,000/- per month.</p>
<h2>Other Courses</h2><table><tr><th>S. No.</th><th>Particulars</th><th>Rates</th></tr><tr><td>1.</td><td>Ab-initio to CPL Course</td><td>Rs. 55,00,000</td></tr></table></body></html>"""


def fixture_pdf(page=IMU_PAGE, page_number=43):
    # A minimal valid 43-page PDF, with the relevant text on page 43.
    ids = list(range(4, 47))
    objects = [b'<< /Type /Catalog /Pages 2 0 R >>',
               ('<< /Type /Pages /Count 43 /Kids [' + ' '.join(f'{i} 0 R' for i in ids) + '] >>').encode(),
               b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    for i in ids:
        objects.append(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1200 700] /Resources << /Font << /F1 3 0 R >> >> /Contents {48 if i == ids[page_number-1] else 47} 0 R >>'.encode())
    objects.append(b'<< /Length 0 >>\nstream\nendstream')
    commands = ['BT /F1 11 Tf 14 TL 30 670 Td']
    for line in page.splitlines():
        line = line.replace('(', r'\(').replace(')', r'\)')
        commands.append(f'({line}) Tj T*')
    commands.append('ET')
    stream = '\n'.join(commands).encode()
    objects.append(f'<< /Length {len(stream)} >>\nstream\n'.encode() + stream + b'\nendstream')
    pdf = bytearray(b'%PDF-1.4\n')
    offsets = [0]
    for i, obj in enumerate(objects, 1):
        offsets.append(len(pdf)); pdf.extend(f'{i} 0 obj\n'.encode() + obj + b'\nendobj\n')
    start = len(pdf)
    pdf.extend(f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode())
    for off in offsets[1:]:
        pdf.extend(f'{off:010d} 00000 n \n'.encode())
    pdf.extend(f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{start}\n%%EOF\n'.encode())
    return bytes(pdf)



def health_rows(stream):
    rows = m.read_health_baseline()[stream]
    return [(i, item['code'], html.escape(item['institution']), html.escape(item['district']), stream,
             item['route'].removeprefix('Maharashtra FRA — '), date.fromisoformat(item['meeting']).strftime('%d-%m-%Y'),
             item['tuition'], item['other'], item['amount']) for i, item in enumerate(rows, 1)]


def health_responses():
    return {url: rows_html(health_rows(stream)) for stream, url in m.FRA_HEALTH_SOURCES.items()}


class FeeSourceTests(unittest.TestCase):
    def test_parse_row_and_total_only(self):
        live = m.parse_fra_html(rows_html([row(name='A &amp; B'), row(2, 'EN1002', tuition=0, other=0, total=80000)]), 1)
        self.assertEqual(live[0]['institution'], 'A & B')
        self.assertEqual(live[0]['meeting'], '2026-03-02')
        self.assertEqual(live[0]['amount'], 70000)
        self.assertIsNone(live[1]['tuition'])
        self.assertIsNone(live[1]['other'])

    def test_wrong_cycle_schema_duplicate_truncation_sum_and_date_fail(self):
        cases = [rows_html([row()], '2025-26'), rows_html([row()]).replace(b'Inst ID', b'Unknown'), rows_html([row(), row(2)]), rows_html([row(2)]), rows_html([row(total=1)]), rows_html([row(date='30-02-2026')]), b'<html>unavailable</html>']
        for raw in cases:
            with self.subTest(raw=raw[:100]), self.assertRaises(m.InvalidSource):
                m.parse_fra_html(raw, 1)

    def test_interim_status_is_reported_not_published(self):
        rows = [row(), row(2, 'EN1002'), row(3, 'EN1003')]
        interim = list(rows[1]); interim[5] = 'Interim Order of High Court'; rows[1] = interim
        x = m.parse_fra_report(rows_html(rows), 1)
        self.assertEqual(x['sourceRows'], 3)
        self.assertEqual([r['code'] for r in x['rows']], ['EN1001', 'EN1003'])
        self.assertEqual(x['excludedByStatus'], [{'code': 'EN1002', 'status': 'Interim Order of High Court', 'meeting': '2026-03-02'}])
        interim[5] = 'Unknown Status'
        with self.assertRaises(m.InvalidSource):
            m.parse_fra_report(rows_html(rows), 1)

    def test_missing_table_rows_fail_not_zero(self):
        with self.assertRaises(m.InvalidSource):
            m.parse_fra_html(rows_html([row()]), 250)

    def test_detect_add_remove_change_quarantine(self):
        before = m.parse_fra_html(rows_html([row(), row(2, 'EN1002'), row(3, 'EN1003')]), 1)
        after = m.parse_fra_html(rows_html([row(total=80000, other=20000), row(2, 'EN1003'), row(3, 'EN1004'), row(4, 'EN1005', name='0')]), 1)
        report, candidate = m.compare_fra(baseline(before), after, 1)
        self.assertEqual(report['addedCodes'], ['EN1004','EN1005'])
        self.assertEqual(report['removedCodes'], ['EN1002'])
        self.assertEqual(report['changed'], [{'code': 'EN1001', 'fields': {'other': {'before': 10000, 'after': 20000}, 'amount': {'before': 70000, 'after': 80000}}}])
        self.assertEqual(report['quarantinedCodes'], ['EN1005'])
        self.assertEqual(len(candidate), 3)
        self.assertEqual(report['status'], 'drift-review')

    def test_normalization_not_change(self):
        before = m.parse_fra_html(rows_html([row(name='Example  Institute')]), 1)
        after = m.parse_fra_html(rows_html([row(name='Example Institute')]), 1)
        report, _ = m.compare_fra(baseline(before), after, 1)
        self.assertEqual(report['status'], 'unchanged')

    def test_comedk_hash_and_non_pdf(self):
        pdf = b'%PDF-1.4\nvalid\n%%EOF\n'
        self.assertEqual(m.compare_comedk(comedk(pdf), pdf)['status'], 'unchanged')
        self.assertEqual(m.compare_comedk(comedk(pdf), b'%PDF-1.4\nchanged\n%%EOF\n')['status'], 'drift-review')
        with self.assertRaises(m.InvalidSource):
            m.compare_comedk(comedk(pdf), b'<html>blocked</html>')

    def test_report_on_failure_and_no_stale_candidate(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            (path / 'fra-candidate.json').write_text('stale')
            def blocked(_):
                raise TimeoutError()
            report = m.run(path, blocked)
            self.assertEqual([x['status'] for x in report['sources'].values()], ['unavailable'] * 65)
            self.assertFalse((path / 'fra-candidate.json').exists())
            self.assertTrue((path / 'report.json').exists())

    def test_success_artifact_via_realistic_250_row_fixture(self):
        before_rows = m.parse_fra_html(rows_html([row(n, f'EN{n:04}') for n in range(1, 251)]))
        after_rows = rows_html([row(n, f'EN{n:04}') for n in range(1, 252)])
        pdf = b'%PDF-1.4\nvalid\n%%EOF\n'
        responses = {m.FRA_SNAPSHOT: json.dumps(baseline(before_rows)).encode(), m.FRA: after_rows, m.COMEDK_SNAPSHOT: comedk(pdf), m.COMEDK: pdf, m.IMU: fixture_pdf(), m.IMU_REVISED: fixture_pdf(), m.NALSAR: fixture_pdf(NALSAR_PAGE, 1), m.NALSAR_COPY: NALSAR_FAQ.encode(), m.NLSIU: NLSIU_PAGE.encode(), m.IGRUA: IGRUA_PAGE.encode(), m.NLU_MEG: self.nlu_page().encode(), m.JECC: self.jecc_page().encode(), m.MAKAUT: self.makaut_page().encode(), **health_responses()}
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            result = m.run(path, responses.__getitem__)
            artifact = json.loads((path / 'fra-candidate.json').read_text())
            self.assertEqual(result['sources']['fra-engineering']['addedCodes'], ['EN0251'])
            self.assertEqual(len(artifact['rows']), 251)
            self.assertEqual(result['sources']['comedk-round1-pdf']['status'], 'unchanged')
            self.assertEqual(result['sources']['imu-campus-fees']['status'], 'unchanged')
            self.assertEqual(result['sources']['nalsar-ba-llb-fees']['status'], 'unchanged')
            self.assertEqual(result['sources']['nlsiu-ba-llb-fees']['status'], 'unchanged')
            self.assertEqual(result['sources']['igrua-cpl-cost']['status'], 'unchanged')
            self.assertEqual(result['sources']['nlu-meghalaya-ug-fees']['status'], 'unchanged')
            self.assertEqual(result['sources']['jecc-btech-2027']['status'], 'unchanged')
            self.assertEqual(result['sources']['makaut-in-house-2026-onward']['status'], 'unchanged')
            self.assertEqual(artifact['source'], m.FRA)
            self.assertTrue(all(result['sources']['fra-health-'+stream.lower()]['status'] == 'unchanged' for stream in m.FRA_HEALTH_STREAMS))
            self.assertEqual(artifact['academicYear'], m.YEAR)

    def test_imu_real_extraction_and_scope(self):
        observed = m.imu_amounts(m.imu_pdf_text(fixture_pdf()))
        self.assertEqual(observed, {group: data[2] for group, data in m.IMU_GROUPS.items()})
        report = m.compare_imu(observed, observed)
        self.assertEqual(report['status'], 'unchanged')
        self.assertEqual(report['observedRows'], 7)
        self.assertEqual(report['officialGroups'], 5)

    def test_imu_drift_and_cross_document_disagreement(self):
        old = m.imu_amounts(IMU_PAGE)
        revised = m.imu_amounts(IMU_PAGE.replace('1,05,000 30,000 25,000 50,000', '1,10,000 30,000 30,000 50,000'))
        report = m.compare_imu(old, revised)
        self.assertFalse(report['documentsAgree'])
        self.assertEqual(report['status'], 'drift-review')
        self.assertEqual(report['changed'][0]['publishedIds'], ['national-imu-5'])
        self.assertEqual(report['changed'][0]['revisedDocument']['amount'], 110000)
        self.assertEqual(m.compare_imu(revised, revised)['status'], 'drift-review')

    def test_imu_rejects_wrong_pdf_and_table(self):
        for page in [IMU_PAGE.replace('Not applicable to Affiliated Institutes', 'Applies to affiliates'),
                     IMU_PAGE.replace('3. 1,05,000', '2. 1,05,000'),
                     IMU_PAGE.replace('BBA', 'BCA'),
                     IMU_PAGE.replace('All M. Tech Non-', 'All M. Tech', 1),
                     IMU_PAGE.replace('25,000 50,000', '26,000 50,000'),
                     IMU_PAGE.replace('25,000 50,000', '25,000 50,000 9,000'),
                     IMU_PAGE.replace('5. PGDME', '6. PGDME'),
                     IMU_PAGE.replace('\n\n   All BBA', '\n   All BBA')]:
            with self.subTest(page=page), self.assertRaises(m.InvalidSource):
                m.imu_amounts(page)
        for raw in [b'<html>blocked</html>', b'%PDF-1.4\ntruncated', fixture_pdf('irrelevant')]:
            with self.subTest(raw=raw[:20]), self.assertRaises(m.InvalidSource):
                m.imu_amounts(m.imu_pdf_text(raw))

    def test_imu_baseline_matches_published_module(self):
        root = Path(__file__).resolve().parents[1]
        script = "import {HOSPITALITY_MARITIME_COSTS as data} from './institutions/hospitality-maritime-fees-2027.mjs'; console.log(JSON.stringify(data.filter(row => row.id.startsWith('national-imu-'))));"
        proc = subprocess.run(['node', '--input-type=module', '-e', script], cwd=root, capture_output=True, text=True, check=True)
        published = {row['id']: row for row in json.loads(proc.stdout)}
        self.assertEqual(len(published), 7)
        for _, route, values, ids in m.IMU_GROUPS.values():
            for i in ids:
                row = published[f'national-imu-{i}']
                self.assertEqual((row['amount'], *(row['components'][key] for key in m.IMU_FIELDS[1:])), values)
                self.assertEqual(row['route'], route)
                self.assertEqual(row['source'], m.IMU+'#page=43')
                self.assertEqual(row['year'], m.YEAR)

    def test_nalsar_pdf_extraction_and_baseline(self):
        observed = m.nalsar_amounts(m.nalsar_pdf_text(fixture_pdf(NALSAR_PAGE, 1)))
        self.assertEqual(observed, m.NALSAR_BASELINE)
        faq = m.nalsar_faq_amounts(NALSAR_FAQ.encode())
        self.assertEqual(faq, observed)
        report = m.compare_nalsar(observed, faq)
        self.assertEqual(report['status'], 'unchanged')
        self.assertEqual(report['academicFee'], 180000)
        root = Path(__file__).resolve().parents[1]
        script = "import {NATIONAL_FEE_QUOTES as data} from './institutions/national-fee-evidence-2027.mjs'; console.log(JSON.stringify(data.find(row => row.id==='national-nalsar-26')));"
        proc = subprocess.run(['node', '--input-type=module', '-e', script], cwd=root, capture_output=True, text=True, check=True)
        row = json.loads(proc.stdout)
        self.assertEqual(row['source'], m.NALSAR+'#page=1')
        self.assertEqual(row['amount'], report['academicFee'])
        self.assertEqual(row['components'], {k:v for k,v in observed.items() if not k.endswith('SCST')})
        self.assertIn('₹14,000', row['note'])

    def test_nalsar_drift_and_corruption(self):
        observed = m.nalsar_amounts(NALSAR_PAGE)
        revised = m.nalsar_amounts(NALSAR_PAGE.replace('1,65,000', '1,70,000').replace('3,17,000', '3,22,000').replace('3,11,000', '3,16,000'))
        drift = m.compare_nalsar(observed, revised)
        self.assertEqual(drift['status'], 'drift-review')
        self.assertFalse(drift['documentsAgree'])
        self.assertEqual(len(drift['changed']), 3)
        self.assertIsNone(m.compare_nalsar(observed, None)['documentsAgree'])
        self.assertEqual(m.compare_nalsar(observed, None)['status'], 'unchanged')
        with self.assertRaises(m.InvalidSource):
            m.nalsar_faq_amounts(NALSAR_FAQ.replace('3,11,000','3,10,000').encode())
        for page in [NALSAR_PAGE.replace('2026-27', '2025-26'), NALSAR_PAGE.replace('1,65,000', '1,70,000'),
                     NALSAR_PAGE.replace('Other Academic Charges', 'Other Charges'), NALSAR_PAGE.replace('SC/ST candidates', 'Unspecified candidates'),
                     NALSAR_PAGE.replace('3,11,000', '3,10,000'), NALSAR_PAGE.replace('TOTAL', 'Blank')]:
            with self.subTest(page=page), self.assertRaises(m.InvalidSource):
                m.nalsar_amounts(page)
        with self.assertRaises(m.InvalidSource):
            m.nalsar_pdf_text(b'<html>blocked</html>')

    def test_health_baseline_all_four_programmes(self):
        groups = m.read_health_baseline()
        self.assertEqual({s:len(rows) for s,rows in groups.items()}, {'MBBS':21,'BDS':24,'BAMS':100,'BHMS':57})
        self.assertEqual(len({row['id'] for rows in groups.values() for row in rows}), 202)
        for stream, rows in groups.items():
            raw = rows_html(health_rows(stream))
            current = m.parse_fra_report(raw, m.HEALTH_MINIMUM[stream], stream)
            self.assertEqual(current['rows'], rows)

    def test_health_mixed_utf8_and_legacy_punctuation(self):
        rows = [(1, 'BAMS0001', 'Example’s शिक्षण', 'Pune', 'BAMS', 'Approved',
                 '02-03-2026', 60000, 10000, 70000)]
        raw = rows_html(rows).replace('’'.encode(), b'\x92')
        current = m.parse_fra_report(raw, 1, 'BAMS')['rows']
        self.assertEqual(current[0]['institution'], 'Example’s शिक्षण')
        baseline = {'rows': [{**current[0], 'institution': "Example's शिक्षण"}], 'observed':'published module'}
        self.assertEqual(m.compare_fra(baseline, current, 1, 'BAMS')[0]['status'], 'unchanged')
        with self.assertRaises(UnicodeError):
            m.parse_fra_report(raw.replace(b'\x92', b'\x81'), 1, 'BAMS')

    def test_health_stream_scope_and_truncation_are_rejected(self):
        rows = health_rows('BDS')
        samples = [
            rows_html(rows, '2025-26'), rows_html(rows[:6]),
            rows_html(rows).replace(b'<td>BDS</td>', b'<td>MBBS</td>', 1),
            rows_html(rows).replace(b'BDS0001', b'MBBS0001', 1),
            rows_html(rows).replace(b'<td>Approved</td>', b'<td>Unclear status</td>', 1),
        ]
        for raw in samples:
            with self.subTest(raw=raw[:50]), self.assertRaises(m.InvalidSource):
                m.parse_fra_report(raw, m.HEALTH_MINIMUM['BDS'], 'BDS')

    def test_health_review_drift_and_candidate_are_isolated(self):
        responses = health_responses()
        rows = health_rows('BDS')
        changed = list(rows[0])
        changed[7] += 500
        changed[9] += 500
        rows[0] = changed
        interim = list(rows[1])
        interim[5] = 'Interim Order of High Court'
        rows[1] = interim
        responses[m.FRA_HEALTH_SOURCES['BDS']] = rows_html(rows)
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            old = output/'fra-health-mbbs-candidate.json'
            old.write_text('stale')
            report = m.review_health(output, responses.__getitem__, '2026-12-29')
            bds = report['fra-health-bds']
            self.assertEqual(bds['status'], 'drift-review')
            self.assertEqual(bds['observedRows'], 23)
            self.assertEqual(bds['removedCodes'], [interim[1]])
            self.assertEqual(bds['excludedByStatus'][0]['code'], interim[1])
            self.assertEqual(bds['changed'][0]['fields']['amount']['after'], changed[9])
            candidate = json.loads((output/bds['candidateArtifact']).read_text())
            self.assertEqual(candidate['programme'], 'BDS')
            self.assertEqual(candidate['source'], m.FRA_HEALTH_SOURCES['BDS'])
            self.assertEqual(len(candidate['rows']), 23)
            self.assertNotIn(interim[1], [r['code'] for r in candidate['rows']])
            self.assertFalse(old.exists())
            self.assertTrue(all(report['fra-health-'+s.lower()]['status']=='unchanged' for s in ('MBBS','BAMS','BHMS')))
            def blocked_bds(url):
                if url == m.FRA_HEALTH_SOURCES['BDS']:
                    raise TimeoutError()
                return responses[url]
            report2 = m.review_health(output, blocked_bds, '2026-12-29')
            self.assertEqual(report2['fra-health-bds']['status'], 'unavailable')
            self.assertFalse((output/bds['candidateArtifact']).exists())
            self.assertEqual(report2['fra-health-mbbs']['status'], 'unchanged')

    def test_health_damaged_names_preserve_only_exact_approved_apostrophe(self):
        responses = health_responses()
        rows = health_rows('BDS')
        idx = next(i for i,r in enumerate(rows) if r[1]=='BDS0002')
        adjusted = list(rows[idx])
        adjusted[2] = adjusted[2].replace('&#x27;', '\ufffd')
        rows[idx] = adjusted
        responses[m.FRA_HEALTH_SOURCES['BDS']] = rows_html(rows)
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            report = m.review_health(output, responses.__getitem__, '2026-12-29')
            bds = report['fra-health-bds']
            self.assertEqual(bds['status'], 'unchanged')
            self.assertEqual(bds['sourceTextWarnings'][0]['code'], 'BDS0002')
            self.assertNotIn('candidateArtifact', bds)
            adjusted[2] = 'Unrelated\ufffd damaged institution'
            responses[m.FRA_HEALTH_SOURCES['BDS']] = rows_html(rows)
            bds = m.review_health(output, responses.__getitem__, '2026-12-29')['fra-health-bds']
            self.assertEqual(bds['status'], 'drift-review')
            self.assertEqual(bds['quarantinedCodes'], ['BDS0002'])
            self.assertFalse(bds['sourceTextWarnings'])
            self.assertNotIn('BDS0002',[r['code'] for r in json.loads((output/bds['candidateArtifact']).read_text())['rows']])

    def test_health_invalid_baseline_fails_closed(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            invalid = output/'health.mjs'
            invalid.write_text("export const FRA_HEALTH_ROWS=Object.freeze([]);")
            def unexpected(_):
                self.fail('Invalid baseline must prevent source ingestion')
            report = m.review_health(output, unexpected, '2026-12-29', invalid)
            self.assertTrue(all(r['status']=='validation-failed' for r in report.values()))
            self.assertFalse(list(output.glob('*candidate.json')))

    def test_nlsiu_and_igrua_scope_and_actual_published_baselines(self):
        nlsiu = m.nlsiu_amounts(NLSIU_PAGE.encode())
        igrua = m.igrua_amounts(IGRUA_PAGE.encode())
        self.assertEqual(nlsiu, m.NLSIU_BASELINE)
        self.assertEqual(igrua, m.IGRUA_BASELINE)
        root = Path(__file__).resolve().parents[1]
        script = "import {NATIONAL_COST_RECORDS as data} from './institutions/national-fee-evidence-2027.mjs'; console.log(JSON.stringify(data.filter(row => ['national-nlsiu-law-27','national-igrua-pilot-26'].includes(row.id))));"
        proc = subprocess.run(['node', '--input-type=module', '-e', script], cwd=root, capture_output=True, text=True, check=True)
        rows = {r['id']: r for r in json.loads(proc.stdout)}
        nls = rows['national-nlsiu-law-27']
        self.assertEqual(nls['amount'], nlsiu['generalTotal'])
        self.assertEqual(nls['components']['scStPublishedTotal'], nlsiu['scStTotal'])
        self.assertEqual(nls['year'], '2027-28')
        self.assertEqual(nls['period'], 'published combined fee incl. deposits')
        self.assertEqual(nls['source'], m.NLSIU)
        cpl = rows['national-igrua-pilot-26']
        self.assertEqual(cpl['amount'], igrua['amount'])
        self.assertEqual(cpl['components'], {k:v for k,v in igrua.items() if k!='amount'})
        self.assertEqual(cpl['period'], 'full course')
        self.assertEqual(cpl['source'], m.IGRUA)

    def test_nlsiu_drift_and_fail_closed(self):
        changed = m.nlsiu_amounts(NLSIU_PAGE.replace('5,38,000','5,48,000').encode())
        result = m.compare_curated_html(changed, m.NLSIU_BASELINE, 'national-nlsiu-law-27', 'combined', '2027-28')
        self.assertEqual(result['academicYear'], '2027-28')
        self.assertEqual(result['status'], 'drift-review')
        self.assertEqual(result['changed'], [{'field':'generalTotal','before':538000,'after':548000}])
        invalid = [NLSIU_PAGE.replace('2027-28','2026-27'), NLSIU_PAGE.replace('5-Year','3-Year'),
            NLSIU_PAGE.replace('including refundable deposits','excluding refundable deposits'),
            NLSIU_PAGE.replace('5,32,000','6,32,000'), NLSIU_PAGE.replace('SC/ST','OBC'),
            NLSIU_PAGE.replace('General Category:','General Category: Rs. 5,38,000/- General Category:'),
            NLSIU_PAGE.replace('Financial Aid','Other'), NLSIU_PAGE.replace('subject to approval','approved'), '<html>blocked</html>']
        for fixture in invalid:
            with self.subTest(fixture=fixture), self.assertRaises(m.InvalidSource):
                m.nlsiu_amounts(fixture.encode())
        self.assertEqual(m.nlsiu_amounts(NLSIU_PAGE.replace('<body>','<body><script>Fee Structure | UG Programmes | AY 2027-28</script>').encode()), m.NLSIU_BASELINE)

    def test_igrua_drift_and_fail_closed(self):
        updated = IGRUA_PAGE.replace('55,00,000','56,00,000').replace('2.5 Lac','2.75 Lac')
        result = m.compare_curated_html(m.igrua_amounts(updated.encode()), m.IGRUA_BASELINE, 'national-igrua-pilot-26', 'full course', 'rolling')
        self.assertEqual(result['status'], 'drift-review')
        self.assertEqual(result['observed']['approxUniformMaterials'], 275000)
        self.assertEqual(result['observed']['amount'], 5600000)
        invalid = [IGRUA_PAGE.replace('55,00,000','56,00,000',1), IGRUA_PAGE.replace('I/R and multi-engine endorsement','single-engine endorsement'),
            IGRUA_PAGE.replace('per head per month','per year'), IGRUA_PAGE.replace('15,000/- per month','15,000/- per year'),
            IGRUA_PAGE.replace('no GST is applicable','GST is applicable'), IGRUA_PAGE.replace('DGCA/ RTR Examination','Included examination'),
            IGRUA_PAGE.replace('2.5 Lac','2.555 Lac'), IGRUA_PAGE.replace('Other Courses','Unclear boundary'), '<html>blocked</html>']
        for fixture in invalid:
            with self.subTest(fixture=fixture), self.assertRaises(m.InvalidSource):
                m.igrua_amounts(fixture.encode())

    @staticmethod
    def nlu_page():
        rows = [
            ('Tuition', '20,000', '40,000', '1,59,500'),
            ('Infrastructure Fees', '14,000', '14,000', '14,000'),
            ('Development Fees', '6,000', '6,000', '6,000'),
            ('Library Fees', '6,000', '6,000', '6,000'),
            ('Sports and Extra-curricular', '4,000', '4,000', '4,000'),
            ('Total Fee per Annum', '50,000', '70,000', '1,89,500'),
            ('Hostel Fees per Annum (Fully Residential Programme)', '88,000', '88,000', '88,000'),
            ('Caution Fees (Refundable)', '25,000', '25,000', '25,000'),
            ('TOTAL', '1,63,000', '1,83,000', '3,02,500'),
        ]
        body = ''.join('<tr><td>'+label+'</td>'+''.join('<td>Rs. '+x+'</td>' for x in amounts)+'</tr>' for label,*amounts in rows)
        return ('<html><h1>THE NATIONAL LAW UNIVERSITY OF MEGHALAYA</h1>'
                '<h2>Per Annum Fee Structure (Indian Students)</h2>'
                '<h3>Note: The revised fee structure for Domicile will be applicable to students admitted from the year 2026 onwards.</h3>'
                '<table><tr><th></th><th colspan="2">Domicile</th><th>Non-Domicile</th></tr>'
                '<tr><th></th><th>UG</th><th>PG</th><th>UG and PG</th></tr>'+body+'</table>'
                '<h2>Per Annum Fee Structure (International Students)</h2><table>'
                '<tr><td>Tuition</td><td>Rs. 1,59,500</td></tr></table></html>')

    def test_nlu_meghalaya_fee_table_matches_six_published_records(self):
        observed = m.nlu_meg_amounts(self.nlu_page().encode())
        self.assertEqual(observed, m.NLU_MEG_BASELINE)
        root = Path(__file__).resolve().parents[1]
        script = "import {HARYANA_MEGHALAYA_ADMISSIONS as d} from './institutions/haryana-meghalaya-admissions-2027.mjs'; console.log(JSON.stringify(d.filter(r=>r.id.startsWith('nlu-meghalaya-'))));"
        proc = subprocess.run(['node','--input-type=module','-e',script],cwd=root,capture_output=True,text=True,check=True)
        rows=json.loads(proc.stdout)
        self.assertEqual({r['id'] for r in rows},set(m.NLU_MEG_IDS))
        self.assertEqual(len(rows),6)
        for r in rows:
            prefix = 'nonDomicile' if r['id'].endswith('-non-domicile') else 'domicile'
            self.assertEqual(r['source'], m.NLU_MEG)
            self.assertEqual(r['amount'], observed[prefix+'Academic'])
            self.assertEqual(r['components'], dict(annualAcademicFee=observed[prefix+'Academic'],annualHostelFee=observed[prefix+'Hostel'],refundableCautionFee=observed[prefix+'Caution'],publishedTotalWithHostelAndCaution=observed[prefix+'CashTotal']))

    def test_nlu_meghalaya_drift_and_fail_closed(self):
        page=self.nlu_page()
        changed=page.replace('Rs. 20,000','Rs. 21,000',1).replace('Rs. 50,000','Rs. 51,000',1).replace('Rs. 1,63,000','Rs. 1,64,000',1)
        observed=m.nlu_meg_amounts(changed.encode())
        self.assertEqual(observed['domicileAcademic'],51000)
        self.assertEqual(m.compare_curated_html(observed,m.NLU_MEG_BASELINE,'nlu-meghalaya-ba-llb-domicile','UG','2026 onward')['status'],'drift-review')
        for invalid in (page.replace('2026 onwards','2025 onwards'),page.replace('Indian Students','International Students',1),page.replace('UG and PG','PG only'),page.replace('Rs. 1,63,000','Rs. 1,64,000'),page.replace('Caution Fees (Refundable)','Caution Fees'),page.replace('Fully Residential Programme','Optional'),page.replace('Rs. 70,000','Rs. 71,000')):
            with self.subTest(invalid=invalid[:150]):
                with self.assertRaises(m.InvalidSource):m.nlu_meg_amounts(invalid.encode())

    @staticmethod
    def jecc_page():
        return '''<html><h1>Eligibility Criteria for Government Quota</h1><p>KEAM 2027</p>
          <h4>Fees to be paid(Per semester)</h4>
          <h5>For CSE, AD, CY, ME, EEE, CE, MR &amp; EC BTech 2027 ADMISSIONS</h5>
          <h5>At the time of admission</h5><table>
          <tr><td>Tuition Fee</td><td>₹ 60,250</td></tr>
          <tr><td>Fee for facilities and value added courses</td><td>₹ 5,000</td></tr>
          <tr><td>Admission fee, PTA &amp; Smart card (One Time Fee)</td><td>₹ 2,750</td></tr>
          <tr><td>Refundable Caution Deposit (One Time Fee)</td><td>₹ 10,000</td></tr>
          <tr><td>Total</td><td>₹ 78,000</td></tr></table>
          <h5>NRI FEE DETAILS (Separate admission route)</h5>
          <h5>Lateral Entry 2027</h5><table><tr><td>Tuition Fee</td><td>₹ 55,250</td></tr></table></html>'''

    @staticmethod
    def makaut_page():
        def tr(row):
            return '<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in row)+'</tr>'
        tables = []
        for table in ('pg','btech','bsc','bca-bba'):
            rows=[]
            for group, odd, even, total, names in m.MAKAUT_GROUPS:
                if group != table:
                    continue
                for id, name in names:
                    semesters = 4 if table == 'pg' else 8
                    tuition=(odd+even)*semesters//2
                    lib, exam, development = 600, 1200, 1100 if table=='pg' else 2200
                    lib_total, exam_total = lib*semesters, exam*semesters
                    lab_total=total-(4000+tuition+lib_total+development+500+exam_total)
                    lab = lab_total//2 if table == 'pg' else lab_total//4
                    if table in ('pg','bsc'):
                        values = [4000,odd,semesters,tuition,lab or ('' if table=='bsc' else 0),lab_total or ('' if table=='bsc' else 0),lib,lib_total,development,8000,500,exam,exam_total,odd+14800,total]
                    elif table == 'btech':
                        values = [4000,odd,even,semesters,tuition,lib,lib_total,development,8000,500,exam,exam_total,odd+14800,total]
                    else:
                        values = [4000,odd,semesters,tuition,lib,lib_total,development,8000,500,exam,exam_total,odd+14800,total]
                    rows.append([name,*values])
                    if table == 'btech':
                        rows.append([name+' (TFW)',0,0,8,0,0,0,0,2200,8000,500,1200,9600,10200,12300])
            tables.append('<table>'+tr(m.MAKAUT_HEADERS[table])+''.join(map(tr,rows))+'</table>')
        hostel=['At the time of admission',500,100,9000,50,10000,600,20250],['For subsequent semesters','',100,9000,'','',600,9700]
        return ('<html><h1>MAULANA ABUL KALAM AZAD UNIVERSITY OF TECHNOLOGY</h1><p>New Fee Structure from 2026 admission batch</p><p>In-House Course Fee</p>'+''.join(tables)+'<h2>Campus hostel fees</h2><table>'+tr(m.MAKAUT_HEADERS['hostel'])+''.join(map(tr,hostel))+'</table></html>')

    def test_jecc_scope_reconciliation_and_drift(self):
        page = self.jecc_page()
        self.assertEqual(m.jecc_amounts(page.encode()), m.JECC_BASELINE)
        changed=page.replace('60,250','61,250').replace('78,000','79,000')
        observed=m.jecc_amounts(changed.encode())
        self.assertEqual(observed['firstYearAcademic'],135250)
        self.assertEqual(m.compare_curated_html(observed,m.JECC_BASELINE,m.JECC_IDS[0],'BTech','2027')['status'],'drift-review')
        for invalid in (page.replace('2027','2026'),page.replace('Per semester','Per year'),page.replace('CE, MR','CE'),page.replace('Refundable Caution','Nonrefundable Caution'),page.replace('78,000','78,100'),page.replace('NRI FEE DETAILS','other fees')):
            with self.subTest(invalid=invalid[:150]), self.assertRaises(m.InvalidSource):
                m.jecc_amounts(invalid.encode())

    def test_makaut_full_standard_course_coverage_drift_and_fail_closed(self):
        page=self.makaut_page()
        self.assertEqual(m.makaut_amounts(page.encode()), m.MAKAUT_BASELINE)
        self.assertEqual(len(m.MAKAUT_BASELINE),41)
        changed=page.replace('<td>9000</td>','<td>10000</td>').replace('<td>20250</td>','<td>21250</td>').replace('<td>9700</td>','<td>10700</td>')
        report=m.compare_makaut(m.makaut_amounts(changed.encode()))
        self.assertEqual(report['status'],'drift-review')
        self.assertEqual(len(report['changed']),82) # admission cash and annual recurring
        for invalid in (page.replace('2026','2025'),page.replace('Tuition Fee per Sem','Tuition Fee per Year',1),page.replace('Campus hostel fees','University dining'),page.replace('For subsequent semesters','At the time of admission'),page.replace('9700','9800'),page.replace('M.Sc in Chemistry','Unknown programme'),page.replace('M.Sc. in Bioinformatics','M.Sc in Chemistry'), page.replace('94800','99900',1)):
            with self.subTest(invalid=invalid[:150]), self.assertRaises(m.InvalidSource):
                m.makaut_amounts(invalid.encode())

    def test_jecc_makaut_observations_match_published_data(self):
        root=Path(__file__).resolve().parents[1]
        script="import {KERALA_BIHAR_BENGAL_ADMISSIONS as d} from './institutions/kerala-bihar-bengal-admissions-2027.mjs'; console.log(JSON.stringify(d.filter(r=>r.id.startsWith('jecc-')||r.id.startsWith('makaut-'))));"
        rows=json.loads(subprocess.run(['node','--input-type=module','-e',script],cwd=root,capture_output=True,text=True,check=True).stdout)
        self.assertEqual({r['id'] for r in rows},set(m.JECC_IDS)|set(m.MAKAUT_BASELINE))
        for r in rows:
            if r['id'] in m.JECC_IDS:
                self.assertEqual(r['source'],m.JECC)
                self.assertEqual(r['amount'],m.JECC_BASELINE['firstYearAcademic'])
                self.assertEqual(r['components'],{k:v for k,v in m.JECC_BASELINE.items() if k!='firstYearAcademic'})
            else:
                self.assertEqual(r['source'],m.MAKAUT)
                self.assertEqual(r['components'],m.MAKAUT_BASELINE[r['id']])
                self.assertEqual(r['amount'],r['components']['oddSemesterTuition']+r['components']['evenSemesterTuition'])

    def test_pau_tables_and_published_rows(self):
        # Independently authored text fixture; actual live PDF is tested by the review workflow.
        labels = ['College of Agriculture', 'College of Horticulture & Forestry',
                  'College of Agricultural Engineering and Technology', 'College of Basic Sciences and Humanities',
                  'College of Community Science']
        headers = ['Agri. Biotechnology Food Technology', 'Horticulture', 'Agril. Engg.',
                   'Agribusi. Mgt. Integrated MBA MJMC', 'Community Science Fashion Nutrition Early Childhood Interior']
        pages = []
        for i, (_, _, t, f, g) in enumerate(m.PAU_TABLES):
            deposit = [10600] * len(t)
            row = lambda label, values: label + '   ' + '   '.join(map(str, values))
            pages.append('\n'.join([labels[i], 'Prospectus 2026-27', headers[i],
                         row('University Admission Fee', [a-b-10600 for a,b in zip(f,g)]),
                         row('Tuition Fee', t), 'Refundable Securities',
                         row('Library & Book Bank Security', deposit),
                         row('Total Fee (1st Semester)', f), row('Total for each subsequent semester', g)]))
        wrapped = pages.copy()
        wrapped[0] = wrapped[0].replace('Total Fee (1st Semester)   ', 'Total Fee\n   ').replace('61255   60215   125955   125955   65345   69610', '61255   60215   125955   125955   65345   69610\n(1st Semester)').replace('Total for each subsequent semester   ', 'Total for each\nsubsequent semester\n   ')
        wrapped[4] = wrapped[4].replace('Total for each subsequent semester   ', 'Total for each\nsubsequent\n   ').replace('23065   38385   38385   20345   20345   31175   35440', '23065   38385   38385   20345   20345   31175   35440\nsemester')
        self.assertEqual(m.pau_table_rows(wrapped), m.pau_baseline())
        # Real Community Science layout: amounts share the middle label line.
        middle = pages.copy()
        middle[4] = middle[4].replace('Total for each subsequent semester   23065   38385   38385   20345   20345   31175   35440',
                                      'Total for each\nsubsequent                      23,065    38,385    38,385    20,345    20,345    31,175    35,440\nsemester')
        self.assertEqual(m.pau_table_rows(middle), m.pau_baseline())
        for bad in (
                middle[4].replace('semester', 'Unrelated charge\nsemester'),
                middle[4].replace('Total for each', 'Total for all'),
                middle[4] + '\nTotal for each subsequent semester   23065   38385   38385   20345   20345   31175   35440',
                middle[4].replace('Total Fee (1st Semester)', 'Total Fee')):
            with self.assertRaises(m.InvalidSource):
                m.pau_table_rows([*middle[:4], bad])
        observed = m.pau_table_rows(pages)
        self.assertEqual(observed, m.pau_baseline())
        self.assertEqual(m.compare_pau(observed)['status'], 'unchanged')
        revised = pages.copy()
        revised[0] = revised[0].replace('17040', '18040', 1).replace('61255','62255',1).replace('27085','28085',1)
        self.assertEqual(m.compare_pau(m.pau_table_rows(revised))['status'], 'drift-review')
        for changed in (pages[:-1], [pages[0].replace('2026-27','2027-28'),*pages[1:]],
                        [pages[0].replace('61255','61155'),*pages[1:]],
                        [pages[0].replace('Tuition Fee','Unknown Fee'),*pages[1:]]):
            with self.assertRaises(m.InvalidSource):
                m.pau_table_rows(changed)
        root = Path(__file__).resolve().parents[1]
        script = "import {AGRICULTURAL_ADMISSIONS as d} from './institutions/agricultural-admissions-2027.mjs'; console.log(JSON.stringify(d.filter(r=>r.id.startsWith('pau-'))));"
        rows = json.loads(subprocess.run(['node','--input-type=module','-e',script],cwd=root,capture_output=True,text=True,check=True).stdout)
        self.assertEqual(len(rows),20)
        for r in rows:
            page = observed[r['source'].split('#page=')[1]]
            c = r['components']
            self.assertIn((c['oneTimeAdmission'],c['annualTuition']//2,c['refundableLibraryBookBank'],c['firstSemesterCash'],c['secondSemesterCash']), zip(*page.values()))
            self.assertEqual(r['amount'],c['firstSemesterCash']+c['secondSemesterCash']-c['refundableLibraryBookBank'])

    def test_pau_scan_failure_remains_visible_separate_from_dated_prospectus(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(m,'pau_pdf_pages',side_effect=[['dated prospectus'], m.InvalidSource('rolling scan invalid')]), patch.object(m,'pau_table_rows',return_value=m.pau_baseline()):
            def getter(url):
                if url in (m.PAU,m.PAU_PROSPECTUS):
                    return b'fixture'
                raise TimeoutError()
            result=m.run(Path(directory),getter)['sources']['pau-fee-tables-2026-27']
            self.assertEqual(result['status'],'unchanged')
            self.assertEqual(result['linkedStatus'],'validation-failed')
            self.assertEqual(result['linkedReason'],'rolling scan invalid')

    def test_pau_rolling_hash_is_not_a_numeric_fee_claim(self):
        raw=b'%PDF-1.4\nfixture only\n%%EOF'
        with patch.object(m,'PAU_ROLLING_SHA256',hashlib.sha256(raw).hexdigest()):
            same=m.compare_pau_rolling_document(raw)
            self.assertEqual(same['status'],'unchanged')
            self.assertEqual(same['numericValidation'],'not-established-by-document-hash')
            self.assertNotIn('observedRows',same)
            self.assertEqual(m.compare_pau_rolling_document(raw.replace(b'fixture',b'changed'))['status'],'drift-review')
        with self.assertRaises(m.InvalidSource):
            m.compare_pau_rolling_document(b'<html>provider unavailable</html>')

    def test_ramaiah_modal_amounts_links_and_published_rows(self):
        from html import escape
        def indian(n):
            return f'{n:,}'  # plain Western grouping is valid as well
        def modal(row):
            id, slug, title, local, outside, second, third, linked = row
            def rate(n):
                return '1,00000' if n == 100000 and slug in ('electronics', 'genetics') else indian(n)
            def table(first):
                return '<table><tr><th>Academic Fee</th><th>I Year</th><th>II Year</th><th>III Year</th></tr><tr><td>Fee</td>' + ''.join(f'<td>Rs. {rate(n)}</td>' for n in (first,second,third)) + '</tr></table>'
            link = f'<a data-toggle="modal" data-target="#{id}">Eligibility Criteria &amp; Fee Structure</a>' if linked else ''
            return link + f'<div class="modal fade" id="{id}"><div><h5>{escape(title)}</h5> × </div><div>Fee Karnataka Students (2027 Batch)' + table(local) + ' Fee Non-Karnataka Students (2027 Batch)' + table(outside) + '<p>Additional Category Fees Only for Ist Year</p><p>Application Processing Fee: Rs. 1,200/- (non-refundable)</p></div></div>'
        parts = [modal(row) for row in m.RAMAIAH_ROWS]
        html = '<h1>UG Admissions – Academic Year 2027–28</h1>' + ''.join(parts)
        observed = m.ramaiah_amounts(html.encode())
        self.assertEqual(observed, m.ramaiah_baseline())
        self.assertEqual(m.compare_ramaiah(observed)['catalogueLinkedRows'], 13)
        self.assertEqual(m.compare_ramaiah(observed)['status'], 'unchanged')
        changed = html.replace('Rs. 90,000', 'Rs. 95,000', 1)
        self.assertEqual(m.compare_ramaiah(m.ramaiah_amounts(changed.encode()))['status'], 'drift-review')
        missing_link = html.replace('<a data-toggle="modal" data-target="#courseModal">Eligibility Criteria &amp; Fee Structure</a>', '')
        self.assertEqual(m.compare_ramaiah(m.ramaiah_amounts(missing_link.encode()))['changed'][0]['field'], 'catalogueLinked')
        for broken in (html + parts[0], html.replace('2027–28','2026–27'),
                       html.replace('Rs. 90,000','Rs. 9,00000',1), html.replace('Rs. 85,000','Rs. 86,000',1),
                       html.replace('Fee Karnataka Students (2027 Batch)','Unknown Fee',1),
                       html.replace('BA Journalism/Optional English/Psychology','Unknown programme',1)):
            with self.assertRaises(m.InvalidSource):
                m.ramaiah_amounts(broken.encode())
        root = Path(__file__).resolve().parents[1]
        script = "import {REGIONAL_FEE_ADMISSIONS as d} from './institutions/regional-fees-2027.mjs'; console.log(JSON.stringify(d.filter(r=>r.id.startsWith('ramaiah-asc-2027-'))));"
        rows = json.loads(subprocess.run(['node','--input-type=module','-e',script],cwd=root,capture_output=True,text=True,check=True).stdout)
        self.assertEqual(len(rows),14)
        for r in rows:
            slug = r['id'].removeprefix('ramaiah-asc-2027-')
            self.assertEqual(r['source'],m.RAMAIAH)
            self.assertEqual(r['components'],{key: value for key,value in observed[slug].items() if key != 'catalogueLinked'})
            self.assertEqual(r['amount'],r['components']['firstYearAcademic'])
            if slug in ('bca-data','bcom-fintech'):
                self.assertEqual(r['requirements'],[])
                self.assertIn('Confirm',r['note'])

    def test_sp_pune_dated_pdf_scope_and_published_rows(self):
        header = 'SIR PARASHURAMBHAU COLLEGE (Empowered Autonomous)\nFYBSc Data Science for AY 2026-27\nMH-Open Non-MH SAARC Foreign SC/ST\n'
        blocks = []
        for i,(title,aided,unaided) in enumerate(m.SP_PUNE_GROUPS,1):
            def row(prefix, data):
                slug,mh,other = data
                return prefix + (' '.join(['Loading…' if slug == 'bba-unaided' else '-']*8) if mh is None else ' '.join(map(str,[mh,other,other,other,mh,mh,mh,mh])))
            blocks.extend((row('FY Grant ',aided), f'{i} {title}', row('FY No Grant ',unaided)))
        page = header + '\n'.join(blocks)
        observed = m.sp_pune_rows(page)
        self.assertEqual(observed,m.sp_pune_baseline())
        self.assertEqual(m.compare_sp_pune(observed)['status'],'unchanged')
        changed = page.replace('FY Grant 7700','FY Grant 7750',1)
        self.assertEqual(m.compare_sp_pune(m.sp_pune_rows(changed))['status'],'drift-review')
        activated = page.replace('FY No Grant ' + ' '.join(['Loading…']*8),'FY No Grant ' + ' '.join(['55000']*8),1)
        self.assertEqual(m.compare_sp_pune(m.sp_pune_rows(activated))['status'],'drift-review')
        for bad in (page.replace('2026-27','2027-28'), page.replace('MH-Open Non-MH','Non-MH MH-Open'),
                    page.replace('B.Sc. AI & ML','B.Sc. Other'), page.replace('FY No Grant ','FY Grant ',1),
                    page.replace('7700 9000','7700',1), page.replace('Loading…','9000',1)):
            with self.assertRaises(m.InvalidSource):
                m.sp_pune_rows(bad)
        root = Path(__file__).resolve().parents[1]
        script = "import {REGIONAL_FEE_ADMISSIONS as d} from './institutions/regional-fees-2027.mjs'; console.log(JSON.stringify(d.filter(r=>r.id.startsWith('sp-pune-2026-'))));"
        rows = json.loads(subprocess.run(['node','--input-type=module','-e',script],cwd=root,capture_output=True,text=True,check=True).stdout)
        self.assertEqual(len(rows),13)
        for r in rows:
            slug = r['id'].removeprefix('sp-pune-2026-')
            self.assertEqual(r['source'],m.SP_PUNE+'#page=1')
            self.assertEqual(r['components'],{key: value for key,value in observed[slug].items() if key != 'sourceRowStatus'})
            self.assertEqual(r['amount'],r['components']['firstYearAcademic'])

    def test_regional_fee_monitors_exact_published_reconciliation(self):
        goa = """ST. XAVIER’S COLLEGE, MAPUSA-GOA
FEE STRUCTURE FOR FY/SY/TYBA/B.SC./ B.COM. FOR THE ACADEMIC YEAR 2026-27
CLASS Fees for Fees under Fee Waiver Scheme
General (Eligible for SC / ST/Orphaned Category students)*
1 F.Y.B.A. 8010 5510
2 F.Y.B.A. in Psychology Major 9010 5510
3 F.Y.B.Sc. - Micro/Chem./Botany/Physics/Maths 9550 5600
4 F.Y.B.Sc. in Computer Science 11380 4780
5 F.Y.B.Sc. in Electronics 12200 5600
6 F.Y.B.Com. 8010 5510
7 S.Y.B.A. 7170 4670
Note: *Students belonging to SC/ST category
The Examination fees to be paid later
Dated: 23rd April, 2026
"""
        def table(rows):
            return '<table>' + ''.join('<tr>'+''.join('<td>'+html.escape(str(c))+'</td>' for c in row)+'</tr>' for row in rows)+'</table>'
        jedhe_rows = [m.JEDHE_HEADER, ['Arts','','','','','']]
        for i,(slug,route,fy,sy,ty,first,second,third,outside) in enumerate(m.JEDHE_ROWS):
            if i == 2:
                jedhe_rows.append(['Commerce','','','','',''])
            jedhe_rows.extend([[route,'1','120',fy,first,outside],['Medium- English','1','120',sy,second,second+1000],['','1','120',ty,third,third+1000]])
        jedhe_rows.append(['B.Sc - I.T.','1','80','F.Y.B.Sc-(IT)',41290,75010])
        jedhe = '<h1>Appasaheb Jedhe Arts, Commerce &amp; Science College, Pune</h1><h2>FEES FOR THE ACADEMIC YEAR 2026-27</h2>'+table(jedhe_rows)
        md = '<h1>'+html.escape(m.MD_FIRST)+'</h1>'+table([[m.MD_NAME],[m.MD_YEAR],['SR. NO.','COURSES','TOATAL FEES']]+[[i,title,'₹'+str(fee)+'/-'] for i,(_,title,fee) in enumerate(m.MD_ROWS,1)]+[[15,'MASTER OF ARTS - ENGLISH (NEP)','₹43200/-']])+'<h2>'+html.escape(m.MD_SECOND)+'</h2>'
        sources = [('goa','xaviers-mapusa-2026-',m.GOA_XAVIER+'#page=1',m.goa_table,goa),
                   ('jedhe','jedhe-pune-2026-',m.JEDHE,lambda x:m.jedhe_amounts(x.encode()),jedhe),
                   ('md','mdshah-mumbai-2026-',m.MD_SHAH,lambda x:m.md_amounts(x.encode()),md)]
        root = Path(__file__).resolve().parents[1]
        script = "import {REGIONAL_FEE_ADMISSIONS as d} from './institutions/regional-fees-2027.mjs'; console.log(JSON.stringify(d));"
        published = json.loads(subprocess.run(['node','--input-type=module','-e',script],cwd=root,capture_output=True,text=True,check=True).stdout)
        for kind,prefix,url,parse,fixture in sources:
            observed = parse(fixture)
            report = m.compare_regional(observed,kind,prefix,'fixture')
            self.assertEqual(report['status'],'unchanged')
            rows = [r for r in published if r['id'].startswith(prefix)]
            self.assertEqual(len(rows),len(observed))
            self.assertEqual({r['id'] for r in rows},set(report['publishedIds']))
            for r in rows:
                self.assertEqual(r['source'],url)
                self.assertEqual(r['components'],observed[r['id'].removeprefix(prefix)])
                self.assertEqual(r['amount'],r['components']['firstYearAcademic'])
            first = next(iter(observed.values()))['firstYearAcademic']
            drift = parse(fixture.replace(str(first),str(first+100),1))
            self.assertEqual(m.compare_regional(drift,kind,prefix,'fixture')['status'],'drift-review')
        for bad in (goa.replace('2026-27','2027-28'),goa.replace('Fee Waiver Scheme','Other Category'),
                    goa.replace('6 F.Y.B.Com. 8010 5510','6 F.Y.B.Com. 8010 9999'),
                    goa.replace('5 F.Y.B.Sc. in Electronics','5 F.Y.B.Sc. in Other'),
                    goa.replace('7 S.Y.B.A.','7 F.Y.B.A.')):
            with self.assertRaises(m.InvalidSource):
                m.goa_table(bad)
        with self.assertRaises(m.InvalidSource):
            m.goa_amounts(b'<html>not a PDF</html>')
        for bad in (jedhe.replace('2026-27','2027-28'),jedhe.replace('Indian Students Passed from Maharashtra','Unknown'),
                    jedhe.replace('Non-Aided Divisions','Aided Divisions',1),jedhe.replace('T.Y.B.A.','F.Y.B.A.',1),
                    jedhe.replace('7410','0',1)):
            with self.assertRaises(m.InvalidSource):
                m.jedhe_amounts(bad.encode())
        for bad in (md.replace('2026-2027','2027-2028'),md.replace(m.MD_FIRST.split(' &')[0],'DEGREE COLLEGE - THIRD YEAR UG'),
                    md.replace('BACHELOR OF ARTS (NEP)','BACHELOR OF OTHER (NEP)',1),
                    md.replace('₹9650/-','₹0/-'),md.replace('15</td>','14</td>')):
            with self.assertRaises(m.InvalidSource):
                m.md_amounts(bad.encode())

    def test_west_coast_fee_sources_reconcile_exact_rows(self):
        def table(rows):
            return '<table>'+''.join('<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in r)+'</tr>' for r in rows)+'</table>'
        def aicte(fees):
            t,d,u,full,partial_t,partial,waived=fees
            rows=[['Category','Tuition Fees','Development Fees','University Fees','Total (₹)']]
            for category in m.MIT_CATEGORY:
                vals=([t,d,u,full] if category=='OPEN' else
                      [partial_t,d,u,partial] if category in ('OBC','EBC','EWS','SEBC') else
                      [0,0,u,u] if category in ('SC','ST') else [0,d,u,waived])
                rows.append([category,*[f'{x:,}' if x else '—' for x in vals]])
            return table(rows)
        mit=('<h1>MIT Arts, Commerce &amp; Science College, Alandi</h1>'
             '<h2>First Year Fees Structure for the Academic Year 2026-2027 (Autonomous College)</h2>'
             '<p>UG AICTE Programs (BCA, BBA, BBA IB) All Programs UG Programs PG Programs</p>'+
             ''.join(f'<p>{title} 🎓 Maharashtra State Candidate ₹ {local:,} Other than Maharashtra State Candidate ₹ {other:,}</p>' for _,title,local,other in m.MIT_GENERAL)+
             '<h2>Fees Structure AICTE Courses 2026-27</h2><h3>B.C.A.</h3>'+aicte(m.MIT_AI[0][1:])+
             '<h3>B.B.A. | B.B.A. (International Business)</h3>'+aicte(m.MIT_AI[1][1:])+
             '<h2>Important Notes</h2><p>First Year for the Academic Year 2026–27; subsequently approved by the Scholarship Department; less than Rs. 8.00 Lakh; Non-Creamy Layer Certificate valid up to 31st March 2027; Maharashtra State (MS) Candidates – Rs. 650/-; Other than Maharashtra State (OMS) Candidates – Rs. 1,150/-</p><footer>AI Assistant</footer>')
        heading='DHEMPE COLLEGE OF ARTS & SCIENCE (AUTONOMOUS)\n'
        ba=heading+'''Schedule of College Fees 2026-2027
FYBA FYBA SYBA SYBA TYBA TYBA
General Psycho General Psycho General Psycho
Tution Fees  2,000.00  2,000.00  2,000.00  2,000.00  2,000.00  2,000.00
Total Fees  8,660.00  9,160.00  7,645.00  8,145.00  7,395.00  7,895.00
semester examination fees separate.
'''
        bsc=heading+'''Schedule of College Fees 2026-27
FYBSc FYBSc FYBSc SYBSc SYBSc SYBSc TYBSc TYBSc TYBSc
General Maths Comp.Sc. General Maths Comp. Sc. General Maths Comp. Sc.
Tution Fees  2,000.00 2,000.00 3,000.00 2,000.00 2,000.00 3,000.00 2,000.00 2,000.00 3,000.00
Total Fees  9,700.00 9,700.00 11,530.00 8,595.00 8,595.00 10,425.00 8,345.00 8,345.00 10,175.00
semester examination fees separate.
'''
        biotech=heading+'''B.Sc. BIOTECHNOLOGY(Self Financing)
Academic Year 2026-2027
Particulars F.Y.B.Sc. S.Y.B.Sc. T.Y.B.Sc.
*Tuition Fees Rs. 64,549.00 Rs. 63,538.00 Rs. 64,192.00
Total Fees Amount Rs. 73,579.00 Rs. 71,713.00 Rs. 72,867.00
C.M. Deposit Rs. 70.00 Rs. 70.00 Rs. 70.00
Library Deposit Rs. 70.00 Rs. 70.00 Rs. 70.00
Laboratory Deposit Rs. 100.00 Rs. 500.00 Rs. 1,000.00
Total Amount Rs. 73,819.00 Rs. 72,353.00 Rs. 74,007.00
Other Charges* Rs. 1,150.00 Rs. 1,150.00 Rs. 1,150.00
Grand Total Amount Rs. 74,969.00 Rs. 73,503.00 Rs. 75,157.00
semester examination fees separate; deposits are refundable
'''
        script="import {WEST_COAST_FEE_ADMISSIONS as d} from './institutions/west-coast-fees-2027.mjs'; console.log(JSON.stringify(d));"
        data=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=Path(__file__).resolve().parents[1]))
        sources=(('mit','mitacsc-2026-',m.MIT_ACSC,lambda x:m.mit_amounts(x.encode()),mit,'75,000','76,000'),
                 ('dhempe-ba','dhempe-2026-',m.DHEMPE_BA+'#page=1',lambda x:m.dhempe_table(x,'dhempe-ba'),ba,'8,660.00','8,660.01'),
                 ('dhempe-bsc','dhempe-2026-',m.DHEMPE_BSC+'#page=1',lambda x:m.dhempe_table(x,'dhempe-bsc'),bsc,'9,700.00','9,800.00'),
                 ('dhempe-biotech','dhempe-2026-',m.DHEMPE_BIOTECH+'#page=1',lambda x:m.dhempe_table(x,'dhempe-biotech'),biotech,'64,549.00','64,550.00'))
        count=0
        for kind,prefix,source,parse,fixture,old,new in sources:
            result=parse(fixture)
            self.assertEqual(m.compare_west(result,kind,prefix,'fixture')['status'],'unchanged')
            published={r['id'][len(prefix):]:r['components'] for r in data if r['id'].startswith(prefix) and r['source']==source}
            self.assertEqual(result,published)
            count+=len(result)
            if kind=='dhempe-ba':
                with self.assertRaises(m.InvalidSource): parse(fixture.replace(old,new,1))
            else:
                self.assertEqual(m.compare_west(parse(fixture.replace(old,new,1)),kind,prefix,'fixture')['status'],'drift-review')
            for bad in (fixture.replace('2026-2027','2027-2028').replace('2026-27','2027-28'),fixture.replace('Fee','Unknown Fee')):
                with self.assertRaises(m.InvalidSource): parse(bad)
        self.assertEqual(count,22)
        for bad in (mit.replace('B.C.A.','other course'),mit.replace('49,864','49,999',1),
                    mit.replace('31st March 2027','31st March 2028'),mit.replace('TFWS','OTHER',1),
                    mit.replace('Maharashtra State Candidate','Unknown State Candidate',1)):
            with self.assertRaises(m.InvalidSource): m.mit_amounts(bad.encode())
        for bad in (biotech.replace('74,969.00','74,999.00'),biotech.replace('deposits are refundable','deposits are not refundable'),
                    biotech.replace('F.Y.B.Sc.','Different programme')):
            with self.assertRaises(m.InvalidSource): m.dhempe_table(bad,'dhempe-biotech')
        with self.assertRaises(m.InvalidSource): m.dhempe_pdf_text(b'<html>not a PDF</html>')

    def test_sjcc_all_ten_programme_fee_pages(self):
        def table(rows):
            return '<table>'+''.join('<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in r)+'</tr>' for r in rows)+'</table>'
        script="import {WEST_COAST_FEE_ADMISSIONS as d} from './institutions/west-coast-fees-2027.mjs'; console.log(JSON.stringify(d));"
        data=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=Path(__file__).resolve().parents[1]))
        published={r['id']:r for r in data if r['id'].startswith('sjcc-2027-')}
        responses={}
        for slug,path,title,*fees in m.SJCC_ROWS:
            registration=': ₹5,000 (non-refundable)' if slug.startswith('bba') else ' (Non-Refundable): Rs. 5,000'
            fixture=('<h1>'+html.escape(title)+'</h1><p>St. Joseph\'s College of Commerce (Autonomous)</p><h2>Fee Structure</h2>'
                     '<p>Admission Registration fee'+registration+'</p>'+
                     table([m.SJCC_HEADER,['1st year (2027–28)',*[f'{x:,}' for x in fees]],
                            ['2nd year (2028–29, approx.)',1,1,1,1],['3rd year (2029–30, approx.)',1,1,1,1]])+
                     '<h2>Additional Fees (if applicable)</h2>'+table([['Particulars','Amount (Rs.)'],
                     ['Two-wheeler parking (per annum)','6,500'],['Additional English / second language (per annum)','12,000'],
                     *m.SJCC_EXTRA.get(slug,())])+'<h2>Application Procedure</h2>')
            raw=fixture.encode();source=m.SJCC_BASE+path
            responses[source]=raw
            result=m.sjcc_amounts(raw,slug,title)
            self.assertEqual(result,published['sjcc-2027-'+slug]['components'])
            self.assertEqual(source,published['sjcc-2027-'+slug]['source'])
            self.assertEqual(m.compare_curated_html(result,m.sjcc_values(5000,*fees),'sjcc-2027-'+slug,'fixture','2027-28')['status'],'unchanged')
            drift=m.sjcc_amounts(fixture.replace(f'{fees[0]:,}',f'{fees[0]+100:,}',1).encode(),slug,title)
            self.assertEqual(drift['programmeFee'],fees[0]+100)
            self.assertEqual(drift['firstYearAcademic'],fees[0]+5100)
            for bad in (fixture.replace('2027–28','2028–29'),fixture.replace('Karnataka PU Board','Unknown'),
                        fixture.replace(html.escape(title),'Other programme',1),fixture.replace('Non-Refundable','Refundable').replace('non-refundable','refundable'),
                        fixture.replace('6,500','6,600',1)):
                with self.assertRaises(m.InvalidSource): m.sjcc_amounts(bad.encode(),slug,title)
            if slug in m.SJCC_EXTRA:
                label,value=m.SJCC_EXTRA[slug][0]
                with self.assertRaises(m.InvalidSource):
                    m.sjcc_amounts(fixture.replace(html.escape(value),'Unknown',1).encode(),slug,title)
        self.assertEqual(len(published),10)
        self.assertTrue(all(x['status']=='unchanged' for x in m.review_sjcc(responses.__getitem__).values()))
        del responses[m.SJCC_BASE+m.SJCC_ROWS[0][1]]
        report=m.review_sjcc(responses.__getitem__)
        self.assertEqual(report['sjcc-2027-bcom-fees']['status'],'validation-failed')
        self.assertEqual(sum(x['status']=='unchanged' for x in report.values()),9)

    def test_shoolini_148_published_fee_rows_and_scope(self):
        script = "import {NORTHERN_FEE_ADMISSIONS as d} from './institutions/northern-fees-2027.mjs'; console.log(JSON.stringify(d));"
        data = json.loads(subprocess.check_output(['node','--input-type=module','-e',script], cwd=Path(__file__).resolve().parents[1]))
        published = {r['id']:r for r in data if r['id'].startswith('shoolini-2027-')}
        baseline = m.shoolini_baseline()
        self.assertEqual(len(published), 148)
        rows = [*m.SHOOLINI_HEADER, *[(*key, *fees) for key, fees in baseline.items()],
                (*m.SHOOLINI_DUPLICATE, *baseline[m.SHOOLINI_DUPLICATE]), (*m.SHOOLINI_EXCLUDED, 522500, 522500)]
        def page(rows):
            table = '<table>' + ''.join('<tr>' + ''.join('<td>'+html.escape(str(x))+'</td>' for x in row)+'</tr>' for row in rows) + '</table>'
            return ('<title>Fees Structure | Shoolini University</title><h2>Fee Structure for Academic Year 2027 - 28*</h2>' + table +
                    '<p>* Fee charged as per HP Government or lower</p><p>*There is 5% annual escalation in the tuition fee</p>'
                    '<p>*One time 10,000 academic security (refundable after degree completion)</p><h5>Admissions Open: 2027</h5>')
        fixture = page(rows)
        result = m.shoolini_amounts(fixture.encode())
        actual = m.compare_shoolini(result)
        self.assertEqual(actual['status'], 'unchanged')
        self.assertEqual(actual['observedRows'], 148)
        self.assertEqual(set(actual['publishedIds']), set(published))
        import re
        for (_, name), fee in baseline.items():
            id = 'shoolini-2027-' + re.sub(r'[^a-z0-9]+', '-',name.lower()).strip('-')
            self.assertEqual(m.shoolini_values(*fee, m.SHOOLINI_SECURITY), published[id]['components'])
            self.assertEqual(published[id]['source'], m.SHOOLINI)
        revised = m.compare_shoolini(m.shoolini_amounts(fixture.replace('<td>70500</td>','<td>71500</td>',1).encode()))
        self.assertEqual(revised['status'], 'drift-review')
        self.assertTrue(any(d['field']=='hpJkSemesterFee' and d['after']==71500 for d in revised['changed']))
        changed = m.compare_shoolini(m.shoolini_amounts(fixture.replace('5% annual','6% annual').replace('10,000 academic','11,000 academic').encode()))
        self.assertEqual(changed['status'],'drift-review')
        self.assertTrue(any(d['field']=='annualEscalationPercent' and d['after']==6 for d in changed['changed']))
        self.assertTrue(any(d['field']=='refundableAcademicSecurity' and d['after']==11000 for d in changed['changed']))
        added = m.compare_shoolini(m.shoolini_amounts(page([*rows,('UG','New test programme',10000,12000)]).encode()))
        self.assertEqual(added['status'],'drift-review')
        self.assertEqual(added['addedProgrammes'][0]['programme'],'New test programme')
        removed = m.compare_shoolini(m.shoolini_amounts(page(rows[:3]+rows[4:]).encode()))
        self.assertEqual(removed['status'],'drift-review')
        self.assertEqual(removed['removedProgrammes'][0]['programme'],'B Com (Hons)')
        for bad in (fixture.replace('2027 - 28','2028 - 29'), fixture.replace('NON-HP','UNKNOWN'),
                    fixture.replace('refundable after degree completion','non-refundable'),
                    page(rows[:50]), page(rows[:-2]+[(*m.SHOOLINI_DUPLICATE, 79000,85000),rows[-1]]),
                    page(rows+[('UG','B Com (Hons)',70000,83000)]),
                    fixture.replace('Fees Structure | Shoolini University','Example University')):
            with self.assertRaises(m.InvalidSource):
                m.shoolini_amounts(bad.encode())

    def test_cu_cse_published_fee_scope_and_drift(self):
        script = "import {NORTHERN_FEE_ADMISSIONS as d} from './institutions/northern-fees-2027.mjs'; console.log(JSON.stringify(d));"
        data = json.loads(subprocess.check_output(['node','--input-type=module','-e',script], cwd=Path(__file__).resolve().parents[1]))
        row = next(r for r in data if r['id']=='cuchd-2027-be-cse')
        self.assertEqual(row['source'],m.CU_CSE)
        self.assertEqual(row['components'],m.CU_CSE_BASELINE)
        rows = [m.CU_CSE_HEADER,['Semester Fee','165000/- INR','4.0 Years'],m.CU_CSE_EXTRA_HEADER,
                ['Examination Fee','2500/- INR'],['Security','2000/- INR'],['Uniform Fee','2500/- INR']]
        fixture = ('<title>Top and Best CSE Engineering College in Punjab, India - Chandigarh University CSE Engineering Admissions 2027 </title>'
                   '<h2>Chandigarh University Computer Science &amp; Engineering Eligibility &amp; Fee Details</h2><p>Example course prerequisites</p><table>'+
                   ''.join('<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in r)+'</tr>' for r in rows)+
                   '</table><h2>Computer Science &amp; Engineering Scholarships</h2>')
        observed=m.cu_cse_amounts(fixture.encode())
        self.assertEqual(observed,row['components'])
        changed=m.cu_cse_amounts(fixture.replace('165000/-','166000/-').encode())
        self.assertEqual(changed['annualProgrammeFee'],332000)
        self.assertEqual(m.compare_curated_html(changed,m.CU_CSE_BASELINE,row['id'],'fixture','2027-28')['status'],'drift-review')
        for bad in (fixture.replace('Admissions 2027','Admissions 2028'),fixture.replace('4.0 Years','3.0 Years'),
                    fixture.replace('Semester Fee','Annual Fee'),fixture.replace('Security','Refundable security'), fixture.replace('165000/-','0/-')):
            with self.assertRaises(m.InvalidSource):
                m.cu_cse_amounts(bad.encode())

    @staticmethod
    def cu_page_fixture(code, title, version='2.72', prefix='https://www.cuchd.in/'):
        return (f'<h2>Chandigarh University {html.escape(title)} Eligibility &amp; Fee Details</h2>'
                f'<p>CUCET 2027</p><div class="program-fee"><script>setTimeout(function () {{ '
                f"var PCode = '{code}'; GetRegularProgramDetails(PCode, 'program-fee');"
                f" }}, 500);</script></div>"
                f'<script src="{prefix}assets/js/programdetails2.0.js?v={version}"></script>').encode()

    @staticmethod
    def cu_details_fixture(fee, duration, uniform=2850):
        rows = [m.CU_CSE_HEADER, ['Semester Fee', f'{fee}/- INR', f'{duration}.0 Years'],
                m.CU_CSE_EXTRA_HEADER, ['Examination Fee','2500/- INR'],
                ['Security','2000/- INR'], ['Uniform Fee',f'{uniform}/- INR']]
        fragment = '<form id="ctl00"><div class="program_details"><p>Example eligibility</p><table>' + ''.join(
            '<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in r)+'</tr>' for r in rows
        ) + '</table></div></form>'
        return json.dumps({'d':fragment}).encode()

    def test_jnc_current_table_all_rows_exacts_and_drift(self):
        fixture = '<h1>Jyoti Nivas College Autonomous</h1>'
        offset=0
        for heading,count in m.JNC_GROUPS:
            fixture+='<h3>Fees Structure for the year 2027–28</h3><h4>'+html.escape(heading)+'</h4><table>'
            for row in [m.JNC_HEADER,*[[label,*fees] for _,label,*fees in m.JNC_ROWS[offset:offset+count]]]:
                fixture+='<tr>'+''.join('<td>'+html.escape(str(x))+'</td>' for x in row)+'</tr>'
            fixture+='</table>'
            offset+=count
        raw=fixture.encode()
        observed=m.jnc_amounts(raw)
        report=m.compare_jnc(observed)
        self.assertEqual(report['status'],'unchanged')
        self.assertEqual(report['observedRows'],32)
        script="import {REGIONAL_FEE_ADMISSIONS as d} from './institutions/regional-fees-2027.mjs'; console.log(JSON.stringify(d.filter(r=>r.id.startsWith('jnc-bengaluru-2027-'))));"
        data=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=Path(__file__).resolve().parents[1]))
        self.assertEqual(len(data),32)
        for row in data:
            self.assertEqual(row['components'],observed[row['id'].removeprefix('jnc-bengaluru-2027-')])
            self.assertEqual(row['amount'],row['components']['firstYearAcademic'])
        changed=m.compare_jnc(m.jnc_amounts(raw.replace(b'102840',b'102841',1)))
        self.assertEqual(changed['status'],'drift-review')
        self.assertEqual(changed['changed'],[{'programme':'bvoc-banking','field':'karnatakaPuFirstYearAcademic','before':102840,'after':102841}])
        for invalid in (fixture.replace('2027–28','2028–29',1),fixture.replace('I Degree – ARTS','PG Degree – ARTS',1),
                        fixture.replace('FOREIGN STUDENTS','FOREIGN OTHER',1),fixture.replace('B.COM [TM]','Unrelated',1),
                        fixture.replace('102840','0',1),fixture+fixture):
            with self.assertRaises(m.InvalidSource):
                m.jnc_amounts(invalid.encode())

    def test_cu_dynamic_all_28_match_published_rows(self):
        script = "import {NORTHERN_FEE_ADMISSIONS as d} from './institutions/northern-fees-2027.mjs'; console.log(JSON.stringify(d));"
        data = json.loads(subprocess.check_output(['node','--input-type=module','-e',script], cwd=Path(__file__).resolve().parents[1]))
        data = {r['id']:r for r in data}
        pages, details = {}, {}
        self.assertEqual(len(m.CU_DYNAMIC_ROWS),28)
        for slug,path,code,title,fee,duration,extras in m.CU_DYNAMIC_ROWS:
            source=m.CU_BASE+path
            version='2.71' if code in ('BP201','BL201') else '2.72'
            prefix='../' if code in ('BB201','BP201','BL201','HM205','HM207') else m.CU_BASE
            pages[source]=self.cu_page_fixture(code,title,version,prefix)
            details[code]=self.cu_details_fixture(fee,duration,m.CU_UNIFORM_FEES.get(code,2850))
            row=data['cuchd-2027-'+slug]
            self.assertEqual(row['source'],source)
            self.assertEqual(row['amount'],fee*2)
            self.assertEqual(row['components'],m.cu_dynamic_values(details[code],duration,extras))
        report=m.review_cu_dynamic(pages.__getitem__, lambda code,source:details[code])
        self.assertEqual(len(report),28)
        self.assertTrue(all(row['status']=='unchanged' and row['publishedIds'][0] in data for row in report.values()))
        details['BC203']=self.cu_details_fixture(65500,4)
        report=m.review_cu_dynamic(pages.__getitem__, lambda code,source:details[code])
        self.assertEqual(report['cuchd-2027-bsc-cs-fees']['status'],'drift-review')
        self.assertEqual(report['cuchd-2027-bsc-cs-fees']['observed']['annualProgrammeFee'],131000)
        self.assertEqual(sum(row['status']=='unchanged' for row in report.values()),27)

    def test_cu_dynamic_wrong_scope_fails_before_request(self):
        slug,path,code,title,fee,duration,extras=m.CU_DYNAMIC_ROWS[0]
        page=self.cu_page_fixture(code,title)
        bad_pages=(page.replace(b'BC203',b'BC201'),page.replace(b'CUCET 2027',b'CUCET 2028'),
                   page.replace(b'2.72',b'9.99'),page.replace(b'https://www.cuchd.in/',b'https://example.org/'),
                   page+page,page.replace(b'Eligibility &amp; Fee Details',b'Scholarship Details'))
        for bad in bad_pages:
            with self.assertRaises(m.InvalidSource):
                m.cu_dynamic_page(bad,code,title)
        # The registry rejects arbitrary programme codes or a mismatched pair
        # before opening the public service.
        with patch.object(m,'build_opener') as opener:
            for bad_code,bad_source in [('BAD',m.CU_BASE+path),(code,m.CU_BASE+m.CU_DYNAMIC_ROWS[1][1]),
                                        (code,'https://example.org/other')]:
                with self.assertRaises(m.InvalidSource):
                    m.fetch_cu_detail(bad_code,bad_source)
            opener.assert_not_called()

    def test_cu_dynamic_bad_table_and_payload_fail_closed(self):
        raw=self.cu_details_fixture(64500,4)
        self.assertEqual(m.cu_dynamic_values(raw,4,True)['uniformFeeListed'],2850)
        self.assertEqual(set(m.cu_dynamic_values(raw,4,False)), {'semesterFee','annualProgrammeFee'})
        for bad in (raw.replace(b'Semester Fee',b'Annual Fee'),raw.replace(b'4.0 Years',b'3.0 Years'),
                    raw.replace(b'64500/-',b'0/-'),raw.replace(b'Security',b'Other charge'),
                    raw.replace(b'program_details',b'other_details'),b'{"d":"0"}',b'{"d":null}',b'{}'):
            with self.assertRaises(m.InvalidSource):
                m.cu_dynamic_values(bad,4,True)

    def test_cu_dynamic_failure_isolated_and_not_zero(self):
        pages = {}
        for slug,path,code,title,fee,duration,extras in m.CU_DYNAMIC_ROWS:
            pages[m.CU_BASE+path]=self.cu_page_fixture(code,title,'2.71' if code in ('BP201','BL201') else '2.72')
        def source_failure(code,source):
            if code=='BC203':
                raise TimeoutError('example upstream outage')
            row=next(r for r in m.CU_DYNAMIC_ROWS if r[2]==code)
            return self.cu_details_fixture(row[4],row[5],m.CU_UNIFORM_FEES.get(code,2850))
        report=m.review_cu_dynamic(pages.__getitem__, source_failure)
        failure=report['cuchd-2027-bsc-cs-fees']
        self.assertEqual(failure['status'],'unavailable')
        self.assertNotIn('observed',failure)
        self.assertEqual(sum(row['status']=='unchanged' for row in report.values()),27)

    def test_cu_public_request_only_fixed_lookup_and_bounded_response(self):
        slug,path,code,title,fee,duration,extras=m.CU_DYNAMIC_ROWS[0]
        source=m.CU_BASE+path
        raw=self.cu_details_fixture(fee,duration)
        with patch.object(m,'build_opener') as factory:
            opener=factory.return_value
            response=opener.open.return_value.__enter__.return_value
            response.status=200
            response.headers={'Content-Type':'application/json; charset=utf-8'}
            response.read.return_value=raw
            self.assertEqual(m.fetch_cu_detail(code,source), raw)
            request=opener.open.call_args.args[0]
            self.assertEqual(request.full_url,m.CU_DETAIL_ENDPOINT)
            self.assertEqual(request.get_method(),'POST')
            self.assertEqual(json.loads(request.data),{'ProgramCode':code})
            self.assertEqual(request.get_header('Referer'),source)
            self.assertIsNone(request.get_header('Authorization'))
            response.read.assert_called_once_with(1024*1024+1)
            response.headers={'Content-Type':'text/html'}
            with self.assertRaises(m.InvalidSource):
                m.fetch_cu_detail(code,source)
            response.headers={'Content-Type':'application/json'}
            response.read.return_value=b'x'*(1024*1024+1)
            with self.assertRaises(m.InvalidSource):
                m.fetch_cu_detail(code,source)

    def test_fixed_registry_rejects_other_url_before_network(self):
        with self.assertRaises(m.InvalidSource):
            m.fetch_source('https://example.org/foo')


if __name__ == '__main__':
    unittest.main()








