// Official published programme fees reviewed 2027-01-01. These are annual first-year academic fees, not full costs.
// Keep alternate applicant categories separate: never sum them or treat an observed fee as eligibility.
const university='St Aloysius (Deemed to be University), Mangaluru';
const aimit='St Aloysius (Deemed to be University), AIMIT Centre, Mangaluru';
const admissions='https://staloysius.edu.in/admissions';
const apply='https://apply.staloysius.edu.in/';
const ugPDF='https://staloysius.edu.in/storage/files/fees/I%20Year%20UG%20Fees%20Structure%202027%20-28.pdf';
const pgPDF='https://staloysius.edu.in/storage/files/fees/I%20Year%20PG%20Fee%20Structure%202027-28.pdf';
const ug=[
 ["BA - History, Economics, Political Science",26500,36500,66500,56500,86500],
 ["BA - History, Economics, English Major",26500,36500,66500,56500,86500],
 ["BA - History, Kannada Major, Political Science",26500,36500,66500,56500,86500],
 ["BA - Sociology, Economics, Political Science",26500,36500,66500,56500,86500],
 ["BA - Media & Communication, Economics, English Major",39500,49500,79500,69500,99500],
 ["BA - Political Science, Psychology, Media & Communication",44000,54000,84000,74000,104000],
 ["BA - Political Science, Psychology, Sociology",39500,49500,79500,69500,99500],
 ["BA - Political Science, Kannada Major, Media & Communication",38900,48900,78900,68900,98900],
 ["BA - English Major, Kannada Major, Sociology",26500,36500,66500,56500,86500],
 ["BA - English Major, Psychology, Sociology",38900,48900,78900,68900,98900],
 ["BA - English Major, Psychology, History",38900,48900,78900,68900,98900],
 ["BA - English Major, Kannada Major, Media & Communication",39500,49500,79500,69500,99500],
 ["BA - Social Work, Economics, Sociology",26500,36500,66500,56500,86500],
 ["BA - Social Work, Economics, Media & Communication",44000,54000,84000,74000,104000],
 ["BA - Social Work, Kannada Major, History",26500,36500,66500,56500,86500],
 ["BA - Social Work, Kannada Major, Sociology",26500,36500,66500,56500,86500],
 ["BA - Social Work, Psychology, History",38900,48900,78900,68900,98900],
 ["BA - Social Work, Psychology, Media & Communication",44000,54000,84000,74000,104000],
 ["BA - Hindi Major, Economics, History",26500,36500,66500,56500,86500],
 ["BA - Hindi Major, Economics, Media & Communication",39500,49500,79500,69500,99500],
 ["BA - Hindi Major, Psychology, Sociology",38900,48900,78900,68900,98900],
 ["BA - Hindi Major, Psychology, Media & Communication",44000,54000,84000,74000,104000],
 ["B.Sc. - Physics, Chemistry, Mathematics",44000,54000,84000,74000,104000],
 ["B.Sc. - Physics, Electronics, Mathematics",44000,54000,84000,74000,104000],
 ["B.Sc. - Physics, Computer Science, Mathematics",45000,55000,85000,75000,105000],
 ["B.Sc. - Computer Science, Statistics, Mathematics",47000,57000,87000,77000,107000],
 ["B.Sc. - Computer Science, Electronics, Mathematics",47000,57000,87000,77000,107000],
 ["B.Sc. - Statistics, Computer Science, Economics",47000,57000,87000,77000,107000],
 ["B.Sc. - Physics, Statistics, Mathematics",44000,54000,84000,74000,104000],
 ["B.Sc. - Statistics, Mathematics, Economics",50500,60500,90500,80500,110500],
 ["B.Sc. - Chemistry, Botany, Zoology",50000,60000,90000,80000,110000],
 ["B.Sc. - Chemistry, Microbiology, Zoology",55000,65000,95000,85000,115000],
 ["B.Sc. - Microbiology, Zoology, Botany",55000,65000,95000,85000,115000],
 ["B.Sc. - Microbiology, Chemistry, Food Science",55000,65000,95000,85000,115000],
 ["B.Sc. - Food Science, Psychology, Chemistry",55000,65000,95000,85000,115000],
 ["B.Sc. - Biochemistry, Psychology, Zoology",55000,65000,95000,85000,115000],
 ["B.Sc. - Biochemistry, Botany, Food Science",55000,65000,95000,85000,115000],
 ["B.Sc. - Biochemistry, Botany, Zoology",50000,60000,90000,80000,110000],
 ["B.Sc. - Biotechnology, Chemistry, Botany",60000,70000,100000,90000,120000],
 ["B.Sc. - Biotechnology, Chemistry, Zoology",60000,70000,100000,90000,120000],
 ["B.Sc. - Biotechnology, Botany, Zoology",60000,70000,100000,90000,120000],
 ["B.Com.",67500,82500,117500,97500,127500],
 ["B.Com. (Investment Management)",72000,87000,122000,102000,132000],
 ["B.Com. (Logistics & Supply Chain Management)",72000,87000,122000,102000,132000],
 ["B.Com. (Applied Finance & Accounting)",92500,107500,142500,122500,152500],
 ["B.Com. (International Accounting & Audit) US CPA Embedded",106000,121000,156000,136000,166000],
 ["B.Com. (Strategic Finance) US CMA Embedded - 7AM",106000,121000,156000,136000,166000],
 ["B.Com. (International Finance & Audit) ACCA Embedded - 7AM",106000,121000,156000,136000,166000],
 ["B.Com. (Accounting & Audit) CA Integrated - 7AM",106000,121000,156000,136000,166000],
 ["B.Com. (Business Analytics) - 7AM",106000,121000,156000,136000,166000],
 ["B.B.A.",67500,82500,117500,97500,127500],
 ["B.B.A. (Logistics and Inventory Management)",106000,121000,156000,136000,166000],
 ["B.B.A. (Business Analytics - 7AM Batch / 9 AM Batch)",106000,121000,156000,136000,166000],
 ["B.B.A. (Branding & Advertising)",110000,125000,160000,140000,170000],
 ["B.B.A. (Artificial Intelligence)",110000,125000,160000,140000,170000],
 ["B.C.A. (7 AM Batch / 9 AM Batch)",70000,85000,120000,100000,130000],
 ["B.Sc. (Data Science)",68500,83500,118500,98500,128500],
 ["B.Sc. (Animation & Visual Communication)",60000,75000,110000,90000,120000],
 ["B.Sc. (Quantum Computing & Computer Science)",68500,83500,118500,98500,128500],
 ["B.C.A. (AI Augmented Software Systems)",270000,285000,320000,300000,330000],
 ["B.Sc. (Creative Technologies)",170000,185000,220000,200000,230000],
 ["B.Voc. (Retail and Logistics Management)",35000,45000,75000,65000,95000],
 ["B.Voc. (Animation & Multimedia)",40000,50000,80000,70000,100000],
 ["B.Voc. (Artificial Intelligence and Machine Learning)",40000,50000,80000,70000,100000],
 ["B.Voc. (Sports Management)",37000,47000,77000,67000,97000],
 ["B.Voc. (Aviation & Hospitality Management)",40000,50000,80000,70000,100000],
 ["B.Sc. B.Ed. - 4 Years",60000,70000,100000,90000,120000],
 ["B.Tech. (Computer Science and Engineering)",256000,266000],
 ["B.Tech. (Computer Science and Engineering - AI & ML)",246000,256000],
 ["B.Tech. Computer Science and Engineering - (AI & Cyber Security)",266000,276000],
 ["B.Tech. (Information Science and Engineering)",206000,216000],
 ["B.Tech. (Electronics and Communication Engineering)",181000,191000],
 ["B.A. L.L.B. - 5 Years",80500,90500,120500,110500,140500],
 ["B.B.A. L.L.B. - 5 years",95500,105500,135500,125500,155500],
 ["L.L.B. (Honours) - 3 Years",70500,80500,110500,100500,130500],
 ["L.L.M. 1 year, 2 semesters",105500,115500,145500,135500,165500],
];
const pg=[
 ["M.A. (Business Economics)",63000,68000,103000,93000,123000],
 ["M.A. (Media & Communication)",84000,89000,124000,114000,144000],
 ["M.S.W",79000,84000,119000,109000,139000],
 ["M.S.W. (Medical Social Work)",90000,95000,130000,120000,150000],
 ["M.Sc. (Corporate Psychology)",83000,88000,123000,113000,143000],
 ["M.Sc. (Clinical Psychology)",83000,88000,123000,113000,143000],
 ["M.A. (English)",71000,76000,111000,101000,131000],
 ["M.A. Kannada (Professional)",42000,47000,82000,72000,102000],
 ["M.A. Konkani",30000,35000,70000,60000,90000],
 ["M.Com.",86000,91000,126000,116000,146000],
 ["M.B.A.",315000,320000,355000,345000,375000],
 ["M.Sc. (Chemistry)",107000,112000,147000,137000,167000],
 ["M.Sc. (Analytical Chemistry)",105000,110000,145000,135000,165000],
 ["M.Sc. (Organic Chemistry)",105000,110000,145000,135000,165000],
 ["M.Sc. (Physics)",107000,112000,147000,137000,167000],
 ["M.Sc. (Mathematics)",71500,76500,111500,101500,131500],
 ["M.Sc. (Biotechnology)",113500,118500,153500,143500,173500],
 ["M.Sc. (Biochemistry)",105000,110000,145000,135000,165000],
 ["M.Sc. (Food Science and Technology)",116500,121500,156500,146500,176500],
 ["M.Sc. (Food Science, Nutrition & Dietetics)",116500,121500,156500,146500,176500],
 ["M.C.A.",174000,179000,214000,204000,234000],
 ["M.Sc. (Data Science)",190000,195000,230000,220000,250000],
 ["M.Sc. (Artificial Intelligence & Cyber Security)",190000,195000,230000,220000,250000],
 ["M.Sc. (Artificial Intelligence & Intelligent Systems)",170000,175000,210000,200000,230000],
 ["B.Ed.",92500,97500,132500,122500,152500],
 ["M.Ed.",100000,105000,140000,130000,160000],
 ["M.Voc. (Artificial Intelligence and Machine Learning)",40000,45000,80000,70000,100000],
 ["PGDBM (1 year)",35000,35000,55000,null,null],
];
const doc=(url,label)=>({url,label});
const branchPaths={68:'btech-computer-science-and-engineering',69:'btech-computer-science-and-engineering-ai-ml',70:'btech-computer-science-and-engineering-ai-cyber-security',71:'btech-information-science-and-engineering',72:'btech-electronics-and-communication-engineering'};
const byIndex=(level,n)=>{
 if(level==='pg'){
  if(n===11||n===10||n===28)return ['business','research'];
  if(n===21||n===22||n===23||n===24)return ['engineering','sciences','research'];
  if(n===27)return ['skills','engineering','research'];
  if(n===1)return ['arts','business','research'];
  if(n<=4||n===7||n===8||n===9||n===25||n===26)return ['arts','research'];
  return ['sciences','research'];
 }
 if(n<=22)return ['arts'];
 if(n<=41)return [25,26,27,28].includes(n)?['sciences','engineering']:['sciences'];
 if(n<=55)return ['business'];
 if(n<=61)return ['sciences','engineering'];
 if(n<=66)return n===66?['skills','aviation','hospitality']:n===62||n===65?['skills','business']:['skills','engineering'];
 if(n===67)return ['arts','sciences'];
 if(n<=72)return ['engineering'];
 return n===76?['law','research']:['law'];
};
function aloysius(level,table){
 return table.map(([program,amount,nonKarnataka,nri,saarc,foreign],index)=>{
  const n=index+1, bachelor=level==='ug'&&n!==76;
  const isPG=level==='pg'&&n!==25||n===76&&level==='ug';
  const isAimit=level==='pg'&&[11,21,22,23,24].includes(n);
  const engineering=level==='ug'&&n>=68&&n<=72;
  const approval=engineering&&n===70;
  const source=level==='pg'?pgPDF+'#page=1':ugPDF+'#page='+(n<=38?1:n<=67?2:3);
  const components={firstYearAcademic:amount};
  for(const [key,value] of [['nonKarnatakaFirstYearAcademic',nonKarnataka],['nriFirstYearAcademic',nri],['saarcFirstYearAcademic',saarc],['foreignFirstYearAcademic',foreign]])if(Number.isFinite(value))components[key]=value;
  // Non-degree-specific application charge is described in the note only.
  let note='First-year Karnataka category; other published categories are shown separately. Later-year fees, hostel, meals, commute, books and personal costs are not included. Confirm the programme’s selection rules, current charges and teaching campus before paying.';
  if(level==='pg')note+=' PG fee table excludes examination fees.';
  if(bachelor&&!engineering)note+=' General UG admission uses the university entrance test and interview; the application fee is ₹500. Language or bridge-course fees can apply.';
  if(isPG)note+=' PG application fee is ₹800; verify programme-specific test/qualifying marks.';
  if(engineering)note+=' University engineering entrance test and interview; 45% minimum for the standard PCM aggregate route with a Class XII pass and English. The university publishes 40% for SC/ST and permits other optional subjects instead of Chemistry; verify those alternative routes directly.';
  if(approval)note+=' Official programme page flags this branch as awaiting AICTE approval; verify approval before any application or payment.';
  const additionalSources=[doc(admissions,'Official admission rules, fees and campus information'),doc(apply,'Official programme catalogue and application')];
  if(engineering)additionalSources.push(doc('https://btech-admissions.staloysius.edu.in/','Official engineering admissions'),doc(apply+'courses/'+branchPaths[n],'Branch-specific eligibility and application'));
  if(isAimit)additionalSources.push(doc('https://aimit.edu.in/contact-us','Beeri AIMIT centre admissions office'));
  return {id:'sau-mangalore-2027-'+level+'-'+String(n).padStart(2,'0'),institution:isAimit?aimit:university,state:'Karnataka',country:'India',program,streams:byIndex(level,n),amount,components,year:'2027–28',source,
   route:engineering?'University engineering entrance test and interview · Karnataka fee route':isPG?'Programme-specific postgraduate admission · Karnataka fee route':'University admission · Karnataka fee route',
   kind:'Official 2027–28 first-year Karnataka academic fee',requirements:engineering&&!approval?[{exam:'pcm',min:45,qualifier:'Standard Physics + Chemistry + Mathematics route only; other subject combinations and SC/ST route differ'}]:[],note,additionalSources};
 });
}
const keshavRows=[
 ['cs','B.Sc. (Hons) Computer Science',['sciences','engineering'],29450,29270],
 ['bcom','B.Com. (Hons)',['business'],14630,14450],
 ['physics','B.Sc. (Hons) Physics',['sciences'],14630,14450],
 ['electronics','B.Sc. (Hons) Electronics',['sciences'],14630,14450],
 ['maths','B.Sc. (Hons) Mathematics',['sciences'],14630,14450],
 ['psychology','B.A. (Hons) Psychology',['arts'],14630,14450],
 ['bms','Bachelor of Management Studies',['business'],20030,19850],
 ['mathematical','B.Sc. Programme Mathematical Sciences',['sciences'],14630,14450],
 ['physical-cs','B.Sc. Programme Physical Science with Computer Science',['sciences','engineering'],14630,14450]
].map(([slug,program,streams,amount,scSt])=>({
 id:'keshav-delhi-2026-'+slug,institution:'Keshav Mahavidyalaya, Delhi',state:'Delhi',country:'India',program,streams,amount,
 year:'2026–27 historical fee schedule; verify next intake',source:'https://www.keshav.du.ac.in/uploads/downloads/Prospectus_2026-27_English.pdf#page=30',
 route:'CUET-UG and DU CSAS · standard category fee route',kind:'Official 2026–27 annual college fee; examination fee excluded',
 requirements:[],components:{firstYearAcademic:amount,scStFirstYearAcademic:scSt,pwbdFirstYearAcademic:350,orphanFirstYearAcademic:10},
 note:'Published fee by category, not guaranteed eligibility. Examination fees, hostel, meals, transport, books and personal costs are separate. Confirm current CUET subjects, CSAS preferences and concession requirements.',
 additionalSources:[doc('https://www.keshav.du.ac.in/admissions/fee_structure','Official college fee schedule'),doc('https://admission.uod.ac.in/','University of Delhi admission rules')]
}));
export const SOUTHERN_FEE_ADMISSIONS=Object.freeze([...aloysius('ug',ug),...aloysius('pg',pg),...keshavRows]);


