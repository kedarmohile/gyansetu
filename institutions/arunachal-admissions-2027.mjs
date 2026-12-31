// NIT Arunachal Pradesh: official UG fee schedule for admissions from July–December 2026 onward.
// Fee figures are first-year observations, not a quote for all four years, or proof of the next intake's selection.
const feePdf='https://api.nitap.ac.in/nitap/documents/cmmopvzkf000007ohp63p4zvb/1797603593777-Fee_structure_for_UG_students__from_July-Dec_2026_batch_onwards.pdf';
const feePage='https://www.nitap.ac.in/academics/academic/fee-structure/';
const josaa='https://josaa.nic.in/seat-matrix/';
const confirmedBranches=[
 ['cse','Computer Science and Engineering','https://www.nitap.ac.in/departments/CSE/'],
 ['ce','Civil Engineering','https://old.nitap.ac.in/storage/pdf/6751ME-M.pdf#page=3'],
 ['ee','Electrical Engineering','https://www.nitap.ac.in/departments/EE/'],
 ['ece','Electronics and Communication Engineering','https://www.nitap.ac.in/departments/ECE/'],
 ['me','Mechanical Engineering','https://nitap.ac.in/storage/pdf/Final%20Brochure%281%29.pdf#page=3']
];
const standardTuition=62500, remittedTuition=0, partiallyRemittedTuition=20833;
const institutionalPerSemester=8500, oneTimeAcademic=1600, refundableInstituteCaution=5000;
const hostelEstablishmentPerSemester=4000, hostelAdmission=1000, refundableHostelCaution=3000;
const academic=(semesterTuition)=>semesterTuition*2+institutionalPerSemester*2+oneTimeAcademic;
const cashAcademic=(semesterTuition)=>academic(semesterTuition)+refundableInstituteCaution;
const hostelCash=2*hostelEstablishmentPerSemester+hostelAdmission+refundableHostelCaution;
const components=Object.freeze({
 standardAnnualTuition:2*standardTuition,
 annualInstitutionCharges:2*institutionalPerSemester,
 oneTimeNonrefundableAcademicCharges:oneTimeAcademic,
 refundableInstituteCaution,
 standardFirstYearAcademicCash:cashAcademic(standardTuition),
 fullTuitionRemissionFirstYearAcademicCash:cashAcademic(remittedTuition),
 partialTuitionRemissionFirstYearAcademicCash:cashAcademic(partiallyRemittedTuition),
 annualHostelEstablishmentCharge:2*hostelEstablishmentPerSemester,
 oneTimeHostelAdmissionCharge:hostelAdmission,
 refundableHostelCaution,
 firstYearHostelCash:hostelCash,
 standardFirstYearCashWithHostel:cashAcademic(standardTuition)+hostelCash,
 fullTuitionRemissionFirstYearCashWithHostel:cashAcademic(remittedTuition)+hostelCash,
 partialTuitionRemissionFirstYearCashWithHostel:cashAcademic(partiallyRemittedTuition)+hostelCash,
});
const note='Official UG fee schedule from July–December 2026 onward; standard annual tuition is ₹125,000 (subject to Ministry of Education revision) and the displayed ₹143,600 is first-year nonrefundable academic charges only. ₹5,000 refundable institute caution raises academic cash to ₹148,600. The official full tuition remission class covers SC/ST/PwD and GEN/OBC with parental annual income below ₹1 lakh; its first-year academic cash is ₹23,600. For the ₹1–5 lakh income band (partial tuition remission), first-year academic cash is ₹65,266. Lower-income applicants must provide a valid income certificate by a competent authority at least at Tahsildar rank; confirm eligibility, boundary amounts and proof with the institute. The schedule separately lists ₹12,000 first-year hostel cash including ₹3,000 refundable hostel caution, giving ₹160,600 standard, ₹35,600 full remission or ₹77,266 partial remission combined cash. The required three-month mess advance is additional, with no amount published in this schedule; contact the Chief Warden. Books, personal equipment and travel may also add cost. The three combined amounts are cash outlay including relevant deposits, not tuition. Verify current JoSAA eligibility, qualifying subjects, seat matrix, JEE Main rank, document requirements and availability for the next intake. No numeric admission cutoff or fee relief is assumed.';
export const ARUNACHAL_ADMISSIONS=Object.freeze(confirmedBranches.map(([branch,program,url])=>({
 id:'nit-ap-2026-onward-btech-'+branch,
 institution:'National Institute of Technology Arunachal Pradesh, Jote',
 country:'India',state:'Arunachal Pradesh',program:'B.Tech '+program,streams:['engineering'],
 year:'July–December 2026 batch onward fee schedule; confirm next intake',
 route:'JEE Main / JoSAA (confirm next intake; no current cutoff inferred)',
 source:feePdf+'#page=1',amount:academic(standardTuition),
 kind:'Standard first-year nonrefundable academic fees (hostel and deposits separate; July–December 2026 onward)',
 requirements:[],components,
 additionalSources:[{url:feePage,label:'Institute fee notifications'},{url:feePdf+'#page=2',label:'One-time charges, remission documents and separate mess advance'},{url,label:'Official branch evidence'},{url:josaa,label:'JoSAA current seat matrix'}],
 note
})));
