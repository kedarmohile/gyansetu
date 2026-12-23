"""Parse the public Maharashtra FRA HT engineering table; publish only approved amounts.
Preserve source status, meeting date and academic year. Missing components stay null.
"""
import argparse, datetime, json, pathlib, re
from html.parser import HTMLParser

SOURCE="https://ay26-27.mahafraportal.org/ssi_prp_25/admin/reports/ajax/get_report_ajax.php?district=all&institute=&sub_type=ENGG&type=HT"
YEAR="2026-27"
class Table(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.rows=[];self.row=None;self.cell=None;self.text=[]
    def handle_starttag(self,tag,attrs):
        if tag=="tr":self.row=[]
        if tag in ("td","th") and self.row is not None:self.cell=[]
    def handle_data(self,data):
        self.text.append(data)
        if self.cell is not None:self.cell.append(data)
    def handle_endtag(self,tag):
        if tag in ("td","th") and self.cell is not None and self.row is not None:
            self.row.append(" ".join("".join(self.cell).split()));self.cell=None
        if tag=="tr" and self.row is not None:
            self.rows.append(self.row);self.row=None;self.cell=None
def parse(html, minimum=250):
    p=Table();p.feed(html)
    if not re.search(r"2026\s*[-–]\s*27"," ".join(p.text)):raise ValueError("Unexpected academic year")
    header=["Sr. No.","Inst ID","Inst Name","District","Stream","Status","Date of Meeting","Tuition Fee","Development Fee","Total Fee"]
    start=next((i for i,r in enumerate(p.rows) if r==header),None)
    if start is None:raise ValueError("FRA table header missing")
    seen=set();rows=[]
    def amount(s):
        q=s.replace(",","").strip()
        if not re.fullmatch(r"\d+",q):raise ValueError("Unknown fee value")
        return int(q)
    for r in p.rows[start+1:]:
        if not r or not r[0].isdigit():continue
        if len(r)!=10:raise ValueError("Unexpected row length")
        _,code,name,district,stream,status,meeting,tuition,development,total=r
        if not re.fullmatch(r"[A-Z0-9]{4,12}",code) or not name or not district or stream!="ENGG":raise ValueError("Unexpected institution row")
        if status not in ("Approved","No Upward Revision"):continue
        d=datetime.datetime.strptime(meeting,"%d-%m-%Y").date().isoformat()
        a,b,c=map(amount,(tuition,development,total))
        if c<=0 or c>10000000:raise ValueError("Invalid fee")
        if a+b!=c and (a or b):raise ValueError(f"Fee sum mismatch for {code}")
        if not a and not b:a=b=None
        if code in seen:raise ValueError(f"Duplicate institute ID {code}")
        seen.add(code);rows.append({"id":"fra26-"+code.lower(),"code":code,"institution":name,"district":district,"state":"Maharashtra","program":"Engineering stream (FRA institution level; confirm specific course)","year":YEAR,"route":"Maharashtra FRA — "+status,"meeting":d,"tuition":a,"other":b,"amount":c,"source":SOURCE,"kind":"approved tuition + development fee (or published total)"})
    if len(rows)<minimum:raise ValueError(f"Only {len(rows)} rows: expected at least {minimum}")
    return sorted(rows,key=lambda r:r["code"])
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("html");p.add_argument("output");a=p.parse_args()
    rows=parse(pathlib.Path(a.html).read_text(encoding="utf-8"));out={"schema":1,"academicYear":YEAR,"observed":datetime.date.today().isoformat(),"source":SOURCE,"rows":rows}
    pathlib.Path(a.output).write_text(json.dumps(out,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8");print(f"FRA verified records: {len(rows)}")
