#!/usr/bin/env python3
"""Read-only official fee drift checks. Candidates are review artifacts, never published."""
import argparse
import hashlib
import json
import re
import sys
import unicodedata
from datetime import date, datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

FRA = 'https://ay26-27.mahafraportal.org/ssi_prp_25/admin/reports/ajax/get_report_ajax.php?district=all&institute=&sub_type=ENGG&type=HT'
COMEDK = 'https://comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf'
FRA_SNAPSHOT = 'https://raw.githubusercontent.com/kedarmohile/gyansetu/fee-evidence-data/fra-fees.json'
COMEDK_SNAPSHOT = 'https://raw.githubusercontent.com/kedarmohile/gyansetu/comedk-fee-data/comedk-fees.json'
YEAR = '2026-27'
URLS = {FRA, COMEDK, FRA_SNAPSHOT, COMEDK_SNAPSHOT}
COMEDK_ALIASES = {COMEDK.replace('https://comedk.org/', f'https://{host}/') for host in ('comedk.org', 'www.comedk.org', 'mail.comedk.org')}
SIZE_LIMIT = 12 * 1024 * 1024
FIELDS = ('institution', 'district', 'route', 'meeting', 'tuition', 'other', 'amount')
HEADER = ('srno', 'instid', 'instname', 'district', 'stream', 'status', 'dateofmeeting', 'tuitionfee', 'developmentfee', 'totalfee')


class InvalidSource(ValueError):
    pass


class KnownRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if req.full_url not in COMEDK_ALIASES or newurl not in COMEDK_ALIASES:
            raise InvalidSource('unexpected redirect')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_source(url):
    if url not in URLS:
        raise InvalidSource('source is not in the fixed registry')
    request = Request(url, headers={'User-Agent': 'GyanSetu/1.0 public fee review', 'Accept': '*/*'})
    with build_opener(KnownRedirect()).open(request, timeout=25) as response:
        if response.status != 200:
            raise InvalidSource('unexpected response status')
        if response.headers.get('Content-Encoding', 'identity').lower() != 'identity':
            raise InvalidSource('unexpected content encoding')
        raw = response.read(SIZE_LIMIT + 1)
        if not raw or len(raw) > SIZE_LIMIT:
            raise InvalidSource('empty response or response exceeds size limit')
        return raw


def clean(value):
    return ' '.join(unicodedata.normalize('NFKC', value).split())


def norm_header(value):
    return re.sub('[^a-z]', '', value.lower())


class FeeTable(HTMLParser):
    """Extract only table cells. Nothing in downloaded HTML is executed."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows, self.visible = [], []
        self.row = self.cell = None
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'):
            self.hidden += 1
        if self.hidden:
            return
        if tag == 'tr':
            self.row, self.cell = [], None
        elif tag in ('td', 'th') and self.row is not None:
            if self.cell is not None:
                raise InvalidSource('nested or unclosed fee table cell')
            self.cell = []
        elif tag == 'br' and self.cell is not None:
            self.cell.append(' ')

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.hidden = max(0, self.hidden - 1)
        if self.hidden:
            return
        if tag in ('td', 'th') and self.cell is not None:
            self.row.append(clean(''.join(self.cell)))
            self.cell = None
        elif tag == 'tr' and self.row is not None:
            if self.cell is not None:
                raise InvalidSource('incomplete fee table row')
            self.rows.append(self.row)
            self.row = None

    def handle_data(self, data):
        if not self.hidden:
            self.visible.append(data)
            if self.cell is not None:
                self.cell.append(data)


def parse_number(value):
    if not re.fullmatch(r'(?:\d+|\d{1,3}(?:,\d{2,3})+)', value):
        raise InvalidSource('invalid INR amount')
    number = int(value.replace(',', ''))
    if not 0 <= number <= 10_000_000:
        raise InvalidSource('INR amount outside supported range')
    return number


def validate_row(row):
    if not re.fullmatch('[A-Z]{2}[A-Z0-9]{2,10}', row.get('code', '')) or row.get('id') != 'fra26-' + row['code'].lower():
        raise InvalidSource('unexpected institution code')
    if row.get('source') != FRA or row.get('year') != YEAR or row.get('state') != 'Maharashtra':
        raise InvalidSource('row source/cycle mismatch')
    if not all(isinstance(row.get(k), str) and 0 < len(row[k]) < 300 for k in ('institution', 'district', 'program', 'route')):
        raise InvalidSource('missing or invalid institution metadata')
    if row['route'] not in ('Maharashtra FRA — Approved', 'Maharashtra FRA — No Upward Revision'):
        raise InvalidSource('unknown approval status')
    try:
        if date.fromisoformat(row['meeting']).isoformat() != row['meeting']:
            raise ValueError()
    except (ValueError, KeyError):
        raise InvalidSource('invalid meeting date') from None
    amount, tuition, other = row.get('amount'), row.get('tuition'), row.get('other')
    if type(amount) is not int or not 0 < amount <= 10_000_000:
        raise InvalidSource('invalid total fee')
    if not ((tuition is None and other is None) or (type(tuition) is int and type(other) is int and tuition >= 0 and other >= 0 and tuition + other == amount)):
        raise InvalidSource('fee sum mismatch')
    return row


def index_rows(rows, minimum=250):
    if not isinstance(rows, list) or not minimum <= len(rows) <= 3000:
        raise InvalidSource('row count outside supported range')
    out = {}
    for row in rows:
        validate_row(row)
        if row['code'] in out:
            raise InvalidSource('duplicate institution code')
        out[row['code']] = row
    return out


def parse_fra_report(raw, minimum=250):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    if not re.search(r'Academic\s+Year\s+2026\s*[-–]\s*27\b', clean(' '.join(parser.visible)), re.I):
        raise InvalidSource('academic year heading not confirmed')
    headers = [i for i, row in enumerate(parser.rows) if tuple(map(norm_header, row)) == HEADER]
    if len(headers) != 1:
        raise InvalidSource('expected fee table header not found exactly once')
    rows, excluded, seen = [], [], set()
    serial = 0
    for cells in parser.rows[headers[0] + 1:]:
        if not cells or not re.fullmatch(r'\d+', cells[0]):
            if len(cells) == 10:
                raise InvalidSource('unexpected fee row format')
            continue
        if len(cells) != 10 or int(cells[0]) != serial + 1:
            raise InvalidSource('fee table serial or shape mismatch')
        serial += 1
        _, code, name, district, stream, status, meeting, tuition, other, amount = cells
        if not re.fullmatch('[A-Z]{2}[A-Z0-9]{2,10}', code) or code in seen:
            raise InvalidSource('invalid or duplicate source institution code')
        seen.add(code)
        if stream != 'ENGG':
            raise InvalidSource('non-engineering record in engineering schedule')
        try:
            valid_meeting = datetime.strptime(meeting, '%d-%m-%Y').date().isoformat()
        except ValueError:
            raise InvalidSource('invalid source meeting date') from None
        t, o, total = map(parse_number, (tuition, other, amount))
        if t == o == 0 and total > 0:  # published total without component breakdown
            t = o = None
        if status == 'Interim Order of High Court':
            # The regulator marks these as interim, not approved fee rows. The
            # previous publisher also excluded them; report for manual follow-up.
            excluded.append({'code': code, 'status': status, 'meeting': valid_meeting})
            continue
        rows.append(validate_row({'id': 'fra26-' + code.lower(), 'code': code, 'institution': name, 'district': district,
            'state': 'Maharashtra', 'program': 'Engineering stream (FRA institution level; confirm specific course)',
            'year': YEAR, 'route': 'Maharashtra FRA — ' + status, 'meeting': valid_meeting,
            'tuition': t, 'other': o, 'amount': total, 'source': FRA, 'kind': 'approved tuition + development fee (or published total)'}))
    index_rows(rows, minimum)
    return {'rows': rows, 'excludedByStatus': excluded, 'sourceRows': serial}


def parse_fra_html(raw, minimum=250):
    return parse_fra_report(raw, minimum)['rows']


def parse_fra_snapshot(raw, minimum=250):
    snapshot = json.loads(raw)
    if snapshot.get('schema') != 1 or snapshot.get('academicYear') != YEAR or snapshot.get('source') != FRA:
        raise InvalidSource('baseline metadata mismatch')
    date.fromisoformat(snapshot['observed'])
    index_rows(snapshot.get('rows'), minimum)
    return snapshot


def named(row):
    # Preserve known invalid provider name (e.g., a numeric placeholder) in report,
    # but never put it in a review candidate consumed by the public application.
    return any(c.isalpha() for c in row['institution'])


def compare_fra(baseline, current_rows, minimum=250):
    old, new = index_rows(baseline['rows'], minimum), index_rows(current_rows, minimum)
    added, removed = sorted(new.keys() - old.keys()), sorted(old.keys() - new.keys())
    changed = []
    for code in sorted(old.keys() & new.keys()):
        fields = {k: {'before': old[code][k], 'after': new[code][k]} for k in FIELDS
                  if (clean(old[code][k]) if isinstance(old[code][k], str) else old[code][k]) != (clean(new[code][k]) if isinstance(new[code][k], str) else new[code][k])}
        if fields:
            changed.append({'code': code, 'fields': fields})
    quarantine = sorted(code for code, row in new.items() if not named(row))
    candidate = [row for row in current_rows if named(row)]
    index_rows(candidate, minimum)
    return {'status': 'drift-review' if added or removed or changed else 'unchanged', 'baselineRows': len(old), 'observedRows': len(new),
            'candidateRows': len(candidate), 'baselineObserved': baseline['observed'], 'addedCodes': added, 'removedCodes': removed,
            'changed': changed, 'quarantinedCodes': quarantine}, candidate


def compare_comedk(raw_snapshot, raw_pdf):
    snapshot = json.loads(raw_snapshot)
    digest = snapshot.get('inputSha256')
    rows = snapshot.get('records')
    if snapshot.get('schema') != 1 or snapshot.get('source') != COMEDK or snapshot.get('academicYear') != YEAR or snapshot.get('noticeDate') != '2026-07-14' or snapshot.get('inputType') != 'pdf' or not isinstance(digest, str) or not re.fullmatch('[0-9a-f]{64}', digest) or not isinstance(rows, list) or snapshot.get('rowCount') != len(rows) or not 500 <= len(rows) <= 3000:
        raise InvalidSource('COMEDK baseline metadata mismatch')
    if not raw_pdf.startswith(b'%PDF-') or b'%%EOF' not in raw_pdf[-2048:]:
        raise InvalidSource('expected a complete PDF')
    actual = hashlib.sha256(raw_pdf).hexdigest()
    return {'status': 'unchanged' if actual == digest else 'drift-review', 'baselineRows': len(rows),
            'baselineNoticeDate': snapshot['noticeDate'], 'baselineSha256': digest, 'observedSha256': actual,
            'scope': 'Same dated Round 1 PDF only; comparison does not detect new counselling rounds or validate present-day fees.'}


def safe_error(exc):
    # No upstream content or exception body is emitted as Markdown/log output.
    if isinstance(exc, HTTPError):
        return 'unavailable', f'HTTP {exc.code}'
    if isinstance(exc, (URLError, TimeoutError, OSError)):
        return 'unavailable', type(exc).__name__
    if isinstance(exc, InvalidSource):
        return 'validation-failed', str(exc)
    return 'validation-failed', type(exc).__name__


def run(output, getter=fetch_source):
    output.mkdir(parents=True, exist_ok=True)
    # A failed run must never leave a prior candidate appearing fresh.
    (output / 'fra-candidate.json').unlink(missing_ok=True)
    now = datetime.now(timezone.utc)
    report = {'observedAt': now.isoformat(), 'academicYear': YEAR, 'notes': [
        'Read-only comparison with live public endpoints; no production mutation or eligibility assurance.',
        'Candidate is staged for manual verification before publication; never an automatically approved current fee.',
        'Only the listed Maharashtra engineering schedule and dated COMEDK PDF are checked. Other streams and new-cycle source discovery remain unimplemented.'
    ], 'sources': {}}
    for id, source, snapshot in [('fra-engineering', FRA, FRA_SNAPSHOT), ('comedk-round1-pdf', COMEDK, COMEDK_SNAPSHOT)]:
        result = {'source': source, 'baseline': snapshot}
        try:
            before, raw = getter(snapshot), getter(source)
            if id == 'fra-engineering':
                current = parse_fra_report(raw)
                result_body, candidate = compare_fra(parse_fra_snapshot(before), current['rows'])
                result.update(result_body)
                result['sourceRows'] = current['sourceRows']
                result['excludedByStatus'] = current['excludedByStatus']
                if result['status'] == 'drift-review':
                    (output / 'fra-candidate.json').write_text(json.dumps({'schema': 1, 'academicYear': YEAR, 'observed': now.date().isoformat(), 'source': FRA, 'rows': candidate}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
                    result['candidateArtifact'] = 'fra-candidate.json'
            else:
                result.update(compare_comedk(before, raw))
        except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
            result['status'], result['reason'] = safe_error(exc)
        report['sources'][id] = result
    (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    lines = ['### Official fee source drift (read-only)', '', '| Source | Result | Baseline rows | Observed rows |', '|---|---|---:|---:|']
    for id, result in report['sources'].items():
        lines.append(f"| {id} | {result['status']} | {result.get('baselineRows', '—')} | {result.get('observedRows', '—')} |")
    fra = report['sources']['fra-engineering']
    if 'changed' in fra:
        lines += ['', f"FRA: {fra['sourceRows']} total source rows; {len(fra['excludedByStatus'])} excluded interim statuses. Approved schedule comparison: {len(fra['addedCodes'])} additions, {len(fra['removedCodes'])} removals, {len(fra['changed'])} revisions, {len(fra['quarantinedCodes'])} quarantined names. See artifact for codes, field differences, and any candidate."]
    lines += ['', *report['notes']]
    (output / 'summary.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    return report


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--output', type=Path, default=Path('fee-source-review'))
    args.add_argument('--strict', action='store_true', help='Exit nonzero for drift, unavailable or invalid sources after writing evidence.')
    opt = args.parse_args()
    report = run(opt.output)
    print((opt.output / 'summary.md').read_text(encoding='utf-8'))
    return int(opt.strict and any(r['status'] != 'unchanged' for r in report['sources'].values()))


if __name__ == '__main__':
    sys.exit(main())
