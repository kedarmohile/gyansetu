import {NORTHERN_FEE_ADMISSIONS} from './northern-fees-2027.mjs?v=1';
import {WEST_COAST_FEE_ADMISSIONS} from './west-coast-fees-2027.mjs?v=1';
import {SOUTHERN_FEE_ADMISSIONS} from './southern-fees-2027.mjs?v=2';
import {REGIONAL_FEE_ADMISSIONS} from './regional-fees-2027.mjs?v=2';
import {METRO_ADMISSIONS} from "./metro-admissions-2027.mjs?v=1";
import {AGRICULTURAL_ADMISSIONS} from "./agricultural-admissions-2027.mjs?v=1";
import {FINAL_UT_ADMISSIONS} from './final-ut-admissions-2027.mjs?v=1';
import {ISLANDS_DAMAN_ADMISSIONS} from './islands-daman-admissions-2027.mjs?v=1';
import {PUDUCHERRY_ADMISSIONS} from './puducherry-admissions-2027.mjs?v=1';
import {TRIPURA_KASHMIR_ADMISSIONS} from './tripura-kashmir-admissions-2027.mjs?v=1';
import {NORTHEAST_ADMISSIONS} from './northeast-admissions-2027.mjs?v=1';
import {ARUNACHAL_ADMISSIONS} from './arunachal-admissions-2027.mjs?v=1';
import {KERALA_BIHAR_BENGAL_ADMISSIONS} from './kerala-bihar-bengal-admissions-2027.mjs?v=1';
import {HARYANA_MEGHALAYA_ADMISSIONS} from './haryana-meghalaya-admissions-2027.mjs?v=1';
import {CENTRAL_NORTH_ADMISSIONS} from './central-north-admissions-2027.mjs?v=1';
import {GUJARAT_ADMISSIONS} from './gujarat-admissions-2027.mjs?v=1';
import {CENTRAL_ADMISSIONS} from './central-admissions-2027.mjs?v=1';
import {EAST_ADMISSIONS} from './east-admissions-2027.mjs?v=1';
import {SOUTHWEST_ADMISSIONS} from './southwest-admissions-2027.mjs?v=2';
import {NATIONAL_ADMISSIONS,JAC_ADMISSIONS} from './national-admissions-2027.mjs?v=1';
import {EXPANDED_ADMISSIONS} from './admissions-expanded-2027.mjs?v=1';
import {NEXT_INTAKE_ADMISSIONS} from './next-intake-admissions-2027.mjs?v=1';
import {REGIONAL_ADMISSIONS} from './region-admissions-2027.mjs?v=2';
// Official programme/route-level marks requirements reviewed 2026-12-25.
// Only compare the exact subject combination on the official marksheet.
// A published marks requirement alone is neither an admission offer nor
// a current entrance cutoff; do not infer fees or alternative-category eligibility.
const VIT='https://chennai.vit.ac.in/wp-content/uploads/2026/10/VITEEE_Prospectus-2027.pdf';
const BITS='https://www.bitsadmission.com/FD/downloads/BITSAT-2026_Brochure.pdf';
const MAHE='https://admissions.manipal.edu/engineering/';
const SRM='https://webstor.srmist.edu.in/web_assets/downloads/2027/undergraduate-eligibility-2027-2028.pdf';
const pcm=(min,components,priorCycle=false)=>({exam:'pcm',min,...(components?{components}:{}),...(priorCycle?{priorCycle:true}:{})});
const pcb=(min,components,priorCycle=false)=>({exam:'pcb',min,...(components?{components}:{}),...(priorCycle?{priorCycle:true}:{})});
const vitCampuses={
 vellore:['VIT Vellore','Tamil Nadu'],chennai:['VIT Chennai','Tamil Nadu'],
 amaravati:['VIT-AP, Amaravati','Andhra Pradesh'],bhopal:['VIT Bhopal','Madhya Pradesh']
};
const vitNote='Standard marks route only. VIT publishes a separate 50% aggregate provision for specified SC/ST and region categories; verify proof and individual-subject requirements directly. Recognized Class XII qualification, test subject choice, VITEEE 2027 rank, counselling and availability still matter. The published application closing date is 31 March 2027; recheck before applying.';
const vit=(campus,slug,program,rule,extraNote='')=>({
 id:'vit-2027-'+campus+'-'+slug,institution:vitCampuses[campus][0],state:vitCampuses[campus][1],country:'India',program,
 year:'2027-28',route:'VITEEE 2027 · standard marks route',source:VIT+'#page=7',requirements:[rule],streams:['engineering'],
 additionalSources:[{url:VIT+'#page=4',label:'2027 programme/campus list'},{url:VIT+'#page=6',label:'Official qualification conditions'},{url:'https://blogs.vit.ac.in/vit-engineering-entrance-examination-viteee-2027-applications-open/',label:'Official application announcement'}],
 note:vitNote+extraNote
});
const bitsCampuses={
 pilani:['BITS Pilani, Pilani campus','Rajasthan'],goa:['BITS Pilani, K K Birla Goa campus','Goa'],hyderabad:['BITS Pilani, Hyderabad campus','Telangana']
};
const bits=(campus,slug,program,streams,requirements)=>({
 id:'bits-2026-'+campus+'-'+slug,institution:bitsCampuses[campus][0],state:bitsCampuses[campus][1],country:'India',program,streams,
 year:'2026-27',route:'BITSAT 2026 · prior cycle only',source:BITS+'#page=4',requirements,
 additionalSources:[{url:BITS+'#page=2',label:'2026 programme/campus list'},{url:'https://www.bitsadmission.com/FD/BITSAT_eligibility.html',label:'Check latest BITSAT eligibility'}],
 note:'2026-27 historical academic requirement, not a confirmed 2027 rule. At least five recognized Class XII subjects including the relevant science combination, a language and another subject; use exact theory-plus-practical marks without rounding. Check new-cycle eligibility, qualifying year, BITSAT score and selection conditions before applying. For the PCB pharmacy route, confirm high-school Mathematics proficiency as required.'
});
const mahe=(campus,institution)=>({
 id:'mahe-met-'+campus,institution,state:'Karnataka',country:'India',program:'B.Tech Engineering (PCM route)',streams:['engineering'],
 year:'Reviewed 2026-12-25; confirm intake',route:'MET',source:MAHE,requirements:[pcm(50)],
 note:'Recognized Class XII pass with Physics, Mathematics and English compulsory; Chemistry is one permitted optional subject, among others. For this PCM route the aggregate applies only to Physics, Mathematics and Chemistry. MET merit uses exam performance plus board marks; verify current intake, branch and entrance rules.'
});
export const DOMESTIC_ADMISSIONS=Object.freeze([
 ...NORTHERN_FEE_ADMISSIONS,...WEST_COAST_FEE_ADMISSIONS,...SOUTHERN_FEE_ADMISSIONS,...REGIONAL_FEE_ADMISSIONS,...METRO_ADMISSIONS,...AGRICULTURAL_ADMISSIONS,...FINAL_UT_ADMISSIONS,...ISLANDS_DAMAN_ADMISSIONS,...PUDUCHERRY_ADMISSIONS,...TRIPURA_KASHMIR_ADMISSIONS,...NORTHEAST_ADMISSIONS,...ARUNACHAL_ADMISSIONS,...KERALA_BIHAR_BENGAL_ADMISSIONS,...HARYANA_MEGHALAYA_ADMISSIONS,...CENTRAL_NORTH_ADMISSIONS,...GUJARAT_ADMISSIONS,...CENTRAL_ADMISSIONS,...EAST_ADMISSIONS,...NEXT_INTAKE_ADMISSIONS,...NATIONAL_ADMISSIONS,...JAC_ADMISSIONS,...REGIONAL_ADMISSIONS,...EXPANDED_ADMISSIONS,...SOUTHWEST_ADMISSIONS,
 ...Object.keys(vitCampuses).flatMap(campus=>[
  vit(campus,'cse-pcm','B.Tech Computer Science and Engineering',pcm(60,{mathematics:50}),' PCM/PCMB candidates use the MPCEA entrance combination.'),
  vit(campus,'ece-pcm','B.Tech Electronics and Communication Engineering',pcm(60,{mathematics:50}),' PCM/PCMB candidates use the MPCEA entrance combination.')
 ]),
 ...['vellore','chennai','amaravati'].map(c=>vit(c,'biotech-pcb','B.Tech Biotechnology',pcb(60,{biology:50}),' PCB route uses BPCEA entrance combination.')),
 vit('vellore','bioinformatics-pcb','B.Tech Computer Science and Engineering (Bioinformatics)',pcb(60,{biology:50}),' PCB route uses BPCEA entrance combination.'),
 vit('vellore','health-pcb','B.Tech Health Sciences and Technology',pcb(60,{biology:50}),' PCB route uses BPCEA entrance combination.'),
 vit('bhopal','bioengineering-pcb','B.Tech Bioengineering',pcb(60,{biology:50}),' PCB route uses BPCEA entrance combination.'),
 vit('bhopal','health-informatics-pcb','B.Tech Computer Science and Engineering (Health Informatics)',pcb(60,{biology:50}),' PCB route uses BPCEA entrance combination.'),
 vit('bhopal','education-tech-pcb','B.Tech Computer Science and Engineering (Education Technology)',pcb(60,{biology:50}),' PCB route uses BPCEA entrance combination.'),
 ...Object.keys(bitsCampuses).map(c=>bits(c,'cse','B.E. Computer Science',['engineering'],[pcm(75,{physics:60,chemistry:60,mathematics:60},true)])),
 ...['pilani','hyderabad'].map(c=>bits(c,'pharmacy','B.Pharm. Pharmacy',['nursing'],[pcm(75,{physics:60,chemistry:60,mathematics:60},true),pcb(75,{physics:60,chemistry:60,biology:60},true)])),
 mahe('manipal','Manipal Institute of Technology, Manipal'),mahe('bengaluru','Manipal Institute of Technology, Bengaluru'),
 {id:'srm-2027-engineering',institution:'SRM Institute of Science and Technology (confirm campus)',state:'Tamil Nadu',country:'India',program:'B.Tech / integrated M.Tech Engineering (regular PCM route)',streams:['engineering'],year:'2027-28',route:'SRMJEEE 2027 · resident Indian route',source:SRM+'#page=1',requirements:[pcm(60)],additionalSources:[{url:'https://webstor.srmist.edu.in/web_assets/downloads/2027/important-dates-for-srmjeee-ug-2027.pdf',label:'Official SRMJEEE application dates'}],note:'The published rule permits other subjects besides Chemistry with Physics and Mathematics. The standard regular-stream route requires recognized Class XII studies and a minimum age condition. SRMJEEE Phase I application deadline 2 April 2027 and Phase II 4 June 2027; confirm campus/branch, dates and all conditions.'},
 {id:'srm-2027-biotech-pcb',institution:'SRM Institute of Science and Technology (confirm campus)',state:'Tamil Nadu',country:'India',program:'B.Tech Biotechnology / Genetic / Biomedical Engineering (PCB route)',streams:['engineering'],year:'2027-28',route:'SRMJEEE 2027 · resident Indian route',source:SRM+'#page=1',requirements:[pcb(60)],note:'PCB is one published subject combination for these departments. Students admitted without Mathematics as a major subject have a required first-year Mathematics course. Confirm branch at your selected campus, age, examination and all admission conditions.'}
]);


