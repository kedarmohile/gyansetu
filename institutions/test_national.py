import csv, gzip, importlib.util, json, pathlib, tempfile, unittest
spec=importlib.util.spec_from_file_location("national",pathlib.Path(__file__).with_name("build-national.py"))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class National(unittest.TestCase):
    def test_import_and_dedup_boundaries(self):
        with tempfile.TemporaryDirectory() as d:
            p=pathlib.Path(d); c=p/"college.csv";s=p/"school.csv.gz"
            c.write_text("aisheCode,name,stateName,districtName,institutionType,manegement\nC-1,Example College,Goa,North Goa,Affiliated,Public\n",encoding="utf-8")
            with gzip.open(s,"wt",encoding="utf-8",newline="") as f:
                w=csv.writer(f);w.writerow(["udise_code","school_name","igod_state_name","igod_district_name","source","duplicate_status","pincode","class_frm","class_to"])
                w.writerow(["070509ND101","Example\nSchool","Goa","North Goa","UDISE","","403001","1","10"])
                w.writerow(["IBIND0001","Example School","Goa","North Goa","IB","duplicate","","",""])
            result=m.build({"college":c,"school":s},p/"out",validate_release=False)
            self.assertEqual(result["kinds"]["school"]["count"],1)
            self.assertEqual(result["kinds"]["college"]["count"],1)
            item=result["kinds"]["school"]["states"][0]["districts"][0]
            self.assertEqual(json.loads((p/"out"/item["file"]).read_text()),[["070509ND101","Example School","403001","1-10"]])
            self.assertEqual(m.sha(p/"out"/item["file"]),item["sha256"])
            with self.assertRaises(ValueError):m.build({"school":s},p/"strict")
            with c.open("a") as f:f.write("C-1,Duplicate,Goa,North Goa,Affiliated,Public\n")
            with self.assertRaises(ValueError):m.build({"college":c},p/"duplicate",validate_release=False)
if __name__=="__main__":unittest.main()
