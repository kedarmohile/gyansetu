// Current academic fee observations reviewed 2027-01-01; figures are not offers.
const doc=(url,label)=>({url,label});
const su='https://shooliniuniversity.com/';
const cu='https://www.cuchd.in/';
const shooliniRows=[
 ["UG","B Com (Hons)",70500,83000],
 ["UG","B Com (Hons) ACCA",77000,86000],
 ["UG","B Design",122000,131500],
 ["UG","B Design (LEET)",122000,131500],
 ["UG","B Pharmacy",88500,106000],
 ["UG","BSc (Hons) Forensic Science",95000,105000],
 ["UG","B Pharmacy (LEET)",88500,106000],
 ["UG","B Tech (Summit Research Program)",187000,201000],
 ["UG","B Tech Biomedical Engineering",119500,125500],
 ["UG","B Tech Artificial Intelligence",150500,157000],
 ["UG","B Tech Artificial Intelligence (LEET)",150500,157000],
 ["UG","B Tech Bioinformatics",119500,125500],
 ["UG","B Tech CSE Bioinformatics",147500,153500],
 ["UG","B Tech Bioinformatics (LEET)",119500,125500],
 ["UG","B Tech Biotechnology",144500,150500],
 ["UG","B Tech Biotechnology AI",187000,201000],
 ["UG","B Tech Biotechnology (LEET)",122500,128500],
 ["UG","B Tech Civil Engineering (AI & Geoinformatics)",104000,113500],
 ["UG","B Tech Civil Engineering (LEET)",104000,113500],
 ["UG","B Tech CSE",132500,139000],
 ["UG","B Tech CSE Artificial Intelligence",147500,153500],
 ["UG","B Tech CSE Blockchain & IoT",147500,153500],
 ["UG","B Tech CSE Cloud Computing",147500,153500],
 ["UG","B Tech CSE Cyber Security",147500,153500],
 ["UG","B Tech CSE Data Science",147500,153500],
 ["UG","B Tech CSE DevOps",147500,153500],
 ["UG","B Tech CSE Game Design & AR/VR",147500,153500],
 ["UG","B Tech CSE Graphics and Animation",147500,153500],
 ["UG","B Tech CSE LEET Artificial Intelligence",147500,153500],
 ["UG","B Tech CSE LEET Blockchain & IoT",147500,153500],
 ["UG","B Tech CSE LEET Cloud Computing",147500,153500],
 ["UG","B Tech CSE LEET Cyber Security",147500,153500],
 ["UG","B Tech CSE LEET Data Science",147500,153500],
 ["UG","B Tech CSE LEET DevOps",147500,153500],
 ["UG","B Tech CSE LEET Game Design & AR/VR",147500,153500],
 ["UG","B Tech CSE UI/UX",147500,153500],
 ["UG","B Tech Food Technology",141000,147000],
 ["UG","B Tech Food Technology LEET",119500,135000],
 ["UG","B Tech LEET CSE Graphics and Animation",147500,153500],
 ["UG","BA (Hons)",67500,77000],
 ["UG","BA (Hons) Media & Communication",87500,93500],
 ["UG","BA (Hons) Psychology and Counseling",70500,77000],
 ["UG","BA Clinical Psychology",95000,101000],
 ["UG","BA Journalism and Mass Communication",52000,64500],
 ["UG","BA LLB",73500,86000],
 ["UG","BBA (General)",61000,64500],
 ["UG","BBA Aviation and Management",98000,104500],
 ["UG","BBA BFSI",98000,104500],
 ["UG","BBA Business Analytics",98000,104500],
 ["UG","BBA Computer Science and Entrepreneurship",98000,104500],
 ["UG","BBA LLB",79000,91500],
 ["UG","BBA Marketing",98000,104500],
 ["UG","BCA Artificial Intelligence And Machine Learning",72500,84500],
 ["UG","BCA Full Stack Developer",72500,84500],
 ["UG","BCA Gaming & Graphics",72500,84500],
 ["UG","BCA UI/UX",72500,84500],
 ["UG","BSc (Hons) 4 years",61000,67500],
 ["UG","BSc (Hons) Agriculture",78000,87500],
 ["UG","BSc (Hons) Behavioural & Neuro Psychology",95000,101000],
 ["UG","BSc (Hons) Biotechnology",84500,99500],
 ["UG","BSc (Hons) Food Technology",83000,97000],
 ["UG","BSc (Hons) Microbiology",92000,98000],
 ["UG","BSc (Hons) Nutrition and Dietetics",70500,77000],
 ["UG","BSc (Hons) Psychology and Counseling",70500,77000],
 ["UG","BSc (Hons) Yoga",45500,52000],
 ["UG","BSc Hospitality and Hotel Administration",84500,91000],
 ["UG","LLB",73500,80000],
 ["PG","LLM",61500,73500],
 ["PG","M Pharmacy Pharmaceutical Chemistry",106000,127000],
 ["PG","M Pharmacy Pharmaceutics",106000,127000],
 ["PG","M Pharmacy Pharmacology",106000,127000],
 ["PG","MSc Forensic Science",95000,105000],
 ["PG","MSc Food Technology (1 year)",111000,138500],
 ["PG","MSc Microbiology (1 year)",89500,122000],
 ["PG","MSc Biotechnology (1 year)",111000,138500],
 ["PG","M Tech Biotechnology",104000,110500],
 ["PG","M Tech Civil",104000,107500],
 ["PG","M Tech CSE",104000,107500],
 ["PG","M Tech Food Technology",104000,110500],
 ["PG","M Tech Bioinformatics",104000,110500],
 ["PG","MA Clinical Psychology",92000,98000],
 ["PG","MA English Literature",58500,64500],
 ["PG","MA Journalism & Mass Communication",61000,64500],
 ["PG","MA Psychology",92000,98000],
 ["PG","MBA (Business Analytics)",219500,248000],
 ["PG","MBA (Finance)",219500,248000],
 ["PG","MBA (Human Resources)",204000,238500],
 ["PG","MBA (Marketing)",204000,238500],
 ["PG","MBA (Pharma & Healthcare)",204000,238500],
 ["PG","MCA (Artificial Intelligence)",92000,98000],
 ["PG","MCA (Cloud Computing)",92000,98000],
 ["PG","MCA (DevOps)",92000,98000],
 ["PG","MSc (Agri) Agronomy",83000,89000],
 ["PG","MSc Agriculture Soil Science",83000,89000],
 ["PG","MSc Agriculture Genetics & Plant Breeding",83000,89000],
 ["PG","MSc Biotechnology",95000,101000],
 ["PG","MSc Botany",73500,92000],
 ["PG","MSc Chemistry",73500,92000],
 ["PG","MSc Clinical Psychology",92000,98000],
 ["PG","MSc Data Science",73500,80000],
 ["PG","MSc Food Technology",92000,98000],
 ["PG","MSc Mathematics",61000,64500],
 ["PG","MSc Microbiology",73500,95000],
 ["PG","MSc Nutrition and Dietetics",86000,92000],
 ["PG","MSc Physics",73500,92000],
 ["PG","MSc Psychology",92000,98000],
 ["PG","MSc Yoga",58500,61500],
 ["PG","MSc Zoology",73500,92000],
 ["PHD","PhD Agriculture",69000,74250],
 ["PHD","PhD Biotechnology",92250,93000],
 ["PHD","PhD Botany",92250,93000],
 ["PHD","PhD Biology",92000,93000],
 ["PHD","PhD Chemistry",92500,93000],
 ["PHD","PhD Civil",79500,85000],
 ["PHD","PhD CSE",79500,85000],
 ["PHD","PhD Management",79500,85000],
 ["PHD","PhD Design",79500,85000],
 ["PHD","PhD Data Sciences",69000,74250],
 ["PHD","PhD Disaster Management",73750,79500],
 ["PHD","PhD ECE",69000,74250],
 ["PHD","PhD Economics",73500,79500],
 ["PHD","PhD Energy",79500,79500],
 ["PHD","PhD English",73750,79500],
 ["PHD","PhD Env Science",92500,93000],
 ["PHD","PhD Food Technology",92750,93000],
 ["PHD","PhD Genetics",69000,74250],
 ["PHD","PhD History",69000,74250],
 ["PHD","PhD Human Resource",71000,79500],
 ["PHD","PhD Sanskrit",73750,79500],
 ["PHD","PhD Sociology",73750,79500],
 ["PHD","PhD Journalism",79500,85000],
 ["PHD","PhD Legal Sciences",79500,85000],
 ["PHD","PhD Business Analytics",79500,85000],
 ["PHD","PhD Mass Communication",79500,85000],
 ["PHD","PhD Mathematics",71000,79500],
 ["PHD","PhD Mechanical",79500,85000],
 ["PHD","PhD Microbiology",92500,93000],
 ["PHD","PhD Pharma",89000,89000],
 ["PHD","PhD Physics",92500,93000],
 ["PHD","PhD Material Science",92500,93000],
 ["PHD","PhD Cancer Biology",92500,93000],
 ["PHD","PhD Bioinformatics",92250,93000],
 ["PHD","PhD Marketing",79500,85000],
 ["PHD","PhD Political Science",78750,79500],
 ["PHD","PhD Psychology",78750,79500],
 ["PHD","PhD Water Management",73750,79500],
 ["PHD","PhD Yoga",73750,79500],
 ["PHD","PhD Zoology",92500,93000]
];
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function streamsFor(level,name){
 const s=new Set(level==='UG'?[]:['research']);
 if (/B Tech |M Tech |BCA |MCA |CSE|Engineering|Computer Science|Data Science|Artificial Intelligence|Bioinformatics|Mechanical|Civil|ECE/i.test(name)) s.add('engineering');
 if (/Pharm|Nutrition|Health|Clinical Psychology/i.test(name)) s.add('nursing');
 if (/B Com|BBA|MBA|Management|Finance|Economics|Marketing|Human Resource|Business/i.test(name)) s.add('business');
 if (/^BSc|^MSc|Physics|Chemistry|Botany|Zoology|Biolog|Mathematics|Biotechnology|Microbiology|Food Technology|Data Science|Forensic Science|Genetics|Env Science|Material Science|Yoga/i.test(name)) s.add('sciences');
 if (/^BA |^MA |Psychology|English|History|Sociology|Sanskrit|Journalism|Communication|Political/i.test(name)) s.add('arts');
 if (/LLB|LLM|Legal/i.test(name)) s.add('law');
 if (/Agri|Plant Breeding|Agronomy|Soil Science/i.test(name)) s.add('agriculture');
 if (/^B Design|PhD Design|UI\/UX|Graphics and Animation/i.test(name)) s.add('architecture');
 if (/Hospitality|Hotel/i.test(name)) s.add('hospitality');
 if (/Aviation/i.test(name)) s.add('aviation');
 if (!s.size) s.add('sciences');
 return [...s];
}
const board=(min,qualifier,partial=false)=>({exam:'board',min,qualifier,...(partial?{partial:true}:{})});
const grad=(min,qualifier,partial=false)=>({exam:'gradPercent',min,qualifier,...(partial?{partial:true}:{})});
const shEligibility=name=>{
 if(name==='B Com (Hons)')return [[board(50,'Class XII, any stream')],'bcom','Four-year B.Com; the university also uses entrance results and faculty interaction.'];
 if(name==='B Com (Hons) ACCA')return [[board(50,'Class XII, any stream')],'media/undergraduate-programs','Confirm ACCA exam charges and external certification registration independently.'];
 if(name==='B Pharmacy')return [[{exam:'pcm',min:65},{exam:'pcb',min:65}],'bachelor-of-pharmacy-b-pharmacy','Class XII science; entrance result and faculty interaction required. Verify PCI recognition for your intake.'];
 if(name==='BBA (General)')return [[board(55,'Class XII, any stream')],'bachelor-of-business-administration-bba','The university lists entrance examination or accepted national-test pathways.'];
 if(/^BCA /.test(name))return [[board(55,'Class XII, any stream')],'bachelor-of-computer-application-bca','Selection also involves an accepted entrance test and faculty interaction.'];
 if(name==='BSc (Hons) Agriculture')return [[], 'bsc-hons-agriculture','University requires 60% with three subjects from physics, chemistry, biology, mathematics or agriculture. The generic overall-mark filter cannot verify that combination. National or university entrance and faculty interaction apply.'];
 return [[],null,'No verified numeric eligibility has been assigned to this specific programme; open the course link to check the qualification, entrance requirements, eligibility and admission seat.'];
};
const shoolini=shooliniRows.map(([level,program,dom,other])=>{
 const [requirements,path,selection]=shEligibility(program);
 const amount=other*2+10000;
 return {id:'shoolini-2027-'+slug(program),institution:'Shoolini University, Solan',state:'Himachal Pradesh',country:'India',
  program,streams:streamsFor(level,program),year:'2027–28',amount,requirements,
  route:'Published non-HP/J&K fee category · '+(level==='PHD'?'doctoral':level==='PG'?'postgraduate':'undergraduate'),
  kind:'Annualized first academic year: two semester fees plus stated refundable academic security',
  source:su+'shoolini-university-fee-structure',
  components:{semesterFee:other,annualTuition:other*2,refundableAcademicSecurity:10000,firstYearAcademic:amount,hpJkSemesterFee:dom,hpJkFirstYearAcademic:dom*2+10000},
  note:'2027–28 published semester rates; the displayed first-year comparison uses two semesters and ₹10,000 one-time refundable academic security. HP/J&K domicile pricing is an alternative, subject to verified status, not an extra charge. Tuition rises 5% annually under this schedule. Excludes application, hostel, food, transport, books and unspecified charges; obtain an itemized quote. '+selection+(/LEET/.test(program)?' LEET is the lateral-entry route; this is not a Class XII entry offer.':'')+(/PhD/.test(program)?' Check research registration, supervision, funding, stipend and duration before applying.':''),
  additionalSources:[doc(su+(path||'admission-process'),path?'University programme eligibility and selection':'University application process'),doc(su+'media/contact','Admissions and accounts contacts')]}
});
// Course page fee values, not aggregate/institution-wide fee guesses.
// Annualize two semesters; programme pages do not state the periodicity of the
// separately listed exam, security or uniform fees. Do not invent those periods.
const cuRows=[
 ['bsc-cs','B.Sc. Computer Science',['sciences','engineering'],'computing/bsc-computer-science.php',64500,4,board(50,'Class XII including Mathematics; verify subject on marksheet',true),2850],
 ['bcom','B.Com.',['business'],'commerce/bachelor-of-commerce.php',89900,4,board(50,'Class XII, any stream'),2850],
 ['bba','BBA',['business'],'management/bachelor-of-business-administration.php',93000,4,board(50,'Class XII, any stream'),2850],
 ['bca','BCA',['engineering','sciences'],'computing/bachelor-of-computer-applications.php',87000,4,board(50,'Class XII, any stream'),2850],
 ['mca','MCA',['engineering','research'],'computing/master-of-computer-applications.php',98000,2,grad(50,'Applicable undergraduate degree/subjects; bridge courses can apply',true),2850],
 ['bpharm','B.Pharm.',['nursing'],'pharma-sciences/bachelor-of-pharmacy.php',154900,4,board(60,'Class XII English, Physics, Chemistry, Mathematics or Biology; minimum age 17 by 31 December of admission year',true),2850],
 ['be-cse','B.E. Computer Science and Engineering',['engineering'],'https://cucet.cuchd.in/be-cse/',165000,4,null,2500],
 ['llb','LL.B.',['law'],'legal-studies/bachelor-of-law.php',85000,3,grad(50,'Recognized Bachelor degree, any discipline'),null],
 ['ba-llb','BA LL.B. (Hons) Integrated',['law','arts'],'legal-studies/ba-llb-integrated.php',122000,5,board(60,'Class XII, any stream'),null],
 ['travel','B.Sc. Travel and Tourism Management',['hospitality'],'hotel-management-and-tourism/bsc-travel-and-tourism-management.php',62500,4,board(50,'Class XII, any stream'),null],
 ['airport','B.Sc. Airlines and Airport Management',['aviation','business'],'hotel-management-and-tourism/bsc-airline-and-airport-management.php',69900,4,board(50,'Class XII, any stream'),null]
].map(([id,program,streams,path,semester,duration,requirement,uniform])=>{
 const source=path.startsWith('https:')?path:cu+path;
 return {id:'cuchd-2027-'+id,institution:'Chandigarh University, Gharuan, Mohali',state:'Punjab',country:'India',program,streams,year:'2027–28',source,
  amount:semester*2,kind:'Annualized two-semester programme fee; separately listed charges excluded',route:'Chandigarh University programme admission · 2027',
  requirements:requirement?[requirement]:[],components:{semesterFee:semester,annualProgrammeFee:semester*2,...(uniform===null?{}:{examinationFeeListed:2500,securityListed:2000,uniformFeeListed:uniform})},
  note:'Published typical programme duration '+duration+ ' years. '+(id==='be-cse'?'Published eligibility: Physics and Mathematics plus an approved third subject and 60% aggregate; the overall marks filter cannot verify that combination. ':'')+'Annual fee comparison is two semester charges. '+(uniform===null?'Confirm separately payable academic charges.':'The programme also lists examination, security and uniform charges separately; confirm timing and refund terms.')+' CUCET 2027 scholarships are conditional; no award is assumed. Living, accommodation, meals, travel and other expenses are excluded. Verify selection, subjects, deadlines and availability with the university.',
  additionalSources:[doc('https://cucet.cuchd.in/','Official CUCET admission portal'),doc(cu+'admissions/course-fee.php','Official 2027–28 fee information')]};
});
export const NORTHERN_FEE_ADMISSIONS=Object.freeze([...shoolini,...cuRows]);
