// Historical 2026–27 official schedules, reviewed 2026-12-31; reconfirm before the next intake.
const nitFees='https://comune.nitsri.ac.in/uploaded_files/Fee_Structure_for_B.Tech._batch_2026.pdf';
const nitBranches='https://nitsri.ac.in/uploaded_files/VariousProgrames.pdf';
const nitAdmission='https://admission.nitsri.ac.in/';
const nitOneTime=6500,nitRefundable=12000,nitSemester=73000,nitHostel=2*8000+2*20000+2000;
const nitCosts=Object.freeze({
 annualTuition:2*62500,firstYearNonrefundableAcademic:nitOneTime+2*nitSemester,
 firstYearAcademicCash:nitOneTime+nitRefundable+2*nitSemester,refundableInstitute:nitRefundable,
 firstYearHostelCash:nitHostel,annualMessCharges:2*20000,
 standardFirstYearCombinedCash:nitOneTime+nitRefundable+2*nitSemester+nitHostel,
 partialTuitionRemissionFirstYearCombinedCash:nitOneTime+nitRefundable+2*31333+nitHostel,
 fullTuitionRemissionFirstYearCombinedCash:nitOneTime+nitRefundable+2*10500+nitHostel
});
const nitNote='Official 2026 schedule for domestic B.Tech students: ₹6,500 one-time nonrefundable charges, ₹12,000 refundable institute security, ₹73,000 per semester academic charges including ₹62,500 tuition for the standard income-above-₹5-lakh category. First-year nonrefundable academic fees ₹152,500; cash ₹164,500 including security. Hostel rent ₹8,000 and mess ₹20,000 each semester, plus ₹2,000 one-time mess registration (first-year hostel and mess ₹58,000; standard combined cash ₹222,500). Published General/OBC-NCL/EWS income ₹1–5 lakh reduced semester charge ₹31,333 and below ₹1 lakh ₹10,500; SC/ST/PwD charge ₹10,500 with tuition exemption. Combined first-year cash ₹139,166 and ₹97,500 respectively, subject to eligibility and proof. JoSAA/CSAB seat-acceptance and partial-admission fees already paid are adjusted after processing fee; check balance. Travel, books, equipment and personal expenses are separate. Verify 2027 rules, seat availability and charges; no admission rank asserted.';
export const SRINAGAR_ADMISSIONS=Object.freeze([
 ['chemical','Chemical Engineering'],['civil','Civil Engineering'],['cse','Computer Science and Engineering'],
 ['ee','Electrical Engineering'],['ece','Electronics and Communication Engineering'],['it','Information Technology'],
 ['mechanical','Mechanical Engineering'],['metallurgy','Metallurgical and Materials Engineering']
].map(([slug,program])=>({
 id:'nit-srinagar-2026-btech-'+slug,institution:'National Institute of Technology Srinagar',
 state:'Jammu and Kashmir',country:'India',program:'B.Tech '+program,streams:['engineering'],
 year:'2026–27 historical fee schedule; confirm next intake',route:'2026 JEE Main / JoSAA / CSAB; no rank cutoff inferred',
 source:nitFees+'#page=1',requirements:[],amount:nitCosts.firstYearNonrefundableAcademic,
 kind:'Standard first-year nonrefundable academic fees (2026–27; hostel and deposits separate)',
 components:nitCosts,additionalSources:[{url:nitBranches+'#page=1',label:'Official undergraduate branches'},{url:nitAdmission,label:'Official admissions portal'}],note:nitNote
})));

const tu='https://tripurauniv.ac.in/site/images/pdf/tripura-university-eprospectus-2026-27.pdf';
const tuCommon='The official 2026–27 prospectus specifies separate subsequent-semester examination fees, ₹200 alumni membership at admission, an additional ID card charge with no published amount, and hostel fees/caution to be notified later. Books, accommodation, food, ID card, application costs, travel and personal expenses are excluded from the displayed academic total. Admission or semester fee exemption is described for eligible students with disability of 40% or more; alumni and ID card remain payable. This is a historical cycle, not a 2027 quotation. Verify programme-specific eligibility, CUET paper, counseling, seat availability and updated charges.';
const tuPG='2026 CUET PG; programme-specific qualifying degree and paper required; no rank cutoff inferred';
const tuUG='2026 CUET UG; no rank cutoff inferred';
function tuRow(slug,program,streams,fees,page,{ug=false,marks=null,extra=0,note=''}={}){
 const [first,second,secondExam,semesterTuition]=fees;
 const costs=Object.freeze({annualTuition:2*semesterTuition,firstSemesterAcademic:first,
 secondSemesterAcademicBeforeExam:second,secondSemesterExam:secondExam,oneTimeAlumni:200,
 ...(extra?{annualMandatorySupplement:extra}:{}),firstYearAcademicCash:first+second+secondExam+200+extra});
 return {id:'tripura-university-2026-'+slug,institution:'Tripura University, Suryamaninagar',
 state:'Tripura',country:'India',program,streams,year:'2026–27 historical fee schedule; confirm next intake',
 route:ug?tuUG:tuPG,source:tu+'#page=81',
 requirements:marks===null?[]:[{exam:'board',min:marks,priorCycle:true}],
 amount:costs.firstYearAcademicCash,kind:'Published first-year academic fees (2026–27; unpriced ID card and hostel separate)',
 components:costs,additionalSources:[{url:tu+'#page='+page,label:'Official programme and selection details'},{url:tu+'#page=21',label:'Admissions and alumni / fee exemption notes'},{url:tu+'#page=82',label:'Separate ID and hostel costs'},{url:'https://tripuraunivcuet.samarth.edu.in/',label:'University admission portal'}],
 note:note+' '+tuCommon};
}
const mtech=[31150,27950,2000,20000];
const tuEngineering=[
 ['cse','Computer Science and Engineering',40],['ee','Electrical Engineering',41],['ece','Electronics and Communication Engineering',41],
 ['it','Information Technology',42],['chemical','Chemical and Polymer Engineering',42],['materials','Material Science and Engineering',43]
].map(([slug,program,page])=>tuRow('mtech-'+slug,'M.Tech '+program,['engineering','research'],mtech,page,{note:'First semester ₹31,150; second semester ₹27,950 plus ₹2,000 examination; alumni ₹200. Verify the qualifying degree and CUET paper stated for this engineering specialization.'}));
const board50='Published standard route: recognized Class XII or equivalent with 50% aggregate, followed by designated CUET UG paper; no rank guarantee.';
export const TRIPURA_ADMISSIONS=Object.freeze([
 ...tuEngineering,
 tuRow('mba','MBA',['business','research'],[44150,40950,2000,35000],57,{extra:10000,note:'The fee table adds ₹5,000 per semester for MBA expert lectures and skills training, included here as ₹10,000 annually.'}),
 tuRow('mpharm','M.Pharm',['nursing','research'],[30150,26950,2000,12000],37,{note:'Check the recognized pharmacy degree and regulatory requirements in the prospectus.'}),
 tuRow('mca','MCA',['engineering','research'],[23150,19950,2000,13000],40,{note:'Check the accepted bachelor degree and mathematics prerequisites.'}),
 tuRow('llm','LL.M',['law','research'],[23150,19950,2000,16000],58,{note:'Check the recognized qualifying law degree and regulatory eligibility.'}),
 tuRow('mped','Master of Physical Education',['arts','research'],[15150,11950,2000,6000],59,{note:'Check the specific physical education qualifying degree and admission requirements.'}),
 tuRow('mcom','M.Com',['business','research'],[5950,4250,1000,1200],57,{note:'Check the recognized prior commerce qualification.'}),
 tuRow('msc-maths','M.Sc Mathematics',['sciences','research'],[6650,4950,1000,1200],38,{note:'The published standard M.Sc fee group applies to the listed Mathematics programme. Check the appropriate bachelor degree and mathematics subject.'}),
 tuRow('bba','BBA',['business'],[33250,30550,1500,22000],29,{ug:true,marks:50,note:board50}),
 tuRow('bvoc-film','B.Voc Film and Video Production',['skills','arts'],[6750,4250,1800,1200],30,{ug:true,marks:50,note:board50}),
 tuRow('bvoc-rubber','B.Voc Rubber Technology',['skills','sciences'],[6750,4250,1800,1200],30,{ug:true,note:'The 2026 prospectus specifies Class XII science stream (including appearing candidates) and one of the designated CUET science papers; no comparable minimum mark is stated for this programme.'}),
 tuRow('imd-english','Integrated Master’s Degree in English',['arts'],[5450,3750,1000,1200],26,{ug:true,marks:50,note:board50})
]);
export const TRIPURA_KASHMIR_ADMISSIONS=Object.freeze([...TRIPURA_ADMISSIONS,...SRINAGAR_ADMISSIONS]);
