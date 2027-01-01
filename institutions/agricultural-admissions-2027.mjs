// Three state agricultural universities: published 2026-27 observations reviewed 2026-12-31.
// All fees are historical route-specific INR observations, not offers or current cutoff ranks.
const board=(min)=>({exam:'board',min,priorCycle:true,qualifier:'2026 qualifying board aggregate; verify subject and category rules'});
const grad=(min)=>({exam:'gradPercent',min,priorCycle:true});
const pau='https://pau-apms.in/prospectus/Prospectus2026.pdf';
const pauFees='https://pau-apms.in/prospectus/fee_structure.pdf';
const commonPau='The 2026 prospectus and instructions apply Punjab/Chandigarh residence rules to ordinary seats, with separate ICAR nomination routes. Self-supporting programmes have a separately notified other-state allocation. Check all qualifying subjects and new-cycle counselling. Hostel, food, transport, books and personal costs are additional.';
const pauRows=[
 // slug, programme, streams, eligibility page, fee-table PDF page, semesters, first, subsequent, tuition, entrance, requirements, note
 ['agriculture','B.Sc. (Hons) Agriculture',['agriculture'],35,1,8,61255,27085,17040,'CET',[board(50)],'Science with Physics, Chemistry and Mathematics/Biology/Agriculture or approved agricultural diploma route.'],
 ['biotech','B.Tech Biotechnology',['agriculture','engineering'],35,1,8,125955,91785,81740,'CET · self-supporting',[board(50)],'Relevant science or agricultural diploma route; self-supporting fee.'],
 ['food-tech','B.Tech Food Technology',['agriculture','engineering'],35,1,8,125955,91785,81740,'CET · self-supporting',[board(50)],'Relevant science or approved food-processing certificate route; self-supporting fee.'],
 ['horticulture','B.Sc. (Hons) Horticulture',['agriculture'],39,2,8,61255,27085,17040,'CET',[board(50)],'Physics, Chemistry and Mathematics/Biology/Agriculture or approved two-year agricultural diploma route.'],
 ['agr-engineering','B.Tech Agricultural Engineering',['engineering','agriculture'],41,3,8,68085,33915,23870,'Check university engineering admission notice',[],'Verify the exact engineering route and current qualifying scores before applying.'],
 ['agribusiness','B.Sc. (Hons) Agribusiness Management',['agriculture','business'],45,4,8,82415,48245,38200,'CET · self-supporting',[],'Science subject combination applies; exact score omitted because the source table extraction is incomplete.'],
 ...['Biochemistry','Botany','Chemistry','Microbiology','Physics','Zoology'].map(p=>['integrated-'+p.toLowerCase(),'Integrated M.Sc. (Hons) '+p,['sciences','research'],45,4,10,65575,31405,21190,'CET · self-supporting',[],'Five-year integrated degree; verify stream-specific qualifying subjects and any three-year exit conditions.']),
 ['community','B.Sc. (Hons) Community Science',['sciences','agriculture'],48,5,8,57235,23065,13020,'CET',[board(50)],'Physics and Chemistry with Mathematics/Biology/Agriculture/Home Science.'],
 ['fashion','B.Sc. (Hons) Fashion Designing',['architecture','skills'],48,5,8,72555,38385,28340,'DAT · self-supporting',[board(50)],'Class XII or equivalent in any stream.'],
 ['nutrition','B.Sc. (Hons) Food Nutrition and Dietetics',['sciences','nursing'],48,5,8,72555,38385,28340,'CET · self-supporting',[board(50)],'Physics and Chemistry with Mathematics/Biology/Agriculture/Home Science.'],
 ['early-childhood','Certificate in Early Childhood Care and Education',['skills','arts'],48,5,2,47785,20345,14060,'Document verification; no entrance test in 2026',[board(50)],'One-year certificate, not a teaching licence or B.Ed. degree.'],
 ['interior','Certificate in Interior Design and Decoration',['architecture','skills'],48,5,2,47785,20345,14060,'Document verification; no entrance test in 2026',[],'One-year certificate; confirm the exact school marks condition.'],
 ['mba','MBA',['business','research'],46,4,4,113115,78945,68960,'MET-MBA',[],'Bachelor’s degree; verify postgraduate minimum and any separate domicile allocation.'],
 ['mba-agri','MBA Agribusiness Management',['business','agriculture','research'],46,4,4,101345,67175,57190,'MET-Agri Business',[],'Relevant agricultural or specified allied bachelor’s degree.'],
 ['journalism','Master in Journalism and Mass Communication',['arts','research'],46,4,4,65345,31175,21190,'MET-Journalism',[],'Verify the accepted graduate, postgraduate or journalism-diploma qualification.']
].map(([slug,program,streams,page,feePage,semesters,first,subsequent,tuition,route,requirements,note])=>{
 const deposit=10600,admission=first-subsequent-deposit,amount=first+subsequent-deposit;
 return {id:'pau-ludhiana-2026-'+slug,institution:'Punjab Agricultural University, Ludhiana',state:'Punjab',country:'India',program,streams,year:'2026–27 historical schedule; verify next intake',route,requirements,source:pauFees+'#page='+feePage,amount,
 kind:'First-year nonrefundable academic charges (two published semesters)',
 components:{oneTimeAdmission:admission,refundableLibraryBookBank:deposit,annualTuition:tuition*2,annualOtherAcademic:(subsequent-tuition)*2,firstSemesterCash:first,secondSemesterCash:subsequent,firstYearAcademicCash:first+subsequent,firstYearAcademic:amount},
 additionalSources:[{url:pau+'#page='+page,label:'Official programme and qualifying conditions'},{url:'https://pau-apms.in/instruction.php',label:'Official resident and application rules'},{url:'https://pau.edu/index.php?_page=admission',label:'Official admissions and registrar contacts'}],
 note:note+' Published duration: '+semesters+' semesters. '+commonPau+' The first-year figure excludes the separately identified refundable security; subsequent years may change.'};
});
const aau='https://aau.ac.in/public/assets/files/prospectus/AAU-Information-Bulletin-2026-2027.pdf';
const aauLife='Recognized Class XII science with PCB or the permitted agriculture subject combinations, subject pass and practical requirements, age and domicile rules apply. The 2026 qualifying overall minimum was 50% for Gen/OBC/UPS and 40% for SC/ST/DAC; the recorded score is the former, not a cutoff. CET-UG selection was separate.';
const aauCampuses=[
 ['jorhat-agri','Assam Agricultural University, Jorhat','B.Sc. (Hons) Agriculture',['agriculture'],false,'https://www.aau.ac.in/degree_programmes'],
 ['biswanath-agri','Biswanath College of Agriculture, Biswanath Chariali','B.Sc. (Hons) Agriculture',['agriculture'],false,'https://www.aau.ac.in/degree_programmes'],
 ['chapar-agri','Sarat Chandra Sinha College of Agriculture, Rangamati','B.Sc. (Hons) Agriculture',['agriculture'],false,'https://aau.ac.in/college/college_details/3'],
 ['nalbari-hort','College of Horticulture and Farming System Research, Nalbari','B.Sc. (Hons) Horticulture',['agriculture'],false,'https://aau.ac.in/college/college_details/8'],
 ['titabar-seri','College of Sericulture, Titabar','B.Sc. (Hons) Sericulture',['agriculture'],false,'https://aau.ac.in/college/college_details/9'],
 ['jorhat-community','Assam Agricultural University, Jorhat','B.Sc. (Hons) Community Science',['agriculture','sciences'],false,'https://www.aau.ac.in/degree_programmes'],
 ['jorhat-dietetics','Assam Agricultural University, Jorhat','B.Sc. (Hons) Food Nutrition and Dietetics',['sciences','nursing'],false,'https://www.aau.ac.in/degree_programmes'],
 ['jorhat-biotech','Assam Agricultural University, Jorhat','Integrated B.Tech–M.Tech Molecular Biology and Biotechnology',['engineering','agriculture','research'],true,'https://www.aau.ac.in/degree_programmes']
];
const aauRows=aauCampuses.flatMap(([slug,institution,program,streams,integrated,campusUrl])=>(/nalbari|titabar/.test(slug)?[false,true]:[false]).map(higher=>{
 const first=integrated?42390:higher?114985:25120,second=integrated?31690:higher?96085:12920,deposit=higher?5000:3000,amount=first+second-deposit;
 return {id:'aau-2026-'+slug+(higher?'-hfc':''),institution,state:'Assam',country:'India',program,streams,year:'2026–27 historical fee and qualification; confirm next intake',route:higher?'2026 higher fee category (including notified rest-of-India seats)':'2026 standard Assam CET-UG route; check reservation or nomination',requirements:[board(50)],source:aau+'#page='+(integrated?36:35),amount,kind:'First-year nonrefundable university fees, '+(higher?'higher fee category':'ordinary schedule'),
 components:{annualTuition:2*(integrated?11440:higher?42350:4840),annualCourseRegistration:2*(integrated?11000:higher?42350:1815),refundableCaution:deposit,firstSemesterCash:first,secondSemesterCash:second,firstYearAcademicCash:first+second,firstYearAcademic:amount,annualHostelCash:higher?26780:22360,refundableHostelCaution:higher?3000:1500},
 additionalSources:[{url:aau+'#page=12',label:'Official 2026 admission subjects, marks and CET'},{url:aau+'#page=39',label:'Official hostel dues and higher-fee schedule'},{url:campusUrl,label:'Official campus and programme'},{url:'https://www.aau.ac.in/admission',label:'Official admissions and latest bulletin'}],
 note:aauLife+' '+(/community|dietetics/.test(slug)?'Home Science with Physics and Chemistry was also listed for this programme. ':'')+(higher?'Rest-of-India higher-fee seats were specifically listed for horticulture and sericulture; verify the next-year route. ':'The ordinary fee is not an all-India admission entitlement. Higher-fee and sponsored routes require a separate check. ')+'Hostel dues, mess bills and travel are additional; first-year fee excludes refundable caution.'};
}));
const gbp='https://gbpuat.ac.in/academics/admissions/24-03-26Prospectus-2026.pdf';
const gbpFees='https://gbpuat.ac.in/student_corner/fee%20structure%202026-27.pdf';
const pantRows=[
 ['agriculture','B.Sc. (Hons) Agriculture',['agriculture'],false,100000,[board(50)],'Intermediate Agriculture/Science with Mathematics or Biology.'],
 ['community','B.Sc. (Hons) Community Science',['agriculture','sciences'],false,50000,[board(50)],'Intermediate Agriculture/Science with Mathematics or Biology.'],
 ['veterinary','B.V.Sc. and Animal Husbandry',['agriculture'],true,500000,[],'Physics, Chemistry, Biology and English combined: 50% unreserved or 47.5% reserved, not a PCB-only score. Five and a half years including internship.'],
 ['fisheries','Bachelor of Fisheries Science (B.F.Sc.)',['agriculture'],false,50000,[board(50)],'Intermediate Science with Biology.'],
 ['food','B.Tech Food Technology',['agriculture','engineering'],false,100000,[board(50)],'PCM/PCB/PCMB or equivalent; the 2026 programme had self-financing seats across Uttarakhand and other states.'],
 ['biotech','B.Tech Biotechnology',['agriculture','engineering'],false,90000,[{exam:'pcm',min:50,priorCycle:true},{exam:'pcb',min:50,priorCycle:true}],'Recognized PCM/PCB/PCMB scientific subject aggregate; category exceptions apply.']
].flatMap(([slug,program,streams,vet,extra,requirements,note])=>(/food|biotech/.test(slug)?['self-financing']:['domicile','payment']).map(type=>{
 const cycles=vet?1:2,base=vet?91188:31682,room=vet?600:300,electric=vet?2000:1000,water=vet?120:60,programCharge=type==='domicile'?0:extra;
 const amount=4250-2500+4262-1500+cycles*(base-room-electric-water)+programCharge;
 return {id:'pantnagar-2026-'+slug+'-'+type,institution:'G. B. Pant University of Agriculture and Technology, Pantnagar',state:'Uttarakhand',country:'India',program,streams,year:'2026–27 historical fee schedule; confirm next intake',route:'University entrance and counselling · '+(type==='payment'?'payment seat; verify state eligibility':type==='self-financing'?'self-financing programme':'Uttarakhand ordinary domicile seats'),requirements,source:gbpFees+'#page=1',amount,kind:'First-year academic subtotal excluding caution, room, utility and food charges; '+type,
 components:{oneTimeAcademic:1750,cautionMoney:2500,annualOtherInstitutional:2762,annualTuition:cycles*(vet?83468:27822),annualAcademicOther:cycles*(base-room-electric-water-(vet?83468:27822)),annualProgrammeSurcharge:programCharge,annualHostelMaintenance:1500,annualTripleRoomUtilities:cycles*(room+electric+water),foodAdvancePerSemester:20000,firstYearAcademic:amount,firstYearScheduledCashBeforeFood:4250+4262+cycles*base+programCharge},
 additionalSources:[{url:gbp+'#page=25',label:'Official 2026 qualifying conditions and seat routes'},{url:'https://www.gbpuat.ac.in/academics/admissions/24-03-26Admission%20Notice%202026.pdf',label:'Official 2026 admissions notice'},{url:'https://gbpuat.ac.in/academics/admissions/',label:'Official admissions and registrar contacts'}],
 note:note+' '+(type==='payment'?'Published payment surcharge included; non-domicile applicants should check the separate eligibility and payment-seat rules. ':type==='domicile'?'This lower benchmark is not the non-domicile payment-seat cost. ':'Published programme surcharge included. ')+'The separate hostel/utility column uses triple occupancy where available, not a guarantee. Food is billed at actuals with a separately stated advance. The 2026 schedule states an annual tuition escalation; confirm the applicable 2027 charges.'};
}));
export const AGRICULTURAL_ADMISSIONS=Object.freeze([...pauRows,...aauRows,...pantRows]);
