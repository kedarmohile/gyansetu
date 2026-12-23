import importlib.util, pathlib, unittest
spec=importlib.util.spec_from_file_location("fra",pathlib.Path(__file__).with_name("build-fra-fees.py"));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def table(rows):
    head=["Sr. No.","Inst ID","Inst Name","District","Stream","Status","Date of Meeting","Tuition Fee","Development Fee","Total Fee"]
    return '<h1>Academic Year 2026-27</h1><table>'+''.join('<tr>'+''.join('<td>'+v+'</td>' for v in r)+'</tr>' for r in [head,*rows])+'</table>'
class Fra(unittest.TestCase):
    def test_real_source_examples_and_fail_closed(self):
        rows=[["1","EN06007","WALCHAND COLLEGE OF ENGINEERING SANGLI","Sangli","ENGG","Approved","03-11-2026","75218","11282","86500"],["2","EN3194","VIDYAVARDHINI","Palghar","ENGG","No Upward Revision","17-07-2025","0","0","136000"]]
        x=m.parse(table(rows),minimum=2);self.assertEqual(x[0]["amount"],86500);self.assertIsNone(x[1]["tuition"])
        rows[0][-1]="86501"
        with self.assertRaises(ValueError):m.parse(table(rows),minimum=2)
        with self.assertRaises(ValueError):m.parse(table(rows).replace("2026-27","2025-26"),minimum=2)
if __name__=="__main__":unittest.main()
