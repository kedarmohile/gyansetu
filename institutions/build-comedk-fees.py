"""Validated offline COMEDK engineering fee-matrix importer.

Requires a complete, authorised reusable official PDF or its pdftotext -layout output.
Do not infer missing records; any row/page/sum mismatch aborts without writing output.
The July 14 2026 matrix was verified on the official PDF and 2026 counselling guide.
This importer is not a web scraper, and the current snapshot cannot be claimed imported
until the actual PDF has passed validation.
"""
import argparse
import datetime as dt
import hashlib
import json
import pathlib
import re
import subprocess
from urllib.parse import urlsplit
from collections import Counter

SOURCE = "https://mail.comedk.org/uploads/Engineering-Final-Seat-Availability%20%26%20Fee-before-start-of-Round-1.%20Notified-on-14.07.2026.pdf"
GUIDE = "https://comedk.org/uploads/Counselling_Process_Quick_Guide_2026_-_Version_1_0.pdf"
INDEX = "https://mail.comedk.org/counselling-document-2026"
JULY_SEATS = (24576, 20837, 3739)
CODE = re.compile(r"^\s*(E\d{3})\b")
COURSE = re.compile(r"(?<!\S)([A-Z][A-Z0-9]{1,5})\s*[-–]\s*(?=\S)")
NUM = r"(?:\d[\d,]*|[-–—])"
TAIL = re.compile(r"\s+(" + NUM + r")\s+(" + NUM + r")\s+(" + NUM + r")\s+(" + NUM + r")\s+(" + NUM + r")\s+(" + NUM + r")\s*$")
FOOT = re.compile(r"\bPage\s+(\d+)\s+of\s+(\d+)\s*$", re.I)
GRAND = re.compile(r"^\s*Total\s+(" + NUM + r")\s+(" + NUM + r")\s+(" + NUM + r")\s*$", re.I)
DATE = re.compile(r"Notified\s+on\s+(\d{1,2})[./-](\d{1,2})[./-](\d{4})", re.I)
COL_HEADER = re.compile(r"^(?:College\b.*|Code\s+College\s+Name.*|Code|Name|Course\s+Code.*|Total\s+Seats|Seats|GM|KKR|Tuition|Other|Total|Fee|₹|NOTE:\s*GM\s*:.*)$", re.I)


def parse_inr(value, *, allow_dash=False):
    if value in ("-", "–", "—"):
        if allow_dash:
            return 0
        raise ValueError("Unexpected missing amount")
    if not re.fullmatch(r"(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})", value):
        raise ValueError("Malformed integer: " + value)
    result = int(value.replace(",", ""))
    if result > 100000000:
        raise ValueError("Unreasonable integer: " + value)
    return result


def normal(text):
    return " ".join(text.split())


def is_header(line):
    tokens = set(re.findall(r"[A-Za-z]+|₹", line.lower()))
    return bool(tokens) and tokens <= {"college", "code", "name", "course", "total", "seats", "gm", "kkr", "tuition", "other", "fee", "₹"}


def parse_row(lines, *, page, date, year, source, course_column=None):
    """Accept flat extracted rows or layout rows with wrapped cells.

    Numeric columns can be on the first or last line. The double-space aligned
    course cell in layout mode lets us separate simultaneous college/course wraps.
    Ambiguous course-code boundaries are rejected.
    """
    anchors=[(i,CODE.match(line)) for i,line in enumerate(lines) if CODE.match(line)]
    if len(anchors)!=1:
        raise ValueError(f"Page {page}: expected one college code")
    code_index,first=anchors[0]
    code = first.group(1)
    numeric = []
    pieces = []
    for i, line in enumerate(lines):
        tail = TAIL.search(line)
        if tail:
            numeric.append(tail.groups())
            line = line[:tail.start()]
        # Preserve columns by blanking college code in place.
        if i == code_index:
            line = " " * first.end() + line[first.end():]
        pieces.append(line.rstrip())
    if len(numeric) != 1:
        raise ValueError(f"Page {page} {code}: expected exactly one six-column numeric tail")
    seats, gm, kkr, tuition, other, amount = (
        parse_inr(x, allow_dash=i in (1, 2, 4)) for i, x in enumerate(numeric[0])
    )
    if seats <= 0 or seats != gm + kkr:
        raise ValueError(f"Page {page} {code}: seat arithmetic mismatch")
    if tuition <= 0 or amount != tuition + other:
        raise ValueError(f"Page {page} {code}: fee arithmetic mismatch")

    candidates = [
        (i, m) for i, line in enumerate(pieces) for m in COURSE.finditer(line)
        if line[:m.start()].strip()
    ]
    # In fixed-column pdftotext output choose the beginning of the visually
    # separated course column rather than a hyphen inside the college name.
    aligned = [(i, m) for i, m in candidates if re.search(r"\s{2,}$", pieces[i][:m.start()])]
    # Actual PDF has a stable course column across each page; use that to disambiguate AI/ML hyphens inside titles or college names.
    if course_column is not None:
        fixed=[(i,m) for i,line in enumerate(pieces) for m in COURSE.finditer(line) if abs(m.start()-course_column)<=1]
        if len(fixed)==1:
            aligned=fixed
    if len(aligned) == 1:
        i, m = aligned[0]
        col = m.start()
        college_text = normal(" ".join(p[:col] for p in pieces))
        course_text = normal(" ".join(p[col:] for p in pieces))
        match = COURSE.match(course_text)
        if not match or match.group(1) != m.group(1):
            raise ValueError(f"Page {page} {code}: ambiguous wrapped course column")
    else:
        # Plain extraction is acceptable only where there is a single possible
        # boundary. This branch cannot infer simultaneous wraps of both fields.
        flat = normal(" ".join(pieces))
        matches = list(COURSE.finditer(flat))
        if len(matches) != 1:
            raise ValueError(f"Page {page} {code}: ambiguous college/course split ({pieces!r}, expected course column {course_column})")
        match = matches[0]
        college_text = normal(flat[:match.start()])
        course_text = flat[match.start():]
        match = COURSE.match(course_text)
    if not match or not college_text or not course_text[match.end():].strip():
        raise ValueError(f"Page {page} {code}: missing college or programme")
    course_code = match.group(1)
    programme = normal(course_text[match.end():])
    return {
        "id": f"comedk-{year}-{date.isoformat()}-{code}-{course_code}",
        "code": code, "courseCode": course_code,
        "institution": college_text, "program": programme,
        "year": year, "state": "Karnataka",
        "route": f"COMEDK Round 1 ({date.isoformat()})",
        "noticeDate": date.isoformat(), "round": 1,
        "tuition": tuition, "other": other, "amount": amount,
        "currency": "INR", "period": "year",
        "kind": "published annual tuition + other COMEDK fees",
        "seats": seats, "gmSeats": gm, "kkrSeats": kkr,
        "source": f"{source}#page={page}", "page": page,
    }


def parse_matrix(text, *, year="2026-27", notice="2026-07-14", source=SOURCE,
                 expected_pages=51, expected_seats=JULY_SEATS):
    # Explicit year and notification date are required context for any revised
    # source. No arbitrary host or unpinned/credential-bearing source.
    parsed = urlsplit(source)
    if (parsed.scheme != "https" or parsed.hostname not in ("comedk.org", "www.comedk.org", "mail.comedk.org")
        or parsed.username or parsed.password or parsed.query or parsed.fragment
        or not parsed.path.lower().endswith(".pdf")):
        raise ValueError("Official COMEDK PDF HTTPS source required")
    date = dt.date.fromisoformat(notice)
    if year != f"{date.year}-{(date.year + 1) % 100:02d}":
        raise ValueError("Academic year must match dated notification")
    if not expected_pages or len(expected_seats) != 3 or expected_seats[0] != sum(expected_seats[1:]):
        raise ValueError("Published page count and seat totals required")
    pages = [p.strip("\n\r") for p in text.split("\f") if p.strip()]
    if len(pages) != expected_pages:
        raise ValueError(f"Expected {expected_pages} pages; found {len(pages)}")
    records = []
    totals = None
    seen = set()
    for page_num, page in enumerate(pages, 1):
        footer = FOOT.search(page.strip())
        if not footer or tuple(map(int, footer.groups())) != (page_num, expected_pages):
            raise ValueError(f"Page {page_num}: missing or wrong PDF page footer")
        header = DATE.search(page)
        if not header or dt.date(int(header[3]), int(header[2]), int(header[1])) != date:
            raise ValueError(f"Page {page_num}: notification date mismatch")
        if not re.search(r"Engineering\s*-\s*Final\s+Seat\s+Availability.*?Round\s+1", page, re.I | re.S):
            raise ValueError(f"Page {page_num}: not the final engineering Round 1 matrix")
        # Column positions repeat across many actual rows. Synthetic/plain text may not have a column.
        positions=Counter(m.start() for line in page.splitlines() if CODE.match(line) for m in COURSE.finditer(line) if m.start()>=30 and line[m.start()-2:m.start()].isspace())
        course_column=None
        if positions and positions.most_common(1)[0][1]>=3:
            course_column=positions.most_common(1)[0][0]
        row = []
        prefix = []
        def flush():
            if not row:
                return
            rec = parse_row(row, page=page_num, date=date, year=year, source=source, course_column=course_column)
            key = (rec["code"], rec["courseCode"])
            if key in seen:
                raise ValueError(f"Duplicate college/course key: {key}")
            seen.add(key)
            records.append(rec)
            row.clear()
        in_notes = False
        have_row = False
        raw_lines=page.splitlines()
        for line_index, raw in enumerate(raw_lines):
            line = raw.strip()
            if FOOT.search(line):
                continue
            if not line:
                if course_column is not None:
                    flush()
                    if prefix:
                        raise ValueError(f'Page {page_num}: orphaned wrapped row')
                continue
            if in_notes:
                continue  # no data rows are permitted following the grand total
            if CODE.match(raw):
                if totals is not None:
                    raise ValueError("Matrix rows after grand total")
                flush()
                row.extend(prefix)
                prefix.clear()
                row.append(raw)
                have_row = True
                continue
            # The institution is also vertically centered: if the next code
            # line has an empty name cell, its preceding name line belongs to it.
            next_line=raw_lines[line_index+1] if line_index+1<len(raw_lines) else ''
            next_code=CODE.match(next_line)
            next_blank_name=(course_column is not None and next_code and
                not next_line[next_code.end():course_column-1].strip() and raw[:course_column-1].strip())
            if course_column is not None and (next_blank_name or any(abs(m.start()-course_column)<=1 for m in COURSE.finditer(raw))):
                flush()
                prefix.append(raw)
                continue
            grand = GRAND.fullmatch(line)
            if grand:
                flush()
                totals = tuple(parse_inr(v) for v in grand.groups())
                if page_num != expected_pages:
                    raise ValueError("Unexpected grand total before final page")
                in_notes = True
                continue
            if not have_row:
                if (DATE.search(line) or COL_HEADER.fullmatch(line)
                    or is_header(line) or re.match(r"^Engineering\s*-", line, re.I)):
                    continue
                if course_column is not None:
                    prefix.append(raw)
                    continue
                raise ValueError(f"Page {page_num}: unexpected pre-row content")
            if row:
                row.append(raw)
            elif course_column is not None:
                prefix.append(raw)
            else:
                raise ValueError(f"Page {page_num}: unexpected text")
        flush()
        if not have_row:
            raise ValueError(f"Page {page_num}: no matrix data")
    names = {}
    programmes = {}
    for record in records:
        for mapping,key,value in ((names,record["code"],record["institution"]),(programmes,record["courseCode"],record["program"])):
            if key in mapping and mapping[key]!=value:
                raise ValueError(f"Conflicting extracted name for {key}: {mapping[key]!r} vs {value!r}")
            mapping[key]=value
    if not records:
        raise ValueError("No matrix data")
    actual = tuple(sum(r[k] for r in records) for k in ("seats", "gmSeats", "kkrSeats"))
    if totals != tuple(expected_seats) or actual != totals:
        raise ValueError(f"Seat totals mismatch: expected {expected_seats}, footer {totals}, actual {actual}")
    return sorted(records, key=lambda x: (x["code"], x["courseCode"]))


def build_snapshot(input_path, output_path, **config):
    input_path = pathlib.Path(input_path)
    raw = input_path.read_bytes()
    if raw.startswith(b"%PDF-"):
        text = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", str(input_path), "-"],
                              check=True, capture_output=True, text=True, timeout=90).stdout
        input_type = "pdf"
    else:
        text = raw.decode("utf-8-sig")
        input_type = "pdftotext-layout"
    records = parse_matrix(text, **config)
    output = {
        "schema": 1,
        "source": config["source"],
        "academicYear": config["year"], "noticeDate": config["notice"], "round": 1,
        "inputSha256": hashlib.sha256(raw).hexdigest(), "inputType": input_type,
        "sourceIndex": INDEX, "feeGuide": GUIDE,
        "pageCount": config["expected_pages"], "rowCount": len(records),
        "seatTotal": sum(r["seats"] for r in records),
        "note": "Annual COMEDK fee only; college-level skill-lab, university and living costs may be additional. Dated seat matrix; not current availability or a guaranteed fee.",
        "records": records,
    }
    out = pathlib.Path(output_path)
    # Do not overwrite a good snapshot until *all* validation has succeeded.
    temp = out.with_suffix(out.suffix + ".tmp")
    temp.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temp.replace(out)
    return {k: v for k, v in output.items() if k != "records"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", help="Complete official PDF or pdftotext -layout UTF-8 text")
    parser.add_argument("output", help="Output JSON snapshot; written only after validation")
    parser.add_argument("--source", default=SOURCE)
    parser.add_argument("--year", default="2026-27")
    parser.add_argument("--notice", default="2026-07-14")
    parser.add_argument("--pages", type=int, default=51)
    parser.add_argument("--seat-totals", nargs=3, type=int, default=JULY_SEATS,
                        metavar=("TOTAL", "GM", "KKR"))
    args = parser.parse_args()
    print(json.dumps(build_snapshot(args.input, args.output, source=args.source,
          year=args.year, notice=args.notice, expected_pages=args.pages,
          expected_seats=tuple(args.seat_totals)), indent=2))

