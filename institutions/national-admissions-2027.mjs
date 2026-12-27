// Programme fee and academic evidence observed 2026-12-27.
// Annual programme amounts are not total costs. Never extrapolate a published
// semester quote into an entire degree, or treat an eligibility minimum as a seat.
const prospectus='https://kiitee.kiit.ac.in/pdf/KIITEE-21st-December-2026.pdf';
const eligibility='https://kiitee.kiit.ac.in/eligibility-criteria/';
const board=min=>[{exam:'board',min}];
const grad=min=>[{exam:'gradPercent',min}];
const pcm=min=>[{exam:'pcm',min}];
const pcb=min=>[{exam:'pcb',min}];
const kiit=(id,program,streams,price,requirements=[],page=118,extra='',perYear=false)=>({
 id:'kiit-2027-'+id,institution:'KIIT Deemed to be University, Bhubaneswar',state:'Odisha',country:'India',program,streams,year:'2027-28',route:'KIIT published programme fee · confirm admission route',
 amount:price*(perYear?1:2),kind:perYear?'Published annual programme fee':'Published semester programme fee × 2',source:prospectus+'#page='+({117:137,118:138,119:139}[page]),
 requirements,additionalSources:[{url:eligibility,label:'KIITEE official eligibility by programme'}],
 note:'Official prospectus printed page '+page+'. '+(perYear?'Published annual rate. ':'₹'+price.toLocaleString('en-IN')+' per semester; annual amount uses two semesters. ')+'The prospectus also lists a ₹1,25,000 one-time counselling/registration/kit/laptop charge; confirm applicability and ₹1,000 each semester registration and examination charges separately. Hostel, travel and other living costs excluded. Verify all admission conditions and current intake. '+extra
});
const gradMinimum={mca:50,'msc-biotech':55,'msc-microbiology':55,llm:55,march:50,murban:50,'ma-journalism':50,mlib:50,mpes:50,mha:50,mph:50,'msc-cs':50,'ma-econ':50,'ma-soc':50,'ma-english':50,'ma-psych':50,'ma-sustain':50,mcom:50};
const pg=(id,n,streams,price,page)=>kiit(id,n,streams,price,gradMinimum[id]?grad(gradMinimum[id]):[],page,'Graduate-entry programme; verify degree subject, marks category, entrance and other conditions.');
const engNote='Standard PCM route: confirm Class 12 passing year, subject combination and published date-of-birth rule; 2027 entrance and selection still apply.';
const kiitEntries=[
 ...[['civil','Civil Engineering'],['electrical','Electrical Engineering'],['mechanical','Mechanical Engineering'],['electrical-computer','Electrical and Computer Engineering'],['aerospace','Aerospace Engineering'],['mechatronics','Mechatronics Engineering'],['automobile','Mechanical Engineering (Automobile)'],['construction','Construction Technology'],['chemical','Chemical Engineering'],['etc','Electronics & Telecommunication Engineering'],['electronics-cs','Electronics & Computer Science Engineering'],['electronics-electrical','Electronics & Electrical Engineering'],['vlsi','Electronics Engineering (VLSI)'],['biomedical','Biomedical Engineering']].map(([id,n])=>kiit('btech-'+id,'B.Tech '+n,id==='aerospace'?['engineering','aviation']:['engineering'],200000,pcm(60),117,engNote)),
 ...[['cse','Computer Science & Engineering'],['it','Information Technology'],['ai-ml','Computer Science & Engineering (AI & ML)'],['ai','Computer Science & Engineering (Artificial Intelligence)'],['cyber','Computer Science & Engineering (Cyber Security)'],['data','Computer Science & Engineering (Data Science)'],['csse','Computer Science & System Engineering'],['csce','Computer Science & Communication Engineering'],['iot','Computer Science & Engineering (Internet of Things)'],['iot-cyber','Computer Science & Engineering (IoT & Cyber Security including Blockchain)']].map(([id,n])=>kiit('btech-'+id,'B.Tech '+n,['engineering'],220000,pcm(60),117,engNote)),
 kiit('btech-biotech','B.Tech Biotechnology',['engineering','sciences'],190000,[...pcm(60),...pcb(60)],117,'PCM or PCB routes; verify other entry conditions.'),
 kiit('barch','B.Arch',['architecture'],175000,board(45),117,'Maths, physics and allowed third subject; NATA qualification also required.'),
 kiit('bdes-automobile','B.Des Automobile & Transportation Design',['architecture'],175000,board(50),117),
 kiit('bdes-product','B.Des Product Design',['architecture'],175000,board(50),117),
 kiit('bdes-graphic','B.Des Graphic Design',['architecture'],175000,board(50),117),
 kiit('bca','BCA',['engineering','sciences'],120000,board(50),118,'Mathematics subject required.'),
 kiit('bba','BBA',['business'],175000,board(50),118,'Mathematics/business mathematics/economics/statistics subject conditions apply.'),
 kiit('bdes-fashion','B.Des Fashion Design',['architecture'],96000,board(50)),
 kiit('bdes-textile','B.Des Textile Design',['architecture'],96000,board(50)),
 kiit('ba-film','BA Film & Media',['arts'],96000,board(50)),
 kiit('ba-llb','BA LL.B',['law'],190000,board(45)),
 kiit('bba-llb','BBA LL.B',['law','business'],190000,board(45)),
 kiit('bsc-llb','B.Sc LL.B',['law','sciences'],190000,board(45),118,'Science stream required.'),
 kiit('ba-japanese','BA Japanese',['arts'],96000,board(50)),
 kiit('ba-spanish','BA Spanish',['arts'],96000,board(50)),
 kiit('ba-german','BA German',['arts'],96000,board(50)),
 kiit('ba-french','BA French',['arts'],96000,board(50)),
 kiit('bpes','Bachelor Physical Education & Sports',['skills'],25000,board(50)),
 kiit('ba-journalism','BA Communication & Journalism',['arts'],96000,board(50)),
 kiit('bsc-hospitality','B.Sc Hospitality & Tourism',['hospitality'],96000,board(50),118,'English pass required.'),
 kiit('ba-economics','BA Economics',['arts','business'],96000,board(50)),
 kiit('bsc-economics','B.Sc Economics & Data Analytics',['sciences','business'],96000,board(50),118,'Mathematics required.'),
 ...[['sociology','Sociology'],['english','English'],['psychology','Psychology']].map(([id,n])=>kiit('ba-'+id,'BA '+n,['arts'],96000,board(50),119)),
 kiit('bcom','B.Com',['business'],96000,board(50),119),
 kiit('bsc-cs','B.Sc Computer Science',['sciences','engineering'],96000,board(50),119,'Science and mathematics required.'),
 kiit('bsc-stats','B.Sc Statistics & Data Analytics',['sciences'],96000,board(50),119,'Mathematics required.'),
 kiit('bsc-fintech','B.Sc Fintech & Business Analytics',['sciences','business'],96000,[],119,'Verify exact entry subjects and marks for this specialisation.'),
 kiit('bsc-chemistry','B.Sc Chemistry (Medicinal Chemistry & Drug Design)',['sciences'],96000,[],119,'Physics, Chemistry, Biology or Mathematics and English, at least 50% marks aggregate; verify qualifying aggregate.'),
 kiit('bsc-physics','B.Sc Physics (Quantum Technology)',['sciences'],96000,pcm(50),119),
 kiit('bpharm','B.Pharm',['nursing'],96000,[],119,'Verify subject-specific science and English marks requirements; no universal board threshold assumed.'),
 kiit('bpharm-lateral','B.Pharm (lateral entry)',['nursing'],96000,[],119,'Diploma in Pharmacy required.'),
 kiit('dpharm','D.Pharm',['nursing','skills'],75000,[],119,'Verify subject-specific science and English marks requirements.',true),
 kiit('bsc-nursing','B.Sc Nursing',['nursing'],160000,pcb(45),119,'English individual pass and published age conditions apply.',true),
 kiit('msc-nursing','M.Sc Nursing',['nursing','research'],180000,grad(55),119,'Nursing registration, relevant recognized nursing degree, medical fitness and work-experience rules apply. SC/ST reduction applies.',true),
 kiit('mbbs','MBBS',['medical'],2250000,[],119,'Medical counselling route and NEET rank requirements are separate; no cutoff inferred.',true),
 kiit('bds','BDS',['medical'],650000,[],119,'Dental counselling route and NEET rank requirements are separate; no cutoff inferred.',true),
 ...[['mtech','M.Tech',['engineering','research'],120000],['mtech-cobrand','M.Tech (co-branded programme)',['engineering','research'],200000],['mca','MCA',['engineering','research'],120000],['msc-biotech','M.Sc Biotechnology',['sciences','research'],120000],['msc-microbiology','M.Sc Applied Microbiology',['sciences','research'],120000],['llm','LL.M',['law','research'],175000],['march','M.Arch',['architecture','research'],120000],['murban','Master Urban & Regional Planning',['architecture','research'],120000],['ma-journalism','MA Communication & Journalism',['arts','research'],96000],['mlib','M.Lib.I.Sc',['research'],50000],['mpes','Master Physical Education & Sports',['research'],25000],['ma-yoga','Master Yoga & Naturopathy',['research'],25000],['ma-fashion','MA Fashion Management',['business','research'],96000],['mha','Master Hospital Administration',['business','nursing','research'],96000],['mph','Master Public Health',['nursing','research'],96000]].map(([id,n,streams,price])=>pg(id,n,streams,price,118)),
 ...[['msc-cs','M.Sc Computer Science',['sciences','research'],96000],['ma-econ','MA Economics',['arts','business','research'],96000],['ma-soc','MA Sociology',['arts','research'],96000],['ma-english','MA English',['arts','research'],96000],['ma-psych','MA Psychology',['arts','research'],96000],['ma-sustain','MA Sustainable Development',['arts','research'],120000],['ma-film','MA Film & Media',['arts','research'],96000],['mdes','M.Des',['architecture','research'],120000],['mdes-industrial','M.Des Industrial Design',['architecture','research'],120000],['mcom','M.Com',['business','research'],96000]].map(([id,n,streams,price])=>pg(id,n,streams,price,119))
];
const sharda=(id,program,amount,semester)=>({id:'sharda-2027-'+id,institution:'Sharda University, Greater Noida',state:'Uttar Pradesh',country:'India',program,streams:['engineering'],year:'2027-28',route:'Published annual fee payment option',amount,kind:'Published first-year fee (annual payment)',source:'https://sharda.ac.in/course-fee/',requirements:[],note:'Annual payment quote. Published semester installment ₹'+semester.toLocaleString('en-IN')+' each (two installments differ from annual option). Admission ₹30,000, exam ₹6,000/semester, annual registration ₹15,000 from second year; confirm applicability. Hostel and living costs excluded; admission eligibility and current availability must be verified.'});
export const NATIONAL_ADMISSIONS=Object.freeze([
 ...kiitEntries,
 sharda('cse','B.Tech Computer Science & Engineering',295000,150000),
 sharda('it','B.Tech Information Technology',200000,102500),
 {id:'cotton-2026-bca',institution:'Cotton University, Guwahati',state:'Assam',country:'India',program:'BCA',streams:['engineering','sciences'],year:'2026-27',route:'Prior-cycle published academic requirement',source:'https://admissions.cottonuniversity.ac.in/pdf/UG26/CU_Prospectus2026.pdf#page=17',requirements:[{exam:'board',min:60,priorCycle:true}],note:'2026 prospectus: Class 12 aggregate and pass maths/applied maths; 30 seats in that cycle. Reconfirm 2027 rules, fees, admissions selection and seat numbers.'},
 {id:'lpu-2027-bca',institution:'Lovely Professional University, Phagwara',state:'Punjab',country:'India',program:'BCA',streams:['engineering','sciences'],year:'2027 intake',route:'Published marks requirement; LPUNEST/JEE Main/CUET',source:'https://www.lpu.in/programmes/bachelor-of-computer-application-bca',requirements:board(60),note:'Physics, mathematics and English subject requirements apply; confirm the current entrance/selection rules. The source labels its posted fees 2026; no 2027 fee is assumed.'}
]);
const jacIndex='https://jacdelhi.admissions.nic.in/document-category/or-cr/page/2/';
const dtu='https://cdnbbsr.s3waas.gov.in/s3e45823afe1e5120cec11fc4c379a0c67/uploads/2026/07/20260715952726882.pdf';
const nsut='https://cdnbbsr.s3waas.gov.in/s3e45823afe1e5120cec11fc4c379a0c67/uploads/2026/07/202607151464672174.pdf';
// GNGND and GNGNO columns only. Paper-2 Architecture is deliberately excluded.
const jac=(uni,id,program,delhi,outside,campus='')=>({
 id:'jac-2026-'+uni+'-'+id,institution:uni==='dtu'?'Delhi Technological University (DTU)':'Netaji Subhas University of Technology (NSUT)'+(campus?' — '+campus:''),
 program:'B.Tech '+program,state:'Delhi',country:'India',streams:['engineering'],year:'2026-27',route:'JAC Delhi · Round 4 · General gender-neutral historical CRL',source:uni==='dtu'?dtu:nsut,
 requirements:[{exam:'jacDelhiGen',max:delhi,historicalRank:true},{exam:'jacOutsideDelhiGen',max:outside,historicalRank:true}],
 additionalSources:[{url:jacIndex,label:'JAC Delhi official cutoff archive'}],
 note:'14 July 2026 closing-rank observation, JEE Main common/all-India overall rank. GNGND Delhi region: '+delhi+'; GNGNO outside Delhi region: '+outside+'. No inference for EWS, reserved categories, gender-specific or other seats. Confirm your region classification and current round/counselling eligibility; historical evidence is not a prediction. Current fee not verified.'
});
const dtuRows=[
 ['cse','Computer Science & Engineering',14806,7060],['cse-data','Computer Science & Engineering (Data Science & Analytics)',16291,7148],['it','Information Technology',20595,9283],['it-cyber','Information Technology (Cyber Security)',26382,9808],['software','Software Engineering',26336,10748],['math-computing','Mathematics & Computing',28082,10285],['ece','Electronics & Communication Engineering',30467,10928],['vlsi','Electronics Engineering (VLSI Design & Technology)',33512,12043],['electrical','Electrical Engineering',44534,14522],['mechanical','Mechanical Engineering',57589,17230],['mech-automation','Mechanical & Automation Engineering',59598,16327],['automotive','Mechanical Engineering (Automotive)',63556,16843],['physics','Engineering Physics',62903,17602],['chemical','Chemical Engineering',74005,18609],['civil','Civil Engineering',81143,24949],['production','Production & Industrial Engineering',75754,21794],['environmental','Environmental Engineering',87645,23510],['biotech','Biotechnology',88822,25303]
];
const nsutRows=[
 ['csai','Computer Science & Engineering (Artificial Intelligence)',10316,6206],['cse','Computer Science & Engineering',15825,7573],['csds','Computer Science & Engineering (Data Science)',16961,8446],['it','Information Technology',21789,9879],['itns','Information Technology (Network & Information Security)',27262,10896],['mac','Mathematics & Computing',24027,10284],['ece','Electronics & Communication Engineering',33941,11979],['evdt','Electronics Engineering (VLSI Design & Technology)',36070,12473],['ee','Electrical Engineering',48628,14997],['ice','Instrumentation & Control Engineering',54849,16205],['me','Mechanical Engineering',67612,18297],['bt','Biotechnology',90190,26083],['csda','Computer Science & Engineering (Big Data Analytics)',33097,11880,'East campus'],['ciot','Computer Science & Engineering (Internet of Things)',38749,12439,'East campus'],['ecam','Electronics & Communication Engineering (AI & ML)',46162,13220,'East campus'],['meev','Mechanical Engineering (Electric Vehicles)',79969,19134,'West campus'],['ce','Civil Engineering',92461,26141,'West campus'],['gi','Geoinformatics',97869,25920,'West campus']
];
export const JAC_ADMISSIONS=Object.freeze([...dtuRows.map(r=>jac('dtu',...r)),...nsutRows.map(r=>jac('nsut',...r))]);
