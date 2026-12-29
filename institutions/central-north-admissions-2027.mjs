// Reviewed 2026-12-29. Published first-year academic fees, not total living costs.
// GGU's schedule explicitly applies to entrants on or after AY 2026-27; reconfirm
// new-cycle charges and programme eligibility rather than declaring 2027 rules final.
const gguFees='https://www.ggu.ac.in/media/notices/admissions/Final_Semesterwise_fee_22.4.26.pdf';
const gguBook='https://ggu.ac.in/media/notices/admissions/GGV_Admission_Booklet_22.4.2026_compressed.pdf';
const gguApply='https://ggu.ac.in/admissions';
const money=n=>'₹'+n.toLocaleString('en-IN');
const prior=(exam,min,partial=false)=>[{exam,min,priorCycle:true,...(partial?{partial:true}:{})}];
const ggu=(id,program,streams,semesters,requirements,route,note,opts={})=>({
 id:'ggu-2026-'+id,institution:'Guru Ghasidas Vishwavidyalaya, Bilaspur',country:'India',state:'Chhattisgarh',program,streams,
 year:'2026-27 onward schedule; confirm 2027 intake',route,amount:semesters[0]+semesters[1],kind:'Published first-year academic charges (semesters I and II; 2026-27 onward)',source:gguFees+'#page='+ (opts.page||1),requirements,
 components:{semesterOneAcademicFee:semesters[0],semesterTwoAcademicFee:semesters[1],degreeFeeOneTime:400,refundableCautionMoney:1000},
 additionalSources:[{url:opts.criteria||gguBook+'#page='+(opts.pg?64:63),label:'Official entry evidence — recheck current cycle'},{url:gguApply,label:'Current admission notices and application'},...(opts.page===2?[{url:'https://www.ggu.ac.in/media/notices/admissions/fee_structure_2026-27_22.4.26.pdf',label:'Full itemised fee schedule'}]:[])],
 note:'Published first year: '+money(semesters[0])+' and '+money(semesters[1])+' for semesters I and II. '+(semesters.length>2?'Subsequent annual academic charges in the same schedule: '+Array.from({length:(semesters.length-2)/2},(_,i)=>money(semesters[2+i*2]+semesters[3+i*2])).join(', ')+'. ':'')+'Degree fee ₹400 and refundable caution deposit ₹1,000 listed separately; verify complete payment demand and hostel, transport, books and other course costs. The fee notification applies from 2026-27 onward; check a new schedule or corrigendum before applying. '+note
});
const ug=(id,p,streams,fees,min,paper,note='',partial=false,opts={})=>ggu(id,p,streams,fees,prior('board',min,partial),'CUET UG · '+(opts.self?'self-financing':'regular course')+'; prior-cycle entry evidence','2026 admission route: '+paper+'. Check 2027 subject mapping, eligibility, age and category rules, merit and university counselling. '+note,opts);
const pg=(id,p,streams,fees,min,paper,note='',opts={})=>ggu(id,p,streams,fees,min==null?[]:prior('gradPercent',min,true),'CUET PG · '+(opts.self?'self-financing':'regular course')+'; prior-cycle entry evidence','2026 entrance paper: '+paper+'. Check 2027 paper mapping and eligible degree, recognition, category, merit and counselling. '+note,{...opts,pg:true});
const artsFees=[6050,3050,4000,3050,4000,3050,4000,3050];
const scienceFees=[7050,4050,5000,4050,5000,4050,5000,4050];
const maFees=[6350,3350,4300,3350];
const mscFees=[7750,4750,5700,4750];
const lawFees=[7100,4100,5050,4100,5050,4100,5050,4100,5050,4100];
const selfUG=[37450,30900,31650,30900,31650,32200,31650,32200];
const hp='https://chitkarauniversity.edu.in/pdf/2027/fee-structure/chitkara-Fee-structure-2027.pdf';
const hpApply='https://www.chitkarauniversity.edu.in/admissions/';
const hpProcedure='https://www.chitkarauniversity.edu.in/admissions/admission-procedure/';
const chit=(id,program,streams,semester,requirements,note)=>({
 id:'chitkara-hp-2027-'+id,institution:'Chitkara University, Himachal Pradesh',country:'India',state:'Himachal Pradesh',program,streams,
 year:'2027-28',route:'Domestic admissions · published 2027 semester rate',amount:semester*2,kind:'Published academic semester fee × two',source:hp+'#page=9',requirements,
 components:{academicFeePerSemester:semester},additionalSources:[{url:hpApply,label:'2027 programme brochures and application'},{url:hpProcedure,label:'Counselling, uniforms and equipment requirements'}],
 note:'Himachal campus fee '+money(semester)+' per semester, subject to revision; confirm other mandatory charges separately. University procedure also specifies uniforms and engineering students need a suitable laptop. Hostel, meals, travel, books, clinical equipment and examination charges may be separate. '+note
});
const board=(min,partial=true)=>[{exam:'board',min,...(partial?{partial:true}:{})}];
export const CENTRAL_NORTH_ADMISSIONS=Object.freeze([
 ...[['anthropology','Anthropology','General Aptitude Test'],['economics','Economics','General Aptitude Test'],['english','English','General Aptitude Test and English'],['hindi','Hindi','General Aptitude Test and Hindi'],['history','History','General Aptitude Test'],['journalism','Journalism & Mass Communication','General Aptitude Test'],['political-science','Political Science','General Aptitude Test']].map(([id,p,paper])=>ug('ba-'+id,'BA (Hons) '+p,['arts'],artsFees,50,paper)),
 ug('bsw','Bachelor of Social Work (Hons)',['arts'],artsFees,50,'General Aptitude Test'),
 ...[['anthropology','Anthropology','Biology','Biology as a qualifying subject'],['biotechnology','Biotechnology','Biology','Biology as a main subject; standard regular course only, self-financing programme charges may differ'],['botany','Botany','Biology','Physics, Chemistry, Biology group; separate ₹250 per semester field visit fee'],['chemistry','Chemistry','Chemistry','Mathematics or Biology as qualifying subject'],['cs','Computer Science','Computer Science / Information Practices','Mathematics as a qualifying subject'],['electronics','Electronics','Physics','Mathematics as a qualifying subject'],['mathematics','Mathematics','Mathematics','Mathematics as a qualifying subject'],['physics','Physics','Physics','Mathematics as a qualifying subject'],['rural-tech','Rural Technology','General Aptitude Test','Biology, Mathematics or Agriculture as a qualifying subject'],['zoology','Zoology','Biology','Biology and Chemistry as qualifying subjects'],['forestry','Forestry','General Aptitude Test','Biology, Mathematics or Agriculture as a qualifying subject']].map(([id,p,paper,n])=>ug('bsc-'+id,'B.Sc (Hons) '+p,id==='forestry'||id==='rural-tech'?['sciences','agriculture']:id==='cs'||id==='electronics'?['sciences','engineering']:['sciences'],scienceFees,50,paper,n+'.',true)),
 ug('bcom','B.Com (Hons)',['business'],[6800,3800,4750,3800,4750,3800,4750,3800],50,'General Aptitude Test and Accountancy'),
 ug('bpharm','Bachelor of Pharmacy',['nursing'],[20400,17400,18350,17400,18350,17400,18350,17400],50,'General Aptitude Test','PCM or PCB and pharmacy-specific age/recognition rules.',true),
 ug('ba-llb','BA LLB (Integrated)',['law','arts'],lawFees,45,'General Aptitude Test','General-category academic benchmark; 42% OBC and 40% SC/ST were published separately in 2026.',true,{page:2}),
 ug('bcom-llb','B.Com LLB (Integrated)',['law','business'],lawFees,45,'General Aptitude Test','General-category academic benchmark; 42% OBC and 40% SC/ST were published separately in 2026.',true,{page:2}),
 ug('bca','BCA',['engineering','sciences'],selfUG,50,'General Aptitude Test','Self-financing programme, not a standard subsidized rate.',false,{page:2,self:true}),
 ug('bba','BBA',['business'],selfUG,45,'General Aptitude Test','Self-financing programme, not a standard subsidized rate.',false,{page:2,self:true}),
 ...[['hindi','Hindi','LAQP02'],['history','History','HUQP09']].map(([id,p,paper])=>pg('ma-'+id,'MA '+p,['arts','research'],maFees,50,paper,'Any recognized qualifying graduate degree.')),
 ...[['journalism','Journalism & Mass Communication','COQP17'],['political-science','Political Science','HUQP18']].map(([id,p,paper])=>pg('ma-'+id,'MA '+p,['arts','research'],maFees,50,paper,'Any recognized qualifying graduate degree.',{criteria:gguBook+'#page=65'})),
 pg('msw','Master of Social Work',['arts','research'],maFees,50,'HUQP21','Any recognized qualifying graduate degree.'),
 pg('msc-biotech','M.Sc Biotechnology',['sciences','research'],[15850,12850,13850,12850],50,'SCQP17','Relevant life-science, biotechnology or other accepted degree; check separately funded seats.'),
 ...[['electronics','Electronics','MTQP05','Electronics/Physics or equivalent'],['zoology','Zoology','SCQP28','Listed life-science or relevant engineering subjects'],['botany','Botany','SCQP07','Listed life-science or relevant engineering subjects; ₹500/semester field visit charge'],['chemistry','Chemistry','SCQP08','Chemistry, Biochemistry or accepted science/engineering subject'],['mathematics','Mathematics','SCQP19','Mathematics as a qualifying subject'],['physics','Physics','SCQP24','Physics/Electronics or equivalent']].map(([id,p,paper,n])=>pg('msc-'+id,'M.Sc '+p,['sciences','research'],mscFees,50,paper,n+'.')),
 pg('msc-cs','M.Sc Computer Science',['engineering','sciences','research'],[13850,10850,11800,10850],50,'SCQP09','Relevant computing, science or engineering degree with a specified computing subject.'),
 pg('mca','MCA',['engineering','research'],[16850,13850,14800,13850],50,'SCQP09','Relevant computing, science or engineering degree with a specified computing subject.',{page:2}),
 pg('msc-microbio','M.Sc Microbiology',['sciences','research'],[69000,62000,62000,63300],50,'SCQP03','University schedule explicitly labels this self-financing.',{page:2,self:true}),
 pg('mcom','M.Com',['business','research'],[7000,4000,4950,4000],50,'COQP08','Recognized commerce/management degree or accounting as a qualifying subject.'),
 pg('mba','MBA',['business','research'],[17850,13350,15800,13350],50,'COQP12','General marks benchmark, 45% for SC/ST; the published rule can also use a postgraduate qualification.'),
 pg('bed','B.Ed.',['arts','research'],[9100,6100,7050,6100],null,'COQP03','2026 route: qualifying Bachelor’s/Master’s degree in stated disciplines with 50%, or accepted science/mathematics engineering degree with 55%; verify NCTE rules.'),
 pg('bed-hi','B.Ed. Special Education (Hearing Impaired)',['arts','research'],[9100,6100,7050,6100],null,'COQP03','2026 route: qualifying Bachelor’s/Master’s degree in stated disciplines with 50%, or accepted science/mathematics engineering degree with 55%; verify NCTE/RCI and registration requirements.'),
 ggu('btech-cse','B.Tech Computer Science and Engineering',['engineering'],[18100,14850,16050,14850,16050,14850,16050,14850],[],'JoSAA/CSAB · standard B.Tech','Department confirms Class XII PCM and JEE Main through JoSAA/CSAB; check current marks, rank and counselling. Standard B.Tech only; distinct AI/Data Science or VFX programmes have separate fee notices.',{criteria:'https://ggu.ac.in/department/cse/programs/'}),
 ggu('mtech-cse','M.Tech Computer Science and Engineering',['engineering','research'],[20100,16850,18050,16850],[],'GATE / non-GATE · verify current admission','Department lists GATE/non-GATE routes; confirm eligible degree, CCMT or institute selection and current fees.',{criteria:'https://ggu.ac.in/department/cse/programs/'}),
 chit('be-cse','B.E. Computer Science Engineering',['engineering'],90000,[],'2027 prospectus requires either 60% overall Class XII or 60% PCM; JEE Main 2027 mandatory. Compare both accepted alternative marks routes, then attend counselling; numeric filtering is intentionally unknown to avoid rejecting a candidate who qualifies via the other route.'),
 chit('bsc-nursing','B.Sc Nursing (Basic)',['nursing'],65000,board(45),'Class XII PCB compulsory and 45% aggregate; written test and personal interview. Verify exact nursing council conditions, clinical materials and shoes/uniform.'),
 chit('bpharm','B.Pharm',['nursing'],70000,board(50),'Class XII with Physics, Chemistry and Biology or Mathematics; personal interview. Verify regulator conditions.'),
 chit('mpharm','M.Pharm',['nursing','research'],70000,[{exam:'gradPercent',min:50,partial:true}],'Recognized B.Pharm degree, entrance examination and interview. Check offered specialization and professional approval.')
]);
