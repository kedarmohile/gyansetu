import hashlib
import html
from datetime import date
import importlib.util
import json
import tempfile
import subprocess
import unittest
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
            self.assertEqual([x['status'] for x in report['sources'].values()], ['unavailable'] * 8)
            self.assertFalse((path / 'fra-candidate.json').exists())
            self.assertTrue((path / 'report.json').exists())

    def test_success_artifact_via_realistic_250_row_fixture(self):
        before_rows = m.parse_fra_html(rows_html([row(n, f'EN{n:04}') for n in range(1, 251)]))
        after_rows = rows_html([row(n, f'EN{n:04}') for n in range(1, 252)])
        pdf = b'%PDF-1.4\nvalid\n%%EOF\n'
        responses = {m.FRA_SNAPSHOT: json.dumps(baseline(before_rows)).encode(), m.FRA: after_rows, m.COMEDK_SNAPSHOT: comedk(pdf), m.COMEDK: pdf, m.IMU: fixture_pdf(), m.IMU_REVISED: fixture_pdf(), m.NALSAR: fixture_pdf(NALSAR_PAGE, 1), m.NALSAR_COPY: NALSAR_FAQ.encode(), **health_responses()}
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            result = m.run(path, responses.__getitem__)
            artifact = json.loads((path / 'fra-candidate.json').read_text())
            self.assertEqual(result['sources']['fra-engineering']['addedCodes'], ['EN0251'])
            self.assertEqual(len(artifact['rows']), 251)
            self.assertEqual(result['sources']['comedk-round1-pdf']['status'], 'unchanged')
            self.assertEqual(result['sources']['imu-campus-fees']['status'], 'unchanged')
            self.assertEqual(result['sources']['nalsar-ba-llb-fees']['status'], 'unchanged')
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

    def test_fixed_registry_rejects_other_url_before_network(self):
        with self.assertRaises(m.InvalidSource):
            m.fetch_source('https://example.org/foo')


if __name__ == '__main__':
    unittest.main()

