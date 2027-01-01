"""Convert a legally reusable, explicitly dated AISHE CSV export into deterministic state shards.
Never guesses degree approval, tuition, contact details or completeness. Python stdlib only.
"""
import argparse, csv, hashlib, json, pathlib, re
from collections import defaultdict
from urllib.parse import urlparse

def normalize(path, source, year):
    if not re.fullmatch(r"20\d{2}-\d{2}", year):
        raise ValueError("A verified survey year (YYYY-YY) is required")
    if urlparse(source).scheme != "https" or not urlparse(source).hostname:
        raise ValueError("HTTPS source URL required")
    groups=defaultdict(list)
    seen={}
    with open(path,encoding="utf-8-sig",newline="") as f:
        reader=csv.DictReader(f)
        required={"aisheCode","name","stateName","districtName","institutionCategory"}
        if not required.issubset(reader.fieldnames or []):
            raise ValueError("Unexpected CSV columns")
        for row in reader:
            record={k: (row[k] or "").strip() for k in sorted(required)}
            code=record["aisheCode"].upper()
            if not re.fullmatch(r"[UCS]-\d+",code): # excludes non-AISHE auxiliary categories
                continue
            if not all(record[k] for k in required):
                raise ValueError(f"Missing canonical field: {code}")
            record["aisheCode"]=code
            if code in seen:
                if seen[code]!=record: raise ValueError(f"Conflicting duplicate: {code}")
                continue
            seen[code]=record
            groups[record["stateName"]].append(record)
    if not seen: raise ValueError("No canonical AISHE records found")
    return groups

def write_snapshot(path, output, source, year):
    groups=normalize(path,source,year)
    out=pathlib.Path(output);out.mkdir(parents=True,exist_ok=True)
    manifest={"surveyYear":year,"source":source,"inputSha256":hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest(),"states":[]}
    names=set()
    for state, rows in sorted(groups.items()):
        slug=re.sub(r"[^a-z0-9]+","-",state.lower()).strip("-")
        if not slug or slug in names: raise ValueError("State filename collision")
        names.add(slug)
        payload=json.dumps(sorted(rows,key=lambda r:r["aisheCode"]),ensure_ascii=False,separators=(",",":"))
        (out/(slug+".json")).write_text(payload,encoding="utf-8")
        manifest["states"].append({"name":state,"file":slug+".json","count":len(rows),"sha256":hashlib.sha256(payload.encode()).hexdigest()})
    manifest["count"]=sum(s["count"] for s in manifest["states"])
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    return manifest

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("csv");p.add_argument("out");p.add_argument("--source",required=True);p.add_argument("--year",required=True)
    a=p.parse_args();print(json.dumps(write_snapshot(a.csv,a.out,a.source,a.year),indent=2))
