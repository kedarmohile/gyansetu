export const PILOT_SOURCES = {
 directory:'https://public-prd-dgca.s3.ap-south-1.amazonaws.com/InventoryList/personal/training/pilot/flrTrainOrgs/flyclub.pdf',
 ranking:'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2255276&lang=1&reg=1',
 licence:'https://www.civilaviation.gov.in/sites/default/files/migration/moca_000947.pdf',
 conversion:'https://www.dgca.gov.in/digigov-portal/Upload?attachId=wYuWRnFYsGA5N3yb3pWWEQ%3D%3D&baseLocale=en_US&flag=iframeAttachView',
 agreement:'https://www.dgca.gov.in/digigov-portal/Upload?attachId=0py0M72pIMxGamemy8WXXw%3D%3D&flag=iframeAttachView',
 igrua:'https://igrua.gov.in/approved-courses',
 igruaEligibility:'https://www.igrua.gov.in/selection-procedure',
 chimes:'https://www.caaindia.com/about-us/certifications',
 chimesEligibility:'https://www.caaindia.com/courses/commercial-pilot-license-cpl-ir-me',
 carver:'https://carveraviation.com/wp-content/uploads/2026/10/CPL-FEE-STRUCTURE-01st-Nov-26.pdf',
 mpfc:'https://mpfc.in/index.php/service/commercial-pilot-license/',
 dgca:'https://www.dgca.gov.in/',
 egca:'https://www.egca.gov.in/',
 exams:'https://pariksha.dgca.gov.in/'
};
export const PILOT_FEES=[
 {id:'igrua',name:'IGRUA, Amethi',fee:5500000,kit:250000,monthly:17000,rateSE:null,rateME:null,detail:'CPL with IR/ME; separate ₹2.50 lakh for kit, uniform, study material, navigation computer and headphones; hostel ₹2,000/month and estimated mess ₹15,000/month. Exams and licence separate.',source:PILOT_SOURCES.igrua},
 {id:'carver',name:'Academy of Carver Aviation, Baramati',fee:6251000,kit:0,monthly:null,rateSE:23500,rateME:55000,detail:'Effective 1 Nov 2026: 185 single-engine + 15 multi-engine hours, 20 simulator hours, ground classes, kit/books and two uniforms. Published hourly rates are package rates; confirm additional-hour rates, accommodation, taxes and external exams.',source:PILOT_SOURCES.carver},
 {id:'chimes',name:'Chimes Aviation Academy, Dhana / Neemuch',fee:6080000,kit:null,monthly:null,rateSE:null,rateME:null,detail:'Published CPL IR/ME agreement fee; 185 single-engine + 15 multi-engine + 20 simulator hours; ₹35,000 assessment listed separately on course page. Confirm whether assessment is credited against tuition, and exact hostel, kit and extra-hour rates.',source:PILOT_SOURCES.chimes},
 {id:'mpfc',name:'Madhya Pradesh Flying Club, Indore / Bhopal',fee:4215500,kit:null,monthly:null,rateSE:18000,rateME:45000,detail:'Published estimate includes flying, simulator, membership and approximate ₹60,000 for external exams/medical/licence. Flying rates may change with fuel; verify ground school, kit, housing and current additional-hour rates.',source:PILOT_SOURCES.mpfc}
];
export const PILOT_CHECKS=[
 ['Before paying','Class 12 or equivalent with Physics and Mathematics; CPL issue minimum age 18. Obtain eligible medical assessment and complete Class 1 before committing large non-refundable fees. Confirm school-specific English marks, age, entrance/aptitude, passport and any police-verification requirements. If missing Physics/Maths, confirm accepted equivalent qualification before paying.'],
 ['During training','Create eGCA and examination accounts; obtain computer number and complete required DGCA theory, radio telephony, language proficiency, documented flight experience and skill checks. Minimum 200 flight hours for Indian aeroplane CPL; exact hour categories, recent experience and ratings must satisfy applicable rules. A simulator allocation is not automatically interchangeable with aeroplane flight hours.'],
 ['Purchases','Ask for a required-item list before buying: compatible aviation headset (connector and aircraft compatibility), flight bag, logbook, navigation computer, charts, manuals, stationery, uniform shirts/trousers, black shoes, ID, medical documents. Optional or school-specific: iPad/tablet, protective case, power bank, electronic flight bag subscription such as ForeFlight, headset upgrade. Verify local chart coverage and school acceptance; do not assume an app is mandatory or approved for operational use.'],
 ['Unquoted costs','Extra single/multi-engine instruction or repeat checks, ground/exam reattempts, fuel and landing charges, instructor or examiner fees, medical renewals, licence/ELP/RTR fees, GST where applicable, accommodation deposits, meals, laundry, commuting, travel home, insurance and delays. Type rating, airline selection and relocation are separate unless explicitly included. Never reduce required training to fit a budget.'],
 ['Foreign licence conversion','Before selecting a foreign school, map its syllabus and logbook against DGCA Schedule II and CAR Section 7 Series G Part I; confirm valid foreign licence, verification from issuing authority, Class 1 medical, required Indian exams, radio/ELP credentials, eGCA records, additional hours/skill checks and recency. Budget visa, insurance, flights, currency, accommodation and Indian conversion training separately. Ask Indian FTOs for written conversion quotes and aircraft availability; a foreign approval or marketing claim does not guarantee DGCA conversion.'],
 ['School contract','Use the 5 Oct 2026 DGCA agreement guideline: written hours and aircraft types, fee schedule, extra charges, refund/transfer terms, grievance process and training duration. Ask for median actual completion time, actual hours and final invoices for consenting recent graduates, usable aircraft/instructor ratios, monthly utilisation, downtime, recent regulator findings and placement evidence. Confirm current approval and operational status for the exact base. Never treat a historical category as an endorsement.'],
 ['After CPL','Separate type rating and airline hiring readiness from CPL completion. Check airline eligibility and recruitment notices, medical validity, recency, currency, interview/simulator assessment, training bond and repayment terms. A licence is not a guaranteed job.']
];
export const PILOT_DIRECTORY=[
 ['Avyanna Aviation','Kishangarh, Rajasthan','A #1','https://www.avyannaaviation.com'],
 ['Academy of Carver Aviation','Baramati, Maharashtra','B #2',PILOT_SOURCES.carver],
 ['FSTC Flying School','Haryana','B #3',PILOT_SOURCES.directory],
 ['National Flying Training Institute','Gondia, Maharashtra','B #4 — verify operational status',PILOT_SOURCES.directory],
 ['IGRUA','Amethi; verify availability at other listed bases','B #5',PILOT_SOURCES.igrua],
 ['Flytech Aviation Academy','Telangana / Andhra Pradesh','B #6',PILOT_SOURCES.directory],
 ['Skynex Aero','Jalgaon / Gujarat','B #7',PILOT_SOURCES.directory],
 ['Garg Aviations','Kanpur','B #8',PILOT_SOURCES.directory],
 ['Chetak Aviation','Aligarh','B #9','https://thechetakaviation.com'],
 ['Chimes Aviation Academy','Dhana / Neemuch, Madhya Pradesh','B #10',PILOT_SOURCES.chimes],
 ['Dunes Aviation Academy','Gujarat / Rajasthan','B #11',PILOT_SOURCES.directory],
 ['Ekvi Air Training Organisation','Salem','B #12',PILOT_SOURCES.directory],
 ['Jet Serve Aviation','Khajuraho / Jalgaon','B #13',PILOT_SOURCES.directory],
 ['Alchemist Aviation','Jamshedpur','B #14','https://www.alchemistaviation.in'],
 ['Ambitions Flying Club','Karad, Maharashtra','B #15','https://flyafc.com/'],
 ['Orient Flight Aviation Academy','Mysuru, Karnataka','B #16',PILOT_SOURCES.directory],
 ['Bombay Flying Club','Mumbai / Dhule','B #17 — verify operational status','https://www.thebombayflyingclub.com'],
 ['Gujarat Flying Club','Vadodara / Amreli','B #18',PILOT_SOURCES.directory],
 ['Sha-Shib Flying Academy','Guna','C #19',PILOT_SOURCES.directory],
 ['Indian Flying Academy','Khajuraho','C #20',PILOT_SOURCES.directory],
 ['Madhya Pradesh Flying Club','Indore / Bhopal','C #21',PILOT_SOURCES.mpfc],
 ['Wings Aviation','Hyderabad','C #22',PILOT_SOURCES.directory],
 ['Asia Pacific Flight Training Academy','Hyderabad / Kalaburagi','C #23','https://apft.edu.in/'],
 ['Haryana Institute of Civil Aviation','Haryana','C #24',PILOT_SOURCES.directory],
 ['Rajiv Gandhi Academy for Aviation Technology','Thiruvananthapuram','C #25',PILOT_SOURCES.directory],
 ['Telangana State Aviation Academy','Hyderabad','C #26',PILOT_SOURCES.directory],
 ['Nagpur Flying Club','Nagpur / Chandrapur','C #27',PILOT_SOURCES.directory],
 ['Banasthali Vidyapith Gliding & Flying Club','Tonk','C #28','https://www.bvgfc.org/'],
 ['Bihar Flying Institute','Patna','C #29',PILOT_SOURCES.directory],
 ['Patiala Aviation Club','Punjab','C #30',PILOT_SOURCES.directory],
 ['SVKM NMIMS Academy of Aviation','Shirpur, Maharashtra','C #31',PILOT_SOURCES.directory],
 ['Blue Ray Aviation','Mehsana','C #32','https://www.bluerayaviation.in'],
 ['Pioneer Flying Academy','Aligarh','C #33',PILOT_SOURCES.directory],
 ['Govt. Aviation Training Institute','Odisha','C #34',PILOT_SOURCES.directory],
 ['Redbird Flight Training Academy','Belagavi / Kalaburagi / Baramati and other bases','C #35',PILOT_SOURCES.directory],
 ['Air India Flying Academy','Amravati, Maharashtra','Not included in April ranking',PILOT_SOURCES.directory],
 ['ARCA Global Aviation','Hyderabad','Not ranked','https://arcaaviation.com/'],
 ['Aviation Connectivity and Infrastructure Developers','Dharwad, Karnataka','Not ranked',PILOT_SOURCES.directory],
 ['Falcon Aviation Academy','Rewa','April ranking excluded: non-operational; verify current status',PILOT_SOURCES.directory],
 ['Government Flying Training School','Jakkur, Bengaluru','April ranking excluded: approval not valid at cutoff; verify current status',PILOT_SOURCES.directory],
 ['Jharkhand Flying Institute','Dumka','Not ranked',PILOT_SOURCES.directory],
 ['Vision Flying Training Institute','Amreli','Not ranked',PILOT_SOURCES.directory]
];
// Numbers are user-entered amounts in INR; no missing amount is silently treated as an actual price.
export function pilotTotal(v){
 const keys=['package','kit','monthly','months','extraSE','rateSE','extraME','rateME','external','other','contingency'];
 if(keys.some(k=>v[k]===null||v[k]===undefined||v[k]===''||!Number.isFinite(Number(v[k]))||Number(v[k])<0)||Number(v.contingency)>100)return null;
 const n=k=>Number(v[k]); const subtotal=n('package')+n('kit')+n('monthly')*n('months')+n('extraSE')*n('rateSE')+n('extraME')*n('rateME')+n('external')+n('other');
 return {subtotal,total:subtotal*(1+n('contingency')/100)};
}

export const PILOT_PROVIDER_ELIGIBILITY=[
 ['IGRUA','Joining age 17+, Class 12 English/Physics/Maths individually 50% for general applicants, 45% for listed reserved groups; Class 2 before joining; Class 1 for CPL. Check annual notice for age cap and selection rules.',PILOT_SOURCES.igruaEligibility],
 ['Carver','School ground-school page lists age 18, 10+2 minimum 50% in Physics, Maths and English and DGCA medical fitness; ask for exact admission and medical requirements in current batch.','https://carveraviation.com/ground-school/'],
 ['Chimes integrated CPL','Age 17+, 10+2 50% in Physics, Maths and English, valid DGCA medical, passport, criminal-record check, English fluency and selection assessment. Different flying-only route also requires four DGCA papers cleared.',PILOT_SOURCES.chimesEligibility],
 ['MPFC','Published entry age 16, CPL issue at 18; 10+2 equivalent with Maths and Physics, Class 1 medical. Confirm current intake policy.',PILOT_SOURCES.mpfc]
];
export const PILOT_CONVERSION_PROVIDERS=[
 ['Chimes — India','Dhana/Neemuch: publishes dedicated conversion course; valid overseas CPL, Indian Class 1, age 18+.','https://www.caaindia.com/courses/foreign-license-conversion-renewal'],
 ['Orient Flights — India','Mysuru: published conversion programme on both single- and multi-engine aircraft.','https://orientflights.com/ofaa-mysuru/endorsement-programmes/foreign-license-conversion/'],
 ['FSTC — India','Publishes foreign CPL conversion training and checks; ask for exact current base, recency gaps and quote.','https://www.fstc.in/courses/foreign-license-conversion'],
 ['Dunes — India','Publishes international licence conversion as a training offering; request current course and approved base.','https://dunesaviation.in/dgca-approval/'],
 ['Airlink — USA','School advertises India-focused FAA pathway in Maine/Florida: 270 hours, estimated 18–24 months. Independently verify FAA approval and Indian conversion readiness.','https://airlinkflightschool.com/international/india/'],
 ['Sunrise Aviation — USA','Advertises India-focused FAA training, 250 total / over 200 in-aircraft hours; confirm individual logbook eligibility and fee in writing.','https://flysunrise.com/flight-programs/international-programs'],
 ['Aviation Junction — South Africa','Advertises India-focused syllabus and conversion assistance. Independently verify SACAA approval, conversion partner, record acceptance and total fees.','https://www.aviationjunction.org.za/dgca-integration']
];
