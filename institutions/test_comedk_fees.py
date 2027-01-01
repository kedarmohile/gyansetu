"""Synthetic parser regression fixtures; official PDF also checked independently by CI."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("comedk", Path(__file__).with_name("build-comedk-fees.py"))
comedk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(comedk)
HEADER = """Engineering - Final Seat Availability and Fee Structure before start of Round 1. Notified on 14.07.2026
NOTE: GM : GENERAL MERIT, KKR: KALAYANA KARNATAKA REGION
College                             GM       KKR     Tuition     Other       Total
Code    College Name   Course Code & Course Name    Total Seats      Seats   Seats     Fee ₹ Fee ₹ Fee ₹
     ₹  ₹ ₹
"""
# Names and values below are test-only, not published institution data.
ROW1 = "E901 Demo Institute, Test City CS-Computer Science 18 16 2 1,00,000 20,000 1,20,000"
# Wrap school name and course name simultaneously; use six columns on first line.
ROW2 = "E902  " + "Demo Institute of Technology".ljust(50) + "  " + "CI-Computer Science (AI &".ljust(34) + " 54 49 5 1,50,000 - 1,50,000\n"
ROW2 += "      " + "Test Campus".ljust(50) + "  Machine Learning)"
ROW3 = "E903\nExample Technical College\nExample District EE-Electrical Engineering 9 8 1 75,000 5,000 80,000"
CONFIG = {"year": "2026-27", "notice": "2026-07-14", "source": comedk.SOURCE,
          "expected_pages": 2, "expected_seats": (81, 73, 8)}

def fixture():
    return HEADER + ROW1 + "\n" + ROW2 + "\nPage 1 of 2\f" + HEADER + ROW3 + "\nTotal 81 73 8\nNOTE:\nExample note.\nPage 2 of 2\f"

class FeeImportTest(unittest.TestCase):
    def test_parse(self):
        rows = comedk.parse_matrix(fixture(), **CONFIG)
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0]["amount"], 120000)
        self.assertEqual(rows[1]["institution"], "Demo Institute of Technology Test Campus")
        self.assertEqual(rows[1]["program"], "Computer Science (AI & Machine Learning)")
        self.assertEqual(rows[1]["other"], 0)
        self.assertEqual(rows[2]["institution"], "Example Technical College Example District")
        self.assertEqual(rows[2]["source"], comedk.SOURCE + "#page=2")
        self.assertTrue(all(r["year"]=="2026-27" and r["round"]==1 and r["period"]=="year" for r in rows))
    def test_vertically_centered_layout(self):
        # Actual PDF extraction places a wrapped course's first line above the centered code/fee row.
        def aligned(code, course='CS-Computer Science'):
            return (code+'  Demo College').ljust(70)+course.ljust(40)+' 1 1 0 1000 100 1100'
        rows='\n\n'.join(aligned(code) for code in ('E901','E902','E903'))
        rows+='\n'+' '*70+'CI-Computer Science (AI &\n'+aligned('E904','')+'\n'+' '*70+'Machine Learning)'+'\n\nTotal 4 4 0\nPage 1 of 1\f'
        records=comedk.parse_matrix(HEADER+rows, **{**CONFIG,'expected_pages':1,'expected_seats':(4,4,0)})
        self.assertEqual(records[-1]['program'],'Computer Science (AI & Machine Learning)')
        self.assertEqual(records[-1]['institution'],'Demo College')
        # Name column can wrap around the same centered anchor independently of course text.
        more='\n\n'.join(aligned(code) for code in ('E901','E902','E903'))+'\n'
        more+='      Very Long College Name'.ljust(70)+'\n'+'E904'.ljust(70)+'CS-Computer Science'.ljust(40)+' 1 1 0 1000 100 1100\n      City Campus\n\nTotal 4 4 0\nPage 1 of 1\f'
        records=comedk.parse_matrix(HEADER+more, **{**CONFIG,'expected_pages':1,'expected_seats':(4,4,0)})
        self.assertEqual(records[-1]['institution'],'Very Long College Name City Campus')
    def test_reject_invalid(self):
        for text in [
            fixture().replace("1,20,000", "1,21,000"),
            fixture().replace("18 16 2", "18 15 2"),
            fixture().replace("Total 81 73 8", "Total 80 72 8"),
            fixture().replace("Page 2 of 2", "Page 3 of 3"),
            fixture().replace("14.07.2026", "13.07.2026"),
            fixture().replace("E903", "E901").replace("EE-Electrical Engineering", "CS-Computer Science"),
            fixture().split("\f")[0],
        ]:
            with self.subTest(text=text[-100:]), self.assertRaises(ValueError):
                comedk.parse_matrix(text, **CONFIG)
    def test_write_and_preserve_valid_on_failure(self):
        with tempfile.TemporaryDirectory() as d:
            inp = Path(d)/"source.txt"; out = Path(d)/"fees.json"
            inp.write_text(fixture(), encoding="utf-8")
            meta = comedk.build_snapshot(inp,out,**CONFIG)
            before=out.read_bytes()
            self.assertEqual(meta["rowCount"], 3)
            self.assertEqual(json.loads(before)["seatTotal"], 81)
            inp.write_text(fixture().replace("1,20,000", "123"), encoding="utf-8")
            with self.assertRaises(ValueError):
                comedk.build_snapshot(inp,out,**CONFIG)
            self.assertEqual(out.read_bytes(), before)
    def test_reject_unverified_metadata(self):
        for change in [{"year":"2025-26"},{"source":"https://example.org/fees.pdf"},{"expected_pages":51},
                       {"source":"https://user:pass@comedk.org/fees.pdf"}]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                comedk.parse_matrix(fixture(), **{**CONFIG,**change})

if __name__ == "__main__":
    unittest.main()

