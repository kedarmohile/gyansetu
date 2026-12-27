import hashlib
import importlib.util
import json
import tempfile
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
            self.assertEqual([x['status'] for x in report['sources'].values()], ['unavailable', 'unavailable'])
            self.assertFalse((path / 'fra-candidate.json').exists())
            self.assertTrue((path / 'report.json').exists())

    def test_success_artifact_via_realistic_250_row_fixture(self):
        before_rows = m.parse_fra_html(rows_html([row(n, f'EN{n:04}') for n in range(1, 251)]))
        after_rows = rows_html([row(n, f'EN{n:04}') for n in range(1, 252)])
        pdf = b'%PDF-1.4\nvalid\n%%EOF\n'
        responses = {m.FRA_SNAPSHOT: json.dumps(baseline(before_rows)).encode(), m.FRA: after_rows, m.COMEDK_SNAPSHOT: comedk(pdf), m.COMEDK: pdf}
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            result = m.run(path, responses.__getitem__)
            artifact = json.loads((path / 'fra-candidate.json').read_text())
            self.assertEqual(result['sources']['fra-engineering']['addedCodes'], ['EN0251'])
            self.assertEqual(len(artifact['rows']), 251)
            self.assertEqual(result['sources']['comedk-round1-pdf']['status'], 'unchanged')
            self.assertEqual(artifact['source'], m.FRA)
            self.assertEqual(artifact['academicYear'], m.YEAR)

    def test_fixed_registry_rejects_other_url_before_network(self):
        with self.assertRaises(m.InvalidSource):
            m.fetch_source('https://example.org/foo')


if __name__ == '__main__':
    unittest.main()
