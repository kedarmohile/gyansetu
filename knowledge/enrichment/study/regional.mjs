// Original, curated public factual records. No applicant records, no scraped candidate lists.
// Historical evidence is deliberately not represented as current eligibility.
const L=(en,mr,hi)=>({en,mr,hi});
const reviewed='2026-12-21';
const su='https://www.unishivaji.ac.in/uploads/bcud/2025/Aug/College%20list%202025-26%20UPDATED%20%281%29.pdf';
const cap='https://fe2025.mahacet.org/2024/2024ENGG_CAP3_CutOff.pdf';
const src=(name,url,cycle)=>({name,url,cycle,reviewed});
const arts=page=>src('Shivaji University affiliation directory',su+'#page='+page,'2025–26');
const hist=page=>src('Maharashtra CET Cell CAP III cutoff',cap+'#page='+page,'2024–25');
const mpkv=src('MPKV constituent college directory','https://mpkv.ac.in/education/educonstituenclg','Directory reviewed 2026-12-21; intake cycle not stated');
const mpkvAff=src('MPKV affiliated college directory','https://www.mpkv.ac.in/Education/EduAffiletedClg','Directory reviewed 2026-12-21; intake cycle not stated');
export const REGIONS={
 all:L('All listed areas','सर्व परिसर','सभी क्षेत्र'),
 chandgad:L('Chandgad / Kowad / Karve','चंदगड / कोवाड / करवे','चंदगड / कोवाड / करवे'),
 gadhinglaj:L('Gadhinglaj / Nesari / Ajara','गडहिंग्लज / नेसरी / आजरा','गडहिंग्लज / नेसरी / आजरा'),
 kolhapur:L('Kolhapur district','कोल्हापूर जिल्हा','कोल्हापुर जिला'),
 karad:L('Karad / Satara','कराड / सातारा','कराड / सातारा'),
 belagavi:L('Belagavi (Karnataka)','बेळगाव (कर्नाटक)','बेलगावी (कर्नाटक)')
};
export const FIELDS={all:L('All courses','सर्व अभ्यासक्रम','सभी पाठ्यक्रम'),arts:L('Arts / Humanities','कला शाखा','कला'),commerce:L('Commerce / Business','वाणिज्य / व्यवसाय','वाणिज्य / व्यवसाय'),science:L('Science','विज्ञान','विज्ञान'),computing:L('Computer applications','संगणक अनुप्रयोग','कंप्यूटर अनुप्रयोग'),agriculture:L('Agriculture','कृषी','कृषि'),engineering:L('Engineering','अभियांत्रिकी','इंजीनियरिंग')};
const P=(name,field,level='ug')=>({name,field,level});
const BA=P('B.A.','arts'), BC=P('B.Com.','commerce'), BS=P('B.Sc.','science'), BCA=P('BCA','computing'), AG=P('B.Sc. (Hons) Agriculture','agriculture'), MSC=P('M.Sc. (Agriculture)','agriculture','pg'), HORT=P('M.Sc. (Horticulture)','agriculture','pg');
const E=name=>P(name,'engineering');
const c=(id,name,area,region,route,programs,evidence,phone=null)=>({id,name,area,region,state:region==='belagavi'?'KA':'MH',route,programs,evidence,phone,fees:null,hostel:null});
export const COLLEGES=[
 c('madkholkar','R. B. Madkholkar College','Chandgad','chandgad','university',[BA,BC,BS,P('M.Com. Accountancy','commerce','pg')],arts(17),'02320 224661'),
 c('kowad','Arts, Commerce & Science College','Kowad','chandgad','university',[BA,BC,BS,BCA],arts(17),'02320 235220'),
 c('karve','V. K. Chavan-Patil Arts, Commerce & Science College','Karve','chandgad','university',[BA,BC,BS],arts(20),'02320 233091'),
 c('nesari','Bhai Tukaram Kolekar Mahavidyalaya','Nesari','gadhinglaj','university',[BA,BC],arts(17),'02327 272591'),
 c('gadhinglaj-acs','Arts, Commerce & Science College (Saraswati Nagar)','Gadhinglaj','gadhinglaj','university',[BA,BC],arts(18),'02327 224405'),
 c('ajara','Ajara Mahavidyalaya','Ajara','gadhinglaj','university',[BA,BC,BS],arts(10)),
 c('uttur','Dr. J. P. Naik Mahavidyalaya','Uttur','gadhinglaj','university',[BA,BC],arts(20),'02323 254905'),
 c('rajaram','Rajaram College','Kolhapur','kolhapur','university',[BA,BS,BC,P('M.A.','arts','pg')],arts(2),'0231 2531989'),
 c('gokhale','Gopal Krishna Gokhale College','Kolhapur','kolhapur','university',[BA,BC,BS,BCA],arts(2),'0231 2642540'),
 c('agri-kolhapur','Rajarshee Chhatrapati Shahu Maharaj Government College of Agriculture','Kolhapur','kolhapur','agriculture',[AG,MSC,HORT],mpkv),
 c('agri-karad','Yashwantrao Chavan Government College of Agriculture','Karad','karad','agriculture',[AG],mpkv),
 c('agri-talsande','Dr. D. Y. Patil College of Agriculture','Talsande','kolhapur','agriculture',[AG],mpkvAff),
 c('sgm','Sant Gajanan Maharaj College of Engineering','Gadhinglaj','gadhinglaj','mh-engineering',[E('Civil Engineering'),E('Computer Science and Engineering'),E('Electrical Engineering')],hist(1343)),
 c('gcek','Government College of Engineering','Kolhapur','kolhapur','mh-engineering',[E('Computer Science and Engineering')],hist(889)),
 c('bvcoek','Bharati Vidyapeeth College of Engineering','Kolhapur','kolhapur','mh-engineering',[E('Computer Science and Engineering')],hist(1087)),
 c('aitm','Angadi Institute of Technology and Management','Belagavi','belagavi','ka-engineering',[E('Artificial Intelligence and Data Science'),E('Civil Engineering'),E('Computer Science and Engineering'),E('Electronics and Communication Engineering'),E('Electrical and Electronics Engineering'),E('Mechanical Engineering'),E('Robotics and Automation Engineering')],src('Institution undergraduate program directory','https://aitmbgm.ac.in/bachelor-of-engineering/','Directory reviewed 2026-12-21; intake cycle not stated')),
 c('git','KLS Gogte Institute of Technology','Belagavi','belagavi','ka-engineering',[E('Aeronautical Engineering'),E('Civil Engineering'),E('Computer Science and Engineering'),E('Computer Science (AI/ML)'),E('Electronics and Communication Engineering'),E('Electrical and Electronics Engineering'),E('Mechanical Engineering')],src('Institution admissions notice','https://2025.git.edu/enquiries-for-admissions-for-the-academic-year-2026-27-is-open-contact-registrar-kls-git-belagavi-91-9845371554/','2026–27'))
];
// Only Stage I published seat rows. No student-level allotment data. Historical reference only.
const cutoff=(college,program,choiceCode,seat,rank,percentile,page)=>({college,program,choiceCode,seat,rank,percentile,metric:'Merit percentile',year:'2024–25',round:'CAP III',stage:'I',scope:'MH seats, seat type as published',evidence:hist(page)});
const CS='Computer Science and Engineering',EE='Electrical Engineering',CE='Civil Engineering';
export const CUTOFFS=[
 cutoff('sgm',CE,'0680319110','GOPENH',153363,27.8154230,1343),
 cutoff('sgm',CE,'0680319110','LOPENH',131065,44.3676458,1343),
 cutoff('sgm',CS,'0680324210','GOPENO',91969,65.5509182,1343),
 cutoff('sgm',CS,'0680324210','GSEBCH',85845,68.2901694,1343),
 cutoff('sgm',EE,'0680329310','GOPENH',106747,58.1158577,1344),
 cutoff('sgm',EE,'0680329310','LOPENH',118234,52.0276576,1344),
 ...[['GOPENH',29025,90.2921536],['GSCH',59552,79.1872032],['GOBCH',42568,85.4082122],['LOPENH',34170,88.5013511],['GOPENO',19456,93.5225248],['EWS',23337,92.2405432]].map(([s,r,p])=>cutoff('gcek',CS,'0603624210',s,r,p,889)),
 ...[['GOPENH',51937,82.0158422],['GSCH',89207,66.8505265],['GOBCH',71249,74.5088207],['LOPENH',61145,78.5613347]].map(([s,r,p])=>cutoff('bvcoek',CS,'0628824210',s,r,p,1087))
];
export const ROUTES={
 university:{label:L('College / university admission','महाविद्यालय / विद्यापीठ प्रवेश','कॉलेज / विश्वविद्यालय प्रवेश'),action:L('Call the admissions office. Ask about your chosen subject, 12th-stream eligibility, application dates, total annual fees, travel and scholarships.','प्रवेश कार्यालयाशी संपर्क करा. विषय, बारावीची पात्रता, अर्जाच्या तारखा, वार्षिक शुल्क, प्रवास व शिष्यवृत्ती विचारा.','प्रवेश कार्यालय से पूछें: चुना विषय, 12वीं की पात्रता, आवेदन की तिथि, वार्षिक शुल्क, यात्रा और छात्रवृत्ति।'),url:'https://www.unishivaji.ac.in/'},
 agriculture:{label:L('Maharashtra agriculture admission','महाराष्ट्र कृषी प्रवेश','महाराष्ट्र कृषि प्रवेश'),action:L('Open the current agriculture admission notice. Check your science subjects and entrance requirements; then look up the college in the current seat matrix.','चालू कृषी प्रवेश सूचना उघडा. विज्ञान विषय व प्रवेश परीक्षेची अट तपासा; नंतर सध्याच्या जागांच्या यादीत महाविद्यालय शोधा.','वर्तमान कृषि प्रवेश सूचना खोलें। विज्ञान विषय और प्रवेश परीक्षा की शर्त जाँचें; फिर वर्तमान सीट सूची में कॉलेज देखें।'),url:'https://cetcell.mahacet.org/'},
 'mh-engineering':{label:L('Maharashtra engineering CAP','महाराष्ट्र अभियांत्रिकी CAP','महाराष्ट्र इंजीनियरिंग CAP'),action:L('Check the current CET Cell notice, subject eligibility and the exact institute/branch/seat code for your category and round. Treat old percentiles as context only.','चालू CET Cell सूचना, विषय पात्रता, संस्था/शाखा/जागेचा कोड आणि फेरी तपासा. जुने पर्सेंटाइल फक्त संदर्भासाठी आहेत.','वर्तमान CET Cell सूचना, विषय पात्रता, संस्थान/शाखा/सीट कोड और राउंड जाँचें। पुराने पर्सेंटाइल केवल संदर्भ हैं।'),url:'https://cetcell.mahacet.org/'},
 'ka-engineering':{label:L('Karnataka admission — separate rules','कर्नाटक प्रवेश — वेगळे नियम','कर्नाटक प्रवेश — अलग नियम'),action:L('Ask the institution and Karnataka Examinations Authority about applicable eligibility, domicile, entrance examination, quota and fee route before applying. Maharashtra CAP does not establish eligibility here.','अर्जापूर्वी संस्था आणि कर्नाटक परीक्षा प्राधिकरणाकडे पात्रता, अधिवास, प्रवेश परीक्षा, कोटा व शुल्क तपासा. महाराष्ट्र CAP इथे पात्रता ठरवत नाही.','आवेदन से पहले संस्था और कर्नाटक परीक्षा प्राधिकरण से पात्रता, निवास, परीक्षा, कोटा और फीस की पुष्टि करें। महाराष्ट्र CAP यहाँ पात्रता तय नहीं करता।'),url:'https://cetonline.karnataka.gov.in/kea/'}
};
export function findColleges({region='all',field='all',level='all'}={}){
 return COLLEGES.filter(c=>(region==='all'||c.region===region||(region==='kolhapur'&&['chandgad','gadhinglaj'].includes(c.region)))&&c.programs.some(p=>(field==='all'||p.field===field)&&(level==='all'||p.level===level)));
}
// A starting filter only, never an admission-screening decision.
export function regionalPrefill(answers={}) {
 const interests={agri:'agriculture',eng:'engineering',biz:'commerce',arts:'arts'};
 return {region:'all',field:interests[answers.interest]||'all',level:answers.level==='xii'?'ug':'all'};
}
export const cutoffsFor=(id,program=null)=>CUTOFFS.filter(c=>c.college===id&&(!program||c.program===program));
export const LEVELS={all:L('All levels','सर्व स्तर','सभी स्तर'),ug:L('After 12th / undergraduate','बारावीनंतर / पदवी','12वीं के बाद / स्नातक'),pg:L('After degree / postgraduate','पदवीनंतर / पदव्युत्तर','स्नातक के बाद / स्नातकोत्तर')};
export const REGIONAL_UI={
 title:L('Regional colleges & admission evidence','परिसरातील महाविद्यालये व प्रवेश माहिती','क्षेत्रीय कॉलेज और प्रवेश जानकारी'),
 intro:L('Explore a verified seed list near Chandgad. Select an area and course; then open one college to see its listed programs and the next action. This is not a complete directory.','चंदगड परिसरातील तपासलेली प्राथमिक यादी पहा. परिसर व अभ्यासक्रम निवडा; पुढे एक महाविद्यालय उघडा. ही संपूर्ण यादी नाही.','चंदगड के आसपास की सत्यापित प्रारंभिक सूची देखें। क्षेत्र और पाठ्यक्रम चुनें, फिर एक कॉलेज खोलें। यह पूरी सूची नहीं है।'),
 region:L('Choose area','परिसर निवडा','क्षेत्र चुनें'),field:L('Choose course interest','आवडीचे क्षेत्र निवडा','पाठ्यक्रम चुनें'),level:L('Study level','शिक्षणाचा स्तर','शिक्षा का स्तर'),
 choose:L('Select a college to see details','माहितीसाठी महाविद्यालय निवडा','विवरण के लिए कॉलेज चुनें'),
 evidence:L('Source period / review date','संदर्भ कालावधी / तपासणी दिनांक','स्रोत अवधि / समीक्षा तिथि'),
 old:L('Listed courses are from the dated source, not a promise of current admission, approval or seats.','अभ्यासक्रम संदर्भातील आहेत; चालू प्रवेश, मान्यता किंवा जागांची हमी नाही.','पाठ्यक्रम स्रोत के समय के हैं; वर्तमान प्रवेश, मान्यता या सीट की गारंटी नहीं।'),
 unknown:L('Current fees, hostel availability and current cutoff: not verified. Confirm directly before paying or applying.','सध्याचे शुल्क, वसतिगृह व चालू कटऑफ तपासलेले नाहीत. पैसे भरण्याआधी किंवा अर्जाआधी खात्री करा.','वर्तमान फीस, छात्रावास और कटऑफ सत्यापित नहीं। भुगतान या आवेदन से पहले पुष्टि करें।'),
 no:L('No matching record in this seed. This does not mean there are no colleges or options. Open the guidance or official directory.','या प्राथमिक यादीत जुळणारी नोंद नाही. याचा अर्थ पर्याय नाहीत असा नाही. अधिकृत यादी पहा.','इस प्रारंभिक सूची में रिकॉर्ड नहीं है। इसका अर्थ विकल्प नहीं हैं ऐसा नहीं; आधिकारिक सूची देखें।'),
 back:L('Choose another college','दुसरे महाविद्यालय निवडा','दूसरा कॉलेज चुनें'),
 courses:L('Listed courses','नोंदवलेले अभ्यासक्रम','सूचीबद्ध पाठ्यक्रम'),
 cutoff:L('Historical entrance cutoffs','पूर्वीचे प्रवेश कटऑफ','पिछले प्रवेश कटऑफ'),
 cutoffNote:L('2024–25 CAP III, Stage I. Merit percentile and state merit number, not your 12th percentage. Seat codes differ by category and home university. These are not admission predictions; verify current seat matrix and official legend.','२०२४–२५ CAP III, Stage I. मेरिट पर्सेंटाइल व राज्य मेरिट क्रमांक; बारावीची टक्केवारी नव्हे. प्रवर्ग आणि होम युनिव्हर्सिटीनुसार कोड वेगळे असतात. हा प्रवेशाचा अंदाज नाही; चालू जागांची यादी व अधिकृत संकेत पहा.','2024–25 CAP III, Stage I। मेरिट पर्सेंटाइल और राज्य मेरिट क्रमांक, 12वीं का प्रतिशत नहीं। सीट कोड श्रेणी और होम यूनिवर्सिटी से बदलते हैं। यह प्रवेश का अनुमान नहीं; वर्तमान सीट सूची और आधिकारिक संकेत देखें।'),
 noCut:L('No verified historical cutoff in this seed for this college. See the official admission route.','या महाविद्यालयाचा जुना कटऑफ या यादीत तपासलेला नाही. अधिकृत प्रवेश मार्ग पहा.','इस कॉलेज का पुराना कटऑफ इस सूची में सत्यापित नहीं है। आधिकारिक प्रवेश मार्ग देखें।'),
 reveal:L('Show historical cutoff records','जुने कटऑफ पहा','पुराने कटऑफ देखें'),
 percentile:L('merit percentile','मेरिट पर्सेंटाइल','मेरिट पर्सेंटाइल'),
 merit:L('State merit number','राज्य मेरिट क्रमांक','राज्य मेरिट क्रमांक'),
 code:L('Choice code','पर्याय कोड','विकल्प कोड'),
 next:L('Your next action','आता काय करावे','अब क्या करें'),
 source:L('Open official source','अधिकृत संदर्भ उघडा','आधिकारिक स्रोत खोलें'),
 phone:L('Admissions contact listed in source (verify)','संदर्भातील संपर्क (खात्री करा)','स्रोत में संपर्क (पुष्टि करें)'),
 privacy:L('Selections stay in this browser session. No student data is sent or stored.','निवड फक्त या ब्राउझर सत्रापुरती; विद्यार्थी माहिती पाठवली किंवा साठवली जात नाही.','चयन इसी ब्राउज़र सत्र में है; विद्यार्थी की जानकारी भेजी या सहेजी नहीं जाती।')
};
