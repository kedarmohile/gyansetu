#!/usr/bin/env python3
"""Read-only official fee drift checks. Candidates are review artifacts, never published."""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import unicodedata
from datetime import date, datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

FRA = 'https://ay26-27.mahafraportal.org/ssi_prp_25/admin/reports/ajax/get_report_ajax.php?district=all&institute=&sub_type=ENGG&type=HT'
FRA_HEALTH_STREAMS = ('MBBS', 'BDS', 'BAMS', 'BHMS')
FRA_HEALTH_SOURCES = {stream: FRA.replace('sub_type=ENGG&type=HT', 'sub_type=' + stream + '&type=MEDIC')
                      for stream in FRA_HEALTH_STREAMS}
FRA_REPORTS = {'ENGG': FRA, **FRA_HEALTH_SOURCES}
FRA_HEALTH_BASELINE = Path(__file__).resolve().parents[1] / 'institutions/fra-health-2027.mjs'
# Fail closed on unexpected truncation. The threshold is deliberately below the
# full baseline so smaller changes produce a review candidate, not an outage.
HEALTH_MINIMUM = {'MBBS': 15, 'BDS': 18, 'BAMS': 75, 'BHMS': 42}
COMEDK = 'https://comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf'
FRA_SNAPSHOT = 'https://raw.githubusercontent.com/kedarmohile/gyansetu/fee-evidence-data/fra-fees.json'
COMEDK_SNAPSHOT = 'https://raw.githubusercontent.com/kedarmohile/gyansetu/comedk-fee-data/comedk-fees.json'
IMU = 'https://www.imu.edu.in/imunew/uploads/files/admissions/2026/Prospectus_2026-27_09022026.pdf'
IMU_REVISED = 'https://imu.edu.in/imunew/uploads/files/admissions/2026/Prospectus_2026-27_05032026.pdf'
NALSAR = 'https://nalsar.ac.in/wp-content/uploads/2026/04/3-Fee-Structure-B.A-LLB-Hons.pdf'
NALSAR_COPY = 'https://nalsar.ac.in/programmes/undergraduate-study-in-law/'
NLSIU = 'https://www.nls.ac.in/programme/ba-llb-hons/'
IGRUA = 'https://www.igrua.gov.in/approved-courses'
NLU_MEG = 'https://nlumeg.ac.in/content?q=fees-structure'
JECC = 'https://www.jecc.ac.in/Admission/Home/btech'
MAKAUT = 'https://makautwb.ac.in/page.php?id=220'
SP_PUNE = 'https://www.spcollegepune.ac.in/pdf/fees-structure-for-fy-ba--fy-bcom--fy-bsc--fy-bba--fy-bsc-computer-science--fy-b-1784817203609.pdf'
JNC = 'https://www.jyotinivas.org/fee-structure.php'
RAMAIAH = 'https://msrcasc.edu.in/ug-landing-page'
PAU = 'https://pau-apms.in/prospectus/fee_structure.pdf'
PAU_PROSPECTUS = 'https://pau-apms.in/prospectus/Prospectus2026.pdf'
# Official rolling scanned fee PDF retrieved on 2027-01-01. This hash
# attests only document bytes, never numeric fee validity or equivalence.
PAU_ROLLING_SHA256 = '4adbfe61315c0a1b8d9aa4fb8d2bb6ce119079bd5c9513d7ea9021d5e5f1b175'
GOA_XAVIER = 'https://xavierscollegegoa.ac.in/wp-content/uploads/2026/04/FYSYTY-Fees-2026-27-sxc.pdf'
JEDHE = 'https://www.jedhecollege.ac.in/Feesstructure.aspx'
MD_SHAH = 'https://www.mdshahmahilacollege.ac.in/userpanel/display_tab_content.aspx?ItemID=em&page=ii'
MIT_ACSC = 'https://mitacsc.ac.in/fees-structure.php'
DHEMPE_BASE = 'https://dhempecollege.edu.in/wp-content/uploads/2026/03/'
DHEMPE_BA = DHEMPE_BASE + 'Dhempe_FYBA_Fee-Structure1.pdf'
DHEMPE_BSC = DHEMPE_BASE + 'Dhempe_FYBSC_Fee-Structure-2026-27.pdf'
DHEMPE_BIOTECH = DHEMPE_BASE + 'Dhempe_-FYBIOTECH_Fee-Structure-2026-27.pdf'
SHOOLINI = 'https://shooliniuniversity.com/shoolini-university-fee-structure'
CU_CSE = 'https://cucet.cuchd.in/be-cse/'
SJCC_BASE='https://www.sjcc.edu.in/'
SJCC_ROWS=(
    ('bcom','bcom_admission_procedure.php','B.Com (Bachelor of Commerce)',110000,147000,265000,339000),
    ('bcom-logistics','bcom_admission_bpm.php','B.Com (Industry Integrated - Logistics and Supply Chain Management)',130000,167000,285000,359000),
    ('bcom-fintech','bcom-fintech.php','B.Com (FinTech)',160000,197000,315000,389000),
    ('bcom-ca','bcom_admission_ca.php','B.Com (Accounting and Taxation) — CA Integrated',155000,192000,310000,384000),
    ('bcom-strategic','bcom-strategicfinance.php','B.Com (Strategic Finance - US CMA Integrated)',210000,247000,365000,439000),
    ('bcom-analytics','bcom_admission_analytics.php','B.Com (Analytics)',210000,247000,365000,439000),
    ('bcom-international','bcom_admission_international.php','B.Com ( International Accounting & Finance - ACCA Integrated)',225000,262000,380000,454000),
    ('bba','bba_admission_procedure.php','BBA (Bachelor of Business Administration)',210000,247000,365000,439000),
    ('bba-professional','bba_admission_professional.php','BBA ( Finance & Accountancy - CIMA Integrated)',295000,332000,450000,524000),
    ('ba-media','ba_english_admission_procedure.php','BA (English, Psychology & Media Studies)',110000,147000,265000,339000),
)
SJCC_EXTRA={
    'bcom-ca': (('ICAI registration & CA Foundation exam fee','As per ICAI notification'),),
    'bcom-strategic': (('US-IMA registration, study materials & LMS access (approx., subject to change)','20,000'),
                       ('Payable towards MILES Education (approx., subject to change)','50,000')),
    'bcom-analytics': (('Analytics programme registration (approx.)','10,000'),),
    'bcom-international': (('ACCA registration (approx.)','2,500'),),
    'bba-professional': (('CIMA registration & exam fee (approx., subject to change)','90,000'),),
}
SJCC_HEADER=['Year','Karnataka PU Board','Other State/CBSE/ISC','International Boards/NRI','Foreign Nationals']


CU_DETAIL_ENDPOINT = 'https://www.cuchd.in/services.aspx/GetRegularProgramDetails'
# Fixed official programme page/code pairs; no supplied or discovered codes
# are allowed into the read-only public programme-details request.
CU_DYNAMIC_ROWS = (
    ('bsc-cs','computing/bsc-computer-science.php','BC203','B.Sc. Computer Science',64500,4,True),
    ('bcom','commerce/bachelor-of-commerce.php','CM201',"Bachelor's of Commerce",89900,4,True),
    ('bba','management/bachelor-of-business-administration.php','BB201','Business Management',93000,4,True),
    ('bca','computing/bachelor-of-computer-applications.php','BC201','BCA Course',87000,4,True),
    ('mca','computing/master-of-computer-applications.php','MC305','MCA',98000,2,True),
    ('bpharm','pharma-sciences/bachelor-of-pharmacy.php','BP201','Bachelor of Pharmacy',154900,4,True),
    ('llb','legal-studies/bachelor-of-law.php','BL301','Bachelor of Law',85000,3,True),
    ('ba-llb','legal-studies/ba-llb-integrated.php','BL201','BA + LLB (Hons) - Integrated',122000,5,True),
    ('travel','hotel-management-and-tourism/bsc-travel-and-tourism-management.php','HM205','B.Sc. Travel & Tourism Management',62500,4,True),
    ('airport','hotel-management-and-tourism/bsc-airline-and-airport-management.php','HM207','B.Sc. Airlines and Airport Management',69900,4,True),
    ('digital-film', 'animation-and-multimedia/bsc-digital-film-making.php', 'AN205', 'B.Sc. (Digital Film Making)', 89000, 4, True),
    ('mba-ai', 'apex-management/mba-data-science-and-artificial-intelligence.php', 'MB309', 'MBA Data Science and Artificial Intelligence', 194900, 2, True),
    ('mba-healthcare', 'apex-management/mba-healthcare-and-life-sciences.php', 'MB312', 'MBA Healthcare and Hospital Management', 189900, 2, True),
    ('mba-digital-marketing', 'apex-management/mba-master-of-business-digital-marketing.php', 'MB307', 'MBA Digital Marketing', 189900, 2, True),
    ('optometry', 'applied-health-sciences/bachelor-of-optometry.php', 'BO201', 'Bachelor of Optometry', 72500, 5, True),
    ('physiotherapy', 'applied-health-sciences/bachelor-of-physiotherapy.php', 'PT201', 'Bachelor of Physiotherapy', 97500, 5, True),
    ('medical-laboratory', 'applied-health-sciences/bsc-in-mlt.php', 'BM202', 'Bachelor of Medical Laboratory Science', 79500, 4, True),
    ('nutrition-dietetics', 'applied-health-sciences/bsc-nutrition-dietetics.php', 'ND202', 'Bachelor of Nutrition and Dietetics', 79500, 4, True),
    ('msc-data-sciences', 'basic-sciences/msc-data-sciences.php', 'MT304', 'M.Sc. Data Sciences', 74500, 2, True),
    ('bsc-medical', 'biosciences/bsc-medical.php', 'BS206', 'B.Sc. Medical (Hons./Hons. with Research)', 50000, 4, True),
    ('msc-microbiology', 'biotechnology/msc-industrial-microbiology.php', 'BT303', 'M.Sc. Microbiology', 69500, 2, True),
    ('mca-data-science', 'computing/mca-data-science.php', 'MC309', 'MCA (Data Science)', 101500, 2, True),
    ('design-fashion', 'design/bachelor-of-design-fashion.php', 'BD203', 'Bachelor of Design - Fashion', 119500, 4, True),
    ('design-interior', 'design/bachelor-of-design-interior.php', 'BD204', 'Bachelor of Design - Interior', 119500, 4, True),
    ('design-product-industrial', 'design/bachelor-of-design.php', 'BD205', 'Bachelor of Design - Product & Industrial Design', 119500, 4, True),
    ('be-cse-ai', 'engineering/be-cse-artificial-intelligence.php', 'CS235', 'B.E. (Hons) CSE (Artificial Intelligence) in collaboration with Microsoft Engineering', 192500, 4, True),
    ('culinary', 'hotel-management-and-tourism/bsc-culinary-arts.php', 'HM209', 'B.Sc. Culinary Sciences', 112500, 4, True),
    ('mba-business-analytics', 'ibm/mba-business-analytics.php', 'MB302', 'MBA Business Analytics (In association with IBM)', 199900, 2, True),
)
CU_UNIFORM_FEES = {'HM209':6050}
CU_BASE = 'https://www.cuchd.in/'


YEAR = '2026-27'
URLS = {FRA, COMEDK, FRA_SNAPSHOT, COMEDK_SNAPSHOT, IMU, IMU_REVISED, NALSAR, NALSAR_COPY, NLSIU, IGRUA, NLU_MEG, JECC, MAKAUT, PAU, PAU_PROSPECTUS, JNC, RAMAIAH, SP_PUNE, GOA_XAVIER, JEDHE, MD_SHAH, MIT_ACSC, DHEMPE_BA, DHEMPE_BSC, DHEMPE_BIOTECH, SHOOLINI, CU_CSE, *(CU_BASE+row[1] for row in CU_DYNAMIC_ROWS), *(SJCC_BASE+path for _,path,*_ in SJCC_ROWS), *FRA_HEALTH_SOURCES.values()}
COMEDK_ALIASES = {COMEDK.replace('https://comedk.org/', f'https://{host}/') for host in ('comedk.org', 'www.comedk.org', 'mail.comedk.org')}
IMU_ALIASES = [{url.replace('https://www.imu.edu.in/', 'https://imu.edu.in/'), url.replace('https://imu.edu.in/', 'https://www.imu.edu.in/')} for url in (IMU, IMU_REVISED)]
NALSAR_ALIASES = [{url, url.replace('https://nalsar.ac.in/', 'https://www.nalsar.ac.in/')} for url in (NALSAR, NALSAR_COPY)]
CURATED_HTML_ALIASES = [{url, url.replace('https://www.', 'https://', 1)} for url in (NLSIU, IGRUA, JECC, JEDHE, MD_SHAH)]
CURATED_HTML_ALIASES.extend({url, url.replace("https://", "https://www.", 1)} for url in (NLU_MEG, MAKAUT))
SIZE_LIMIT = 12 * 1024 * 1024
IMU_SIZE_LIMIT = 60 * 1024 * 1024  # image-rich official prospectuses
FIELDS = ('institution', 'district', 'route', 'meeting', 'tuition', 'other', 'amount')
HEADER = ('srno', 'instid', 'instname', 'district', 'stream', 'status', 'dateofmeeting', 'tuitionfee', 'developmentfee', 'totalfee')


class InvalidSource(ValueError):
    pass


class KnownRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not any(req.full_url in aliases and newurl in aliases for aliases in [COMEDK_ALIASES, *IMU_ALIASES, *NALSAR_ALIASES, *CURATED_HTML_ALIASES]):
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
        limit = IMU_SIZE_LIMIT if url in (IMU, IMU_REVISED, PAU_PROSPECTUS) else SIZE_LIMIT
        raw = response.read(limit + 1)
        if not raw or len(raw) > limit:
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


def fra_id(code, stream):
    return ('fra26-' if stream == 'ENGG' else 'fra-health-') + code.lower()


def validate_row(row, stream='ENGG'):
    if stream not in FRA_REPORTS:
        raise InvalidSource('unsupported fee report stream')
    if not re.fullmatch('[A-Z]{2}[A-Z0-9]{2,10}', row.get('code', '')) or row.get('id') != fra_id(row['code'], stream):
        raise InvalidSource('unexpected institution code')
    if row.get('source') != FRA_REPORTS[stream] or row.get('year') != YEAR or row.get('state') != 'Maharashtra':
        raise InvalidSource('row source/cycle mismatch')
    if not all(isinstance(row.get(k), str) and 0 < len(row[k]) < 300 for k in ('institution', 'district', 'program', 'route')):
        raise InvalidSource('missing or invalid institution metadata')
    if stream != 'ENGG' and (not row['code'].startswith(stream) or row['program'] != stream):
        raise InvalidSource('health programme/code scope mismatch')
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


def index_rows(rows, minimum=250, stream='ENGG'):
    if not isinstance(rows, list) or not minimum <= len(rows) <= 3000:
        raise InvalidSource('row count outside supported range')
    out = {}
    for row in rows:
        validate_row(row, stream)
        if row['code'] in out:
            raise InvalidSource('duplicate institution code')
        out[row['code']] = row
    return out


def parse_fra_report(raw, minimum=250, expected_stream='ENGG'):
    if expected_stream not in FRA_REPORTS:
        raise InvalidSource('unsupported fee report stream')
    parser = FeeTable()
    if expected_stream == 'ENGG':
        decoded = raw.decode('utf-8-sig', errors='strict')
    else:
        # The health endpoints contain some legacy single-byte punctuation
        # alongside otherwise valid UTF-8 (including Marathi institution names).
        # Preserve every valid UTF-8 sequence and decode only unmatched bytes
        # using the strict Windows-1252 mapping rather than dropping characters.
        decoded = raw.decode('utf-8-sig', errors='surrogateescape')
        decoded = re.sub('[\udc80-\udcff]', lambda m: bytes([ord(m[0])-0xDC00]).decode('cp1252', errors='strict'), decoded)
    parser.feed(decoded)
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
        if stream != expected_stream or (stream != 'ENGG' and not code.startswith(stream)):
            raise InvalidSource('unexpected programme stream or code in fee schedule')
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
        rows.append(validate_row({'id': fra_id(code, stream), 'code': code, 'institution': name, 'district': district,
            'state': 'Maharashtra', 'program': 'Engineering stream (FRA institution level; confirm specific course)' if stream == 'ENGG' else stream,
            'year': YEAR, 'route': 'Maharashtra FRA — ' + status, 'meeting': valid_meeting,
            'tuition': t, 'other': o, 'amount': total, 'source': FRA_REPORTS[stream], 'kind': 'approved tuition + development fee (or published total)'}, stream))
    index_rows(rows, minimum, expected_stream)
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
    return '\ufffd' not in row['institution'] and any(c.isalpha() for c in row['institution'])


def compare_fra(baseline, current_rows, minimum=250, stream='ENGG'):
    old, new = index_rows(baseline['rows'], minimum, stream), index_rows(current_rows, minimum, stream)
    added, removed = sorted(new.keys() - old.keys()), sorted(old.keys() - new.keys())
    changed = []
    def equivalent(value):
        if not isinstance(value, str):
            return value
        value = clean(value)
        if stream != 'ENGG':
            value = value.translate(str.maketrans({"‘": "'", "’": "'", "“": '"', "”": '"'}))
        return value
    for code in sorted(old.keys() & new.keys()):
        fields = {k: {'before': old[code][k], 'after': new[code][k]} for k in FIELDS
                  if equivalent(old[code][k]) != equivalent(new[code][k])}
        if fields:
            changed.append({'code': code, 'fields': fields})
    quarantine = sorted(code for code, row in new.items() if not named(row))
    candidate = [row for row in current_rows if named(row)]
    index_rows(candidate, minimum, stream)
    return {'status': 'drift-review' if added or removed or changed else 'unchanged', 'baselineRows': len(old), 'observedRows': len(new),
            'candidateRows': len(candidate), 'baselineObserved': baseline['observed'], 'addedCodes': added, 'removedCodes': removed,
            'changed': changed, 'quarantinedCodes': quarantine}, candidate


def read_health_baseline(path=FRA_HEALTH_BASELINE):
    """Read the exact JSON array served in the JS module; never execute upstream JS."""
    raw = path.read_text(encoding='utf-8')
    match = re.fullmatch(r'(?:\s*//[^\n]*\n)*\s*export const FRA_HEALTH_ROWS=Object\.freeze\((\[.*\])\);\s*', raw, re.S)
    if not match:
        raise InvalidSource('unexpected published health baseline format')
    groups = {stream: [] for stream in FRA_HEALTH_STREAMS}
    for cells in json.loads(match.group(1)):
        if not isinstance(cells, list) or len(cells) != 9:
            raise InvalidSource('unexpected health baseline row shape')
        code, name, district, stream, status, meeting, tuition, other, total = cells
        if stream not in groups:
            raise InvalidSource('unexpected published health programme')
        row = validate_row({
            'id': fra_id(code, stream), 'code': code, 'institution': name, 'district': district,
            'state': 'Maharashtra', 'program': stream, 'year': YEAR,
            'route': 'Maharashtra FRA — ' + status,
            'meeting': datetime.strptime(meeting, '%d-%m-%Y').date().isoformat(),
            'tuition': tuition, 'other': other, 'amount': total, 'source': FRA_REPORTS[stream],
            'kind': 'approved tuition + development fee (or published total)'}, stream)
        if not named(row):
            raise InvalidSource('unnamed published health institution')
        groups[stream].append(row)
    for stream, rows in groups.items():
        index_rows(rows, HEALTH_MINIMUM[stream], stream)
    return groups


def review_health(output, getter, observed_date, baseline_path=FRA_HEALTH_BASELINE):
    # One stream unavailability must not suppress the others or leave stale candidates.
    reports = {}
    try:
        groups = read_health_baseline(baseline_path)
        baseline_error = None
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        groups, baseline_error = {}, exc
    for stream, url in FRA_HEALTH_SOURCES.items():
        id = 'fra-health-' + stream.lower()
        report = {'source': url, 'baseline': 'institutions/fra-health-2027.mjs', 'programme': stream,
                  'scope': 'Regulator-listed approved/no-upward-revision academic fees only; living costs and admission chances excluded.'}
        name = id + '-candidate.json'
        (output / name).unlink(missing_ok=True)
        try:
            if baseline_error:
                raise InvalidSource('published health baseline could not be validated') from baseline_error
            rows = groups[stream]
            current = parse_fra_report(getter(url), max(HEALTH_MINIMUM[stream], (len(rows)*3)//4), stream)
            # A few regulator names contain a literal Unicode replacement
            # character instead of an apostrophe. Preserve the previous exact
            # name only if the same institution code differs solely at one
            # apostrophe; record the damaged source value for every such case.
            # No other damaged text is silently repaired.
            old = {r['code']: r for r in rows}
            warnings = []
            for row in current['rows']:
                source_name = row['institution']
                if '\ufffd' in row['district']:
                    raise InvalidSource('damaged health district text')
                if '\ufffd' not in source_name:
                    continue
                prior = old.get(row['code'], {}).get('institution', '')
                if source_name.count('\ufffd') == 1 and source_name.replace('\ufffd', "'") == prior:
                    warnings.append({'code': row['code'], 'field': 'institution',
                                     'observed': source_name, 'preserved': prior,
                                     'reason': 'source replacement character at exact published apostrophe'})
                    row['institution'] = prior
            report['sourceTextWarnings'] = warnings
            comparison, candidate = compare_fra({'rows': rows, 'observed': 'published module'}, current['rows'],
                                                HEALTH_MINIMUM[stream], stream)
            report.update(comparison)
            report['sourceRows'] = current['sourceRows']
            report['excludedByStatus'] = current['excludedByStatus']
            if report['status'] == 'drift-review':
                (output / name).write_text(json.dumps({'schema': 1, 'academicYear': YEAR,
                    'observed': observed_date, 'source': url, 'programme': stream, 'rows': candidate},
                    ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
                report['candidateArtifact'] = name
        except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
            report['status'], report['reason'] = safe_error(exc)
        reports[id] = report
    return reports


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


# IMU prospectus page 43 (printed page 38). Five official groups map to seven
# existing published GyanSetu records. No affiliate fee is inferred from these rows.
IMU_GROUPS = {
    1: ('btechbscnsdns', 'Residential', (275000, 30000, 122500, 122500), (0, 1, 2)),
    2: ('mtech', 'Non-residential', (205000, 30000, 87500, 87500), (4,)),
    3: ('bba', 'Non-residential', (105000, 30000, 25000, 50000), (5,)),
    4: ('mba', 'Non-residential', (205000, 30000, 87500, 87500), (6,)),
    5: ('pgdme', 'Residential', (355000, 30000, 162500, 162500), (3,)),
}
IMU_FIELDS = ('amount', 'programmeFee', 'oddSemester', 'evenSemester')


def imu_pdf_text(raw):
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected a complete IMU PDF')
    try:
        proc = subprocess.run(['pdftotext', '-f', '43', '-l', '43', '-layout', '-', '-'],
                              input=raw, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                              timeout=45, check=False)
    except subprocess.TimeoutExpired as exc:
        raise InvalidSource('IMU PDF extraction timed out') from exc
    if proc.returncode or not proc.stdout or len(proc.stdout) > 100000:
        raise InvalidSource('IMU fee page could not be extracted')
    return proc.stdout.decode('utf-8', errors='strict')


def imu_amounts(page):
    """Parse exactly the five numbered official fee groups from the specified page."""
    anchor = re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKC', page).lower())
    if not all(x in anchor for x in ('feestructure', 'notapplicabletoaffiliatedinstitutes', 'feepayablepersemester')):
        raise InvalidSource('unexpected IMU fee page scope or heading')
    # The source's layout separates vertically centred table rows by blank
    # lines. Programme labels and Non-Residential may wrap above and below the
    # serial-number line. Capture the whole visual row, not just its serial onward.
    page = re.sub(r'^ *16\. +FEE STRUCTURE[^\n]*$', '', page, flags=re.M | re.I)
    blocks = re.split(r'\n[ \t]*\n(?:[ \t]*\n)*', page)
    rows = []
    for block in blocks:
        matches = list(re.finditer(r'^ *([0-9]+)\. +', block, re.M))
        if matches:
            if len(matches) != 1:
                raise InvalidSource('IMU fee row boundaries ambiguous')
            match = matches[0]
            rows.append((int(match.group(1)), block[:match.start()] + block[match.end():]))
    if [group for group, _ in rows] != list(IMU_GROUPS):
        raise InvalidSource('IMU fee table rows missing, duplicated or reordered')
    result = {}
    for group, raw in rows:
        label, route, _, _ = IMU_GROUPS[group]
        pattern = r'(?<![\w,.])(?:\d{1,3}(?:,\d{2,3})+|\d{4,})(?![\w,.])'
        tokens = re.findall(pattern, raw)
        text = re.sub(pattern, '', raw)
        letters = re.sub('[^a-z]', '', text.lower()).replace('all', '').replace('programmes', '')
        # Check the official grouped programme label and residence designation.
        # Non-residential must never match residential by substring alone.
        observed_route = 'Non-residential' if 'nonresidential' in letters else 'Residential' if 'residential' in letters else None
        letters = letters.replace('nonresidential', '').replace('residential', '')
        if letters != label or observed_route != route or len(tokens) != 4:
            raise InvalidSource('IMU fee row schema, label or residence scope mismatch')
        amounts = tuple(parse_number(t) for t in tokens)
        if any(n <= 0 or n > 10000000 for n in amounts) or amounts[0] != sum(amounts[1:]):
            raise InvalidSource('IMU annual fee does not reconcile to its components')
        result[group] = amounts
    return result


def compare_imu(observed, revised):
    baseline = {group: data[2] for group, data in IMU_GROUPS.items()}
    changed = []
    for group, before in baseline.items():
        if observed[group] != before or revised[group] != before:
            changed.append({'programmeGroup': group, 'publishedIds': [f'national-imu-{i}' for i in IMU_GROUPS[group][3]],
                            'before': dict(zip(IMU_FIELDS, before)), 'linkedDocument': dict(zip(IMU_FIELDS, observed[group])),
                            'revisedDocument': dict(zip(IMU_FIELDS, revised[group]))})
    # A disagreement cannot be released as a candidate without human resolution.
    return {'status': 'drift-review' if changed else 'unchanged', 'baselineRows': 7, 'observedRows': 7,
            'officialGroups': 5, 'changed': changed, 'documentsAgree': observed == revised,
            'scope': 'Dated February and March 2026 prospectuses, fee table page 43; own campuses only, combined fees not tuition. No new-cycle discovery.'}



# NALSAR B.A., LL.B. (Hons) first-year 2026–27. The 180,000 academic fee
# excludes room, one-time charges, mess and refundable deposits.
NALSAR_BASELINE = {
    'tuition': 165000, 'academicFees': 15000, 'roomUtilities': 67000,
    'oneTimeAdmissionAndCampus': 10000, 'messAdvance': 40000,
    'refundableDeposit': 20000, 'firstYearCashTotal': 317000,
    'refundableDepositSCST': 14000, 'firstYearCashTotalSCST': 311000,
}
NALSAR_LABELS = {
    'tuition': r'1\s*\.\s*Tuition\s+Fee',
    'academicFees': r'2\s*\.\s*Other\s+Academic\s+Charges',
    'roomUtilities': r'3\s*\.\s*User\s+Charges',
    'oneTimeAdmissionAndCampus': r'4\s*\.\s*One\s+Time\s+Payments',
    'messAdvance': r'5\s*\.\s*Mess\s+Advance',
    'refundableDeposit': r'6\s*\.\s*Refundable\s+Deposits',
    'firstYearCashTotal': r'TOTAL',
}


def nalsar_pdf_text(raw):
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected a complete NALSAR PDF')
    try:
        proc = subprocess.run(['pdftotext', '-f', '1', '-l', '1', '-layout', '-', '-'],
                              input=raw, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                              timeout=45, check=False)
    except subprocess.TimeoutExpired as exc:
        raise InvalidSource('NALSAR PDF extraction timed out') from exc
    if proc.returncode or not proc.stdout or len(proc.stdout) > 100000:
        raise InvalidSource('NALSAR fee page could not be extracted')
    return proc.stdout.decode('utf-8', errors='strict')


def nalsar_amounts(page):
    text = unicodedata.normalize('NFKC', page)
    anchor = re.sub('[^a-z0-9]', '', text.lower())
    if 'feestructureforballbhons1styear202627' not in anchor:
        raise InvalidSource('unexpected NALSAR programme or academic year')
    if not all(k in anchor for k in ('fee particulars'.replace(' ', ''), 'hosteldeposit', 'messdeposit', 'librarydeposit', 'scstcandidates')):
        raise InvalidSource('NALSAR fee scope markers missing')
    result, positions = {}, []
    amount = r'(?<![\w,])(?:\d{1,3}(?:,\d{2,3})+|\d{4,})(?![\w,])'
    for key, label in NALSAR_LABELS.items():
        matches = list(re.finditer(r'^\s*' + label + r'\s+(' + amount + r')\b', text, flags=re.I | re.M))
        if len(matches) != 1:
            raise InvalidSource('NALSAR fee row missing, ambiguous or invalid')
        m = matches[0]
        positions.append(m.start())
        result[key] = parse_number(m.group(1))
    if sorted(positions) != positions:
        raise InvalidSource('NALSAR fee row order changed')
    # The source's two explicit SC/ST alternatives may be wrapped onto a
    # separate line; search only the corresponding top-level row block.
    for label, end, key in (('refundableDeposit', 'Hostel Deposit', 'refundableDepositSCST'),
                            ('firstYearCashTotal', None, 'firstYearCashTotalSCST')):
        m = re.search(NALSAR_LABELS[label] + r'\s+' + amount, text, flags=re.I)
        block = text[m.end():]
        if end:
            block = re.split(r'Hostel\s+Deposit', block, maxsplit=1, flags=re.I)[0]
        values = re.findall(r'(?:Rs\.?\s*)?(' + amount + r')\s*(?:/-)?\s*for\s+SC\s*/\s*ST\s+candidates', block, flags=re.I)
        if len(values) != 1:
            raise InvalidSource('NALSAR special-category fee missing or ambiguous')
        result[key] = parse_number(values[0])
    if any(n <= 0 for n in result.values()):
        raise InvalidSource('NALSAR fee value outside supported range')
    cash = sum(result[k] for k in list(NALSAR_LABELS)[:6])
    if result['firstYearCashTotal'] != cash or result['firstYearCashTotalSCST'] != cash - result['refundableDeposit'] + result['refundableDepositSCST']:
        raise InvalidSource('NALSAR fee total does not reconcile')
    if result['refundableDepositSCST'] > result['refundableDeposit']:
        raise InvalidSource('NALSAR special-category deposit exceeds general deposit')
    return result


def nalsar_faq_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if '2026-27' not in visible and '2026–27' not in visible:
        raise InvalidSource('NALSAR programme FAQ cycle missing')
    start = r'What\s+are\s+the\s+first.year\s+fees\s+for\s+the\s+B\.A\.,?\s*LL\.B\.\s*\(Hons\.\)\s+programme\?'
    end = r'How\s+much\s+do\s+I\s+need\s+to\s+pay\s+to\s+NALSAR'
    match = re.search(start + r'(.*?)' + end, visible, flags=re.I)
    if not match:
        raise InvalidSource('NALSAR first-year FAQ section missing')
    block = match.group(1)
    amount = r'(\d{1,3}(?:,\d{2,3})+)'
    labels = {'tuition': 'Tuition Fee', 'academicFees': 'Other Academic Charges',
              'roomUtilities': 'User Charges', 'oneTimeAdmissionAndCampus': r'One.time Payments',
              'messAdvance': 'Mess Advance', 'refundableDeposit': 'Refundable Deposit',
              'firstYearCashTotal': 'Total'}
    result = {}
    for key, label in labels.items():
        fields = re.findall(label + r'\s*:\s*INR\s*' + amount, block, flags=re.I)
        if len(fields) != 1:
            raise InvalidSource('NALSAR FAQ fee row missing or ambiguous')
        result[key] = parse_number(fields[0])
    for key, label in [('refundableDepositSCST', 'Refundable Deposit'), ('firstYearCashTotalSCST', 'Total')]:
        fields = re.findall(label + r'\s*:\s*INR\s*' + amount + r'\s*\(INR\s*' + amount + r'\s+for SC/ST\)', block, flags=re.I)
        if len(fields) != 1:
            raise InvalidSource('NALSAR FAQ special-category fee missing')
        result[key] = parse_number(fields[0][1])
    cash = sum(result[k] for k in list(labels)[:6])
    if result['firstYearCashTotal'] != cash or result['firstYearCashTotalSCST'] != cash - result['refundableDeposit'] + result['refundableDepositSCST']:
        raise InvalidSource('NALSAR FAQ totals do not reconcile')
    return result


def compare_nalsar(linked, corroborating):
    changed = []
    for field, before in NALSAR_BASELINE.items():
        if linked[field] != before or (corroborating is not None and corroborating[field] != before):
            changed.append({'field': field, 'before': before, 'linkedDocument': linked[field],
                            'corroboratingDocument': corroborating[field] if corroborating is not None else None})
    return {'status': 'drift-review' if changed else 'unchanged', 'baselineRows': 1, 'observedRows': 1,
            'publishedIds': ['national-nalsar-26'], 'documentsAgree': linked == corroborating if corroborating is not None else None, 'changed': changed,
            'academicFee': linked['tuition'] + linked['academicFees'], 'linkedDocument': linked,
            'corroboratingDocument': corroborating,
            'scope': 'First-year 2026–27 BA LL.B. (Hons.) dated official fee document, general and explicit SC/ST deposits. No later-year fee or admission eligibility inference.'}

# NLSIU is a combined UG charge including deposits, explicitly a later year
# than the 2026–27 regulator schedules. IGRUA includes full-course training
# only; incidental and monthly charges remain separate. Neither is tuition.
NLSIU_BASELINE = {'generalTotal': 538000, 'scStTotal': 532000}
IGRUA_BASELINE = {'amount': 5500000, 'approxUniformMaterials': 250000,
                  'hostelMonthlyTwin': 2000, 'approxMessMonthly': 15000}
INR_TOKEN = r'(?:[0-9]{1,3}(?:,[0-9]{2,3})+|[0-9]+)'


def source_block(visible, start, end):
    starts = list(re.finditer(start, visible, flags=re.I))
    if len(starts) != 1:
        raise InvalidSource('expected fee section heading missing or ambiguous')
    tail = visible[starts[0].end():]
    terminator = re.search(end, tail, flags=re.I)
    if not terminator or terminator.start() > 5000:
        raise InvalidSource('fee section boundary could not be established')
    return tail[:terminator.start()]


def single_positive(block, pattern):
    values = re.findall(pattern, block, flags=re.I)
    if len(values) != 1:
        raise InvalidSource('named fee amount missing or ambiguous')
    value = parse_number(values[0])
    if value <= 0:
        raise InvalidSource('named fee must be positive')
    return value


def nlsiu_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if not re.match(r'5\s*[-–]\s*Year\s+B\.A\.,\s*LL\.B\.\s*\(Hons\.\)\s*[-–]\s*National Law School of India University', visible, flags=re.I):
        raise InvalidSource('NLSIU programme title not confirmed')
    block = source_block(visible, r'Fee Structure\s*\|\s*UG Programmes\s*\|\s*AY\s*2027\s*[-–]\s*28\b',
                         r'Financial Aid\b')
    if not re.search(r'Total fee\s*\(including refundable deposits\)\s*:', block, flags=re.I):
        raise InvalidSource('NLSIU combined fee scope changed')
    if not re.search(r'Fees are subject to approval by the University.s Governing Bodies and further revision', block, flags=re.I):
        raise InvalidSource('NLSIU approval/revision condition not confirmed')
    amounts = {key: single_positive(block, label + r'\s*Category\s*:\s*Rs\.\s*(' + INR_TOKEN + r')(?=\s|/|$)')
               for key, label in (('generalTotal', 'General'), ('scStTotal', 'SC/ST'))}
    if amounts['scStTotal'] > amounts['generalTotal']:
        raise InvalidSource('NLSIU SC/ST combined fee exceeds general total')
    return amounts


def igrua_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if not visible.startswith('Approved Courses | Official Website of Indira Gandhi Rashtriya Uran Akademi'):
        raise InvalidSource('IGRUA official course page title not confirmed')
    block = source_block(visible, r'The Course Fee\s*&\s*other Charges\b', r'Other Courses\b')
    amount = single_positive(block, r'Course Fee for Ab-initio to CPL Course with I/R and multi-engine endorsement is Rs\.\s*(' + INR_TOKEN + r')(?=\s|/|$)')
    if not re.search(r'no GST is applicable on the same at present', block, flags=re.I):
        raise InvalidSource('IGRUA course GST scope changed')
    estimates = re.findall(r'Additional expenditure for about Rs\.\s*([0-9]+(?:\.[0-9]{1,2})?)\s*Lac\s+is payable towards cost of Uniform, Study Material, Navigation Computer, Head Phones', block, flags=re.I)
    if len(estimates) != 1:
        raise InvalidSource('IGRUA uniform/material estimate missing or ambiguous')
    whole, _, fraction = estimates[0].partition('.')
    extras = int(whole) * 100000 + int(fraction.ljust(5, '0') or '0')
    if not 0 < extras <= 10000000:
        raise InvalidSource('IGRUA uniform/material estimate outside supported range')
    hostel = single_positive(block, r'twin sharing basis against subsidized charges of Rs\.\s*(' + INR_TOKEN + r')\s*/-\s*per head per month')
    mess = single_positive(block, r'Messing Charges are on actual consumption and may cost approximately Rs\.\s*(' + INR_TOKEN + r')\s*/-\s*per month')
    # Same-page rate table must agree with main course paragraph before reporting.
    rates = [cells[2] for cells in parser.rows if len(cells) == 3 and cells[0] == '1.' and cells[1] == 'Ab-initio to CPL Course']
    if len(rates) != 1 or single_positive(rates[0], r'^Rs\.\s*(' + INR_TOKEN + r')$') != amount:
        raise InvalidSource('IGRUA duplicate course fee table missing or disagrees')
    if not re.search(r'DGCA/ RTR Examination and License fee will be payable by the trainee directly', block, flags=re.I):
        raise InvalidSource('IGRUA exam/licence exclusion not confirmed')
    return {'amount': amount, 'approxUniformMaterials': extras, 'hostelMonthlyTwin': hostel, 'approxMessMonthly': mess}


# Published domestic UG schedules, per annum; caution charge is refundable.
NLU_MEG_BASELINE = {'domicileAcademic': 50000, 'nonDomicileAcademic': 189500,
                    'domicileHostel': 88000, 'nonDomicileHostel': 88000,
                    'domicileCaution': 25000, 'nonDomicileCaution': 25000,
                    'domicileCashTotal': 163000, 'nonDomicileCashTotal': 302500}
NLU_MEG_IDS = ['nlu-meghalaya-' + course + '-' + category
               for category in ('domicile', 'non-domicile')
               for course in ('ba-llb', 'bba-llb', 'bsc-llb')]


def nlu_meg_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if not re.search(r'THE NATIONAL LAW UNIVERSITY OF MEGHALAYA', visible, re.I):
        raise InvalidSource('NLU Meghalaya identity not confirmed')
    block = source_block(visible, r'Per Annum Fee Structure\s*\(Indian Students\)',
                         r'Per Annum Fee Structure\s*\(International Students\)')
    if not re.search(r'revised fee structure for Domicile will be applicable to students admitted from the year 2026 onwards', block, re.I):
        raise InvalidSource('NLU Meghalaya domicile academic cycle not confirmed')
    # The parsed rows preserve physical cells (including colspan header cells).
    # Require the ordered category labels and a contiguous, unique domestic table.
    labels = ('Tuition', 'Infrastructure Fees', 'Development Fees', 'Library Fees',
              'Sports and Extra-curricular', 'Total Fee per Annum',
              'Hostel Fees per Annum (Fully Residential Programme)',
              'Caution Fees (Refundable)', 'TOTAL')
    candidates = [i for i, row in enumerate(parser.rows)
                  if len(row) == 4 and row[0] == labels[0]]
    if len(candidates) != 1:
        raise InvalidSource('NLU Meghalaya domestic fee table missing or ambiguous')
    start = candidates[0]
    headers = parser.rows[max(0, start-2):start]
    if len(headers) != 2 or [x for x in headers[0] if x] != ['Domicile', 'Non-Domicile'] or [x for x in headers[1] if x] != ['UG', 'PG', 'UG and PG']:
        raise InvalidSource('NLU Meghalaya category order changed')
    rows = parser.rows[start:start+len(labels)]
    if len(rows) != len(labels) or any(len(row) != 4 or row[0] != label for row, label in zip(rows, labels)):
        raise InvalidSource('NLU Meghalaya fee row scope or order changed')
    amounts = [[single_positive(cell, r'^Rs\.\s*(' + INR_TOKEN + r')$')
                for cell in row[1:]] for row in rows]
    # Reconcile all three category columns, even PG which is not in the published UG records.
    for column in range(3):
        if sum(row[column] for row in amounts[:5]) != amounts[5][column] or sum(row[column] for row in amounts[5:8]) != amounts[8][column]:
            raise InvalidSource('NLU Meghalaya academic or cash total does not reconcile')
    return {prefix + suffix: amounts[index][column]
            for prefix, column in (('domicile', 0), ('nonDomicile', 2))
            for suffix, index in (('Academic', 5), ('Hostel', 6), ('Caution', 7), ('CashTotal', 8))}


# Explicit 2027 government/regular B.Tech schedule, excluding separate NRI and
# lateral-entry routes. Amounts are academic cash and refundable deposits, not
# a quote including living costs.
JECC_BASELINE = {'semesterTuition': 60250, 'semesterFacilitiesAndValueAddedCourses': 5000,
                 'oneTimeAdmissionPTAAndSmartCard': 2750, 'refundableCautionDeposit': 10000,
                 'publishedFirstInstallment': 78000, 'firstYearCashIncludingDeposit': 143250,
                 'firstYearAcademic': 133250}
JECC_IDS = ['jecc-2027-' + b for b in ('ce', 'cse', 'eee', 'ece', 'me', 'mr', 'ad', 'cy')]


def jecc_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if not re.search(r'Eligibility Criteria for Government Quota', visible, re.I) or not re.search(r'KEAM\s*2027', visible, re.I):
        raise InvalidSource('Jyothi government admission cycle not confirmed')
    block = source_block(visible,
        r'Fees to be paid\s*\(Per semester\)\s*For CSE,\s*AD,\s*CY,\s*ME,\s*EEE,\s*CE,\s*MR\s*&\s*EC\s*BTech\s*2027\s*ADMISSIONS\s*At the time of admission',
        r'NRI FEE DETAILS\b')
    labels = {'semesterTuition': r'Tuition Fee', 'semesterFacilitiesAndValueAddedCourses': r'Fee for facilities and value added courses',
              'oneTimeAdmissionPTAAndSmartCard': r'Admission fee, PTA\s*&\s*Smart card\s*\(One Time Fee\)',
              'refundableCautionDeposit': r'Refundable Caution Deposit\s*\(One Time Fee\)',
              'publishedFirstInstallment': r'Total'}
    out = {}
    for key, label in labels.items():
        out[key] = single_positive(block, r'(?<![\w])' + label + r'\s*₹\s*(' + INR_TOKEN + r')(?=\s|$)')
    if sum(out[k] for k in tuple(labels)[:4]) != out['publishedFirstInstallment']:
        raise InvalidSource('Jyothi first installment does not reconcile')
    out['firstYearCashIncludingDeposit'] = out['publishedFirstInstallment'] + out['semesterTuition'] + out['semesterFacilitiesAndValueAddedCourses']
    out['firstYearAcademic'] = out['firstYearCashIncludingDeposit'] - out['refundableCautionDeposit']
    return out


# MAKAUT named in-house courses. Route-specific TFW and lateral variants are
# not in the published 41 observations and cannot silently replace a standard row.
# Source spellings are intentionally retained, including "Compuing".
MAKAUT_GROUPS = (
    ('pg', 20000, 20000, 94800, [('msc-chem','M.Sc in Chemistry'), ('msc-bioinfo','M.Sc. in Bioinformatics'), ('msc-biotech','M.Sc. in Biotechnology'), ('msc-forensic','M.Sc. in Forensic Science'), ('msc-microbio','M.Sc in Microbiology'), ('msc-stats','M.Sc in Applied Statistics & Analytics'), ('mca','MCA')]),
    ('pg', 25000, 25000, 114800, [('msc-food','M.Sc. in Food Science & Technology')]),
    ('pg', 18000, 18000, 86800, [('mtech-cse','M.Tech in Computer Science and Engineering'), ('mtech-it','M.Tech in Information Technology'), ('mtech-software','M.Tech in Software Engineering'), ('mtech-infosec','M.Tech in Information Security'), ('mtech-industrial','M.Tech in Industrial Engineering and Management'), ('mtech-bioinfo','M.Tech in Bioinformatics'), ('mtech-microelectronics','M.Tech in Microelectronics and VLSI Technology'), ('mtech-materials','M.Tech in Materials Science and Technology'), ('mtech-renewable','M.Tech in Renewable Energy'), ('mtech-ai','M.Tech in Artificial Intelligence'), ('mtech-ds','M.Tech in Data Science'), ('mtech-iot','M.Tech in Internet of Things'), ('mtech-geo','M.Tech in GeoInformatics'), ('mtech-biotech-pget','M.Tech in Biotechnology (PGET)')]),
    ('pg', 12000, 12000, 62800, [('mtech-biotech-dbt','M.Tech in Biotechnology (DBT)')]),
    ('pg', 40000, 40000, 176800, [('mpharm-pharmacology','M.Pharm in Pharmacology'), ('mpharm-pharmaceutics','M.Pharm in Pharmaceutics')]),
    ('pg', 40000, 40000, 174800, [('mba','MBA'), ('mba-ha','MBA ( Hospital Administration )')]),
    ('btech', 27800, 25000, 232300, [('btech-cse','BTech CSE'), ('btech-it','BTech IT'), ('btech-vlsi','BTech Electronics Engineering ( VLSI Design & Technology)'), ('btech-industrial','BTech Industrial Engineering')]),
    ('bsc', 19400, 19400, 176300, [('bsc-math-computing','B.Sc with Mathematics and Compuing'), ('bsc-robotics','B.Sc in Robotics')]),
    ('bsc', 19400, 19400, 180300, [('bsc-it-ai','B.Sc. in IT (Artificial Intelligence)'), ('bsc-food','B.Sc in Food Science & Technology'), ('bsc-biotech','B.Sc in Biotechnology'), ('bsc-forensic','B.Sc in Forensic Science')]),
    ('bca-bba', 19400, 19400, 176300, [('bca','BCA'), ('bba','BBA'), ('bba-hospital','BBA ( Hospital Management )'), ('bba-analytics','BBA ( Business Analytics )')]),
)
MAKAUT_HOSTEL = {'annualHostelRecurringCharges': 19400, 'hostelCashAtAdmission': 20250, 'hostelCautionMoney': 10000}


def makaut_name(value):
    return re.sub(r'[^a-z0-9]', '', value.lower().replace('&', 'and'))


MAKAUT_NAMES = {makaut_name(name): ('makaut-2026-onward-' + program, table)
                for table, odd, even, total, names in MAKAUT_GROUPS for program, name in names}
MAKAUT_BASELINE = {'makaut-2026-onward-' + program: {'oddSemesterTuition': odd, 'evenSemesterTuition': even,
                    'publishedTotalProgrammeFee': total, **MAKAUT_HOSTEL}
                   for table, odd, even, total, names in MAKAUT_GROUPS for program, _ in names}
MAKAUT_HEADERS = {
    'pg': ('Name of the Course','Admission Fee','Tuition Fee per Sem','Total Sem','Total Tuition Fee','Lab Fee','Total Lab Fee','Library Fee','Total Lib Fee','Development Fee','Caution Money','Registration Fee','Exam Fee/Sem','Total Exam Fee','At the time of admission','Total course fee'),
    'btech': ('Name of the Course','Admission Fee','Tuition Fee (Odd sem)','Tuition Fee (Even Sem)','Total Sem','Total Tuition Fee','Lib Fee','Total Lib Fee','Development Fee','Caution Money','Registration Fee','Exam Fee/Sem','Total Exam Fee','At the time of admission','Total course fee'),
    'bsc': ('Name of the Course','Admission Fee','Tuition Fee per Sem','Total Sem','Total Tuition Fee','Lab Fee','Total Lab Fee','Library Fee','Total Lib Fee','Development Fee','Caution Deposit','Registration Fee','Exam Fee/Sem','Total Exam Fee','At the time of admission','Total course fee'),
    'bca-bba': ('Name of the Course','Admission Fee','Tuition Fee per Sem','Total Sem','Total Tuition Fee','Library Fee','Total Lib Fee','Development Fee','Caution Deposit','Registration Fee','Exam Fee/Sem','Total Exam Fee','At the time of admission','Total course fee'),
    'hostel': ('Hostel Fees','Admission Fee','Semester Charge','Hostel Charge (per Sem)','ID Card','Caution Money','Misc. Charge (per Sem)','Total'),
}


def makaut_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if not re.search(r'MAULANA ABUL KALAM AZAD UNIVERSITY OF TECHNOLOGY', visible, re.I) or not re.search(r'New Fee Structure from 2026 admission batch', visible, re.I):
        raise InvalidSource('MAKAUT institution or fee cycle not confirmed')
    if not re.search(r'In-House Course Fee', visible, re.I) or not re.search(r'campus hostel fees', visible, re.I):
        raise InvalidSource('MAKAUT in-house or campus hostel scope not confirmed')
    headers = {tuple(map(norm_header, row)): name for name, row in MAKAUT_HEADERS.items()}
    actual_headers = [(i, headers[tuple(map(norm_header, row))]) for i, row in enumerate(parser.rows) if tuple(map(norm_header, row)) in headers]
    if [name for _, name in actual_headers] != ['pg', 'btech', 'bsc', 'bca-bba', 'hostel']:
        raise InvalidSource('MAKAUT course or hostel table headers missing, duplicated or reordered')
    out = {}
    hostel = {}
    excluded_variants = {name + suffix for name, (_, table) in MAKAUT_NAMES.items() if table == 'btech' for suffix in ('tfw', 'lateral')}
    for n, (start, table) in enumerate(actual_headers):
        end = actual_headers[n+1][0] if n+1 < len(actual_headers) else len(parser.rows)
        rows = parser.rows[start+1:end]
        if table == 'hostel':
            named = [(row[0], row[1:]) for row in rows if row and norm_header(row[0]) in ('atthetimeofadmission', 'forsubsequentsemesters')]
            if [norm_header(name) for name, _ in named] != ['atthetimeofadmission','forsubsequentsemesters'] or any(len(values) != 7 for _, values in named):
                raise InvalidSource('MAKAUT hostel charge rows missing or ambiguous')
            admission, later = ([parse_number(value) if value else 0 for value in values] for _, values in named)
            if sum(admission[:-1]) != admission[-1] or sum(later[:-1]) != later[-1] or any(later[i] for i in (0,3,4)) or any(admission[i] != later[i] for i in (1,2,5)):
                raise InvalidSource('MAKAUT hostel component reconciliation failed')
            hostel = {'annualHostelRecurringCharges': 2*later[-1], 'hostelCashAtAdmission': admission[-1], 'hostelCautionMoney': admission[4]}
            continue
        for row in rows:
            if not any(row):
                continue
            name = makaut_name(row[0])
            if table == 'btech' and name in excluded_variants:
                continue
            if name not in MAKAUT_NAMES:
                # Separator/caption cells are not course data. Unexpected
                # full-width rows are routed to manual review rather than ignored.
                if len(row) == len(MAKAUT_HEADERS[table]):
                    raise InvalidSource('MAKAUT unmapped course row in published table')
                continue
            id, expected_table = MAKAUT_NAMES[name]
            if table != expected_table or len(row) != len(MAKAUT_HEADERS[table]) or id in out:
                raise InvalidSource('MAKAUT course row scope, shape or uniqueness changed')
            values = [parse_number(x) if not (table == 'bsc' and i in (4,5) and x == '') else 0 for i, x in enumerate(row[1:])]
            if table in ('pg','bsc'):
                admission, odd, semesters, tuition, lab, lab_total, lib, lib_total, development, caution, registration, exam, exam_total, admission_cash, total = values
                even = odd
            elif table == 'btech':
                admission, odd, even, semesters, tuition, lib, lib_total, development, caution, registration, exam, exam_total, admission_cash, total = values
                lab = lab_total = 0
            else:
                admission, odd, semesters, tuition, lib, lib_total, development, caution, registration, exam, exam_total, admission_cash, total = values
                even = odd
                lab = lab_total = 0
            if semesters != (4 if table == 'pg' else 8) or min(odd, even, total, admission_cash) <= 0 or tuition != (odd+even)*semesters//2 or lib_total != lib*semesters or exam_total != exam*semesters or total != admission+tuition+lab_total+lib_total+development+registration+exam_total:
                raise InvalidSource('MAKAUT annual tuition or total programme charge does not reconcile')
            out[id] = {'oddSemesterTuition': odd, 'evenSemesterTuition': even, 'publishedTotalProgrammeFee': total}
    if set(out) != set(MAKAUT_BASELINE) or not hostel:
        raise InvalidSource('MAKAUT published programme or hostel rows incomplete')
    for entry in out.values():
        entry.update(hostel)
    return out


def compare_makaut(observed):
    changed = [{'id': id, 'field': field, 'before': before, 'after': observed[id][field]}
               for id, fields in MAKAUT_BASELINE.items() for field, before in fields.items() if observed[id][field] != before]
    return {'status': 'drift-review' if changed else 'unchanged', 'baselineRows': len(MAKAUT_BASELINE), 'observedRows': len(observed),
            'publishedIds': list(MAKAUT_BASELINE), 'changed': changed, 'observed': observed,
            'scope': '2026 admission onward in-house standard named course annual tuition and published programme fee; separate campus hostel charges; no TFW, lateral, meal, external college or admission eligibility inference.'}



# Full official fee table rows, not an inferred programme cutoff or live offer.
# Pages 1–5 cover all 20 PAU observations published in agricultural-admissions.
PAU_TABLES = (
    ('collegeofagriculture', ('agri', 'biotechnology', 'food', 'technology'), (17040,17040,81740,81740,21190,25850), (61255,60215,125955,125955,65345,69610), (27085,26045,91785,91785,31175,35440)),
    ('collegeofhorticultureforestry', ('horticulture',), (17040,21190,25850), (61255,65345,69610), (27085,31175,35440)),
    ('collegeofagriculturalengineering', ('engg',), (23870,21190,21190,21190,25850), (68085,65345,65345,65345,69610), (33915,31175,31175,31175,35440)),
    ('collegeofbasicsciences', ('agribusi', 'integrated', 'mba', 'mjmc'), (38200,21190,21190,68960,57190,21190,25850), (82415,65575,65345,113115,101345,65345,69610), (48245,31405,31175,78945,67175,31175,35440)),
    ('collegeofcommunityscience', ('community','science','fashion','nutrition','early','childhood','interior'), (13020,28340,28340,14060,14060,21190,25850), (57235,72555,72555,47785,47785,65345,69610), (23065,38385,38385,20345,20345,31175,35440)),
)


def compare_pau_rolling_document(raw):
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected complete rolling PAU PDF')
    digest = hashlib.sha256(raw).hexdigest()
    return {
        'status': 'unchanged' if digest == PAU_ROLLING_SHA256 else 'drift-review',
        'baselineSha256': PAU_ROLLING_SHA256,
        'observedSha256': digest, 'observedBytes': len(raw),
        'numericValidation': 'not-established-by-document-hash',
        'scope': 'Document-byte comparison against the official scanned fee PDF retrieved on 2027-01-01. '
                 'Not numeric fee validation or equivalence to the dated prospectus. Changes require manual review.'
    }


def pau_pdf_pages(raw, first=1):
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected a complete PAU PDF')
    try:
        proc = subprocess.run(['pdftotext', '-f', str(first), '-l', str(first+4), '-layout', '-', '-'],
                              input=raw, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                              timeout=45, check=False)
    except subprocess.TimeoutExpired as exc:
        raise InvalidSource('PAU PDF extraction timed out') from exc
    if proc.returncode or not proc.stdout or len(proc.stdout) > 500000:
        raise InvalidSource('PAU fee pages could not be extracted')
    return proc.stdout.decode('utf-8', errors='strict').rstrip('\f\n').split('\f')


def pau_table_rows(pages):
    if len(pages) != len(PAU_TABLES):
        raise InvalidSource('PAU college fee pages missing')
    out = {}
    for idx, (page, (heading, anchors, tuition, _, _)) in enumerate(zip(pages, PAU_TABLES), 1):
        flat = re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKC', page).lower())
        missing = [label for label, token in (('college', heading), ('cycle', '202627'), ('refund scope', 'refundablesecurities')) if token not in flat]
        if missing:
            raise InvalidSource(f'PAU page {idx} missing expected ' + ', '.join(missing))
        header = re.split(r'University\s+Admission\s+Fee', page, maxsplit=1, flags=re.I)[0]
        header = re.sub(r'[^a-z0-9]', '', header.lower())
        absent = [x for x in anchors if x not in header]
        if absent:
            raise InvalidSource(f'PAU page {idx} missing programme header tokens: ' + ', '.join(absent))
        fields = {}
        for key, label in (
                ('oneTimeAdmission', r'University\s+Admission\s+Fee'),
                ('semesterTuition', r'Tuition\s+Fee'),
                ('refundableSecurity', r'Library\s*&\s*Book\s*Bank\s+Security'),
                ('firstSemesterCash', r'Total\s+Fee(?:[ \t]*\(1\s*st\s+Semester\))?'),
                ('subsequentSemesterCash', r'Total\s+for\s+each\s+subsequent\s+semester')):
            # Some dated prospectus tables centre values between label
            # lines; Community Science places the values after the middle
            # word ("subsequent"). Parse only exact contiguous label text
            # + a single numeric row. Never borrow values from a nearby row.
            if key in ('firstSemesterCash', 'subsequentSemesterCash'):
                target = (r'Total[ \t]+Fee[ \t]+\(1st[ \t]+Semester\)' if key == 'firstSemesterCash'
                          else r'Total[ \t]+for[ \t]+each[ \t]+subsequent[ \t]+semester')
                number_tail = re.compile(r'(?:^|[ \t]{2,})((?:[0-9][0-9,]*[ \t]+)*[0-9][0-9,]*)$')
                lines = [line.strip() for line in page.splitlines() if line.strip()]
                matches = []
                for j, line in enumerate(lines):
                    if not re.match(r'Total[ \t]+', line, re.I):
                        continue
                    for count in (1, 2, 3, 4):
                        segment = lines[j:j+count]
                        if len(segment) != count:
                            continue
                        labels, numeric = [], []
                        for part in segment:
                            tail = number_tail.search(part)
                            if tail:
                                numeric.append(tail.group(1))
                                part = part[:tail.start()].strip()
                            if part:
                                labels.append(part)
                        if len(numeric) == 1 and re.fullmatch(target, ' '.join(labels), re.I):
                            matches.append(numeric[0])
            else:
                pattern = r'^ *' + label + r'[ \t]*((?:[0-9][0-9,]*[ \t]+)*[0-9][0-9,]*)[ \t]*$'
                matches = re.findall(pattern, page, flags=re.M | re.I)
            if len(matches) != 1:
                raise InvalidSource(f'PAU page {idx} fee row missing or ambiguous: ' + key)
            values = tuple(parse_number(n) for n in matches[0].split())
            if len(values) != len(tuition) or any(n <= 0 or n > 10000000 for n in values):
                raise InvalidSource('PAU fee row shape changed')
            fields[key] = values
        for a,t,d,f,g in zip(*fields.values()):
            if f != a+d+g or g < t:
                raise InvalidSource('PAU semester totals do not reconcile')
        out[str(idx)] = fields
    return out


def pau_baseline():
    result = {}
    for idx, (_, _, t, f, g) in enumerate(PAU_TABLES, 1):
        d = (10600,) * len(t)
        result[str(idx)] = {'oneTimeAdmission': tuple(a-b-c for a,b,c in zip(f,g,d)),
                            'semesterTuition': t, 'refundableSecurity': d,
                            'firstSemesterCash': f, 'subsequentSemesterCash': g}
    return result


def compare_pau(observed):
    baseline = pau_baseline()
    changed = [{'page': page, 'field': field, 'before': amounts, 'after': observed[page][field]}
               for page, fields in baseline.items() for field, amounts in fields.items()
               if observed[page][field] != amounts]
    return {'status': 'drift-review' if changed else 'unchanged',
            'baselineRows': sum(len(x[2]) for x in PAU_TABLES),
            'observedRows': sum(len(x['semesterTuition']) for x in observed.values()),
            'publishedObservationsCovered': 20, 'changed': changed, 'observed': observed,
            'scope': '2026-27 PAU official prospectus pp. 63–67; linked table pages 1–5 separately reviewed; compares complete ordered monetary rows, including columns not published by GyanSetu. Changed tables require human verification of programme labels and scope; no automatic fee or eligibility update.'}


def compare_curated_html(observed, baseline, published_id, scope, year):
    changed = [{'field': key, 'before': before, 'after': observed[key]}
               for key, before in baseline.items() if observed[key] != before]
    return {'status': 'drift-review' if changed else 'unchanged', 'baselineRows': 1, 'observedRows': 1,
            'publishedIds': [published_id], 'academicYear': year, 'changed': changed,
            'observed': observed, 'scope': scope}


def safe_error(exc):
    # No upstream content or exception body is emitted as Markdown/log output.
    if isinstance(exc, HTTPError):
        return 'unavailable', f'HTTP {exc.code}'
    if isinstance(exc, (URLError, TimeoutError, OSError)):
        return 'unavailable', type(exc).__name__
    if isinstance(exc, InvalidSource):
        return 'validation-failed', str(exc)
    return 'validation-failed', type(exc).__name__


# Catalogue link status is separate from published fee-table existence.
RAMAIAH_ROWS = (
    ('courseModal', 'journalism', 'BA Journalism/Optional English/Psychology', 90000, 120000, 85000, 85000, True),
    ('courseModal1', 'political', 'BA General English/Optional English/Political Science', 80000, 110000, 80000, 80000, True),
    ('courseModal3', 'bcom', 'Bachelor of Commerce (B.Com)', 120000, 140000, 115000, 115000, True),
    ('courseModal4', 'acca', 'Bachelor of Commerce (B.Com - ACCA)', 160000, 180000, 120000, 120000, True),
    ('courseModal5', 'bca', 'Bachelor of Computer Application (BCA)', 145000, 175000, 140000, 140000, True),
    ('courseModal6', 'bba', 'Bachelor of Business Administration (BBA)', 145000, 175000, 140000, 140000, True),
    ('courseModal7', 'business-analytics', 'BBA — Business Analytics', 185000, 215000, 145000, 145000, True),
    ('courseModal8', 'electronics', 'B.Sc (Electronics, Mathematics, Computer Science)', 105000, 135000, 100000, 100000, True),
    ('courseModal9', 'genetics', 'B.Sc (Genetics, Microbiology, Biochemistry)', 105000, 135000, 100000, 100000, True),
    ('courseModal10', 'biotech', 'B.Sc (Biotechnology, Microbiology, Chemistry)', 105000, 135000, 105000, 105000, True),
    ('courseModal11', 'food', 'B.Sc (Food Technology, Microbiology, Chemistry)', 105000, 135000, 105000, 105000, True),
    ('courseModal12', 'bca-ai', 'Bachelor of Computer Application With AI/ML (BCA AI&ML)', 185000, 215000, 145000, 145000, True),
    ('courseModal13', 'bcom-fintech', 'Bachelor of Commerce (B.Com- Financial Technology)', 160000, 180000, 120000, 120000, True),
    ('courseModal100', 'bca-data', 'Bachelor of Computer Application (Data Science)', 175000, 205000, 150000, 150000, False),
)
RAMAIAH_FIELDS = ('firstYearAcademic', 'nonKarnatakaFirstYearAcademic', 'publishedSecondYearAcademic',
                  'publishedThirdYearAcademic', 'applicationProcessingFee', 'catalogueLinked')


class RamaiahModals(HTMLParser):
    """Read exact fee modal blocks and catalogue relationships, not the marketing modals."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.active = None
        self.depth = self.hidden = 0
        self.modals, self.links, self.visible = {}, {}, []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style'):
            self.hidden += 1
        if self.hidden:
            return
        target = attrs.get('data-target', '') or ''
        if tag == 'a' and attrs.get('data-toggle') == 'modal' and re.fullmatch(r'#courseModal(?:[1-9][0-9]*)?', target):
            self.links[target[1:]] = self.links.get(target[1:], 0) + 1
        if tag == 'div':
            if self.active:
                self.depth += 1
            elif re.fullmatch(r'courseModal(?:[1-9][0-9]*)?', attrs.get('id', '') or ''):
                self.active = attrs['id']
                if self.active in self.modals or 'modal' not in (attrs.get('class') or '').split():
                    raise InvalidSource('duplicate or malformed Ramaiah fee modal')
                self.depth = 1
                self.modals[self.active] = []

    def handle_endtag(self, tag):
        if tag in ('script', 'style') and self.hidden:
            self.hidden -= 1
            return
        if not self.hidden and tag == 'div' and self.active:
            self.depth -= 1
            if self.depth == 0:
                self.active = None

    def handle_data(self, data):
        if not self.hidden:
            self.visible.append(data)
            if self.active:
                self.modals[self.active].append(data)


def ramaiah_amounts(raw):
    parser = RamaiahModals()
    parser.feed(raw.decode('utf-8-sig', errors='strict'))
    parser.close()
    if parser.active or set(parser.modals) != {row[0] for row in RAMAIAH_ROWS} or set(parser.links) - set(parser.modals):
        raise InvalidSource('Ramaiah modal inventory or catalogue references changed')
    if len(re.findall(r'UG Admissions\s*[-–]\s*Academic Year 2027\s*[-–]\s*28', clean(' '.join(parser.visible)))) != 1:
        raise InvalidSource('Ramaiah 2027–28 catalogue year missing or ambiguous')
    result = {}
    for modal, slug, title, *_ in RAMAIAH_ROWS:
        visible = clean(' '.join(parser.modals[modal]))
        if not visible.startswith(title + ' ×'):
            raise InvalidSource('Ramaiah programme title changed: ' + slug)
        k = r'(?<![-\w])(?:Karnataka Students Fee|Fee Karnataka Students)\s*\(2027 Batch\)'
        n = r'(?:Non-Karnataka Students Fee|Fee Non-Karnataka Students)\s*\(2027 Batch\)'
        tokens = INR_TOKEN
        # The source typesets 100000 as 1,00000 in these two known science modals.
        if slug in ('electronics', 'genetics'):
            tokens = '(?:' + tokens + '|1,00000)'
        row = r'Academic Fee I Year II Year III Year Fee' + (r' Rs\.\s*(' + tokens + ')') * 3
        def amounts(block):
            match = re.fullmatch(row, block.strip())
            if not match:
                raise InvalidSource('Ramaiah academic-fee row shape changed: ' + slug)
            return tuple(100000 if value == '1,00000' else parse_number(value) for value in match.groups())
        local = amounts(source_block(visible, k, n))
        outside = amounts(source_block(visible, n, r'Additional Category Fees Only for Ist Year'))
        if local[1:] != outside[1:] or not all(v > 0 for v in (*local, *outside)):
            raise InvalidSource('Ramaiah later-year residency schedule changed: ' + slug)
        processing = single_positive(visible, r'Application Processing Fee:\s*Rs\.\s*(' + INR_TOKEN + r')/-\s*\(non-refundable\)')
        linked = parser.links.get(modal, 0)
        if linked > 1:
            raise InvalidSource('duplicated Ramaiah catalogue link: ' + slug)
        result[slug] = dict(zip(RAMAIAH_FIELDS, (local[0], outside[0], *local[1:], processing, bool(linked))))
    return result


def ramaiah_baseline():
    return {slug: dict(zip(RAMAIAH_FIELDS, (local, outside, second, third, 1200, linked)))
            for _, slug, _, local, outside, second, third, linked in RAMAIAH_ROWS}


def compare_ramaiah(observed):
    baseline = ramaiah_baseline()
    changed = [{'programme': slug, 'field': field, 'before': old, 'after': observed[slug][field]}
               for slug, row in baseline.items() for field, old in row.items() if old != observed[slug][field]]
    return {'status': 'drift-review' if changed else 'unchanged', 'baselineRows': len(baseline),
            'observedRows': len(observed), 'changed': changed,
            'publishedIds': ['ramaiah-asc-2027-' + slug for slug in baseline],
            'catalogueLinkedRows': sum(v['catalogueLinked'] for v in observed.values()),
            'scope': '2027–28 catalogue; Karnataka and outside Karnataka first-year academic fees, common advertised years II and III, non-refundable application processing fee and fee-modal catalogue link status. Additional category fees and professional fees, admission eligibility and availability not certified.',
            'sourceReviewNotes': ['BA Political Science catalogue and fee modal have different subject combination titles.',
                                  'B.Com Financial Technology fee modal gives inconsistent board thresholds (50% and 40%); no numeric threshold published.',
                                  'BCA Data Science fee modal exists but has no current main catalogue link; direct admissions confirmation needed.',
                                  'Two science modals print 100000 as 1,00000; existing exact typo interpreted as 100000.']}


SP_PUNE_GROUPS = (
    ('B. A.', ('ba-aided', 7700, 9000), ('ba-unaided', 23490, 31740)),
    ('B. Com.', ('bcom-aided', 8000, 9600), ('bcom-unaided', 27890, 38140)),
    ('B. Sc.', ('bsc-aided', 8410, 9860), ('bsc-unaided', 35810, 54760)),
    ('B. B. A.', ('bba-aided', None, None), ('bba-unaided', None, None)),
    ('B. Sc. Computer Science', ('cs-aided', None, None), ('cs', 52945, 83845)),
    ('B. Sc. Biotechnology', ('biotech-aided', None, None), ('biotech', 61585, 100335)),
    ('B. Sc. Microbiology', ('micro-aided', None, None), ('micro', 37460, 56410)),
    ('BA (Civil Services)', ('civil-aided', None, None), ('civil', 56580, 99080)),
    ('B.Sc. AI & ML', ('ai-aided', None, None), ('ai', 77085, 131335)),
    ('B.Sc. Cyber Security', ('cyber-aided', None, None), ('cyber', 77085, 131335)),
    ('B.Sc. Data Science', ('data-aided', None, None), ('data', 72085, 121335)),
)


def sp_pune_pdf_text(raw):
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected a complete SP Pune PDF')
    try:
        p = subprocess.run(['pdftotext', '-layout', '-', '-'], input=raw,
                           stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=30, check=False)
    except subprocess.TimeoutExpired as exc:
        raise InvalidSource('SP Pune PDF extraction timed out') from exc
    if p.returncode or not p.stdout or len(p.stdout) > 100000:
        raise InvalidSource('SP Pune fee table could not be extracted')
    return p.stdout.decode('utf-8', errors='strict').rstrip('\f\n')


def sp_pune_rows(page):
    visible = clean(page)
    if ('SIR PARASHURAMBHAU COLLEGE (Empowered Autonomous)' not in visible or
        'FYBSc Data Science for AY 2026-27' not in visible or
        not re.search(r'MH-Open Non-MH SAARC Foreign SC/ST', visible)):
        raise InvalidSource('SP Pune institution, cycle or domicile column labels missing')
    lines = [clean(line.strip()) for line in page.splitlines()]
    first = next((i for i,line in enumerate(lines) if re.match(r'^FY Grant ',line)), -1)
    if first < 0:
        raise InvalidSource('SP Pune fee row boundary missing')
    body = [line for line in lines[first:] if line]
    if len(body) != len(SP_PUNE_GROUPS)*3:
        raise InvalidSource('SP Pune fee table row count changed')
    result = {}
    for i,(title, aided, unaided) in enumerate(SP_PUNE_GROUPS):
        grant, name, no_grant = body[i*3:i*3+3]
        if name != str(i+1) + ' ' + title:
            raise InvalidSource('SP Pune programme title/order changed: ' + title)
        for prefix, line, (slug, _, _) in [('FY Grant ', grant, aided), ('FY No Grant ', no_grant, unaided)]:
            if not line.startswith(prefix):
                raise InvalidSource('SP Pune route scope changed: ' + slug)
            cells = line[len(prefix):].split()
            if len(cells) != 8:
                raise InvalidSource('SP Pune category count changed: ' + slug)
            if all(c in ('-', 'Loading…', 'Loading...') for c in cells):
                pair = (None, None)
                status = 'loading' if any(c.startswith('Loading') for c in cells) else 'not-published'
            elif all(re.fullmatch(INR_TOKEN, c) for c in cells):
                amounts = tuple(parse_number(c) for c in cells)
                if any(x <= 0 for x in amounts):
                    raise InvalidSource('SP Pune non-positive category fee: ' + slug)
                pair = amounts[:2]
                status = 'published'
            else:
                raise InvalidSource('SP Pune ambiguous category cells: ' + slug)
            result[slug] = {'firstYearAcademic': pair[0], 'nonMaharashtraFirstYearAcademic': pair[1], 'sourceRowStatus': status}
    return result


def sp_pune_baseline():
    return {slug: {'firstYearAcademic': mh, 'nonMaharashtraFirstYearAcademic': other,
                   'sourceRowStatus': 'published' if mh is not None else ('loading' if slug == 'bba-unaided' else 'not-published')}
            for _, aided, unaided in SP_PUNE_GROUPS for slug,mh,other in (aided,unaided)}


def compare_sp_pune(observed):
    baseline = sp_pune_baseline()
    changed = [{'programme': slug,'field': key,'before': value,'after': observed[slug][key]}
               for slug,row in baseline.items() for key,value in row.items() if value != observed[slug][key]]
    return {'status': 'drift-review' if changed else 'unchanged', 'baselineRows': len(baseline),
            'observedRows': len(observed), 'changed': changed,
            'publishedIds': ['sp-pune-2026-' + slug for slug,row in baseline.items() if row['sourceRowStatus']=='published'],
            'scope': '2026–27 FY Maharashtra Open and Non-MH official fee PDF; checks all 22 grant/no grant row states and these two amount columns only. BBA no-grant remains Loading and no fee imputed. Other category amounts and current admission eligibility not certified.'}


GOA_ROWS = (
    ('ba', 'F.Y.B.A.', 8010, 5510),
    ('psych', 'F.Y.B.A. in Psychology Major', 9010, 5510),
    ('bsc', 'F.Y.B.Sc. - Micro/Chem./Botany/Physics/Maths', 9550, 5600),
    ('cs', 'F.Y.B.Sc. in Computer Science', 11380, 4780),
    ('electronics', 'F.Y.B.Sc. in Electronics', 12200, 5600),
    ('bcom', 'F.Y.B.Com.', 8010, 5510),
)
JEDHE_ROWS = (
    ('ba-aided', 'Aided Divisions', 'F.Y.B.A.', 'S.Y.B.A.', 'T.Y.B.A.', 7410, 5820, 5600, 8710),
    ('ba-unaided', 'Non-Aided Divisions', 'F.Y.B.A.', 'S.Y.B.A.', 'T.Y.B.A.', 7410, 5820, 5600, 8710),
    ('bcom-aided', 'Aided Divisions', 'F.Y.B.COM', 'S.Y.B.COM', 'T.Y.B.COM', 8910, 6470, 6400, 10510),
    ('bcom-unaided', 'Non-Aided Divisions', 'F.Y.B.COM', 'S.Y.B.COM', 'T.Y.B.COM', 17610, 15120, 15000, 27860),
    ('bcom-ca', 'B.Com-CA', 'F.Y.B. Com-CA', 'S.Y.B. Com-CA', 'T.Y.B. Com-CA', 39420, 38100, 38400, 56820),
    ('bsc', 'Science', 'F.Y.B.Sc', 'S.Y.B.Sc', 'T.Y.B.Sc', 25690, 24050, 23830, 32690),
    ('cs', 'B.Sc-Comp.Sci. i.e. BCS', 'F.Y.B.Sc-(CS)', 'S.Y.B.Sc-(CS)', 'T.Y.B.Sc-(CS)', 38840, 37000, 36780, 50240),
)
JEDHE_HEADER = ['Course', 'Division', 'Intake Capacity', 'Class', 'Indian Students Passed from Maharashtra', 'Indian Students Passed from Outside Maharashtra']
JEDHE_FIELDS = ('firstYearAcademic', 'publishedSecondYearAcademic', 'publishedThirdYearAcademic', 'outsideMaharashtraFirstYearAcademic')
MD_ROWS = (
    ('ba', 'BACHELOR OF ARTS (NEP)', 9650),
    ('bcom', 'BACHELOR OF COMMERCE (NEP)', 10250),
    ('ba-unaided', 'BACHELOR OF ARTS (NEP) - UNAIDED', 16950),
    ('bcom-unaided', 'BACHELOR OF COMMERCE (NEP) - UNAIDED', 16950),
    ('bms', 'BACHELOR OF COMMERCE - MANAGEMENT STUDIES (NEP)', 26650),
    ('it', 'BACHELOR OF SCIENCE - INFORMATION TECHNOLOGY (NEP)', 32600),
    ('mass', 'BACHELOR OF ARTS - MASS COMMUNICATION (NEP)', 24240),
    ('finance', 'BACHELOR OF COMMERCE - ACCOUNTANCY AND FINANCE (NEP)', 21750),
    ('insurance', 'BACHELOR OF COMMERCE - ACCOUNTANCY FINANCE AND INSURANCE (NEP)', 21750),
    ('travel', 'BACHELOR OF COMMERCE - TRAVEL AND TOURISM MANAGEMENT (NEP)', 60500),
    ('event', 'BACHELOR OF COMMERCE - EVENT MANAGEMENT (NEP)', 60500),
    ('market', 'BACHELOR OF COMMERCE - FINANCIAL MARKETS (NEP)', 71000),
    ('animation', 'BACHELOR OF SCIENCE - ANIMATION AND VFX (NEP)', 71000),
    ('ai', 'BACHELOR OF SCIENCE - COMPUTER SCIENCE AND ARTIFICIAL INTELLIGENCE (NEP)', 71000),
)
MD_NAME = 'SHRI M.D.SHAH MAHILA COLLEGE OF ARTS & COMMERCE, MALAD(W), MUMBAI'
MD_YEAR = 'FEE SCHEDULE FOR ALL UG & PG SECTION FOR THE YEAR 2026-2027'
MD_FIRST = 'DEGREE COLLEGE - FIRST YEAR UG & PG'
MD_SECOND = 'DEGREE COLLEGE - SECOND YEAR UG & PG'


def goa_amounts(raw):
    # Only the dated PDF, not the college's rolling admissions page.
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected a complete Xavier Mapusa PDF')
    p = subprocess.run(['pdftotext', '-layout', '-', '-'], input=raw, stdout=subprocess.PIPE,
                       stderr=subprocess.DEVNULL, timeout=30, check=False)
    if p.returncode or not p.stdout or len(p.stdout) > 100000:
        raise InvalidSource('Xavier Mapusa PDF extraction failed')
    return goa_table(p.stdout.decode('utf-8', errors='strict'))


def goa_table(page):
    visible = clean(page)
    scopes = ('ST. XAVIER’S COLLEGE, MAPUSA-GOA',
              'FEE STRUCTURE FOR FY/SY/TYBA/B.SC./ B.COM. FOR THE ACADEMIC YEAR 2026-27',
              'Fees for Fees under Fee Waiver Scheme General (Eligible for SC / ST/Orphaned Category students)*',
              'Dated: 23rd April, 2026', 'The Examination fees to be paid later')
    if not all(x in visible for x in scopes):
        raise InvalidSource('Xavier Mapusa institution, cycle, columns, or examination scope changed')
    body = visible.split('Category students)*', 1)[1].split('Note:', 1)[0]
    # Only the six first-year published rows; the seventh is the next-year boundary.
    m = re.search(r'\b7 S\.Y\.B\.A\.', body)
    if not m:
        raise InvalidSource('Xavier Mapusa first-year boundary changed')
    rows = body[:m.start()].strip()
    result = {}
    for i,(slug,title,_,_) in enumerate(GOA_ROWS,1):
        match = re.match(r'^' + str(i) + ' ' + re.escape(title) + r' (' + INR_TOKEN + r') (' + INR_TOKEN + r')(?: |$)', rows)
        if not match:
            raise InvalidSource('Xavier Mapusa first-year row changed: ' + slug)
        fee, waiver = (parse_number(x) for x in match.groups())
        if not 0 < waiver <= fee:
            raise InvalidSource('Xavier Mapusa waiver exceeds standard fee or nonpositive fee')
        result[slug] = {'firstYearAcademic': fee, 'publishedFeeWaiverSchedule': waiver}
        rows = rows[match.end():].strip()
    if rows:
        raise InvalidSource('Xavier Mapusa extra first-year row')
    return result


def jedhe_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if ('Appasaheb Jedhe Arts, Commerce & Science College, Pune' not in visible or
        visible.count('FEES FOR THE ACADEMIC YEAR 2026-27') != 1 or parser.rows.count(JEDHE_HEADER) != 1):
        raise InvalidSource('Jedhe cycle or domicile column header changed')
    rows = parser.rows[parser.rows.index(JEDHE_HEADER)+1:]
    end = next((i for i,r in enumerate(rows) if r and r[0]=='B.Sc - I.T.'), -1)
    if end < 0:
        raise InvalidSource('Jedhe published programme block boundary missing')
    rows = [r for r in rows[:end] if any(r)]
    if len(rows) != 23 or rows[0] != ['Arts','','','','',''] or rows[7] != ['Commerce','','','','','']:
        raise InvalidSource('Jedhe programme or stream count changed')
    rows = rows[1:7] + rows[8:]
    result = {}
    for i,(slug,route,fy,sy,ty,*_) in enumerate(JEDHE_ROWS):
        group = rows[3*i:3*i+3]
        if any(len(r)!=6 for r in group) or group[0][0] != route or [r[3] for r in group] != [fy,sy,ty]:
            raise InvalidSource('Jedhe programme, year or route changed: ' + slug)
        local = [parse_number(r[4]) for r in group]
        outside = [parse_number(r[5]) for r in group]
        if min(local + outside) <= 0:
            raise InvalidSource('Jedhe nonpositive academic fee')
        result[slug] = dict(zip(JEDHE_FIELDS, (*local,outside[0])))
    return result


def md_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8', errors='strict'))
    visible = clean(' '.join(parser.visible))
    normalize = lambda value: re.sub(r'₹\s+', '₹', re.sub(r'\s+(?=[./])', '', value)).strip()
    first = normalize(source_block(visible, MD_FIRST, MD_SECOND))
    header = [[MD_NAME],[MD_YEAR],['SR. NO.','COURSES','TOATAL FEES']]
    if not first.startswith(' '.join(' '.join(r) for r in header)):
        raise InvalidSource('MD Shah first-year institution, cycle or header changed')
    matches = [i for i in range(len(parser.rows)-2) if parser.rows[i:i+3] == header]
    if not matches:
        raise InvalidSource('MD Shah first-year table missing')
    # Only select the first block if its exact row values are also in that section.
    rows = parser.rows[matches[0]+3:matches[0]+3+len(MD_ROWS)]
    if len(rows)!=len(MD_ROWS):
        raise InvalidSource('MD Shah missing first-year UG rows')
    result = {}
    for i,((slug,title,_),row) in enumerate(zip(MD_ROWS,rows),1):
        if len(row)!=3 or row[:2] != [str(i),title] or normalize(' '.join(row)) not in first:
            raise InvalidSource('MD Shah programme or first-year table changed: ' + slug)
        match = re.fullmatch(r'₹ ?(' + INR_TOKEN + r') ?/-', row[2])
        if not match or parse_number(match[1]) <= 0:
            raise InvalidSource('MD Shah invalid first-year amount: ' + slug)
        result[slug] = {'firstYearAcademic': parse_number(match[1])}
    if not re.search(r'\b15 MASTER OF ARTS - ENGLISH \(NEP\)', first):
        raise InvalidSource('MD Shah UG to PG programme boundary changed')
    return result


def regional_baseline(kind):
    if kind == 'goa':
        return {slug:{'firstYearAcademic':fee,'publishedFeeWaiverSchedule':waiver} for slug,_,fee,waiver in GOA_ROWS}
    if kind == 'jedhe':
        return {slug:dict(zip(JEDHE_FIELDS, fees)) for slug,_,_,_,_,*fees in JEDHE_ROWS}
    if kind == 'md':
        return {slug:{'firstYearAcademic':fee} for slug,_,fee in MD_ROWS}
    raise ValueError('unknown regional source')


def compare_regional(observed, kind, prefix, scope):
    baseline = regional_baseline(kind)
    if set(observed) != set(baseline) or any(set(row)!=set(baseline[slug]) for slug,row in observed.items()):
        raise InvalidSource('regional baseline programme or fee fields mismatch')
    changed = [{'programme':slug,'field':key,'before':value,'after':observed[slug][key]}
               for slug,row in baseline.items() for key,value in row.items() if observed[slug][key]!=value]
    return {'status':'drift-review' if changed else 'unchanged','baselineRows':len(baseline),
            'observedRows':len(observed),'changed':changed,'publishedIds':[prefix+slug for slug in baseline],
            'scope':scope}



MIT_GENERAL = (
    ('bcom','B.Com.',75000,93500), ('cs','B.Sc. Computer Science',124000,165000),
    ('cyber','B.Sc. Cyber and Digital Science',118000,157000),
    ('it','B.Sc. Information Technology',134000,164000),
    ('animation','B.Sc. Animation',110000,171000), ('aiml','B.Sc. AIML',144000,192000),
    ('data','B.Sc. Data Science',144000,192000), ('msc-imca','M.Sc. (IMCA)',70000,107000),
    ('msc-data','M.Sc. Data Science',126000,162000), ('msc-it','M.Sc. Information Technology',117000,150000),
    ('msc-cs','M.Sc. Computer Science',136000,173000), ('msc-ca','M.Sc. Computer Application',117000,150000),
    ('msc-cyber','M.Sc. Cyber Security',136000,173000),
)
MIT_AI = (
    ('bca',73043,10957,2385,86385,36522,49864,13342),
    ('bba',70000,10500,2385,82885,35000,47885,12885),
    ('bba-ib',70000,10500,2385,82885,35000,47885,12885),
)
MIT_CATEGORY = ('OPEN','TFWS','OBC','EBC','EWS','SEBC','NT','SBC','SC','ST',
                'OBC-Girls','EBC-Girls','EWS-Girls','SEBC-Girls')


def mit_ai_values(tuition, development, university, total, partial_tuition, partial, waived):
    return dict(firstYearAcademic=total, tuition=tuition, development=development, university=university,
                tfwsFirstYearAcademic=waived, obcEbcEwsSebcFirstYearAcademic=partial,
                ntSbcFirstYearAcademic=waived, scStFirstYearAcademic=university,
                obcEbcEwsSebcGirlsFirstYearAcademic=waived, partialFeeTuition=partial_tuition)


def west_baseline(kind):
    if kind == 'mit':
        return {**{slug:dict(firstYearAcademic=local,otherStateFirstYearAcademic=other)
                   for slug,_,local,other in MIT_GENERAL},
                **{slug:mit_ai_values(*fees) for slug,*fees in MIT_AI}}
    specs = {'dhempe-ba':(('ba',8660,2000),('ba-psychology',9160,2000)),
             'dhempe-bsc':(('bsc',9700,2000),('bsc-maths',9700,2000),('bsc-cs',11530,3000)),
             'dhempe-biotech':(('biotech',74969,64549),)}
    return {slug:dict(firstYearAcademic=fee,tuition=tuition,
                      **({'otherCharges':1150,'refundableDeposits':240} if slug=='biotech' else {}))
            for slug,fee,tuition in specs[kind]}


def mit_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if 'MIT Arts, Commerce & Science College, Alandi' not in visible:
        raise InvalidSource('MIT ACSC institution changed')
    block = source_block(visible, r'First Year Fees Structure for the Academic Year 2026-2027 \(Autonomous College\)',
                         'Important Notes')
    scopes = ('UG AICTE Programs (BCA, BBA, BBA IB)', 'Fees Structure AICTE Courses 2026-27',
              'B.C.A.', 'B.B.A. | B.B.A. (International Business)')
    if not all(label in block for label in scopes):
        raise InvalidSource('MIT ACSC cycle or programme scope changed')
    note = source_block(visible,'Important Notes','AI Assistant')
    if not all(label in note for label in ('First Year for the Academic Year 2026–27',
            'subsequently approved by the Scholarship Department','less than Rs. 8.00 Lakh',
            'Non-Creamy Layer Certificate valid up to 31st March 2027',
            'Maharashtra State (MS) Candidates – Rs. 650/-','Other than Maharashtra State (OMS) Candidates – Rs. 1,150/-')):
        raise InvalidSource('MIT ACSC scholarship or separate eligibility fee terms changed')
    general = block.split('PG Programs ',1)[1].split('Fees Structure AICTE Courses',1)[0]
    # Ignore decorative emoji only. Preserve the exact labels, category order and all amounts.
    general = clean(re.sub(r'[^\w\s.,()₹-]', '', general))
    result = {}
    for slug,title,*_ in MIT_GENERAL:
        match = re.match(re.escape(title)+' Maharashtra State Candidate ₹ ('+INR_TOKEN+
                         ') Other than Maharashtra State Candidate ₹ ('+INR_TOKEN+')(?: |$)',general)
        if not match:
            raise InvalidSource('MIT ACSC missing or changed programme: '+slug)
        local,other = map(parse_number,match.groups())
        if min(local,other)<=0:
            raise InvalidSource('MIT ACSC nonpositive programme fee')
        result[slug] = dict(firstYearAcademic=local,otherStateFirstYearAcademic=other)
        general=general[match.end():].strip()
    if general:
        raise InvalidSource('MIT ACSC extra programme in general schedule')
    header=['Category','Tuition Fees','Development Fees','University Fees','Total (₹)']
    if len(parser.rows)!=30 or parser.rows[0]!=header or parser.rows[15]!=header:
        raise InvalidSource('MIT ACSC AICTE table header or row count changed')
    table_sections=source_block(block,r'B\.C\.A\.',r'B\.B\.A\. \| B\.B\.A\. \(International Business\)')
    bba_section=block.split('B.B.A. | B.B.A. (International Business)',1)[1]
    for index,section in ((0,table_sections),(15,bba_section)):
        flattened=clean(' '.join(' '.join(row) for row in parser.rows[index:index+15]))
        if flattened not in section:
            raise InvalidSource('MIT ACSC table does not match labelled programme section')
    for index,slugs in ((0,('bca',)),(15,('bba','bba-ib'))):
        values={}
        for category,row in zip(MIT_CATEGORY,parser.rows[index+1:index+15]):
            if len(row)!=5 or row[0]!=category:
                raise InvalidSource('MIT ACSC AICTE category sequence changed')
            vals=[0 if c=='—' else parse_number(c) for c in row[1:]]
            if vals[-1]<=0 or sum(vals[:-1])!=vals[-1]:
                raise InvalidSource('MIT ACSC AICTE amount mismatch')
            values[category]=vals
        t,d,u,amount=values['OPEN']
        partial_t,_,_,partial=values['OBC']
        waived=values['TFWS'][-1]
        if min(t,d,u,partial_t)<=0 or partial_t>t or any(values[c]!=[partial_t,d,u,partial] for c in ('OBC','EBC','EWS','SEBC')) or any(values[c]!=[0,d,u,waived] for c in ('TFWS','NT','SBC','OBC-Girls','EBC-Girls','EWS-Girls','SEBC-Girls')) or any(values[c]!=[0,0,u,u] for c in ('SC','ST')):
            raise InvalidSource('MIT ACSC grouped category fees no longer identical')
        for slug in slugs:
            result[slug]=mit_ai_values(t,d,u,amount,partial_t,partial,waived)
    return result


def dhempe_pdf_text(raw):
    if not raw.startswith(b'%PDF-') or b'%%EOF' not in raw[-2048:]:
        raise InvalidSource('expected complete Dhempe PDF')
    p = subprocess.run(['pdftotext','-layout','-','-'],input=raw,stdout=subprocess.PIPE,
                       stderr=subprocess.DEVNULL,timeout=30,check=False)
    if p.returncode or not p.stdout or len(p.stdout)>100000:
        raise InvalidSource('Dhempe PDF extraction failed')
    return p.stdout.decode('utf-8',errors='strict')


def dhempe_table(page, kind):
    visible=clean(page)
    if 'DHEMPE COLLEGE OF ARTS & SCIENCE (AUTONOMOUS)' not in visible or 'semester examination' not in visible:
        raise InvalidSource('Dhempe institution or exam fee scope changed')
    def amounts(label,count,rs=False):
        rows=re.findall(r'^\s*'+re.escape(label)+r'\s+(.+)$',page,re.MULTILINE)
        if len(rows)!=1:
            raise InvalidSource('Dhempe missing or duplicate row '+label)
        cells=rows[0].split()
        if rs:
            if len(cells)!=2*count or cells[::2]!=['Rs.']*count:
                raise InvalidSource('Dhempe currency columns changed')
            cells=cells[1::2]
        if len(cells)!=count or any(not re.fullmatch(INR_TOKEN+r'\.00',c) for c in cells):
            raise InvalidSource('Dhempe fee column count or number changed')
        values=[parse_number(c[:-3]) for c in cells]
        if min(values)<=0:
            raise InvalidSource('Dhempe nonpositive fee')
        return values
    if kind=='dhempe-ba':
        if not all(x in visible for x in ('Schedule of College Fees 2026-2027','FYBA FYBA SYBA SYBA TYBA TYBA','General Psycho General Psycho General Psycho')):
            raise InvalidSource('Dhempe BA year or programme columns changed')
        ids=['ba','ba-psychology']; count=6
    elif kind=='dhempe-bsc':
        if not all(x in visible for x in ('Schedule of College Fees 2026-27','FYBSc FYBSc FYBSc SYBSc SYBSc SYBSc TYBSc TYBSc TYBSc','General Maths Comp.Sc. General Maths Comp. Sc. General Maths Comp. Sc.')):
            raise InvalidSource('Dhempe BSc year or programme columns changed')
        ids=['bsc','bsc-maths','bsc-cs']; count=9
    else:
        if not all(x in visible for x in ('B.Sc. BIOTECHNOLOGY(Self Financing)','Academic Year 2026-2027','Particulars F.Y.B.Sc. S.Y.B.Sc. T.Y.B.Sc.','deposits are refundable')):
            raise InvalidSource('Dhempe Biotechnology year, programme or deposit scope changed')
        total=amounts('Grand Total Amount',3,True)[0]
        tuition=amounts('*Tuition Fees',3,True)[0]
        fees=amounts('Total Fees Amount',3,True)[0]
        deposits=sum(amounts(x,3,True)[0] for x in ('C.M. Deposit','Library Deposit','Laboratory Deposit'))
        other=amounts('Other Charges*',3,True)[0]
        if fees+deposits!=amounts('Total Amount',3,True)[0] or fees+deposits+other!=total or tuition>fees:
            raise InvalidSource('Dhempe Biotechnology total mismatch')
        return {'biotech':dict(firstYearAcademic=total,tuition=tuition,otherCharges=other,refundableDeposits=deposits)}
    total=amounts('Total Fees',count)
    tuition=amounts('Tution Fees',count)
    if any(t>f for t,f in zip(tuition,total)):
        raise InvalidSource('Dhempe total below tuition')
    return {slug:dict(firstYearAcademic=total[i],tuition=tuition[i]) for i,slug in enumerate(ids)}


def compare_west(observed,kind,prefix,scope):
    baseline=west_baseline(kind)
    if set(observed)!=set(baseline) or any(set(row)!=set(baseline[slug]) for slug,row in observed.items()):
        raise InvalidSource('west coast programme or fee fields mismatch')
    changed=[{'programme':slug,'field':key,'before':value,'after':observed[slug][key]}
             for slug,row in baseline.items() for key,value in row.items() if value!=observed[slug][key]]
    return {'status':'drift-review' if changed else 'unchanged','baselineRows':len(baseline),
            'observedRows':len(observed),'changed':changed,'publishedIds':[prefix+s for s in baseline],'scope':scope}


class FeeHeadingTable(FeeTable):
    def __init__(self):
        super().__init__()
        self.heading=None
        self.headings=[]

    def handle_starttag(self,tag,attrs):
        super().handle_starttag(tag,attrs)
        if tag=='h1' and not self.hidden:
            self.heading=[]

    def handle_endtag(self,tag):
        if tag=='h1' and self.heading is not None:
            self.headings.append(clean(' '.join(self.heading)))
            self.heading=None
        super().handle_endtag(tag)

    def handle_data(self,data):
        super().handle_data(data)
        if not self.hidden and self.heading is not None:
            self.heading.append(data)


def sjcc_values(registration,local,other,nri,foreign):
    return dict(firstYearAcademic=local+registration,programmeFee=local,admissionRegistration=registration,
                otherBoardFirstYearAcademic=other+registration,
                internationalBoardNriFirstYearAcademic=nri+registration,foreignFirstYearAcademic=foreign+registration)


def sjcc_amounts(raw,slug,title):
    p=FeeHeadingTable()
    p.feed(raw.decode('utf-8',errors='strict'))
    visible=clean(' '.join(p.visible))
    if p.headings!=[title] or "St. Joseph's College of Commerce (Autonomous)" not in visible:
        raise InvalidSource('SJCC institution or programme identity changed')
    block=source_block(visible,r'Fee Structure Admission Registration fee',r'Application Procedure')
    registrations=re.findall(r'^(?:\s*\(Non-Refundable\): Rs\.\s*('+INR_TOKEN+
                             r')|\s*:\s*₹('+INR_TOKEN+r')\s*\(non-refundable\))',block,re.I)
    if len(registrations)!=1:
        raise InvalidSource('SJCC nonrefundable registration scope changed')
    reg=parse_number(next(x for x in registrations[0] if x))
    if not reg or p.rows.count(SJCC_HEADER)!=1:
        raise InvalidSource('SJCC registration or board header changed')
    position=p.rows.index(SJCC_HEADER)
    rows=p.rows[position+1:position+4]
    if len(rows)!=3 or any(len(r)!=5 for r in rows) or [r[0] for r in rows]!=['1st year (2027–28)','2nd year (2028–29, approx.)','3rd year (2029–30, approx.)']:
        raise InvalidSource('SJCC fee cycle or year labels changed')
    flatten=lambda rows:clean(' '.join(' '.join(r) for r in rows)).replace(' ','')
    if flatten([SJCC_HEADER,*rows]) not in block.replace(' ',''):
        raise InvalidSource('SJCC fee table outside labelled section')
    values=[parse_number(x) for x in rows[0][1:]]
    if min(values)<=0:
        raise InvalidSource('SJCC nonpositive programme fee')
    if 'additional fees (if applicable)' not in block.lower():
        raise InvalidSource('SJCC fee exclusions section missing')
    # All published programme-specific external charges and exclusions must still
    # have the claimed labels and values. They never enter first-year academic total.
    extras=SJCC_EXTRA.get(slug,())
    if any(list(r) not in p.rows or flatten([r]) not in block.replace(' ','') for r in extras):
        raise InvalidSource('SJCC external fee amount or scope changed')
    if len(p.rows)<=position+6 or p.rows[position+4][0]!='Particulars':
        raise InvalidSource('SJCC separate additional fee table missing')
    expected=[['Two-wheeler parking (per annum)','6,500'],['Additional English / second language (per annum)','12,000'],*map(list,extras)]
    if p.rows[position+5:position+5+len(expected)]!=expected or not block.replace(' ','').endswith(flatten(expected)):
        raise InvalidSource('SJCC optional or professional charge schedule changed')
    return sjcc_values(reg,*values)


def review_sjcc(getter):
    from concurrent.futures import ThreadPoolExecutor
    def review(row):
        slug,path,title,*fees=row
        source=SJCC_BASE+path
        result={'source':source,'baseline':'institutions/west-coast-fees-2027.mjs','academicYear':'2027-28'}
        try:
            observed=sjcc_amounts(getter(source),slug,title)
            result.update(compare_curated_html(observed,sjcc_values(5000,*fees),'sjcc-2027-'+slug,
                '2027–28 first-year academic programme fee and nonrefundable admission registration, separate board/foreign routes; excluded application, optional language, parking, living and external professional charges; no later-year projections or admission eligibility certified.',
                '2027-28'))
        except (InvalidSource,OSError,ValueError,KeyError,TypeError,UnicodeError) as exc:
            result['status'],result['reason']=safe_error(exc)
        return 'sjcc-2027-'+slug+'-fees',result
    # Bound concurrent official page requests; source statuses independent.
    with ThreadPoolExecutor(max_workers=3) as pool:
        return dict(pool.map(review,SJCC_ROWS))


SHOOLINI_HEADER = [
    ['COURSE', 'Course Name on Application Form', 'SEM FEE (INR)', 'SEM FEE (INR)'],
    ['2027-28', '2027-28'],
    ['HP/J&K', 'NON-HP'],
]
SHOOLINI_EXCLUDED = ('UG', 'BSc (Advanced Hons) Dual Degree with University of Melbourne')
SHOOLINI_DUPLICATE = ('PHD', 'PhD Management')
SHOOLINI_SECURITY = 10000
SHOOLINI_ESCALATION = 5


def shoolini_baseline():
    # Read the published, literal JSON-compatible row array, not arbitrary JS.
    source = (Path(__file__).resolve().parents[1] / 'institutions/northern-fees-2027.mjs').read_text(encoding='utf-8')
    matches = re.findall(r'(?m)^const shooliniRows=(\[.*?\n\]);', source, re.S)
    if len(matches) != 1:
        raise InvalidSource('published Shoolini baseline array missing or ambiguous')
    rows = json.loads(matches[0])
    result = {}
    for level, name, hp, other in rows:
        key = (level, name)
        if key in result or level not in ('UG', 'PG', 'PHD') or not isinstance(name, str) or not name:
            raise InvalidSource('duplicate or invalid published Shoolini programme')
        if any(type(v) is not int or not 0 < v <= 10000000 for v in (hp, other)):
            raise InvalidSource('invalid published Shoolini amount')
        result[key] = (hp, other)
    if len(result) != 148:
        raise InvalidSource('published Shoolini baseline count changed; manual review required')
    return result


def shoolini_amounts(raw):
    p = FeeTable()
    p.feed(raw.decode('utf-8', errors='strict'))
    visible = clean(' '.join(p.visible))
    heading = 'Fee Structure for Academic Year 2027 - 28*'
    end = 'Admissions Open: 2027'
    if not visible.startswith('Fees Structure | Shoolini University') or visible.count(heading) != 1 or visible.count(end) != 1:
        raise InvalidSource('Shoolini institution or academic cycle changed')
    start = visible.index(heading) + len(heading)
    finish = visible.index(end, start)
    block = visible[start:finish].strip()
    if len(block) > 15000 or p.rows[:3] != SHOOLINI_HEADER:
        raise InvalidSource('Shoolini table or domicile column order changed')
    table = ' '.join(' '.join(row) for row in p.rows)
    if not block.startswith(table):
        raise InvalidSource('Shoolini fee rows outside labelled fee section')
    notes = block[len(table):].strip()
    note_match = re.fullmatch(
        r'\* Fee charged as per HP Government or lower \*There is (\d+)% annual escalation in the tuition fee '
        r'\*One time (' + INR_TOKEN + r') academic security \(refundable after degree completion\)', notes)
    if not note_match:
        raise InvalidSource('Shoolini academic security, annual escalation or refund scope changed')
    escalation, security = int(note_match[1]), parse_number(note_match[2])
    if not 0 <= escalation <= 100 or security <= 0:
        raise InvalidSource('invalid Shoolini escalation or security')
    # More than a minor count change can indicate a truncated page. Never
    # silently certify an incomplete schedule or a changed duplicate value.
    if not 140 <= len(p.rows[3:]) <= 180:
        raise InvalidSource('Shoolini fee schedule row count outside reviewed range')
    result = {}
    duplicate_count = excluded_count = 0
    for row in p.rows[3:]:
        if len(row) != 4 or row[0] not in ('UG', 'PG', 'PHD') or not row[1]:
            raise InvalidSource('invalid Shoolini programme row')
        key = (row[0], row[1])
        fees = tuple(parse_number(value) for value in row[2:])
        if min(fees) <= 0:
            raise InvalidSource('nonpositive Shoolini semester fee')
        if key == SHOOLINI_EXCLUDED:
            excluded_count += 1
            continue
        if key in result:
            if key != SHOOLINI_DUPLICATE or result[key] != fees:
                raise InvalidSource('ambiguous or contradictory Shoolini programme duplicate')
            duplicate_count += 1
            continue
        result[key] = fees
    if duplicate_count != 1 or excluded_count != 1:
        raise InvalidSource('known Shoolini duplicate or overseas dual-degree exclusion changed')
    return result, security, escalation


def shoolini_values(hp, other, security):
    return dict(semesterFee=other, annualTuition=other*2,
                refundableAcademicSecurity=security, firstYearAcademic=other*2+security,
                hpJkSemesterFee=hp, hpJkFirstYearAcademic=hp*2+security)


def compare_shoolini(parsed):
    observed, security, escalation = parsed
    baseline = shoolini_baseline()
    slug = lambda name: 'shoolini-2027-' + re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    def record(key):
        return {'level': key[0], 'programme': key[1], 'publishedId': slug(key[1])}
    changed = []
    for key in sorted(baseline.keys() & observed.keys()):
        before = shoolini_values(*baseline[key], SHOOLINI_SECURITY)
        after = shoolini_values(*observed[key], security)
        for field in before:
            if before[field] != after[field]:
                changed.append({**record(key), 'field': field, 'before': before[field], 'after': after[field]})
    if escalation != SHOOLINI_ESCALATION:
        changed.append({'field': 'annualEscalationPercent', 'before': SHOOLINI_ESCALATION, 'after': escalation})
    added = sorted(observed.keys() - baseline.keys())
    removed = sorted(baseline.keys() - observed.keys())
    return {'status': 'drift-review' if changed or added or removed else 'unchanged',
            'baselineRows': len(baseline), 'observedRows': len(observed),
            'publishedIds': [slug(key[1]) for key in baseline], 'changed': changed,
            'addedProgrammes': [record(key) for key in added], 'removedProgrammes': [record(key) for key in removed],
            'scope': '2027-28 Shoolini domestic programme semester fees, separate HP/J&K and non-HP categories, once-only refundable academic security and annual escalation. Two semesters annualized; overseas dual degree excluded; one identical duplicate excluded. No eligibility, hostel, living costs or future guaranteed prices certified.'}


CU_CSE_HEADER = ['Program Fee', 'Amount', 'Program Duration']
CU_CSE_EXTRA_HEADER = ['Other Fee Details', 'Amount']


def cu_cse_amounts(raw):
    p = FeeTable()
    p.feed(raw.decode('utf-8', errors='strict'))
    visible = clean(' '.join(p.visible))
    if not visible.startswith('Top and Best CSE Engineering College in Punjab, India - Chandigarh University CSE Engineering Admissions 2027 '):
        raise InvalidSource('Chandigarh University B.E. CSE institution or cycle changed')
    block = source_block(visible, r'Chandigarh University Computer Science & Engineering Eligibility & Fee Details',
                         r'Computer Science & Engineering Scholarships')
    if p.rows.count(CU_CSE_HEADER) != 1 or p.rows.count(CU_CSE_EXTRA_HEADER) != 1:
        raise InvalidSource('CU B.E. CSE fee scope missing or ambiguous')
    index = p.rows.index(CU_CSE_HEADER)
    rows = p.rows[index:index+6]
    if len(rows) != 6 or rows[2] != CU_CSE_EXTRA_HEADER or [row[0] for row in rows[1:] if row != CU_CSE_EXTRA_HEADER] != [
            'Semester Fee', 'Examination Fee', 'Security', 'Uniform Fee']:
        raise InvalidSource('CU B.E. CSE fee labels changed')
    if len(rows[1]) != 3 or rows[1][2] != '4.0 Years' or any(len(row) != 2 for row in rows[3:]):
        raise InvalidSource('CU B.E. CSE duration or other charge columns changed')
    if not block.strip().endswith(' '.join(' '.join(row) for row in rows)):
        raise InvalidSource('CU B.E. CSE fees outside labelled section')
    def amount(cell):
        match = re.fullmatch('(' + INR_TOKEN + r')\s*/- INR', cell)
        if not match or not parse_number(match[1]):
            raise InvalidSource('CU B.E. CSE nonpositive or invalid INR amount')
        return parse_number(match[1])
    semester, exam, security, uniform = map(amount, [rows[1][1], *[row[1] for row in rows[3:]]])
    return dict(semesterFee=semester, annualProgrammeFee=semester*2, examinationFeeListed=exam,
                securityListed=security, uniformFeeListed=uniform)


CU_CSE_BASELINE = dict(semesterFee=165000, annualProgrammeFee=330000,
                       examinationFeeListed=2500, securityListed=2000, uniformFeeListed=2500)


def cu_dynamic_page(raw, code, title):
    html = raw.decode('utf-8', errors='strict')
    p = FeeTable()
    p.feed(html)
    visible = clean(' '.join(p.visible))
    heading = 'Chandigarh University ' + title + ' Eligibility & Fee Details'
    if visible.count(heading) != 1 or visible.count('CUCET 2027') != 1:
        raise InvalidSource('CU programme page or current admissions heading changed')
    # The official page contains one script in its specifically designated fee
    # section. Validate, but never execute, the script and locked programme ID.
    codes = re.findall(r'<div class="program-fee">\s*<script>\s*setTimeout\(function\s*\(\)\s*\{\s*var PCode\s*=\s*\'([A-Z0-9]+)\';\s*GetRegularProgramDetails\(PCode,\s*\'program-fee\'\)', html)
    # Both reviewed versions use the same relative, read-only endpoint;
    # some official programme pages use an absolute script URL, others relative.
    version = '2.71' if code in ('BP201', 'BL201') else '2.72'
    scripts = re.findall(r'<script\s+src="([^"]*programdetails2\.0\.js[^"]*)"', html)
    allowed_scripts = {prefix + 'assets/js/programdetails2.0.js?v=' + version
                       for prefix in ('https://www.cuchd.in/', '../')}
    if codes != [code] or len(scripts) != 1 or scripts[0] not in allowed_scripts:
        raise InvalidSource('CU public programme fee route or programme code changed')
    return True


def fetch_cu_detail(code, referer):
    if not any(code==row[2] and referer==CU_BASE+row[1] for row in CU_DYNAMIC_ROWS):
        raise InvalidSource('CU programme code and source not in fixed registry')
    request = Request(CU_DETAIL_ENDPOINT,
                      data=json.dumps({'ProgramCode':code}).encode('ascii'),
                      headers={'Content-Type':'application/json; charset=utf-8','Accept':'application/json',
                               'Referer':referer,'User-Agent':'GyanSetu/1.0 public fee review'},
                      method='POST')
    # This named GetRegularProgramDetails endpoint is the public read-only
    # request used by each official programme page; no state mutation or creds.
    with build_opener(KnownRedirect()).open(request, timeout=25) as response:
        if response.status!=200 or not response.headers.get('Content-Type','').lower().startswith('application/json'):
            raise InvalidSource('unexpected CU programme detail response status or type')
        if response.headers.get('Content-Encoding','identity').lower()!='identity':
            raise InvalidSource('unexpected CU programme detail encoding')
        raw=response.read(1024*1024+1)
        if not raw or len(raw)>1024*1024:
            raise InvalidSource('CU programme detail response empty or oversized')
    return raw


def cu_dynamic_values(raw, duration, include_extras):
    payload=json.loads(raw.decode('utf-8',errors='strict'))
    if type(payload) is not dict or not isinstance(payload.get('d'),str):
        raise InvalidSource('invalid CU programme detail payload')
    fragment=payload['d']
    if fragment.count('<div class="program_details">')!=1:
        raise InvalidSource('CU programme detail identity marker changed')
    p=FeeTable()
    p.feed(fragment)
    rows=p.rows
    if len(rows)!=6 or rows[0]!=CU_CSE_HEADER or rows[2]!=CU_CSE_EXTRA_HEADER or len(rows[1])!=3:
        raise InvalidSource('invalid CU dynamic fee table layout')
    if rows[1][0]!='Semester Fee' or rows[1][2]!=f'{duration}.0 Years' or any(len(r)!=2 for r in rows[3:]) or [r[0] for r in rows[3:]]!=['Examination Fee','Security','Uniform Fee']:
        raise InvalidSource('CU programme duration or charge labels changed')
    visible=clean(' '.join(p.visible))
    if not visible.endswith(' '.join(' '.join(row) for row in rows)):
        raise InvalidSource('CU programme fee columns not in visible section')
    def amount(cell):
        match=re.fullmatch('('+INR_TOKEN+r')\s*/- INR',cell)
        if not match or not parse_number(match[1]):
            raise InvalidSource('invalid CU programme detail amount')
        return parse_number(match[1])
    semester,exam,security,uniform=map(amount,[rows[1][1],*[r[1] for r in rows[3:]]])
    return dict(semesterFee=semester,annualProgrammeFee=semester*2,
                **(dict(examinationFeeListed=exam,securityListed=security,uniformFeeListed=uniform) if include_extras else {}))


def review_cu_dynamic(getter, detail_getter=fetch_cu_detail):
    from concurrent.futures import ThreadPoolExecutor
    def review(spec):
        id,path,code,title,fee,duration,extras=spec
        source=CU_BASE+path
        result={'source':source,'detailsSource':CU_DETAIL_ENDPOINT,'baseline':'institutions/northern-fees-2027.mjs',
                'academicYear':'rolling fee response; linked 2027 admission page','programmeCode':code}
        try:
            cu_dynamic_page(getter(source),code,title)
            observed=cu_dynamic_values(detail_getter(code,source),duration,extras)
            baseline=dict(semesterFee=fee,annualProgrammeFee=fee*2,
                          **(dict(examinationFeeListed=2500,securityListed=2000,uniformFeeListed=CU_UNIFORM_FEES.get(code,2850)) if extras else {}))
            result.update(compare_curated_html(observed,baseline,'cuchd-2027-'+id,
                'Rolling official public programme details, matched to locked code on current CUCET 2027 page. Two semesters annualized; separately published charges compared only where explicitly included in GyanSetu. No scholarship, eligibility or other living costs certified.',result['academicYear']))
        except (InvalidSource,OSError,ValueError,KeyError,TypeError,UnicodeError) as exc:
            result['status'],result['reason']=safe_error(exc)
        return 'cuchd-2027-'+id+'-fees',result
    with ThreadPoolExecutor(max_workers=3) as pool:
        return dict(pool.map(review,CU_DYNAMIC_ROWS))


JNC_ROWS = (
    ('bvoc-banking', 'B.VOC – Banking & Finance', 102840, 115380, 125380, 142620, 162480),
    ('bcom-travel', 'B.COM [TM]', 118030, 132130, 142130, 177330, 202210),
    ('bcom', 'B.COM', 128030, 142300, 152300, 188520, 213810),
    ('bcom-logistics', 'B.COM [LSCM]', 124770, 138950, 148950, 184880, 210050),
    ('bcom-bda', 'B.COM [BDA]', 161590, 178550, 188550, 195160, 219000),
    ('bba', 'BBA', 165190, 182950, 192950, 250310, 275900),
    ('ba-hecos', 'History, Economics, Sociology (HECOS)', 78130, 95750, 105750, 124340, 151350),
    ('ba-hengs', 'History, English Literature, Sociology (HENGS)', 78140, 95760, 105760, 123910, 152030),
    ('ba-pecos', 'Psychology, Economics, Sociology (PECOS)', 79680, 97300, 107300, 125440, 152080),
    ('ba-pengs', 'Psychology, English Literature, Sociology (PENGS)', 80530, 98150, 108150, 126710, 152750),
    ('ba-cep', 'Communication English, English Literature, Psychology (CEP)', 120350, 137780, 147780, 161390, 194070),
    ('ba-pjce', 'Psychology, Journalism, Communicative English (PJCE)', 120350, 137780, 147780, 161390, 194070),
    ('ba-htj', 'History, Travel & Tourism, Journalism (HTJ)', 101960, 119420, 129420, 142810, 169540),
    ('ba-jeoe', 'Journalism, Economics, English Literature (JEOE)', 101960, 119420, 129420, 142810, 169540),
    ('ba-espa', 'Economics, Sociology, Public Administration (ESPA)', 118460, 135890, 145890, 159320, 186120),
    ('ba-english', 'B.A – English Literature (Single Major)', 101950, 119410, 129410, 142800, 169140),
    ('ba-visual', 'B.A – Visual Communication (Single Major)', 120070, 137490, 147490, 161100, 193790),
    ('bvoc-vp', 'B.VOC – VP (VISCOM)', 99240, 115490, 125490, 138990, 160440),
    ('bsc-pcm', 'Physics, Chemistry, Mathematics (PCM)', 76130, 96130, 106130, 126750, 152020),
    ('bsc-pme', 'Physics, Mathematics, Electronics (PME)', 76130, 96130, 106130, 126750, 152020),
    ('bsc-pmcs', 'Physics, Mathematics, Computer Science (PMCs)', 109600, 127180, 137180, 154060, 179720),
    ('bsc-mecs', 'Mathematics, Electronics, Computer Science (MECs)', 109600, 127180, 137180, 154060, 179720),
    ('bsc-pjcs', 'Psychology, Journalism, Computer Science (PJCs)', 126370, 143800, 153800, 167320, 194770),
    ('bsc-psychology', 'B.Sc – Psychology (Single Major)', 130710, 148160, 158160, 171630, 204470),
    ('bca', 'BCA', 178830, 196420, 206420, 291070, 313300),
    ('bca-ds', 'BCA – DS', 184480, 202070, 212070, 296720, 318950),
    ('bsc-cbz', 'Chemistry, Botany, Zoology (CBZ)', 76130, 96130, 106130, 126750, 152020),
    ('bsc-bcz', 'Biotechnology, Chemistry, Zoology (BCZ)', 156780, 178980, 188980, 220700, 228200),
    ('bsc-bcb', 'Biotechnology, Chemistry, Botany (BCB)', 156780, 178980, 188980, 220700, 228200),
    ('bsc-bcg', 'Biotechnology, Chemistry, Genetics (BCG)', 166380, 200600, 210600, 241920, 250080),
    ('bsc-bbg', 'Biotechnology, Biochemistry, Genetics (BBG)', 166380, 200600, 210600, 241920, 250080),
    ('bsc-bzp', 'Botany, Zoolgy, Psychology (BZP)', 101210, 118120, 128120, 135160, 143200),
)
JNC_GROUPS = (('I Degree – B.COM / BBA / B.VOC – Banking & Finance', 6), ('I Degree – ARTS / B.VOC – VISCOM', 12), ('I Degree – B.Sc Physical Science / BCA', 8), ('I Degree – B.Sc Life Science', 6))
JNC_HEADER = ['COURSE', 'Students from Karnataka Pre-University Board', 'Students from Other Boards CBSE/AISSE/ISC (in Karnataka)', 'Students from Other State Boards CBSE/AISSE/ISC (outside Karnataka)', 'NRI STUDENTS', 'FOREIGN STUDENTS']
JNC_KEYS = ('karnatakaPuFirstYearAcademic','karnatakaOtherBoardFirstYearAcademic','firstYearAcademic','nriFirstYearAcademic','foreignFirstYearAcademic')


def jnc_amounts(raw):
    parser = FeeTable()
    parser.feed(raw.decode('utf-8', errors='strict'))
    visible = clean(' '.join(parser.visible))
    if 'Jyoti Nivas College Autonomous' not in visible or visible.count('Fees Structure for the year 2027–28') != 4 or len(parser.rows) != len(JNC_ROWS)+len(JNC_GROUPS):
        raise InvalidSource('JNC institution, current first-year programme scope or table size changed')
    offset = index = 0
    observed = {}
    for heading,count in JNC_GROUPS:
        if parser.rows[offset] != JNC_HEADER:
            raise InvalidSource('JNC board fee column labels or order changed')
        group = parser.rows[offset:offset+count+1]
        block = 'Fees Structure for the year 2027–28 '+heading+' '+' '.join(' '.join(r) for r in group)
        if visible.count(block) != 1:
            raise InvalidSource('JNC programme fee table not in reviewed degree section')
        for row,(slug,label,*_) in zip(group[1:],JNC_ROWS[index:index+count]):
            if len(row)!=6 or row[0]!=label:
                raise InvalidSource('JNC programme label or fee column count changed')
            values=[parse_number(v) for v in row[1:]]
            if not all(values):
                raise InvalidSource('JNC nonpositive fee amount')
            observed[slug]=dict(zip(JNC_KEYS,values))
        offset+=count+1
        index+=count
    if len(observed)!=len(JNC_ROWS):
        raise InvalidSource('JNC programme table incomplete or duplicate')
    return observed


def compare_jnc(observed):
    baseline={slug:dict(zip(JNC_KEYS,fees)) for slug,_,*fees in JNC_ROWS}
    if set(baseline)!=set(observed) or any(set(baseline[k])!=set(observed[k]) for k in baseline):
        raise InvalidSource('JNC programme fee fields mismatch')
    changed=[{'programme':slug,'field':key,'before':amount,'after':observed[slug][key]}
             for slug,fields in baseline.items() for key,amount in fields.items() if amount!=observed[slug][key]]
    return {'status':'drift-review' if changed else 'unchanged','baselineRows':len(baseline),'observedRows':len(observed),
            'changed':changed,'publishedIds':['jnc-bengaluru-2027-'+slug for slug in baseline],
            'scope':'Current official first-year 2027–28 UG fees, 32 exact named programmes and five board/NRI/foreign categories; outside-Karnataka board baseline. No admission, later-year, concession or living cost certified.'}


def run(output, getter=fetch_source):
    output.mkdir(parents=True, exist_ok=True)
    # A failed run must never leave a prior candidate appearing fresh.
    (output / 'fra-candidate.json').unlink(missing_ok=True)
    now = datetime.now(timezone.utc)
    report = {'observedAt': now.isoformat(), 'academicYear': YEAR, 'notes': [
        'Read-only comparison with live public endpoints; no production mutation or eligibility assurance.',
        'Candidate is staged for manual verification before publication; never an automatically approved current fee.',
        'Checks cover the listed Maharashtra engineering and four health-course schedules, dated COMEDK PDF, IMU own-campus fee table, NALSAR first-year law fee document, NLSIU 2027–28 UG combined charges IGRUA full-course training/incidentals NLU Meghalaya domestic UG charges, Jyothi 2027 B.Tech fees MAKAUT 2026-onward in-house fees PAU 2026–27 college schedules Ramaiah 2027–28 UG fee modals and Jyoti Nivas 2027–28 UG board-category fees and SP Pune, Xavier Mapusa, Jedhe Pune and M.D. Shah Mumbai 2026–27 fee schedules; plus MIT ACSC and Dhempe dated west-coast fees and ten SJCC first-year board-route fee schedules and 148 Shoolini UG/PG/PhD semester rates and CU B.E. CSE plus 28 locked public programme detail endpoints; other providers and new-cycle source discovery remain unimplemented.'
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
    imu = {'source': IMU, 'corroboratingSource': IMU_REVISED, 'baseline': 'institutions/hospitality-maritime-fees-2027.mjs'}
    try:
        linked_page = imu_pdf_text(getter(IMU))
        revised_page = imu_pdf_text(getter(IMU_REVISED))
        imu.update(compare_imu(imu_amounts(linked_page), imu_amounts(revised_page)))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        imu['status'], imu['reason'] = safe_error(exc)
    report['sources']['imu-campus-fees'] = imu
    report['sources'].update(review_health(output, getter, now.date().isoformat()))
    nalsar = {'source': NALSAR, 'corroboratingSource': NALSAR_COPY,
              'baseline': 'institutions/national-fee-evidence-2027.mjs'}
    try:
        linked = nalsar_amounts(nalsar_pdf_text(getter(NALSAR)))
        corroborating = None
        try:
            corroborating = nalsar_faq_amounts(getter(NALSAR_COPY))
            nalsar['corroboratingStatus'] = 'validated'
        except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
            nalsar['corroboratingStatus'], nalsar['corroboratingReason'] = safe_error(exc)
        nalsar.update(compare_nalsar(linked, corroborating))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        nalsar['status'], nalsar['reason'] = safe_error(exc)
        nalsar['failedSource'] = NALSAR
    report['sources']['nalsar-ba-llb-fees'] = nalsar
    for id, source, parser, baseline, published, scope, year in (
        ('nlsiu-ba-llb-fees', NLSIU, nlsiu_amounts, NLSIU_BASELINE, 'national-nlsiu-law-27',
         '2027–28 UG combined charge including refundable deposits; subject to university approval/revision; not tuition and not proof of accommodation.', '2027-28'),
        ('igrua-cpl-cost', IGRUA, igrua_amounts, IGRUA_BASELINE, 'national-igrua-pilot-26',
         'Full-course ab-initio CPL with instrument and multi-engine endorsement; materials estimate and monthly hostel/mess separate. No exam/licence fees or type-rating included; source is rolling and has no explicit cycle heading.', 'rolling source; baseline 2026-27')):
        result = {'source': source, 'baseline': 'institutions/national-fee-evidence-2027.mjs', 'academicYear': year}
        try:
            result.update(compare_curated_html(parser(getter(source)), baseline, published, scope, year))
        except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
            result['status'], result['reason'] = safe_error(exc)
        report['sources'][id] = result
    nlu = {'source': NLU_MEG, 'baseline': 'institutions/haryana-meghalaya-admissions-2027.mjs',
           'academicYear': '2026 onward domicile; rolling non-domicile'}
    try:
        observed = nlu_meg_amounts(getter(NLU_MEG))
        nlu.update(compare_curated_html(observed, NLU_MEG_BASELINE, NLU_MEG_IDS[0],
                   'Indian UG annual academic fee by domicile, full-residential hostel charge and refundable caution charge separately; no international, PG or admission eligibility claim.',
                   nlu['academicYear']))
        nlu.update({'baselineRows': 6, 'observedRows': 6, 'publishedIds': NLU_MEG_IDS})
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        nlu['status'], nlu['reason'] = safe_error(exc)
    report['sources']['nlu-meghalaya-ug-fees'] = nlu
    jecc = {'source': JECC, 'baseline': 'institutions/kerala-bihar-bengal-admissions-2027.mjs', 'academicYear': '2027 admission'}
    try:
        jecc.update(compare_curated_html(jecc_amounts(getter(JECC)), JECC_BASELINE, JECC_IDS[0],
            'Government/regular 2027 B.Tech standard first-year academic fees and refundable caution separate; not NRI or lateral entry; no scholarship assumed.', '2027 admission'))
        jecc.update({'baselineRows': 8, 'observedRows': 8, 'publishedIds': JECC_IDS})
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        jecc['status'], jecc['reason'] = safe_error(exc)
    report['sources']['jecc-btech-2027'] = jecc
    makaut = {'source': MAKAUT, 'baseline': 'institutions/kerala-bihar-bengal-admissions-2027.mjs', 'academicYear': '2026 admission onward'}
    try:
        makaut.update(compare_makaut(makaut_amounts(getter(MAKAUT))))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        makaut['status'], makaut['reason'] = safe_error(exc)
    report['sources']['makaut-in-house-2026-onward'] = makaut
    # The rolling fee link contains scanned pages; it cannot be silently
    # substituted for a verified numeric table. The dated official prospectus
    # is independently monitored as the 2026–27 baseline, while failure to
    # parse the linked document remains a separately visible manual review.
    pau = {'source': PAU_PROSPECTUS, 'linkedSource': PAU, 'baseline': 'institutions/agricultural-admissions-2027.mjs', 'academicYear': '2026-27'}
    try:
        pau.update(compare_pau(pau_table_rows(pau_pdf_pages(getter(PAU_PROSPECTUS), 63))))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        pau['status'], pau['reason'] = safe_error(exc)
    # Read the linked document only once. Document drift is an independent
    # scheduled source status, even while scan-to-numeric validation is blocked.
    scan = {'source': PAU, 'baseline': 'document SHA-256 observed 2027-01-01',
            'numericValidation': 'not-established-by-document-hash'}
    try:
        raw = getter(PAU)
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        scan['status'], scan['reason'] = safe_error(exc)
        pau['linkedStatus'], pau['linkedReason'] = safe_error(exc)
    else:
        try:
            scan.update(compare_pau_rolling_document(raw))
        except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
            scan['status'], scan['reason'] = safe_error(exc)
        try:
            linked = compare_pau(pau_table_rows(pau_pdf_pages(raw)))
            pau['linkedStatus'] = linked['status']
            pau['linkedChanged'] = linked['changed']
        except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
            pau['linkedStatus'], pau['linkedReason'] = safe_error(exc)
    report['sources']['pau-fee-tables-2026-27'] = pau
    report['sources']['pau-rolling-fee-document'] = scan
    ramaiah = {'source': RAMAIAH, 'baseline': 'institutions/regional-fees-2027.mjs', 'academicYear': '2027-28'}
    try:
        ramaiah.update(compare_ramaiah(ramaiah_amounts(getter(RAMAIAH))))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        ramaiah['status'], ramaiah['reason'] = safe_error(exc)
    report['sources']['ramaiah-ug-2027'] = ramaiah
    jnc = {'source': JNC, 'baseline': 'institutions/regional-fees-2027.mjs', 'academicYear': '2027-28'}
    try:
        jnc.update(compare_jnc(jnc_amounts(getter(JNC))))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        jnc['status'], jnc['reason'] = safe_error(exc)
    report['sources']['jnc-bengaluru-ug-2027'] = jnc
    sp = {'source': SP_PUNE, 'baseline': 'institutions/regional-fees-2027.mjs', 'academicYear': '2026-27'}
    try:
        sp.update(compare_sp_pune(sp_pune_rows(sp_pune_pdf_text(getter(SP_PUNE)))))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        sp['status'], sp['reason'] = safe_error(exc)
    report['sources']['sp-pune-2026-27-ug-fees'] = sp
    for id, source, parser, kind, prefix, scope in (
        ('xaviers-mapusa-2026-ug-fees', GOA_XAVIER, goa_amounts, 'goa', 'xaviers-mapusa-2026-',
         '2026–27 first-year general and separate conditional fee-waiver amounts only; examination fees excluded. Not admission or waiver eligibility.'),
        ('jedhe-pune-2026-ug-fees', JEDHE, jedhe_amounts, 'jedhe', 'jedhe-pune-2026-',
         '2026–27 published first/second/third year Maharashtra fees and first-year outside-Maharashtra fees for seven published programmes only. Not future-year guarantees.'),
        ('mdshah-mumbai-2026-ug-fees', MD_SHAH, md_amounts, 'md', 'mdshah-mumbai-2026-',
         '2026–27 first-year academic UG fees only; no second/third year, PG, additional out-of-state eligibility fees or admission eligibility certified.')):
        result = {'source':source,'baseline':'institutions/regional-fees-2027.mjs','academicYear':'2026-27'}
        try:
            result.update(compare_regional(parser(getter(source)),kind,prefix,scope))
        except (InvalidSource,OSError,ValueError,KeyError,TypeError,UnicodeError,subprocess.TimeoutExpired) as exc:
            result['status'],result['reason']=safe_error(exc)
        report['sources'][id]=result
    for id,source,kind,prefix,scope in (
        ('mit-acsc-2026-27-fees',MIT_ACSC,'mit','mitacsc-2026-','2026–27 first-year general domicile fees and AICTE alternative-category academic fees; eligibility fees separate; scholarships conditional.'),
        ('dhempe-ba-2026-27-fees',DHEMPE_BA,'dhempe-ba','dhempe-2026-','2026–27 first-year BA general and psychology college fee and tuition; examination fees extra.'),
        ('dhempe-bsc-2026-27-fees',DHEMPE_BSC,'dhempe-bsc','dhempe-2026-','2026–27 first-year BSc general, mathematics and computer science fee and tuition; examination fees extra.'),
        ('dhempe-biotech-2026-27-fees',DHEMPE_BIOTECH,'dhempe-biotech','dhempe-2026-','2026–27 self-financed Biotechnology first-year total, tuition, other charges and refundable deposits; examination fees extra.')):
        result={'source':source,'baseline':'institutions/west-coast-fees-2027.mjs','academicYear':'2026-27'}
        try:
            raw=getter(source)
            observed=mit_amounts(raw) if kind=='mit' else dhempe_table(dhempe_pdf_text(raw),kind)
            result.update(compare_west(observed,kind,prefix,scope))
        except (InvalidSource,OSError,ValueError,KeyError,TypeError,UnicodeError,IndexError,subprocess.TimeoutExpired) as exc:
            result['status'],result['reason']=safe_error(exc)
        report['sources'][id]=result
    report['sources'].update(review_sjcc(getter))
    shoolini = {'source': SHOOLINI, 'baseline': 'institutions/northern-fees-2027.mjs', 'academicYear': '2027-28'}
    try:
        shoolini.update(compare_shoolini(shoolini_amounts(getter(SHOOLINI))))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        shoolini['status'], shoolini['reason'] = safe_error(exc)
    report['sources']['shoolini-2027-28-fees'] = shoolini
    cu_cse = {'source': CU_CSE, 'baseline': 'institutions/northern-fees-2027.mjs', 'academicYear': '2027-28'}
    try:
        cu_cse.update(compare_curated_html(cu_cse_amounts(getter(CU_CSE)), CU_CSE_BASELINE, 'cuchd-2027-be-cse',
            '2027 B.E. CSE programme, two semester fees annualized; examination, security and uniform separately listed; timing/refund unspecified. No scholarship, eligibility, accommodation or other costs certified.', '2027-28'))
    except (InvalidSource, OSError, ValueError, KeyError, TypeError, UnicodeError) as exc:
        cu_cse['status'], cu_cse['reason'] = safe_error(exc)
    report['sources']['cuchd-be-cse-2027-fees'] = cu_cse
    report['sources'].update(review_cu_dynamic(getter))
    (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    lines = ['### Official fee source drift (read-only)', '', '| Source | Result | Baseline rows | Observed rows |', '|---|---|---:|---:|']
    for id, result in report['sources'].items():
        lines.append(f"| {id} | {result['status']} | {result.get('baselineRows', '—')} | {result.get('observedRows', '—')} |")
    for id, result in report['sources'].items():
        if 'reason' in result:
            lines.append(f"\n{id}: {result['reason']}")
        if result.get('corroboratingReason'):
            lines.append(f"\n{id} optional corroborating source: {result['corroboratingReason']}. Linked fee document remains the authoritative check.")
        if result.get('linkedStatus'):
            lines.append(f"\n{id} rolling fee document separate check: {result['linkedStatus']}; {result.get('linkedReason', 'see report for drift')}. Manual review required if not unchanged; dated prospectus result does not certify the rolling document.")
        if result.get('sourceReviewNotes'):
            lines.append(f"\n{id}: " + ' '.join(result['sourceReviewNotes']))
        if result.get('sourceTextWarnings'):
            lines.append(f"\n{id}: {len(result['sourceTextWarnings'])} source name encoding warning(s); preserved exact published names. See report.")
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






