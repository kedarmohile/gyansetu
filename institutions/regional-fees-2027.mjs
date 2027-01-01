// Official published fee observations, reviewed 2027-01-01.
// Historical observations are not current offers or selection cutoffs.
const arts=['arts'], sciences=['sciences'], business=['business'], cs=['engineering','sciences'];
const cycle='2026–27 historical fee schedule; verify next intake';
const living='Accommodation, meals, commute, books and personal expenses are not included unless explicitly itemized by the source.';
const duPortal={url:'https://admission.uod.ac.in/',label:'Official DU admissions portal and current CUET/CSAS rules'};
const mk=(institution,state,source,route,kind,notes,additionalSources=[])=>({
 institution,state,country:'India',source,route,kind,year:cycle,requirements:[],note:notes+' '+living,additionalSources
});
const group=(base,prefix,items)=>items.map(([slug,program,streams,amount])=>({
 ...base,id:prefix+'-'+slug,program,streams,amount,components:{firstYearAcademic:amount}
}));
const drc=group(mk('Daulat Ram College, Delhi','Delhi','https://www.dr.du.ac.in/sites/default/files/2026-07/information%20bulletin%2026-27%20drc%20Final%29.pdf#page=17','CUET-UG and DU CSAS · women’s college','Official 2026–27 annual college fee, standard category schedule',
 'The bulletin lists separate PwD fees and additional charges for foreign students. Check examination fees for the elective/practical combination, caution deposit and current admission requirements. No selection cutoff is inferred.',
 [duPortal,{url:'https://www.dr.du.ac.in/hi/node/43',label:'Official college office contacts'}]),'drc-delhi-2026',[
 ['ba-maths-econ','B.A. Programme (Mathematics + Economics)',['arts','business'],35900],
 ['ba-history-politics','B.A. Programme (History + Political Science)',arts,33400],
 ['ba-community-music','B.A. Programme (Community Science + Music)',arts,34400],
 ['ba-commerce-community','B.A. Programme (Commerce + Community Science)',['arts','business'],34400],
 ['ba-philosophy-psych','B.A. Programme (Philosophy + Psychology)',arts,36400],
 ['ba-pe-hindi','B.A. Programme (Physical Education + Hindi)',arts,33900],
 ['history','B.A. (Hons) History',arts,33400],['maths','B.Sc. (Hons) Mathematics',sciences,35900],
 ['music','B.A. (Hons) Music',arts,34400],['philosophy','B.A. (Hons) Philosophy',arts,33400],
 ['physics','B.Sc. (Hons) Physics',sciences,38400],['politics','B.A. (Hons) Political Science',arts,33400],
 ['psychology','B.A. (Hons) Psychology',arts,36400],['sanskrit','B.A. (Hons) Sanskrit',arts,33400],
 ['zoology','B.Sc. (Hons) Zoology',sciences,38400],['bcom','B.Com. Programme',business,35900],
 ['life','B.Sc. Life Sciences',sciences,35900]
]);
const ddu=group(mk('Deen Dayal Upadhyaya College, Delhi','Delhi','https://ddu-college.du.ac.in/website-data/notices/notice_20261112_060429.pdf#page=1','CUET-UG and DU CSAS','Official first-year 2026–27 academic fees including university fee',
 'Examination fees are excluded. Published PwBD and orphan concessions are separate and not assumed. Confirm the updated CUET subjects and CSAS preferences for the next intake.',
 [duPortal,{url:'https://dducollegedu.ac.in/',label:'Official college website and contacts'}]),'ddu-delhi-2026',[
 ['cs','B.Sc. (Hons) Computer Science',cs,53755],['botany','B.Sc. (Hons) Botany',sciences,37755],
 ['chemistry','B.Sc. (Hons) Chemistry',sciences,37755],['electronics','B.Sc. (Hons) Electronic Science',sciences,38755],
 ['physics','B.Sc. (Hons) Physics',sciences,37755],['zoology','B.Sc. (Hons) Zoology',sciences,37755],
 ['maths','B.Sc. (Hons) Mathematics',sciences,37755],['mathematical','B.Sc. Mathematical Science',sciences,37755],
 ['life','B.Sc. Life Science',sciences,37755],['physical-chem','B.Sc. Physical Science (Chemistry)',sciences,37755],
 ['physical-cs','B.Sc. Physical Science (Computer Science)',cs,37755],['bcom','B.Com. (Hons)',business,37755],
 ['ba','B.A. Programme',arts,37755],['english','B.A. (Hons) English',arts,38755],['bms','Bachelor of Management Studies',business,41755]
]);
const spBase=mk('Sir Parashurambhau College, Pune','Maharashtra','https://www.spcollegepune.ac.in/pdf/fees-structure-for-fy-ba--fy-bcom--fy-bsc--fy-bba--fy-bsc-computer-science--fy-b-1784817203609.pdf#page=1','College UG admission · Maharashtra Open fee route','Official first-year Maharashtra Open fee; non-Maharashtra fee separately itemized',
 'Budget value applies to the Maharashtra Open category and listed aided/unaided route, not all applicants. Other reservation categories and current selection criteria must be checked. The BBA row had no published numeric fee in the observed PDF and has not been imputed.',
 [{url:'https://www.spcollegepune.ac.in/admissions/ug-fee-structure',label:'Official UG fee notices'},{url:'https://www.spcollegepune.ac.in/contact',label:'College office and admissions contacts'}]);
const sp=[
 ['ba-aided','B.A. (aided)',arts,7700,9000],['ba-unaided','B.A. (unaided)',arts,23490,31740],
 ['bcom-aided','B.Com. (aided)',business,8000,9600],['bcom-unaided','B.Com. (unaided)',business,27890,38140],
 ['bsc-aided','B.Sc. (aided)',sciences,8410,9860],['bsc-unaided','B.Sc. (unaided)',sciences,35810,54760],
 ['cs','B.Sc. Computer Science',cs,52945,83845],['biotech','B.Sc. Biotechnology',sciences,61585,100335],
 ['micro','B.Sc. Microbiology',sciences,37460,56410],['civil','B.A. Civil Services',arts,56580,99080],
 ['ai','B.Sc. Artificial Intelligence and Machine Learning',cs,77085,131335],['cyber','B.Sc. Cybersecurity',cs,77085,131335],['data','B.Sc. Data Science',cs,72085,121335]
].map(([slug,program,streams,amount,nonMh])=>({...spBase,id:'sp-pune-2026-'+slug,program,streams,amount,components:{firstYearAcademic:amount,nonMaharashtraFirstYearAcademic:nonMh}}));
const jedheBase=mk('Appasaheb Jedhe Arts, Commerce & Science College, Pune','Maharashtra','https://www.jedhecollege.ac.in/Feesstructure.aspx','College admission · Indian Maharashtra board route','Official first-year Maharashtra fee; later years and outside-Maharashtra first year separately itemized',
 'Amounts in the comparison apply to students qualifying in Maharashtra. Published second- and third-year fees are for the same observed academic schedule, not guaranteed future-year charges. Check category concessions and current programme requirements.',
 [{url:'https://www.jedhecollege.ac.in/Contact.aspx',label:'Official college contacts'}]);
const jedhe=[
 ['ba-aided','B.A. (aided, Marathi)',arts,7410,5820,5600,8710],
 ['ba-unaided','B.A. (unaided, English)',arts,7410,5820,5600,8710],
 ['bcom-aided','B.Com. (aided)',business,8910,6470,6400,10510],
 ['bcom-unaided','B.Com. (unaided)',business,17610,15120,15000,27860],
 ['bcom-ca','B.Com. Computer Applications',['business','sciences'],39420,38100,38400,56820],
 ['bsc','B.Sc.',sciences,25690,24050,23830,32690],['cs','B.Sc. Computer Science',cs,38840,37000,36780,50240]
].map(([slug,program,streams,amount,second,third,outside])=>({...jedheBase,id:'jedhe-pune-2026-'+slug,program,streams,amount,components:{firstYearAcademic:amount,publishedSecondYearAcademic:second,publishedThirdYearAcademic:third,outsideMaharashtraFirstYearAcademic:outside}}));
const md=group(mk('M.D. Shah Mahila College, Mumbai','Maharashtra','https://www.mdshahmahilacollege.ac.in/userpanel/display_tab_content.aspx?ItemID=em&page=ii','College undergraduate admissions · women’s college','Official first-year college fees, 2026–27',
 'The published schedule lists an additional ₹300 for applicants from another state or board. These are academic year admission figures, not full-degree costs. Check the applicable category and current selection rules.',
 [{url:'https://www.mdshahmahilacollege.ac.in/',label:'Official college website and contacts'}]),'mdshah-mumbai-2026',[
 ['ba','B.A.',arts,9650],['bcom','B.Com.',business,10250],['ba-unaided','B.A. (unaided)',arts,16950],['bcom-unaided','B.Com. (unaided)',business,16950],
 ['bms','B.Com. Management Studies',business,26650],['it','B.Sc. Information Technology',cs,32600],['mass','B.A. Mass Communication',arts,24240],
 ['finance','B.Com. Accountancy and Finance',business,21750],['insurance','B.Com. Accountancy, Finance and Insurance',business,21750],
 ['travel','B.Com. Travel and Tourism',business,60500],['event','B.Com. Event Management',business,60500],['market','B.Com. Financial Markets',business,71000],
 ['animation','B.Sc. Animation and VFX',cs,71000],['ai','B.Sc. Computer Science (Artificial Intelligence)',cs,71000]
]);
const goaBase=mk('St. Xavier’s College, Mapusa','Goa','https://xavierscollegegoa.ac.in/wp-content/uploads/2026/04/FYSYTY-Fees-2026-27-sxc.pdf#page=1','College UG admission · regular programmes','Official first-year academic fee, standard schedule',
 'The published fee-waiver schedule is a distinct concession, not assumed in the comparison. Examination fees are extra; applicants of other boards should confirm provisional eligibility.',
 [{url:'https://xavierscollegegoa.ac.in/contact/',label:'Official college contacts'}]);
const goa=[
 ['ba','B.A.',arts,8010,5510],['psych','B.A. Psychology',arts,9010,5510],
 ['bsc','B.Sc. (Microbiology / Chemistry / Botany / Physics / Mathematics; shared schedule)',sciences,9550,5600],
 ['cs','B.Sc. Computer Science',cs,11380,4780],['electronics','B.Sc. Electronics',sciences,12200,5600],['bcom','B.Com.',business,8010,5510]
].map(([slug,program,streams,amount,waiver])=>({...goaBase,id:'xaviers-mapusa-2026-'+slug,program,streams,amount,components:{firstYearAcademic:amount,publishedFeeWaiverSchedule:waiver}}));
const ramaiahBase={
 ...mk('M.S. Ramaiah College of Arts, Science and Commerce, Bengaluru','Karnataka','https://msrcasc.edu.in/ug-landing-page','College undergraduate admission · Karnataka resident fee route','Official 2027 intake first-year Karnataka fee; non-Karnataka and later years separately itemized',
 'Karnataka fees used for the main comparison; non-Karnataka first-year fee is separately published. Later-year figures are the presently advertised schedule, not a guarantee. Application processing fee ₹1,200 is separate. Confirm documents, seat availability, recognition and programme-specific admission conditions.',
 [{url:'https://msrcasc.edu.in/contact',label:'Official admissions office and college contacts'}]),year:'2027 intake (published schedule)'
};
const ramaiah=[
 ['journalism','B.A. Journalism / Optional English / Psychology',arts,90000,120000,85000,85000,40,'',false],
 ['political','B.A. General English / Optional English / Political Science',arts,80000,110000,80000,80000,40,'The main catalogue lists Journalism / Optional English / Political Science, whereas the fee modal states General English / Optional English / Political Science. Confirm subject combination with admissions.',true],
 ['bcom','B.Com.',business,120000,140000,115000,115000,50,'Accountancy is a stated subject condition.',true],
 ['acca','B.Com. ACCA',business,160000,180000,120000,120000,50,'Accountancy is required; ACCA professional fees are separately payable in GBP and excluded.',true],
 ['bca','B.C.A.',cs,145000,175000,140000,140000,50,'',false],
 ['bba','B.B.A.',business,145000,175000,140000,140000,50,'',false],
 ['business-analytics','B.B.A. Business Analytics',business,185000,215000,145000,145000,50,'Accountancy is a stated subject condition.',true],
 ['electronics','B.Sc. Electronics / Mathematics / Computer Science',cs,105000,135000,100000,100000,40,'Science with Mathematics or Computer Science is required. The fee modal typesets later-year ₹100,000 as 1,00000; confirm amount.',true],
 ['genetics','B.Sc. Genetics / Microbiology / Biochemistry',sciences,105000,135000,100000,100000,40,'Science with Biology is required. The fee modal typesets later-year ₹100,000 as 1,00000; confirm amount.',true],
 ['biotech','B.Sc. Biotechnology / Microbiology / Chemistry',sciences,105000,135000,105000,105000,40,'Biology is a stated subject condition.',true],
 ['food','B.Sc. Food Technology / Microbiology / Chemistry',sciences,105000,135000,105000,105000,40,'Biology is a stated subject condition.',true],
 ['bca-ai','B.C.A. AI and Machine Learning',cs,185000,215000,145000,145000,50,'',false],
 ['bcom-fintech','B.Com. Financial Technology',business,160000,180000,120000,120000,null,'The fee modal states both 50% plus Accountancy and 40% aggregate. Confirm the actual threshold; score filtering is not available for this programme.',true],
 ['bca-data','B.C.A. Data Science',cs,175000,205000,150000,150000,null,'Fee modal is present but has no link in the current main programme catalogue. Confirm that this programme is accepting applications; score filtering is not available until confirmed.',true]
].map(([slug,program,streams,amount,outside,second,third,min,conditions,partial])=>({...ramaiahBase,id:'ramaiah-asc-2027-'+slug,program,streams,amount,requirements:min===null?[]:[{exam:'board',min,...(partial?{partial:true}:{})}],note:ramaiahBase.note+' '+conditions,components:{firstYearAcademic:amount,nonKarnatakaFirstYearAcademic:outside,publishedSecondYearAcademic:second,publishedThirdYearAcademic:third,applicationProcessingFee:1200}}));

const jncSource="https://www.jyotinivas.org/fee-structure.php";
const jncApply="https://www.jyotinivas.org/apply-now.php";
const jncDegrees=[
 ["bvoc-banking", "B.Voc Banking & Finance", ["business", "skills"], "B.VOC – Banking & Finance", 102840, 115380, 125380, 142620, 162480],
 ["bcom-travel", "B.Com Travel Management", ["business", "hospitality"], "B.COM [TM]", 118030, 132130, 142130, 177330, 202210],
 ["bcom", "B.Com", ["business"], "B.COM", 128030, 142300, 152300, 188520, 213810],
 ["bcom-logistics", "B.Com Logistics & Supply Chain Management", ["business"], "B.COM [LSCM]", 124770, 138950, 148950, 184880, 210050],
 ["bcom-bda", "B.Com Business Data Analytics", ["business"], "B.COM [BDA]", 161590, 178550, 188550, 195160, 219000],
 ["bba", "BBA", ["business"], "BBA", 165190, 182950, 192950, 250310, 275900],
 ["ba-hecos", "BA History, Economics, Sociology", ["arts"], "History, Economics, Sociology (HECOS)", 78130, 95750, 105750, 124340, 151350],
 ["ba-hengs", "BA History, English Literature, Sociology", ["arts"], "History, English Literature, Sociology (HENGS)", 78140, 95760, 105760, 123910, 152030],
 ["ba-pecos", "BA Psychology, Economics, Sociology", ["arts"], "Psychology, Economics, Sociology (PECOS)", 79680, 97300, 107300, 125440, 152080],
 ["ba-pengs", "BA Psychology, English Literature, Sociology", ["arts"], "Psychology, English Literature, Sociology (PENGS)", 80530, 98150, 108150, 126710, 152750],
 ["ba-cep", "BA Communication English, English Literature, Psychology", ["arts"], "Communication English, English Literature, Psychology (CEP)", 120350, 137780, 147780, 161390, 194070],
 ["ba-pjce", "BA Psychology, Journalism, Communicative English", ["arts"], "Psychology, Journalism, Communicative English (PJCE)", 120350, 137780, 147780, 161390, 194070],
 ["ba-htj", "BA History, Travel & Tourism, Journalism", ["arts", "hospitality"], "History, Travel & Tourism, Journalism (HTJ)", 101960, 119420, 129420, 142810, 169540],
 ["ba-jeoe", "BA Journalism, Economics, English Literature", ["arts"], "Journalism, Economics, English Literature (JEOE)", 101960, 119420, 129420, 142810, 169540],
 ["ba-espa", "BA Economics, Sociology, Public Administration", ["arts"], "Economics, Sociology, Public Administration (ESPA)", 118460, 135890, 145890, 159320, 186120],
 ["ba-english", "BA English Literature (Single Major)", ["arts"], "B.A – English Literature (Single Major)", 101950, 119410, 129410, 142800, 169140],
 ["ba-visual", "BA Visual Communication (Single Major)", ["arts"], "B.A – Visual Communication (Single Major)", 120070, 137490, 147490, 161100, 193790],
 ["bvoc-vp", "B.Voc Visual Communication & Performing Arts", ["arts", "skills"], "B.VOC – VP (VISCOM)", 99240, 115490, 125490, 138990, 160440],
 ["bsc-pcm", "B.Sc Physics, Chemistry, Mathematics", ["sciences"], "Physics, Chemistry, Mathematics (PCM)", 76130, 96130, 106130, 126750, 152020],
 ["bsc-pme", "B.Sc Physics, Mathematics, Electronics", ["sciences"], "Physics, Mathematics, Electronics (PME)", 76130, 96130, 106130, 126750, 152020],
 ["bsc-pmcs", "B.Sc Physics, Mathematics, Computer Science", ["sciences", "engineering"], "Physics, Mathematics, Computer Science (PMCs)", 109600, 127180, 137180, 154060, 179720],
 ["bsc-mecs", "B.Sc Mathematics, Electronics, Computer Science", ["sciences", "engineering"], "Mathematics, Electronics, Computer Science (MECs)", 109600, 127180, 137180, 154060, 179720],
 ["bsc-pjcs", "B.Sc Psychology, Journalism, Computer Science", ["sciences", "arts", "engineering"], "Psychology, Journalism, Computer Science (PJCs)", 126370, 143800, 153800, 167320, 194770],
 ["bsc-psychology", "B.Sc Psychology (Single Major)", ["sciences", "arts"], "B.Sc – Psychology (Single Major)", 130710, 148160, 158160, 171630, 204470],
 ["bca", "BCA", ["sciences", "engineering"], "BCA", 178830, 196420, 206420, 291070, 313300],
 ["bca-ds", "BCA Data Science", ["sciences", "engineering"], "BCA – DS", 184480, 202070, 212070, 296720, 318950],
 ["bsc-cbz", "B.Sc Chemistry, Botany, Zoology", ["sciences"], "Chemistry, Botany, Zoology (CBZ)", 76130, 96130, 106130, 126750, 152020],
 ["bsc-bcz", "B.Sc Biotechnology, Chemistry, Zoology", ["sciences"], "Biotechnology, Chemistry, Zoology (BCZ)", 156780, 178980, 188980, 220700, 228200],
 ["bsc-bcb", "B.Sc Biotechnology, Chemistry, Botany", ["sciences"], "Biotechnology, Chemistry, Botany (BCB)", 156780, 178980, 188980, 220700, 228200],
 ["bsc-bcg", "B.Sc Biotechnology, Chemistry, Genetics", ["sciences"], "Biotechnology, Chemistry, Genetics (BCG)", 166380, 200600, 210600, 241920, 250080],
 ["bsc-bbg", "B.Sc Biotechnology, Biochemistry, Genetics", ["sciences"], "Biotechnology, Biochemistry, Genetics (BBG)", 166380, 200600, 210600, 241920, 250080],
 ["bsc-bzp", "B.Sc Botany, Zoology, Psychology", ["sciences"], "Botany, Zoolgy, Psychology (BZP)", 101210, 118120, 128120, 135160, 143200]
];
const jncPaths={"bvoc-banking": "bvocbf", "bcom-travel": "bcomtm", "bcom": "bcom", "bcom-logistics": "bcomlscm", "bcom-bda": "bcombda", "bba": "bba", "ba-hecos": "hecos", "ba-hengs": "hengs", "ba-pecos": "pecos", "ba-pengs": "pengs", "ba-cep": "cep", "ba-pjce": "pjce", "ba-htj": "htj", "ba-jeoe": "jeoe", "ba-espa": "espa", "ba-english": "el", "ba-visual": "vc", "bvoc-vp": "vp", "bsc-pcm": "pcm", "bsc-pme": "pme", "bsc-pmcs": "pmc", "bsc-mecs": "mec", "bsc-pjcs": "pjcs", "bsc-psychology": "py", "bca": "bca", "bca-ds": "bcads", "bsc-cbz": "cbz", "bsc-bcz": "bcz", "bsc-bcb": "bcb", "bsc-bcg": "bcg", "bsc-bbg": "bbg", "bsc-bzp": "bzp"};
const jncRules={
 bcom:['programme-bcom.php','Commerce with Business Studies and Accountancy or equivalent; official programme page lists 60% minimum. Verify board/category-specific conditions.'],
 bba:['programme-bba.php','Recognized XII / PU or equivalent; official programme page lists 60%, while the published prospectus specifies a higher outside-Karnataka cutoff. Confirm the applicable board/category before applying.'],
 bca:['programme-bca.php','Recognized XII / PU or equivalent including Computer Science or Mathematics; official programme page lists 60%. Verify applicable board/category conditions.'],
 'bca-ds':['programme-bcads.php','Recognized XII / PU or equivalent including Computer Science or Mathematics; official programme page lists 60%. Verify applicable board/category conditions.']
};
const jnc=jncDegrees.map(([slug,program,streams,sourceLabel,karnatakaPu,karnatakaOtherBoard,outsideKarnataka,nri,foreign])=>{
 const rule=jncRules[slug],components={firstYearAcademic:outsideKarnataka,karnatakaPuFirstYearAcademic:karnatakaPu,karnatakaOtherBoardFirstYearAcademic:karnatakaOtherBoard,nriFirstYearAcademic:nri,foreignFirstYearAcademic:foreign};
 const additionalSources=[{url:jncApply,label:'Official programme admissions, documents and application'},{url:'https://www.jyotinivas.org/degree-admission-in-bangalore-2026.php',label:'Official college and programme overview (2026)'}];
 additionalSources.push({url:'https://www.jyotinivas.org/programme-'+jncPaths[slug]+'.php',label:'Official programme-specific details and curriculum'});
 if(slug==='bba')additionalSources.push({url:'https://www.jyotinivas.org/style/pdf/prospectus26.pdf#page=14',label:'Published prospectus – compare board-specific scope before applying'});
 return {id:'jnc-bengaluru-2027-'+slug,institution:'Jyoti Nivas College Autonomous, Bengaluru',state:'Karnataka',country:'India',program,streams,year:'2027–28',source:jncSource,route:'Women’s undergraduate college · outside-Karnataka board fee route',kind:'Official first-year academic fee, outside-Karnataka board category; alternate board schedules separate',amount:outsideKarnataka,components,
  requirements:rule?[{exam:'board',min:60,partial:true,qualifier:rule[1]}]:[],
  note:'Women’s college. Main comparison uses the published outside-Karnataka board amount; Karnataka PU and other boards studying in Karnataka are separate alternatives, not charges to add. NRI/foreign rates are separate. Published fee table label: '+sourceLabel+'. Only first-year academic fees observed; later years, transport, hostel, meals, books and any optional language/professional-course charges are not included. '+(rule?rule[1]+' ':'No programme-specific numeric threshold verified; use official admissions to confirm the exact subject/board/category rules. ')+'The college may require entrance assessment or interview. Confirm applicable fee, admission and documents before paying.',additionalSources};
});

export const REGIONAL_FEE_ADMISSIONS=Object.freeze([...drc,...ddu,...sp,...jedhe,...md,...goa,...ramaiah,...jnc]);

