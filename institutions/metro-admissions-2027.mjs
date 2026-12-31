// Official 2026-27 fee observations reviewed 2027-01-01.
// These are prior-cycle starting academic amounts and not 2027 offers, eligibility thresholds or cutoffs.
const cycle='2026–27 historical fee schedule; verify next intake';
const duRoute='CUET-UG and DU CSAS · 2026 route; verify next cycle';
const duApply={url:'https://admission.uod.ac.in/',label:'Official DU admission portal and current programme bulletin'};
const duFaq={url:'https://admission.uod.ac.in/userfiles/downloads/2026/17052026_Updated_FAQsUG%202026-final.pdf',label:'Official 2026 Class XII and CUET subject requirements'};
const duNote='Check the programme-specific Class XII subjects and take matching CUET papers; submit the DU CSAS preferences after checking the new bulletin. A verified fee does not establish the score required for a seat. Hostel, meals, books, commute and personal costs are excluded.';
const arts=['arts'], science=['sciences'], business=['business'], computing=['engineering','sciences'];
const knc='https://knc.du.ac.in/admission/fee-structure';
const kncRows=[
 ['english','B.A. (Hons) English',arts,18970],
 ['history','B.A. (Hons) History',arts,18970],
 ['hindi','B.A. (Hons) Hindi',arts,18970],
 ['philosophy','B.A. (Hons) Philosophy',arts,18970],
 ['sanskrit','B.A. (Hons) Sanskrit',arts,18970],
 ['sociology','B.A. (Hons) Sociology',arts,18970],
 ['economics','B.A. (Hons) Economics',['arts','business'],18970],
 ['political','B.A. (Hons) Political Science',arts,18970],
 ['ba','B.A. Programme',arts,18970],
 ['ba-psych','B.A. Programme with Psychology',arts,20370],
 ['psych','B.A. (Hons) Psychology',arts,20220],
 ['geo','B.A. (Hons) Geography',arts,20920],
 ['bcom-hons','B.Com. (Hons)',business,22970],
 ['bcom','B.Com. Programme',business,22970],
 ['journalism','B.A. (Hons) Journalism',arts,29670],
 ['maths','B.Sc. (Hons) Mathematics',science,21320]
].map(([slug,program,streams,amount])=>({
 id:'knc-delhi-2026-'+slug,institution:'Kamala Nehru College, Delhi',state:'Delhi',country:'India',program,streams,year:cycle,route:duRoute+' · women’s college',requirements:[],source:knc,amount,kind:'Official first-year college fee (standard schedule)',
 components:{firstYearAcademic:amount},additionalSources:[duApply,duFaq,{url:'https://knc.du.ac.in/uploads/admission/Fee%20structure%202026-27.pdf',label:'Official signed fee schedule'},{url:'https://knc.du.ac.in/admission/admissionnotices',label:'College admission notices'},{url:'https://knc.du.ac.in/',label:'College address and contact'}],
 note:'Women’s college. The published PwBD fee is a distinct concession; check your entitlement. '+duNote
}));
const dsc='https://www.dsc.du.ac.in/fee-structure/';
const dscRows=[
 ['ba','B.A. Programme',arts,17105],
 ['bcom','B.Com.',business,18005],
 ['life','B.Sc. Life Science',science,19160],
 ['physical-chem','B.Sc. Physical Science (Chemistry)',science,19160],
 ['physical-cs','B.Sc. Physical Science (Computer Science)',computing,18560],
 ...[['english','English'],['economics','Economics'],['geo','Geography'],['hindi','Hindi'],['history','History'],['political','Political Science'],['philosophy','Philosophy'],['punjabi','Punjabi'],['urdu','Urdu'],['sanskrit','Sanskrit']].map(([slug,name])=>[slug,'B.A. (Hons) '+name,slug==='economics'?['arts','business']:arts,17105]),
 ['bcom-hons','B.Com. (Hons)',business,18005],
 ['botany','B.Sc. (Hons) Botany',science,19560],
 ['chemistry','B.Sc. (Hons) Chemistry',science,19160],
 ['cs','B.Sc. (Hons) Computer Science',computing,19500],
 ['maths','B.Sc. (Hons) Mathematics',science,18560],
 ['physics','B.Sc. (Hons) Physics',science,19560],
 ['zoology','B.Sc. (Hons) Zoology',science,19560]
].map(([slug,program,streams,amount])=>({
 id:'dsc-delhi-2026-'+slug,institution:'Dyal Singh College, Delhi',state:'Delhi',country:'India',program,streams,year:cycle,route:duRoute,requirements:[],source:dsc,amount,kind:'Official fee payable at first-year admission; excludes semester I and II exam fees',
 components:{firstYearAdmissionCash:amount},additionalSources:[duApply,duFaq,{url:'https://www.dsc.du.ac.in/admission-committee/',label:'College admissions contacts'},{url:'https://www.dsc.du.ac.in/',label:'College office address and contact'}],
 note:'Published amount payable at admission, not a complete annual cost; both semester examination fees are explicitly extra. Foreign and PwBD schedules differ. Verify any additional academic dues. '+duNote
}));
const sadc='https://www.sadc.edu.in/fees.html';
const aloysiusRows=[
 ['ba-psych','B.A. Psychology',arts,57000,46000,51000],
 ['ba-political','B.A. Political Science',arts,51300,44200,46100],
 ['bcom','B.Com. General',business,67600,59000,62000],
 ['bba','BBA',business,67600,59000,62000],
 ['bca','BCA',computing,78100,61700,65000],
 ['bsw','BSW',arts,59000,46000,48000],
 ['bsc','B.Sc. (general published schedule; confirm subject)',science,68700,61000,null]
].map(([slug,program,streams,first,second,third])=>{
 const app=500, alumni=1500, social=3000, amount=first+app+alumni+social;
 return {id:'sadc-bengaluru-2026-'+slug,institution:'St. Aloysius Degree College, Bengaluru',state:'Karnataka',country:'India',program,streams,year:cycle,route:'College admission · verify programme subjects and selection criteria',requirements:[],source:sadc,amount,kind:'First-year published annual programme amount plus separately listed mandatory fees',
 components:{firstYearProgrammeFee:first,applicationFee:app,annualAlumniFee:alumni,annualNccNssSocialServiceFee:social,firstYearAcademic:amount,secondYearProgrammeFee:second,...(third===null?{}:{thirdYearProgrammeFee:third}),conditionalAdditionalEnglish:5000,conditionalNonKarnatakaBoard:6000,conditionalForeignStudentFee:50000},
 additionalSources:[{url:'https://sadc.edu.in/contact.html',label:'Official admissions office and campus contact'},{url:'https://www.sadc.edu.in/',label:'College website'}],
 note:'Includes the separately published mandatory charges of ₹500 application, ₹1,500 alumni and ₹3,000 NCC/NSS/social service. Confirm invoice treatment; conditional ₹5,000 additional English, ₹6,000 non-Karnataka board eligibility and ₹50,000 foreign student charges are not added. Later-year programme figures exclude these listed additions. '+(third===null?'No third-year sum is given; confirm the course structure. ':'')+'Hostel, meals, travel and personal costs are unverified and excluded.'};
});
const hsnc='https://hsncu.edu.in/wp-content/uploads/2026/05/UG-PROGRAMMES-FEE-for-WEBSITE.pdf';
const hsncRows=[
 ['ba-aided','B.A. (aided)',arts,25300,21300,21300,21300],
 ['ba-stats-psych','B.A. with Statistics or Psychology',arts,26300,22300,22300,22300],
 ['ba-unaided','B.A. (unaided)',arts,74200,70200],
 ['mass-media','B.A. Mass Media Communication',arts,57600,55200,48200,48200],
 ['film','B.A. Film Making & Media Production',arts,77800,73400,71900,71900],
 ['sports-entertainment','B.A. Sports & Entertainment Management',['arts','business'],41600,38200,30700,30700],
 ['music','B.A. Music Production',['arts','skills'],321400,317000,317000],
 ['theatre','Bachelor of Performing Arts (Theatre)',arts,53400,49000,46000,46000],
 ['bba','BBA',business,139400,124000,124000,124000],
 ['bcom-aided','B.Com. (aided)',business,26100,22100,22100,22100],
 ['bcom-aided-cs','B.Com. (aided, with Computer)',business,27100,23100,23100,23100],
 ['bcom-unaided','B.Com. (unaided)',business,44800,42400,40400,40400],
 ['baf','B.Com. Accounting & Finance',business,64600,55200,48200,48200],
 ['bbi','B.Com. Banking & Insurance',business,64600,55200,48200,48200],
 ['bfm','B.Com. Financial Markets',business,64600,55200,48200,48200],
 ['bms','B.Com. Management Studies',business,107100,105200,106200,106200],
 ['retail','B.Com. Retail Management',business,34600,30200,30200,30200],
 ['hospitality','B.Com. Tourism & Hospitality Management',['business','hospitality'],34600,30200,30200,30200],
 ['wealth','B.Com. Wealth Management',business,34600,30200,30200,30200],
 ['actuarial','Actuarial Science and Financial Mathematics',['sciences','business'],250900,246500],
 ['bca','BCA',computing,95700,92300,92300],
 ['bsc','B.Sc. (general schedule)',science,26300,21800,21800,21800],
 ['biotech','B.Sc. Biotechnology',science,56700,51800,48900,48900],
 ['cs','B.Sc. Computer Science',computing,56700,48500,46500,46500],
 ['ds','B.Sc. Data Science and Business Analytics',['engineering','business','sciences'],114150,109750,110450,110450],
 ['it','B.Sc. Information Technology',computing,56700,48500,46500,46500],
 ['yoga','B.Sc. Yoga',science,53900,49500,49500,49500],
 ['web','B.Sc. Web Technologies',computing,34600,30200,30200,30200],
 ['sound','Sound Engineering',['engineering','arts','skills'],321400,317000,317000],
 ['btech-ce','B.Tech. Computer Engineering',['engineering'],164900,160500],
 ['btech-ai','B.Tech. Computer Science & Engineering (AI & ML)',['engineering'],164900,160500],
 ['ba-llb','B.A. LL.B. (five-year integrated)',['law'],113400,108850,108850,108850],
 ['bba-llb','BBA LL.B. (Hons)',['law','business'],115900,108500,108100,108500],
 ['llb','LL.B. (three-year)',['law'],118400,112000,112000]
].map(([slug,program,streams,amount,second,third,fourth],i)=>({
 id:'hsnc-mumbai-2026-'+slug,institution:'HSNC University, Mumbai (campus varies by programme)',state:'Maharashtra',country:'India',program,streams,year:cycle,route:'University merit or course-specific entrance · confirm campus and seat category',requirements:[],source:hsnc+'#page='+(i<19?1:2),amount,kind:'Official first-year academic fee schedule (university/campus confirmation required)',
 components:{firstYearAcademic:amount,secondYearAcademic:second,...(third===undefined?{}:{thirdYearAcademic:third}),...(fourth===undefined?{}:{fourthYearAcademic:fourth})},
 additionalSources:[{url:'https://hsncu.edu.in/admission/',label:'Official campus and programme list, application, merit lists and contact'}],
 note:'This is the university-wide schedule, not a specific campus location. Choose the campus and verify the institution’s required subject combination, merit or entrance route, and reservation rules. Unlisted later-year fees are unknown, not free. Hostel, meals, commute, textbooks and personal equipment are not included. '+(/llb/.test(slug)?'Verify the current law admission and professional recognition requirements. The first four years are listed where available; no fifth-year amount is stated.':'')
}));
export const METRO_ADMISSIONS=Object.freeze([...kncRows,...dscRows,...aloysiusRows,...hsncRows]);
