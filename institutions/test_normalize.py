import csv, pathlib, tempfile, unittest
from normalize import write_snapshot
class TestSnapshot(unittest.TestCase):
    def test_snapshot_and_conflicts(self):
        with tempfile.TemporaryDirectory() as d:
            p=pathlib.Path(d)/'input.csv'
            fields=['aisheCode','name','stateName','districtName','institutionCategory']
            rows=[['C-1','Example College','Goa','North Goa','College'],['U-2','Example University','Karnataka','Belagavi','University']]
            def write(rs):
                with p.open('w',newline='') as f:
                    writer=csv.writer(f);writer.writerow(fields);writer.writerows(rs)
            write(rows+rows)
            out=pathlib.Path(d)/'out'
            a=write_snapshot(p,out,'https://example.org/export','2025-26')
            b=write_snapshot(p,out,'https://example.org/export','2025-26')
            self.assertEqual(a,b);self.assertEqual(a['count'],2)
            write(rows+[['C-1','Different Example','Goa','North Goa','College']])
            with self.assertRaises(ValueError):write_snapshot(p,out,'https://example.org/export','2025-26')
            with self.assertRaises(ValueError):write_snapshot(p,out,'https://example.org/export','unknown')
if __name__=='__main__':unittest.main()
