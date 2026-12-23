"""Build an offline national-directory snapshot from reviewed public source files.
No source code is executed, and no personal records are imported. Each district is
an independent JSON file; data is not a live census or admission/fee authority.
"""
import argparse, csv, gzip, hashlib, json, pathlib, re
from collections import defaultdict
from datetime import date

SCHOOL_SHA="90ce80dcd315a092deb69c4467310fecfac4e05dfdae73697cff41d00d369249"
SCHOOL_RELEASE="https://github.com/learnram/ads-schools-data/releases/tag/schools-v10"
COLLEGE_PIN="1157a585fd330afd71406dfb39d6f532589b9d2a"
COLLEGE_SOURCE=f"https://github.com/arpitagarwala/indian-institutions-data/tree/{COLLEGE_PIN}"
SCHOOL_EXPECT=1471079
COLLEGE_EXPECT=53366
def clean(s):
    return " ".join((s or "").split())
def key(s):
    return hashlib.sha256(s.encode()).hexdigest()[:20]
def dump(path, value):
    path.write_text(json.dumps(value,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
def sha(path):
    with open(path,"rb") as f: return hashlib.file_digest(f,"sha256").hexdigest()
def records(path, kind):
    context=gzip.open(path,"rt",encoding="utf-8-sig",newline="") if str(path).endswith(".gz") else open(path,encoding="utf-8-sig",newline="")
    with context as f:
        reader=csv.DictReader(f)
        required={"aisheCode","name","stateName","districtName"} if kind=="college" else {"udise_code","school_name","igod_state_name","igod_district_name","source","duplicate_status","pincode","class_frm","class_to"}
        if not required.issubset(reader.fieldnames or []): raise ValueError(f"Unexpected {kind} headers")
        for r in reader:
            if kind=="school":
                if r["source"]!="UDISE" or r["duplicate_status"]: continue
                code=clean(r["udise_code"]);name=clean(r["school_name"]);state=clean(r["igod_state_name"]);district=clean(r["igod_district_name"])
                if not code or len(code)>64 or not code.isprintable(): raise ValueError("Missing or invalid UDISE record identifier")
                pin=clean(r["pincode"])
                grade=[clean(r["class_frm"]),clean(r["class_to"])]
                extra=[pin if re.fullmatch(r"[1-9][0-9]{5}",pin) else "", "-".join(grade) if all(x.isdigit() for x in grade) and grade!=["0","0"] else ""]
            else:
                code=clean(r["aisheCode"]); name=clean(r["name"]);state=clean(r["stateName"]);district=clean(r["districtName"])
                if not re.fullmatch(r"[CUS]-[0-9]+",code): raise ValueError("Unexpected AISHE code")
                extra=[clean(r.get("institutionType")),clean(r.get("manegement"))]
            if not all([code,name,state,district]): raise ValueError(f"Missing required field: {kind} {code}")
            yield state,district,[code,name,*extra]
def build(inputs, output, *, validate_release=True):
    out=pathlib.Path(output)
    if out.exists() and any(out.iterdir()): raise ValueError("Build into a fresh directory")
    out.mkdir(parents=True,exist_ok=True)
    manifest={"schema":1,"built":date.today().isoformat(),"sources":{},"kinds":{}}
    for kind,path in inputs.items():
        digest=sha(path)
        if validate_release and kind=="school" and digest!=SCHOOL_SHA: raise ValueError("School source digest does not match the published release")
        info={"source":SCHOOL_RELEASE if kind=="school" else COLLEGE_SOURCE,"edition":"schools-v10 (October 2026)" if kind=="school" else "Pinned AISHE-derived mirror; survey vintage unverified","sha256":digest}
        groups=defaultdict(list);seen=set()
        for state,district,row in records(path,kind):
            code=row[0]
            if code in seen: raise ValueError(f"Duplicate source code: {kind} {code}")
            seen.add(code);groups[(state,district)].append(row)
        expected=SCHOOL_EXPECT if kind=="school" else COLLEGE_EXPECT
        if validate_release and len(seen)!=expected: raise ValueError(f"{kind}: {len(seen)} != expected {expected}; review upstream before publishing")
        if not seen: raise ValueError(f"No {kind} rows")
        states=defaultdict(list)
        for (state,district),rows in sorted(groups.items()):
            file=f"{kind}-{key(state+'|'+district)}.json"
            dump(out/file,sorted(rows,key=lambda x:(x[1].casefold(),x[0])))
            states[state].append({"name":district,"count":len(rows),"file":file,"sha256":sha(out/file)})
        manifest["sources"][kind]=info
        manifest["kinds"][kind]={"count":len(seen),"states":[{"name":s,"count":sum(d["count"] for d in ds),"districts":ds} for s,ds in sorted(states.items())]}
    dump(out/"manifest.json",manifest)
    return manifest
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--colleges",required=True);p.add_argument("--schools",required=True);p.add_argument("--output",required=True)
    a=p.parse_args();m=build({"college":a.colleges,"school":a.schools},a.output)
    print(json.dumps({k:v["count"] for k,v in m["kinds"].items()}))
