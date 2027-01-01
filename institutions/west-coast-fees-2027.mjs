// Official college fee evidence reviewed 2027-01-01. Amounts apply to the
// labelled first-year fee route, not an offer or a full cost of attendance.
const doc=(url,label)=>({url,label});
const historical='2026–27 historical fee schedule; verify next intake';
const mit='https://mitacsc.ac.in/fees-structure.php';
const mitRows=[
 ['bcom','B.Com.',['business'],75000,93500],
 ['cs','B.Sc. Computer Science',['sciences','engineering'],124000,165000],
 ['cyber','B.Sc. Cyber and Digital Science',['sciences','engineering'],118000,157000],
 ['it','B.Sc. Information Technology',['sciences','engineering'],134000,164000],
 ['animation','B.Sc. Animation',['sciences','architecture'],110000,171000],
 ['aiml','B.Sc. AI and ML',['sciences','engineering'],144000,192000],
 ['data','B.Sc. Data Science',['sciences','engineering'],144000,192000],
 ['msc-imca','M.Sc. (IMCA)',['research','sciences'],70000,107000],
 ['msc-data','M.Sc. Data Science',['research','sciences'],126000,162000],
 ['msc-it','M.Sc. Information Technology',['research','sciences'],117000,150000],
 ['msc-cs','M.Sc. Computer Science',['research','sciences'],136000,173000],
 ['msc-ca','M.Sc. Computer Application',['research','sciences'],117000,150000],
 ['msc-cyber','M.Sc. Cyber Security',['research','sciences'],136000,173000],
];
const mitCommon={institution:'MIT Arts, Commerce & Science College, Alandi, Pune',country:'India',state:'Maharashtra',year:historical,source:mit,requirements:[],additionalSources:[doc('https://mitacsc.ac.in/','College and admission information'),doc('https://apply.mitacsc.ac.in/','Official application portal')]};
const mitGeneral=mitRows.map(([id,program,streams,amount,other])=>({
 ...mitCommon,id:'mitacsc-2026-'+id,program,streams,amount,
 kind:'Published first-year Maharashtra-state candidate academic fee',
 route:'College programme admission · Maharashtra-state fee category',
 components:{firstYearAcademic:amount,otherStateFirstYearAcademic:other},
 note:'2026–27 first-year college schedule. Maharashtra and other-state values are alternatives, not combined charges. Check current admission eligibility, fees and whether separate examination, eligibility or other fees apply. Accommodation, food, travel, books and living expenses are separate.'
}));
const mitAicte=[['bca','BCA',['engineering','sciences'],73043,10957,2385,86385,36522,49864,13342],['bba','BBA',['business'],70000,10500,2385,82885,35000,47885,12885],['bba-ib','BBA (International Business)',['business'],70000,10500,2385,82885,35000,47885,12885]].map(([id,program,streams,tuition,development,university,amount,partialTuition,partial,waived])=>({
 ...mitCommon,id:'mitacsc-2026-'+id,program,streams,amount,
 route:'College programme admission · AICTE open fee category',
 kind:'Published first-year open-category tuition, development and university fees',
 components:{firstYearAcademic:amount,tuition,development,university,tfwsFirstYearAcademic:waived,obcEbcEwsSebcFirstYearAcademic:partial,ntSbcFirstYearAcademic:waived,scStFirstYearAcademic:university,obcEbcEwsSebcGirlsFirstYearAcademic:waived,partialFeeTuition:partialTuition},
 note:'2026–27 open fee; university eligibility fee of ₹650 (Maharashtra) or ₹1,150 (other state) is listed separately. Alternative category amounts require eligible, approved scholarship/freeship paperwork; EBC/EWS/SEBC family income and relevant non-creamy-layer certificate rules are in the source. Do not assume discounted admission. Verify current entrance requirements and full cost before paying.'
}));
const dhempeBase='https://dhempecollege.edu.in/wp-content/uploads/2026/03/';
const dhempeAdmission='https://dhempecollege.edu.in/admission-instructions/';
const dhempeRows=[
 ['ba','BA General',['arts'],8660,'Dhempe_FYBA_Fee-Structure1.pdf',2000],
 ['ba-psychology','BA Psychology',['arts'],9160,'Dhempe_FYBA_Fee-Structure1.pdf',2000],
 ['bsc','B.Sc. General',['sciences'],9700,'Dhempe_FYBSC_Fee-Structure-2026-27.pdf',2000],
 ['bsc-maths','B.Sc. Mathematics',['sciences'],9700,'Dhempe_FYBSC_Fee-Structure-2026-27.pdf',2000],
 ['bsc-cs','B.Sc. Computer Science',['sciences','engineering'],11530,'Dhempe_FYBSC_Fee-Structure-2026-27.pdf',3000],
 ['biotech','B.Sc. Biotechnology (self-financed)',['sciences'],74969,'Dhempe_-FYBIOTECH_Fee-Structure-2026-27.pdf',64549]
].map(([id,program,streams,amount,file,tuition])=>({
 id:'dhempe-2026-'+id,institution:'Dhempe College of Arts & Science, Miramar, Panaji',country:'India',state:'Goa',program,streams,amount,year:historical,
 source:dhempeBase+file+'#page=1',route:'Goa UG admission / college selection · published standard fee',
 kind:'Published first-year college fees; examination charges extra',requirements:[],
 components:{firstYearAcademic:amount,tuition,...(id==='biotech'?{otherCharges:1150,refundableDeposits:240}:{})},
 note:'The 2026–27 college fee schedule excludes semester examination charges. The published total can include refundable deposits. Check updated schedule and any approved fee waivers; accommodation, travel, meals and supplies are not included. Carry the qualifying Class XII marksheet and leaving certificate; other-board applicants may require migration and provisional eligibility evidence.',
 additionalSources:[doc(dhempeAdmission,'Official college admissions and subject combinations'),doc('https://goaadmission.samarth.ac.in/','Goa undergraduate admission portal')]
}));
const chowRows=[
 ['major-non-practical-minor-non-practical','BA · non-practical major and non-practical minor',28195],
 ['major-non-practical-minor-practical','BA · non-practical major and practical minor',28695],
 ['major-practical-minor-non-practical','BA · practical major and non-practical minor',28695],
 ['double-non-practical','BA · two non-practical majors',28195],
 ['double-non-practical-practical','BA · non-practical and practical double major',28695],
 ['double-practical-non-practical','BA · practical and non-practical double major',28695]
].map(([id,program,amount])=>({
 id:'chowgule-2026-'+id,institution:'Parvatibai Chowgule College of Arts and Science, Margao',country:'India',state:'Goa',program,streams:['arts'],amount,year:historical,requirements:[],
 source:'https://node01.chowgules.ac.in/pub/webassets/admission/fee_structure/2026/Aided/FYBA.pdf#page=1',route:'Goa undergraduate admission · aided BA fee schedule',
 kind:'Published first-year academic fee including college development fund; exam fee extra',
 components:{firstYearAcademic:amount,tuition:2000,collegeDevelopmentFund:20000},
 note:'Schedule dated 20 March 2026. Practical subjects include Geography and Psychology. The registration charge for applicants from other universities or without the relevant registration number differs. Examination fees are extra; verify 2027–28 subject combinations, category and costs. No hostel, meal, travel or book costs are included.',
 additionalSources:[doc('https://www.chowgules.ac.in/fee-structure/','Official fee schedule archive'),doc('https://goaadmission.samarth.ac.in/','Official Goa UG application portal')]
}));
const sjcc='https://www.sjcc.edu.in/';
const sjccRows=[
 ['bcom','B.Com. (Regular)',['business'],'bcom_admission_procedure.php',110000,147000,265000,339000,'Class XII merit and interview; no entrance test.',''],
 ['bcom-logistics','B.Com. (Industry Integrated – Logistics and Supply Chain Management)',['business'],'bcom_admission_bpm.php',130000,167000,285000,359000,'Class XII merit and interview; no entrance test.',''],
 ['bcom-fintech','B.Com. (FinTech)',['business'],'bcom-fintech.php',160000,197000,315000,389000,'Class XII merit and interview; no entrance test.',''],
 ['bcom-ca','B.Com. (Accounting and Taxation) – CA integrated',['business'],'bcom_admission_ca.php',155000,192000,310000,384000,'Check programme assessment and interview.','ICAI registration and CA Foundation examination charges are extra, as notified by ICAI.'],
 ['bcom-strategic','B.Com. (Professional – Strategic Finance)',['business'],'bcom-strategicfinance.php',210000,247000,365000,439000,'Check programme entrance assessment and interview.','Published approximate US-IMA registration/materials/LMS is ₹20,000 and Miles Education charge ₹50,000; verify these separate charges.'],
 ['bcom-analytics','B.Com. (Analytics)',['business','sciences'],'bcom_admission_analytics.php',210000,247000,365000,439000,'Check college entrance assessment and interview.','Published approximate Analytics programme registration is ₹10,000 extra.'],
 ['bcom-international','B.Com. (International Accounting and Finance) – ACCA integrated',['business'],'bcom_admission_international.php',225000,262000,380000,454000,'Check programme entrance assessment and interview.','Published approximate ACCA registration is ₹2,500 extra; confirm external exam and membership charges separately.'],
 ['bba','BBA (Regular)',['business'],'bba_admission_procedure.php',210000,247000,365000,439000,'SMAT entrance, discussion/presentation and interview. Phase II applications opened 21 December 2026; closing date and test date not yet announced in the programme notice.',''],
 ['bba-professional','BBA (Professional – Finance and Accountancy)',['business'],'bba_admission_professional.php',295000,332000,450000,524000,'Check entrance assessment and interview.','Published approximate CIMA registration and exam charges of ₹90,000 are extra; confirm current amount.'],
 ['ba-media','BA (English, Psychology and Media Studies)',['arts'],'ba_english_admission_procedure.php',110000,147000,265000,339000,'College SAT-Eng test and interview (not the US SAT).','']
].map(([id,program,streams,path,tuition,other,nri,foreign,selection,extra])=>{
 const amount=tuition+5000;
 return {id:'sjcc-2027-'+id,institution:"St. Joseph's College of Commerce, Bengaluru",country:'India',state:'Karnataka',program,streams,amount,year:'2027–28',source:sjcc+path,requirements:[],
 route:'College admission · Karnataka PU Board fee category',
 kind:'Published first-year programme fee plus non-refundable admission registration',
 components:{firstYearAcademic:amount,programmeFee:tuition,admissionRegistration:5000,otherBoardFirstYearAcademic:other+5000,internationalBoardNriFirstYearAcademic:nri+5000,foreignFirstYearAcademic:foreign+5000},
 note:'Karnataka PU board first-year fee plus ₹5,000 admission registration; alternate board/foreign category totals are separate. Later-year projections are approximate. Application, optional language, parking, external professional registration/exams and living costs are excluded. '+selection+' '+extra+' Confirm actual charges and availability before applying.',
 additionalSources:[doc(sjcc+'admission_procedure.php','Official admissions and timelines'),doc(sjcc,'College home, contacts and programme links')]};
});
export const WEST_COAST_FEE_ADMISSIONS=Object.freeze([...mitGeneral,...mitAicte,...dhempeRows,...chowRows,...sjccRows]);
