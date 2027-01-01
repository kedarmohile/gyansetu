// Official evidence reviewed 27 December 2026.
// AY 2027-28 university tuition is not full cost; previous-cycle Goa fees stay
// in notes only and cannot satisfy a current-year numeric budget filter.
const kju='https://kristujayanti.edu.in/admission/fee-structure/';
const kjuApply='https://kristujayanti.edu.in/apply-online/';
const kjuCommon='Recognised Class XII/PUC or equivalent. The displayed 40% overall academic minimum is not a selection cutoff: screening thresholds are decided by the university according to applications and seats. Four-year honours route with three-year bachelor exit. First-year non-refundable admission processing ₹5,000 and application processing ₹1,000 are separate; additional first-year domicile/board charges vary: Karnataka PU Board nil, other Karnataka boards ₹10,000, other Indian states or international board in India ₹20,000. Verify actual fee category; housing, travel, supplies and other costs are excluded.';
const kjuProgrammes=[
 ["ba-history-political-science","BA History & Political Science",["arts"],71000,""],
 ["ba-political-science-sociology","BA Political Science & Sociology",["arts"],71000,""],
 ["ba-psychology-english-literature","BA Psychology & English Literature",["arts"],86000,""],
 ["bsc-psychology","BSc Psychology",["sciences","arts"],111000,""],
 ["ba-english-literature","BA English Literature",["arts"],71000,""],
 ["bsc-visual-communication","BSc Visual Communication",["sciences","arts"],101000,""],
 ["ba-media-and-communication","BA Media and Communication",["arts"],91000,""],
 ["ba-political-science-integrated-with-upsc-state-civil-service-examination-coaching","BA Political Science (Integrated with UPSC/ State Civil Service Examination Coaching)",["arts"],101000,"Coaching-integrated degree; no civil service selection guarantee."],
 ["bba","BBA",["business"],151000,""],
 ["bba-aviation-management","BBA Aviation Management",["business","aviation"],151000,"Management degree, not pilot licence training."],
 ["bba-business-analytics","BBA Business Analytics",["business"],176000,""],
 ["bba-branding-and-advertising","BBA Branding and Advertising",["business"],176000,""],
 ["bba-artificial-intelligence-and-data-science","BBA Artificial Intelligence and Data Science",["business"],176000,""],
 ["bba-fintech-and-banking","BBA Fintech and Banking",["business"],176000,""],
 ["bba-international-business","BBA International Business",["business"],176000,""],
 ["bba-enterprise-resource-management-sap-integrated","BBA Enterprise Resource Management (SAP Integrated)",["business"],181000,""],
 ["bba-entrepreneurship","BBA Entrepreneurship",["business"],151000,""],
 ["bcom","B.Com.",["business"],121000,""],
 ["bcom-international-finance-and-accounting-acca-integrated","B.Com. International Finance and Accounting (ACCA Integrated)",["business"],201000,"Confirm separate professional exam, membership and exemption charges."],
 ["bcom-strategic-finance-cma-integrated","B.Com. Strategic Finance (CMA Integrated)",["business"],161000,"Confirm separate professional exam, membership and exemption charges."],
 ["bcom-professional-accounting","B.Com. Professional Accounting",["business"],151000,""],
 ["bcom-business-analytics","B.Com. Business Analytics",["business"],161000,""],
 ["bcom-investment-banking","B.Com. Investment Banking",["business"],161000,""],
 ["bcom-logistics-and-supply-chain-management","B.Com. Logistics and Supply Chain Management",["business"],121000,""],
 ["bcom-international-business-and-finance-cpa-integrated","B.Com. International Business and Finance (CPA Integrated)",["business"],161000,"Confirm separate professional exam, membership and exemption charges."],
 ["bsc-computer-science-electronics","BSc Computer Science & Electronics",["sciences","engineering"],71000,"At least one of Physics, Mathematics, Electronics or Computer Science is required."],
 ["bsc-computer-science-physics","BSc Computer Science & Physics",["sciences","engineering"],71000,"Physics required."],
 ["bsc-physics-mathematics","BSc Physics & Mathematics",["sciences"],71000,"Mathematics and Physics or Electronics are specified; verify the exact subject combination."],
 ["bsc-computer-science-statistics","BSc Computer Science & Statistics",["sciences","engineering"],71000,"At least one of Computer Science, Statistics or Mathematics is required."],
 ["bsc-computer-science-mathematics","BSc Computer Science & Mathematics",["sciences","engineering"],71000,"Science stream with Mathematics required."],
 ["bsc-artificial-intelligence-and-machine-learning","BSc Artificial Intelligence and Machine Learning",["sciences","engineering"],141000,"Science stream with Mathematics required."],
 ["bsc-data-science","BSc Data Science",["sciences","engineering"],141000,"Science stream with Mathematics required."],
 ["bca-block-chain-technology","BCA Block Chain Technology",["engineering","sciences"],151000,""],
 ["bca-quantum-computing","BCA Quantum Computing",["engineering","sciences"],151000,"Science stream with Physics and Mathematics required."],
 ["bca-animation-and-game-design","BCA Animation and Game Design",["engineering","sciences"],151000,""],
 ["bca-internet-of-things-iot","BCA Internet of Things (IoT)",["engineering","sciences"],131000,""],
 ["bca-analytics","BCA Analytics",["engineering","sciences"],141000,"Mathematics or Statistics required."],
 ["bca","BCA",["engineering","sciences"],131000,""],
 ["bca-cloud-computing","BCA Cloud Computing",["engineering","sciences"],151000,""],
 ["bca-cyber-security","BCA Cyber Security",["engineering","sciences"],161000,""],
 ["bca-in-networking-and-system-administration","BCA in Networking and System Administration",["engineering","sciences"],151000,""],
 ["bsc-biotechnology-genetics","BSc Biotechnology & Genetics",["sciences"],111000,"Biology required."],
 ["bsc-biotechnology-biochemistry","BSc Biotechnology & Biochemistry",["sciences"],101000,"Biology and Chemistry required."],
 ["bsc-biotechnology-botany","BSc Biotechnology & Botany",["sciences"],91000,"Biology required."],
 ["bsc-microbiology-genetics","BSc Microbiology & Genetics",["sciences"],91000,"Biology required."],
 ["bsc-forensic-science-biotechnology","BSc Forensic Science & Biotechnology",["sciences"],111000,"Biology and Chemistry required."],
 ["bsc-forensic-science-biochemistry","BSc Forensic Science & Biochemistry",["sciences"],101000,"Biology and Chemistry required."],
 ["bsc-forensic-science-and-criminology","BSc Forensic Science and Criminology",["sciences"],121000,"Published rule specifies Physics, Chemistry, Mathematics and/or Biology; confirm accepted combination with admissions."],
 ["bsc-forensic-science-and-computer-science","BSc Forensic Science and Computer Science",["sciences"],106000,"Published rule specifies Physics, Chemistry, Mathematics and/or Biology; confirm accepted combination with admissions."],
 ["bsc-forensic-science","BSc Forensic Science",["sciences"],111000,"Published rule specifies Physics, Chemistry, Mathematics and/or Biology; confirm accepted combination with admissions."]
];
const xavier='https://xavierscollegegoa.ac.in/wp-content/uploads/2026/03/PROSPECTUS-2026-2027-23-3-2026-FINAL.pdf#page=2';
const xavierFees='https://xavierscollegegoa.ac.in/wp-content/uploads/2026/04/FYBBA-TT.pdf#page=1';
const goaDhe='https://dhe.goa.gov.in/resource/getPage/ugadmissions';
const xavierProgrammes=[
 ['bca','BCA',['engineering','sciences'],57494,'2026: qualifying XII or equivalent, including approved vocational subjects; prescribed Goa University selection test covers reasoning, aptitude and basic arithmetic.'],
 ['bba','BBA',['business'],74565,'2026: recognized XII/equivalent in any stream; selection based on merit.'],
 ['bba-tourism','BBA Travel & Tourism',['business','hospitality'],74565,'2026: recognized XII/equivalent in any stream; selection based on merit.'],
 ['biotechnology','B.Sc. Biotechnology',['sciences'],65518,'2026: recognized XII science/equivalent; merit selection.'],
 ['journalism','B.A. Mass Communication & Journalism',['arts'],54075,'2026: recognized XII/equivalent in any stream.']
];
export const SOUTHWEST_ADMISSIONS=Object.freeze([
 ...kjuProgrammes.map(([slug,program,streams,amount,subject])=>({
 id:'kju-2027-'+slug,institution:'Kristu Jayanti (Deemed to be University), Bengaluru',state:'Karnataka',country:'India',program,streams,
 source:kju+'#:~:text='+encodeURIComponent(program),route:'Published academic minimum · selection separate',year:'2027-28',
 amount,kind:'2027-28 annual academic tuition (excludes first-year and living expenses)',requirements:[{exam:'board',min:40}],note:[kjuCommon,subject].filter(Boolean).join(' '),
 additionalSources:[{url:kjuApply,label:'Official online application'}]
 })),
 ...xavierProgrammes.map(([slug,program,streams,amount,note])=>({
 id:'xaviers-goa-2026-'+slug,institution:"St Xavier's College, Mapusa, Goa",state:'Goa',country:'India',program,streams,year:'2026-27',route:'Self-financed course · previous cycle only',source:xavierFees,requirements:[],amount,kind:'Official historical 2026–27 first-year academic fee; examinations excluded',components:{firstYearAcademic:amount},
 note:note+' No numeric minimum published in this route. 2026-27 first-year fee ₹'+amount.toLocaleString('en-IN')+' excluded examination fees; subject to Goa DHE revision. Historical amount for indicative budget comparison, not a confirmed 2027 price. The Samarth application and non-Goa board provisional eligibility certificate process applied in 2026; verify 2027 dates, eligibility and charges before applying.',
 additionalSources:[{url:xavier,label:'Official 2026-27 prospectus and admission conditions'},{url:goaDhe,label:'DHE admission portal instructions'}]
 })),
 {id:'ihm-goa-2026-bsc-hha',institution:'Institute of Hotel Management, Alto Porvorim, Goa',state:'Goa',country:'India',program:'B.Sc. Hospitality & Hotel Administration',streams:['hospitality'],year:'2026-27',route:'NCHM joint entrance · previous cycle only',source:'https://ihmgoa.gov.in/display/view/academics/3',requirements:[],
 note:'Three-year programme, Class XII/equivalent pass and national joint entrance route. No numeric board minimum is published on this institute page. 2026-27 first-year tuition was ₹96,500 across two semesters; academic payment total ₹1,25,915 included exams, registration and refundable ₹8,000 caution money. Hostel separately ₹98,055 including ₹2,500 caution deposit. Uniforms, equipment, transport and personal expenses are extra; request a written total and current hostel availability. These past-cycle amounts are not used as current-year budget matches. Verify 2027 admissions notice and fees.',
 additionalSources:[{url:'https://ihmgoa.gov.in/display/view/b.sc-1st-year/54',label:'Official first-year documents, fee and uniform list'},{url:'https://ihmgoa.gov.in/uploads/content_files/0_54_1778668091.pdf#page=1',label:'2026-27 official degree academic fees'},{url:'https://ihmgoa.gov.in/display/view/Hostel-Accommodation/19',label:'Official hostel documents and charges'},{url:'https://vapt.ihmgoa.in/uploads/content_files/0_19_1779348867.pdf#page=1',label:'2026-27 hostel fee breakdown'}]}
]);

