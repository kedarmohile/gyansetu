// Institutional programme evidence reviewed on 2026-12-28.
// Use the published open/non-domicile fee without speculative scholarships.
// The amount excludes separately disclosed charges and living costs.
const rupees=n=>'₹'+n.toLocaleString('en-IN');
const board=min=>[{exam:'board',min}];
const pcm=min=>[{exam:'pcm',min}];
const grad=min=>[{exam:'gradPercent',min}];
const smitFee='https://www.smu.edu.in/smit/fee-structure.php';
const smitApply='https://applysmit.smu.edu.in/login';
const smitBase='https://www.smu.edu.in/smit/';
const sikkim=(id,program,streams,amount,installment,exam,deposit,source,requirements=[],extra='')=>({
 id:'smit-2027-'+id,institution:'Sikkim Manipal Institute of Technology, Majitar',state:'Sikkim',country:'India',program,streams,
 year:source===smitFee?'2027 intake; fee cycle to confirm':'2027-28',route:'General category · lump-sum payment',amount,kind:'Published annual programme fee (general, lump sum)',source,
 requirements,additionalSources:[{url:smitFee,label:'Official fee and separate charges'},{url:smitApply,label:'Official 2027 application and programme list'}],
 note:'General-category academic fee, with two-installment option of '+rupees(installment)+' each. Separate yearly examination fee '+rupees(exam)+' and refundable caution deposit '+rupees(deposit)+'; reconfirm deposit and registration at admission because the campus fee index and programme pages differ on some ancillary figures. Hostel, food, travel, and other personal costs excluded. Sikkim quota requires nomination; no discounted rate or scholarship assumed. The university confirms final eligibility and selection. '+extra
});
const engNote='Standard PCM route: Physics and Mathematics plus Chemistry as one permitted third subject; reserved-category provision is 40% versus standard 45%. Entrance/selection is separate; confirm JEE/MET/SMIT test and intake.';
const generalBtech=[
 ['ece','B.Tech Electronics & Communication Engineering'],['eee','B.Tech Electrical & Electronics Engineering'],['vlsi','B.Tech Electronics Engineering (VLSI Design & Technology)'],['mechanical','B.Tech Mechanical Engineering']
].map(([id,program])=>sikkim(id,program,['engineering'],312700,162850,3500,10000,smitFee,[],'The campus fee schedule (reviewed 28 December 2026, cohort not separately labelled) and 2027 application list identify this branch; obtain a 2027 fee quote. Check programme-specific academic subjects and entrance route before applying.'));
const ugScience=[
 ['physics','B.Sc Physics'],['chemistry','B.Sc Chemistry'],['mathematics','B.Sc Mathematics'],['psychology','B.Sc Applied Psychology']
].map(([id,program])=>sikkim('bsc-'+id,program,['sciences'],74200,38600,3500,10000,smitFee,[],'The campus-wide fee page does not separately identify the intake year. Confirm the 2027 quote, subject-specific entry requirements, available combination and admission procedure before applying.'));
const mizBase='https://iumizoram.edu.in/programs/ugprograms/';
const mizFees='https://www.iumizoram.edu.in/student';
const mizoram=(slug,program,streams,dom,non,verifiedThreshold=true)=>({
 id:'iumizoram-2027-'+slug,institution:'The ICFAI University, Mizoram, Aizawl',state:'Mizoram',country:'India',program,streams,
 year:'2027-28',route:'Non-domicile rate · 2027 admission',amount:non*2,kind:'Published annual programme fee (non-domicile; two semesters)',source:mizBase+slug,
 requirements:verifiedThreshold?board(40):[],additionalSources:[{url:mizFees,label:'Institution-wide programme fee schedule'}],
 note:'Non-domicile semester fee '+rupees(non)+'; annual amount uses two semesters. Eligible domicile students are quoted '+rupees(dom)+' per semester ('+rupees(dom*2)+' per year); domicile documentation must be verified. Admission fee ₹5,000 and refundable deposit ₹5,000 extra, plus books and other charges. Scholarship conditions are programme-specific and not applied to price. 2027 calendar on programme page lists July 23 application, July 29 interview/document verification and July 30 payment; recheck directly. '+(verifiedThreshold?'Class XII overall 40% minimum (any discipline); screening and interview still apply.':'Current marks requirement has not been separately verified; confirm directly before applying.')
});
const geu=(id,program,streams,semester,other,source,extra='')=>({
 id:'geu-2027-'+id,institution:'Graphic Era (Deemed to be University), Dehradun',state:'Uttarakhand',country:'India',program,streams,
 year:'2027-28',route:'Published full-rate tuition · semester payment',amount:semester*2,kind:'2027 intake first-year full-rate tuition (two semesters)',source,requirements:[],
 note:'Semester tuition '+rupees(semester)+' before scholarship or annual-payment discount. Annual payment may cost less; the first-year academic fee is not a full-degree or living-cost estimate. '+other+' Verify admission entry criteria, seat allocation, current rates and additional costs at the university. '+extra
});
export const EAST_ADMISSIONS=Object.freeze([
 sikkim('cse','B.Tech Computer Science & Engineering',['engineering'],360400,187200,3500,10000,smitBase+'btech-in-computer-science.php',pcm(45),engNote),
 sikkim('csit','B.Tech Computer Science & Information Technology',['engineering'],360400,187200,3500,10000,smitBase+'btech-in-information-technology.php',pcm(45),engNote),
 sikkim('civil','B.Tech Civil Engineering',['engineering'],312700,162850,3500,10000,smitBase+'btech-in-civil-engineering.php',pcm(45),'Standard PCM 45% route; 40% reserved category. JEE or SMIT test and selection still apply.'),
 ...generalBtech,
 sikkim('bca','BCA',['engineering','sciences'],116600,60900,3500,10000,smitBase+'bachelor-of-computer-application.php',board(50),'Class XII/equivalent in any stream, minimum 50%.'),
 sikkim('bba','BBA',['business'],148400,77200,3500,5000,smitBase+'bachelor-of-business-administration.php',board(50),'Class XII in any stream; reserved-category minimum 45%; merit of qualifying examination applies.'),
 sikkim('bpes','Bachelor of Physical Education & Sports',['skills'],58300,30350,3500,10000,smitFee,[],'The campus-wide fee page does not separately identify the intake year. Confirm 2027 fees, physical/medical fitness and other entry conditions.'),
 ...ugScience,
 sikkim('mca','MCA',['engineering','research'],169600,88300,3500,5000,smitBase+'master-of-computer-application.php',[],'The published page lists recognized computing or other bachelor degrees, mathematics preferred for other degrees and 50% marks (45% reserved) with ambiguous OR wording; confirm exact route rather than applying a universal minimum.'),
 sikkim('mba','MBA',['business','research'],330000,171250,6500,5000,smitBase+'mba.php',grad(50),'Programme-specific 2027 page quotes ₹3,30,000 while the campus index lists ₹3,30,200; obtain final written quote. Reserved-category minimum 45%; CAT/MAT/university entrance plus group discussion and interview.'),
 ...[['cse','M.Tech Computer Science & Engineering'],['structural','M.Tech Structural Engineering'],['hydrology','M.Tech Hydrology & Water Resources']].map(([id,program])=>sikkim('mtech-'+id,program,['engineering','research'],201400,104450,6500,10000,smitFee,[],'Fee index and 2027 application list support this programme; confirm the fee for 2027 and branch-specific degree, marks, and entrance conditions.')),
 mizoram('bca','BCA',['engineering','sciences'],18500,27700),
 mizoram('bba','BBA',['business'],17500,24000,false),
 ...[['ba-english','BA English'],['ba-political-science','BA Political Science'],['ba-geography','BA Geography'],['ba-history','BA History'],['ba-education','BA Education'],['ba-sociology','BA Sociology'],['ba-mizo-cultural-studies','BA Mizo & Cultural Studies']].map(([slug,program])=>mizoram(slug,program,['arts'],12000,14000,slug!=='ba-education')),
 geu('bba','BBA',['business'],105000,'Annual-payment full-rate tuition ₹1,99,500; admission ₹17,000 and refundable caution ₹3,000 once, other annual charges ₹19,500 under annual payment or ₹10,250 per installment.','https://geu.ac.in/fee/bba','Merit discounts and awards have limited availability; no scholarship is assumed.'),
 geu('bca-industry','BCA Industry Integrated',['engineering','sciences'],85000,'Annual-payment full-rate tuition ₹1,61,500; separate institutional charges and deposits are not included here.','https://geu.ac.in/fee/bca-industry','The fee table is labelled intake 2027; scholarship bands are not admission score cutoffs.')
]);
