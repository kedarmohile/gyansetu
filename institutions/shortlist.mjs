// A small dated, factual shortlist; not the national database or an admission/approval claim.
// The source records are separate from the full AISHE importer.
const overall='https://www.nirfindia.org/rankings/2025/OverallRanking.html';
const university='https://www.nirfindia.org/Rankings/2025/UniversityRanking.html';
const state='https://www.nirfindia.org/nirfpdfcdn/2025/pdf/Report/IR2025_Report.pdf#page=51';
const college='https://www.nirfindia.org/Rankings/2025/CollegeRanking.html';
const goa='https://dhe.goa.gov.in/institute/getinstitut/';
const row=(name,city,region,source,year='2025')=>({name,city,region,source,year});
export const SHORTLIST=[
 row('Indian Institute of Technology Bombay','Mumbai','maharashtra',overall),
 row('University of Mumbai','Mumbai','maharashtra',university),
 row('Savitribai Phule Pune University','Pune','maharashtra',university),
 row('Indian Institute of Science','Bengaluru','karnataka',overall),
 row('Manipal Academy of Higher Education','Manipal','karnataka','https://www.nirfindia.org/nirfpdfcdn/2025/pdf/Report/IR2025_Report.pdf#page=48'),
 row('Indian Institute of Technology Madras','Chennai','tamil-nadu',overall),
 row('Anna University','Chennai','tamil-nadu',state),
 row('Indian Institute of Technology Delhi','New Delhi','delhi',overall),
 row('Hindu College','Delhi','delhi',college),
 row('Miranda House','Delhi','delhi',college),
 row('Hans Raj College','Delhi','delhi',college),
 row('Jadavpur University','Kolkata','west-bengal',state),
 row('St. Xavier’s College','Kolkata','west-bengal',college),
 row('International Institute of Information Technology Hyderabad','Hyderabad','telangana',university),
 row('Osmania University','Hyderabad','telangana',state),
 row('University of Hyderabad','Hyderabad','telangana','https://www.uohyd.ac.in/accreditation/nirf'),
 row('Goa University','Taleigao','goa',goa,'Directory accessed 2026-12-23; intake cycle not stated'),
 row('Government College of Arts, Science & Commerce','Sanquelim','goa',goa,'Directory accessed 2026-12-23; intake cycle not stated'),
 row('Government College of Arts, Science and Commerce','Quepem','goa',goa,'Directory accessed 2026-12-23; intake cycle not stated'),
 row('Government College of Arts, Science & Commerce','Khandola','goa',goa,'Directory accessed 2026-12-23; intake cycle not stated'),
 row('Sant Sohirobanath Ambiye Government College of Arts and Commerce','Virnoda','goa',goa,'Directory accessed 2026-12-23; intake cycle not stated'),
 row('Government College of Commerce & Economics','Margao','goa',goa,'Directory accessed 2026-12-23; intake cycle not stated')
];
export function searchShortlist(region='all',query=''){
 const terms=String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
 return SHORTLIST.filter(x=>(region==='all'||x.region===region)&&terms.every(t=>(x.name+' '+x.city+' '+x.region).toLowerCase().includes(t)));
}
