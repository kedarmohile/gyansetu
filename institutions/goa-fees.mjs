// Goa DHE 2026-27 approved schedules for affiliated programmes, not a guarantee of a quote from every campus.
// DHE table shows first-year totals; separate routes distinguish the DTE government professional schedule.
// Transcribed numeric totals and tuition from all six PDF pages, retaining source page and later year totals.
const dhe='https://dhe.goa.gov.in/resource/getDocument/pdf%20%200%201480/';
const dte='https://dte.goa.gov.in/sites/default/files/cad2026/degprospectus2026.pdf#page=38';
const streams=[
 [1,'B.Sc.',2000,[9550,8370,8120]],
 [1,'B.Sc. Computer Science',3000,[11380,10200,9950]],
 [1,'B.Sc. Electronics',3000,[12200,11020,10770]],
 [1,'B.A.',2000,[8510,7420,7170]],
 [1,'B.A. Geography',2000,[9010,7920,7670]],
 [1,'B.A. Psychology (lab schedule)',2000,[9010,7920,7670]],
 [2,'B.Com.',2000,[8510,7420,7170]],
 [2,'BBA',2000,[8510,7420,7170]],
 [2,'BCA',2000,[9460,8370,8120]],
 [2,'B.A. LL.B.',8456,[16326,14556,14556,14556,14556]],
 [2,'Bachelor of Performing Arts',2000,[8810,7970,7970,7970]],
 [2,'B.A. B.Ed. / B.Sc. B.Ed.',6000,[13050,12120,12120,12120]],
 [3,'B.Ed. Regular',11000,[18050,17120]],
 [3,'B.Ed. Special Education',11000,[18050,17120]],
 [3,'B.Voc. Software Technologies',2000,[8310,7470,7470]],
 [3,'Revised Auxiliary Nurse Midwifery',2000,[8550,7620]],
 [3,'PGDCA',4150,[12400]],
 [3,'PG Diploma in Translation',2000,[11160]],
 [3,'B.Voc. BFSI',2000,[8510,7420,7170]],
 [3,'B.Sc. Agriculture (with domicile)',20000,[36000,28980,28980,28980]],
 [3,'B.Sc. Agriculture (without domicile)',80000,[96000,88980,88980,88980]],
 [4,'B.P.Ed.',2000,[8510,6850]],
 [4,'General Nursing Midwifery',2000,[8550,7620,7620]],
 [4,'B.Sc. Nursing',56000,[63050,62120,62120,62120]],
 [4,'B.Sc. Biotechnology',2000,[9550,8370,8120]],
 [4,'B.Sc. Sports Science',2000,[9550,8370,8120]],
 [4,'B.A. Psychology (without lab schedule)',2000,[8510,7420,7170]],
 [5,'B.A.M.S.',75000,[83850,82670,82420]],
 [5,'B.H.M.S.',75000,[83850,56420,56170,56170]],
 [6,'B.Pharm.',80000,[87550,86370,86120,86120]],
 [6,'Bachelor of Naturopathy and Yogic Science',60000,[67050,46120,46120,46120]],
 [6,'Bachelor of Physiotherapy',40000,[47050,46120,46120,46120]],
];
const professional=[
 ['Goa Medical College, Bambolim','MBBS',66000,17000],
 ['Goa Dental College, Bambolim','BDS',66000,17000],
 ['Goa College of Engineering, Farmagudi','B.E.',42000,11000],
 ['Goa College of Pharmacy, Panaji','B.Pharm.',42000,11000],
 ['Goa College of Architecture, Panaji','B.Arch.',42000,11000],
 ['Government institutions (check campus and course)','Allied Health Sciences',26000,0],
 ['Government nursing institutions (check campus)','B.Sc. Nursing',30000,11000]
];
const money=n=>'₹'+n.toLocaleString('en-IN');
export const GOA_FEE_QUOTES=Object.freeze([
 ...streams.map(([page,program,tuition,yearAmounts],i)=>({
  id:'goa-dhe26-'+i,institution:'Goa government/aided affiliated college (confirm applicability)',program,year:'2026-27',state:'Goa',
  route:'DHE approved first-year schedule',kind:'first-year listed charges',tuition,other:yearAmounts[0]-tuition,amount:yearAmounts[0],yearAmounts,
  source:dhe+'#page='+page,note:'Published year-by-year academic charges: '+yearAmounts.map(money).join(' / ')+'. Applying the first-year amount to the calculator repeats it as the annual baseline; actual later years may differ. Confirm applicable laboratory, course/campus and additional university charges.'
 })),
 ...professional.map(([institution,program,tuition,development],i)=>({
  id:'goa-dte26-'+i,institution,program,year:'2026-27',state:'Goa',route:'DTE government standard (two semesters)',kind:'annualized tuition and development only',
  tuition:2*tuition,other:2*development,amount:2*(tuition+development),source:dte,
  note:'Annualized using two semesters; excludes ₹2,100 one-time admission, institutional fees/deposits, additional university charges and living costs. Confirm quota and institution before applying.'
 }))
]);
