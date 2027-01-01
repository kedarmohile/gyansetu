import {CAREER_JAN_SPECIALTY_2027} from './career-jan-specialty-2027.mjs?v=20270101-specialty1';
import {CAREER_JAN_ADMISSION_ACTIONS_2027} from './career-jan-admission-actions-2027.mjs?v=20270101-admit1';
import {CAREER_JAN_SUCCESS_STORIES_2027} from './career-jan-success-stories-2027.mjs?v=20270101-stories1';
import {CAREER_JAN_QUALIFICATIONS_2027} from './career-jan-qualifications-2027.mjs?v=20270101-qual1';
import {CAREER_JAN_FIELDWORK_2027} from './career-jan-fieldwork-2027.mjs?v=20270101-field1';
import {CAREER_JAN_OPPORTUNITIES_2027} from './career-jan-opportunities-2027.mjs?v=20270101-jan1';
import {CAREER_PRACTICAL_FEES_2027} from './career-practical-fees-2027.mjs?v=20270101-practical3';
import {CAREER_EXAM_RESOURCES_2027} from './career-exam-resources-2027.mjs?v=20270101-exams2';
import {CAREER_ACTION_EVIDENCE_2027} from './career-action-evidence-2027.mjs?v=20270101-actions1';
import {CAREER_PROGRESSION_EVIDENCE_2027} from './career-progression-evidence-2027.mjs?v=20261231-progression2';
import {CAREER_AFFORDABILITY_PROVIDERS_2027} from './career-affordability-providers-2027.mjs?v=20261231-providers1';
import {CAREER_OPPORTUNITIES_2026} from './career-opportunities-2026.mjs?v=20261231-opportunities1';
import {CAREER_FIRST_JOB_2026} from './career-first-job-2026.mjs?v=20261231-firstjob1';
import {CAREER_OUTCOMES_2026} from './career-outcomes-2026.mjs?v=20261231-outcomes1';
import {CAREER_PRACTICE_AFFORDABILITY_2026} from './career-practice-affordability-2026.mjs?v=20261231-affordability1';
import {CAREER_PRACTICE_ADMISSIONS_2026} from './career-practice-admissions-2026.mjs?v=20261228-career4';
import {CAREER_PRACTICE_ADVANCED_2026} from './career-practice-advanced-2026.mjs?v=20261228-career3';
import {CAREER_PRACTICE_NEXT_2026} from './career-practice-next-2026.mjs?v=20261228-career2';
import {PRACTICAL_PROGRESSION_2026} from './practical-progression-2026.mjs?v=20261228-progression1';
// Route-specific, independently sourced additions. Amounts and counts are historical
// unless explicitly stated; never treat a past selection or award as a guarantee.
const loc=(en,mr,hi)=>({en,mr,hi});
const card=(kind,title,body,url)=>({kind,title,body,url});
const barti='https://www.barti.in/assets/noticeBoard/475-1796189509.pdf';
const pragati=card('scheme',
loc('AICTE Pragati: technical degree or diploma grant','AICTE प्रगती: तांत्रिक पदवी किंवा पदविका अनुदान','AICTE प्रगति: तकनीकी डिग्री या डिप्लोमा अनुदान'),
loc('Maharashtra DTE’s September 2025 guidance lists ₹50,000 per study year for eligible girls in AICTE-approved technical degrees/diplomas, with combined family income up to ₹8 lakh. Confirm the current NSP fresh/renewal deadline, merit and admission-year rules; ask the college scholarship cell to verify your application. Budget fees and a computer without assuming approval.',
'महाराष्ट्र DTE च्या सप्टेंबर २०२५ मार्गदर्शनानुसार AICTE मान्यताप्राप्त तांत्रिक पदवी/पदविकेतील पात्र मुलींना दर शैक्षणिक वर्षी ₹५०,०००; एकत्रित कौटुंबिक उत्पन्न ₹८ लाखांपर्यंत. NSP वरील नवा/नूतनीकरण अर्ज, गुणवत्ता व प्रवेशवर्षाच्या अटी तपासा; महाविद्यालयीन शिष्यवृत्ती विभागाकडून अर्ज पडताळून घ्या. मंजुरी गृहीत न धरता शुल्क व संगणकाचा खर्च ठरवा.',
'महाराष्ट्र DTE के सितंबर 2025 मार्गदर्शन में AICTE मान्य तकनीकी डिग्री/डिप्लोमा की पात्र छात्राओं के लिए ₹50,000 प्रति शैक्षणिक वर्ष, संयुक्त पारिवारिक आय ₹8 लाख तक है। NSP पर नया/नवीनीकरण आवेदन, मेरिट और प्रवेश-वर्ष की शर्तें जाँचें; कॉलेज के छात्रवृत्ति विभाग से आवेदन सत्यापित कराएँ। स्वीकृति मानकर शुल्क या कंप्यूटर का बजट न बनाएँ.'),
'https://dte.maharashtra.gov.in/pragati-scholarship-scheme/');
const saksham=card('scheme',
loc('AICTE Saksham: accessibility and technical study support','AICTE सक्षम: दिव्यांग विद्यार्थ्यांना तांत्रिक शिक्षण मदत','AICTE सक्षम: दिव्यांग विद्यार्थियों को तकनीकी शिक्षा सहायता'),
loc('DTE Maharashtra’s September 2025 guidance describes AICTE-approved technical diploma/degree support for eligible students with disability of at least 40% and family income up to ₹8 lakh. Collect disability and income evidence, confirm the approved course, and ask the scholarship office about NSP verification and accessible laboratory arrangements. Check current terms before counting an award.',
'महाराष्ट्र DTE च्या सप्टेंबर २०२५ मार्गदर्शनात AICTE मान्य तांत्रिक पदवी/पदविकेसाठी किमान ४०% दिव्यांगत्व आणि ₹८ लाखांपर्यंत कौटुंबिक उत्पन्न असलेल्या पात्र विद्यार्थ्यांना मदत नमूद आहे. दिव्यांगत्व व उत्पन्नाचे पुरावे, मान्य अभ्यासक्रम तपासा; शिष्यवृत्ती कार्यालयात NSP पडताळणी आणि सुलभ प्रयोगशाळेची चौकशी करा. मंजुरीपूर्वी रक्कम गृहीत धरू नका.',
'महाराष्ट्र DTE के सितंबर 2025 मार्गदर्शन में AICTE मान्य तकनीकी डिग्री/डिप्लोमा हेतु कम से कम 40% दिव्यांगता और ₹8 लाख तक पारिवारिक आय वाले पात्र विद्यार्थियों को सहायता बताई गई है। प्रमाणपत्र जुटाएँ, मान्य पाठ्यक्रम जाँचें और छात्रवृत्ति कार्यालय से NSP सत्यापन तथा सुलभ लैब की व्यवस्था पूछें। मंजूरी से पहले राशि न मानें.'),
'https://dte.maharashtra.gov.in/saksham-scholarship-scheme/');
const inspire=card('scheme',
loc('INSPIRE-SHE: basic and natural science route','INSPIRE-SHE: मूलभूत व नैसर्गिक विज्ञान मार्ग','INSPIRE-SHE: मूल और प्राकृतिक विज्ञान मार्ग'),
loc('The 2025 cohort FAQ lists 12,000 awards of ₹60,000 for eligible science undergraduates/integrated students; accepted merit routes include top 1% of Class XII boards or specified top-10,000 JEE/NEET ranks while studying an eligible basic science degree. Check the latest cohort call and subject list, obtain your institute endorsement and retain marks/rank evidence. Do not assume a BTech or professional degree qualifies.',
'२०२५ गटाच्या FAQ मध्ये पात्र मूलभूत विज्ञान पदवी/एकात्मिक अभ्यासक्रमांसाठी ₹६०,००० ची १२,००० शिष्यवृत्ती नमूद आहे. पात्र विज्ञान अभ्यासक्रमासोबत बारावी मंडळातील सर्वोच्च १% किंवा नमूद JEE/NEET पहिल्या १०,००० क्रमांकांचा मार्ग आहे. नवीन जाहिरात व विषयसूची, संस्थेचे प्रमाणपत्र आणि गुण/क्रमांक पुरावे तपासा. BTech किंवा व्यावसायिक पदवी आपोआप पात्र नाही.',
'2025 बैच FAQ में पात्र मूल विज्ञान स्नातक/एकीकृत पाठ्यक्रमों हेतु ₹60,000 की 12,000 छात्रवृत्तियाँ बताई गई हैं। पात्र विज्ञान पाठ्यक्रम के साथ बारहवीं बोर्ड के शीर्ष 1% या निर्दिष्ट JEE/NEET शीर्ष 10,000 रैंक के रास्ते हैं। नया बैच, विषय सूची, संस्थान का अनुमोदन और अंक/रैंक प्रमाण जाँचें। BTech या पेशेवर डिग्री स्वतः पात्र नहीं.'),
'https://www.online-inspire.gov.in/Content/guidelines2025.pdf#page=1');
const upsc=card('scheme',
loc('BARTI UPSC: 2025–26 funded preparation example','बार्टी UPSC: २०२५–२६ अर्थसहाय्यित तयारी उदाहरण','BARTI UPSC: 2025–26 वित्तपोषित तैयारी उदाहरण'),
loc('BARTI serves eligible Maharashtra Scheduled Caste candidates. Its 2025–26 UPSC training statement lists 235 Maharashtra-based trainees and ₹23,000 monthly stipend plus ₹18,000 incidental assistance; selection is conditional. Search the next official BARTI intake, prepare caste, domicile and degree evidence and compare rent/food with the sanctioned amount. Do not pay a coaching centre assuming reimbursement.',
'महाराष्ट्रातील पात्र अनुसूचित जातींच्या उमेदवारांसाठी बार्टीच्या २०२५–२६ UPSC प्रशिक्षण नोंदीत राज्यातील २३५ प्रशिक्षणार्थी, दरमहा ₹२३,००० विद्यावेतन व ₹१८,००० आनुषंगिक मदत नमूद आहे; निवड अटींवर आहे. पुढील अधिकृत प्रवेश जाहिरात, जात, अधिवास व पदवी पुरावे तयार करा; मंजूर रक्कम व राहणे-जेवण खर्च तुलना करा. परतावा गृहीत धरून कोचिंग शुल्क भरू नका.',
'महाराष्ट्र के पात्र अनुसूचित जाति उम्मीदवारों के लिए BARTI के 2025–26 UPSC प्रशिक्षण विवरण में राज्य के 235 प्रशिक्षार्थी, ₹23,000 मासिक वजीफा और ₹18,000 अन्य सहायता दर्ज है; चयन सशर्त है। अगली आधिकारिक भर्ती सूचना देखें, जाति, अधिवास व डिग्री प्रमाण तैयार करें; स्वीकृत राशि और रहने-खाने की लागत तुलना करें। प्रतिपूर्ति मानकर कोचिंग शुल्क न दें.'),
barti+'#page=1');
const mpsc=card('scheme',
loc('BARTI MPSC State Service: 2025–26 coaching aid','बार्टी MPSC राज्यसेवा: २०२५–२६ प्रशिक्षण मदत','BARTI MPSC राज्य सेवा: 2025–26 कोचिंग सहायता'),
loc('For eligible Maharashtra Scheduled Caste candidates, BARTI’s 2025–26 State Service training statement lists ₹20,000 monthly stipend and ₹12,000 incidental assistance. Group B/C has separate terms. Check the new notification and test-selection process; keep caste, domicile, degree and MPSC eligibility records. Historic support is neither a current open application nor job selection.',
'महाराष्ट्रातील पात्र अनुसूचित जातींच्या उमेदवारांसाठी बार्टी २०२५–२६ राज्यसेवा प्रशिक्षण नोंदीत दरमहा ₹२०,००० विद्यावेतन व ₹१२,००० आनुषंगिक मदत नमूद आहे. गट ब/क अटी वेगळ्या. नवीन जाहिरात व निवड परीक्षा तपासा; जात, अधिवास, पदवी आणि MPSC पात्रतेचे पुरावे ठेवा. जुनी मदत म्हणजे चालू अर्ज किंवा नोकरीची निवड नाही.',
'महाराष्ट्र के पात्र अनुसूचित जाति उम्मीदवारों हेतु BARTI 2025–26 राज्य सेवा प्रशिक्षण विवरण में ₹20,000 मासिक वजीफा और ₹12,000 अन्य सहायता दर्ज है। समूह B/C की शर्तें अलग हैं। नई सूचना और चयन परीक्षा देखें; जाति, अधिवास, डिग्री और MPSC पात्रता के प्रमाण रखें। पुरानी सहायता वर्तमान आवेदन या नौकरी चयन नहीं है.'),
barti+'#page=1');
const sscCoaching=card('scheme',
loc('BARTI SSC: 2025–26 exam preparation assistance','बार्टी SSC: २०२५–२६ परीक्षा तयारी मदत','BARTI SSC: 2025–26 परीक्षा तैयारी सहायता'),
loc('BARTI’s 2025–26 SSC pre-training report records 96 trainees and ₹10,000 monthly stipend plus ₹12,000 incidental assistance for the programme. Eligible Maharashtra Scheduled Caste candidates should check the next intake and matching SSC examination; prepare certificates and confirm attendance rules before relying on aid. Training does not mean recruitment.',
'बार्टीच्या २०२५–२६ SSC पूर्वप्रशिक्षण अहवालात ९६ प्रशिक्षणार्थी, दरमहा ₹१०,००० विद्यावेतन व ₹१२,००० आनुषंगिक मदत नोंदली आहे. महाराष्ट्रातील पात्र अनुसूचित जाती उमेदवारांनी पुढील प्रवेश व संबंधित SSC परीक्षा तपासावी; प्रमाणपत्रे आणि उपस्थिती अटी निश्चित कराव्यात. प्रशिक्षण म्हणजे भरती नाही.',
'BARTI की 2025–26 SSC पूर्व-प्रशिक्षण रिपोर्ट में 96 प्रशिक्षार्थी, ₹10,000 मासिक वजीफा और ₹12,000 अन्य सहायता दर्ज हैं। महाराष्ट्र के पात्र अनुसूचित जाति उम्मीदवार अगला प्रवेश और संबंधित SSC परीक्षा जाँचें; प्रमाणपत्र तथा उपस्थिति नियम सुनिश्चित करें। प्रशिक्षण भर्ती नहीं है.'),
barti);
const bankCoaching=card('scheme',
loc('BARTI banking exam coaching: 2025–26 example','बार्टी बँक परीक्षा प्रशिक्षण: २०२५–२६ उदाहरण','BARTI बैंक परीक्षा कोचिंग: 2025–26 उदाहरण'),
loc('BARTI’s 2025–26 IBPS/Bank/LIC training statement lists 1,487 trainees, ₹6,000 monthly stipend and ₹12,000 one-time books/material support. Eligible Maharashtra Scheduled Caste candidates should confirm the next intake, approved provider and relevant exam before paying for coaching. The trainee count is not a count of bank jobs.',
'बार्टीच्या २०२५–२६ IBPS/बँक/LIC प्रशिक्षण नोंदीत १,४८७ प्रशिक्षणार्थी, दरमहा ₹६,००० विद्यावेतन आणि पुस्तके/साहित्यासाठी एकदा ₹१२,००० सहाय्य नमूद आहे. महाराष्ट्रातील पात्र अनुसूचित जाती उमेदवारांनी कोचिंग शुल्कापूर्वी पुढील प्रवेश, मान्य संस्था व संबंधित परीक्षा तपासावी. प्रशिक्षणार्थी संख्या म्हणजे बँकेतील नोकऱ्यांची संख्या नाही.',
'BARTI के 2025–26 IBPS/बैंक/LIC प्रशिक्षण विवरण में 1,487 प्रशिक्षार्थी, ₹6,000 मासिक वजीफा और पुस्तकों/सामग्री हेतु ₹12,000 एकमुश्त सहायता दर्ज है। महाराष्ट्र के पात्र अनुसूचित जाति उम्मीदवार कोचिंग शुल्क देने से पहले अगला प्रवेश, मान्य संस्था और परीक्षा जाँचें। प्रशिक्षार्थियों की संख्या बैंक नौकरियों की संख्या नहीं है.'),
barti);
const sscResult=card('outcome',
loc('SSC CGL 2024: final provisional recommendations','SSC CGL २०२४: अंतिम तात्पुरत्या शिफारसी','SSC CGL 2024: अंतिम अनंतिम अनुशंसाएँ'),
loc('SSC’s final 2024 CGL result lists 18,174 candidates provisionally recommended against 18,174 vacancies, subject to departmental document verification. The document provides post/category cut-offs and preference allocation. Identify two genuinely eligible posts, record their historical final cut-offs, and prepare preference and document checklists. These are not confirmed joinings or a future cutoff prediction.',
'SSC CGL २०२४ अंतिम निकालात १८,१७४ रिक्त पदांसाठी १८,१७४ तात्पुरत्या शिफारसी असून विभागीय कागदपत्र पडताळणी बाकी होती. पद/प्रवर्ग कटऑफ व पसंती वाटप दिले आहे. दोन प्रत्यक्ष पात्र पदे निवडा, जुने अंतिम कटऑफ लिहा, पसंती व कागदपत्र यादी तयार करा. ही रुजू झालेल्यांची संख्या किंवा भविष्यातील कटऑफ नाही.',
'SSC CGL 2024 के अंतिम परिणाम में 18,174 रिक्तियों पर 18,174 अनंतिम अनुशंसाएँ हैं, विभागीय दस्तावेज सत्यापन शेष था। पद/श्रेणी कटऑफ और वरीयता आवंटन दिए हैं। दो वास्तविक पात्र पद चुनें, ऐतिहासिक अंतिम कटऑफ लिखें और वरीयता/दस्तावेज सूची बनाएँ। ये पक्की ज्वाइनिंग या भविष्य का कटऑफ नहीं.'),
'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/CGLE%20-24%20Final%20Result%20Writeup_12325.pdf#page=3');
const ibps=card('outcome',
loc('IBPS PO/MT XV: reserve-list provisional allotment','IBPS PO/MT XV: राखीव यादीचे तात्पुरते वाटप','IBPS PO/MT XV: आरक्षित सूची का अनंतिम आवंटन'),
loc('IBPS issued a CRP PO/MT XV reserve-list provisional allotment based on actual participating-bank vacancies and merit-cum-preference. The allotted bank must verify eligibility and identity; allotment is not an appointment letter. Keep your registered email/phone active, save the official application and verify any joining request with the allotted bank rather than an agent.',
'IBPS ने सहभागी बँकांच्या प्रत्यक्ष रिक्त जागा व गुणवत्ता-पसंतीनुसार CRP PO/MT XV राखीव यादीचे तात्पुरते वाटप केले. संबंधित बँकेने पात्रता व ओळख तपासायची आहे; वाटप म्हणजे नियुक्तिपत्र नाही. नोंदणीकृत ईमेल/फोन चालू ठेवा, अधिकृत अर्ज जतन करा व रुजू होण्याची सूचना मध्यस्थाऐवजी बँकेकडून तपासा.',
'IBPS ने भाग लेने वाले बैंकों की वास्तविक रिक्तियों और मेरिट-वरीयता के अनुसार CRP PO/MT XV आरक्षित सूची का अनंतिम आवंटन किया। आवंटित बैंक को पात्रता और पहचान जाँचनी है; आवंटन नियुक्ति पत्र नहीं है। पंजीकृत ईमेल/फोन सक्रिय रखें, आधिकारिक आवेदन सहेजें और जुड़ने की सूचना एजेंट की जगह बैंक से जाँचें.'),
'https://www.ibps.in/wp-content/uploads/PO_MT_XV_WEB_NOTICE_PHASE_3_non_printable.pdf#page=1');
const hsrt=card('scheme',
loc('Hunar Se Rozgar Tak: short hospitality skills route','हुनर से रोजगार तक: अल्पकालीन आदरातिथ्य कौशल्य मार्ग','हुनर से रोजगार तक: लघु आतिथ्य कौशल मार्ग'),
loc('The Tourism Ministry 2024–25 annual report lists short HSRT courses of 160–700 hours, including cook, food/beverage service, room attendant, front office and kitchen steward. Ask the nearest government-supported institute for its current batch, practical hours, attendance, costs or stipend and placement evidence. The report counts trained/certified people, not confirmed jobs.',
'पर्यटन मंत्रालयाच्या २०२४–२५ वार्षिक अहवालात स्वयंपाकी, खाद्य/पेय सेवा, कक्ष परिचर, फ्रंट ऑफिस व किचन स्टुअर्डसह १६०–७०० तासांचे HSRT अल्पकालीन अभ्यासक्रम आहेत. जवळच्या सरकारी सहाय्यित संस्थेत चालू गट, प्रात्यक्षिक तास, उपस्थिती, खर्च/विद्यावेतन व नोकरी पुरावे विचारा. प्रशिक्षित/प्रमाणित संख्या म्हणजे निश्चित नोकर्‍या नाहीत.',
'पर्यटन मंत्रालय की 2024–25 वार्षिक रिपोर्ट में कुक, भोजन/पेय सेवा, रूम अटेंडेंट, फ्रंट ऑफिस और किचन स्टुअर्ड सहित 160–700 घंटे के HSRT लघु पाठ्यक्रम हैं। निकटतम सरकारी सहायता वाले संस्थान से वर्तमान बैच, व्यावहारिक घंटे, उपस्थिति, खर्च/वजीफा और प्लेसमेंट प्रमाण पूछें। प्रशिक्षित/प्रमाणित संख्या पक्की नौकरियाँ नहीं है.'),
'https://data.tourism.gov.in/mrd/Uploads/annual-reports/Ministry%20of%20Tourism%20Annual%20Report_2024-25_ENGLISH_0_1.pdf#page=86');
const tech=[pragati,saksham];
const baselineEvidence={
  'polytechnic':tech,'engineer':tech,'computer-science':tech,'civil-engineering':tech,
  'mechanical-engineering':tech,'electronics-engineering':tech,'ai-data-science':tech,
  'scientist':[inspire],'science':[inspire],
  'upsc':[upsc],'collector':[upsc],'collector-professor':[upsc],
  'mpsc':[mpsc],'ssc':[sscCoaching,sscResult], 'bank':[bankCoaching,ibps],
  'hotel':[hsrt],'chef':[hsrt],'tourism':[hsrt]
};

export const CAREER_EVIDENCE_2026=Object.fromEntries([...new Set([...Object.keys(baselineEvidence),...Object.keys(PRACTICAL_PROGRESSION_2026),...Object.keys(CAREER_PRACTICE_NEXT_2026),...Object.keys(CAREER_PRACTICE_ADVANCED_2026),...Object.keys(CAREER_PRACTICE_ADMISSIONS_2026),...Object.keys(CAREER_PRACTICE_AFFORDABILITY_2026),...Object.keys(CAREER_OUTCOMES_2026),...Object.keys(CAREER_FIRST_JOB_2026),...Object.keys(CAREER_OPPORTUNITIES_2026),...Object.keys(CAREER_AFFORDABILITY_PROVIDERS_2027),...Object.keys(CAREER_PROGRESSION_EVIDENCE_2027),...Object.keys(CAREER_ACTION_EVIDENCE_2027),...Object.keys(CAREER_EXAM_RESOURCES_2027),...Object.keys(CAREER_PRACTICAL_FEES_2027),...Object.keys(CAREER_JAN_OPPORTUNITIES_2027),...Object.keys(CAREER_JAN_FIELDWORK_2027),...Object.keys(CAREER_JAN_QUALIFICATIONS_2027),...Object.keys(CAREER_JAN_SUCCESS_STORIES_2027),...Object.keys(CAREER_JAN_ADMISSION_ACTIONS_2027),...Object.keys(CAREER_JAN_SPECIALTY_2027)])].map(id=>[id,[...(baselineEvidence[id]||[]),...(PRACTICAL_PROGRESSION_2026[id]||[]),...(CAREER_PRACTICE_NEXT_2026[id]||[]),...(CAREER_PRACTICE_ADVANCED_2026[id]||[]),...(CAREER_PRACTICE_ADMISSIONS_2026[id]||[]),...(CAREER_PRACTICE_AFFORDABILITY_2026[id]||[]),...(CAREER_OUTCOMES_2026[id]||[]),...(CAREER_FIRST_JOB_2026[id]||[]),...(CAREER_OPPORTUNITIES_2026[id]||[]),...(CAREER_AFFORDABILITY_PROVIDERS_2027[id]||[]),...(CAREER_PROGRESSION_EVIDENCE_2027[id]||[]),...(CAREER_ACTION_EVIDENCE_2027[id]||[]),...(CAREER_EXAM_RESOURCES_2027[id]||[]),...(CAREER_PRACTICAL_FEES_2027[id]||[]),...(CAREER_JAN_OPPORTUNITIES_2027[id]||[]),...(CAREER_JAN_FIELDWORK_2027[id]||[]),...(CAREER_JAN_QUALIFICATIONS_2027[id]||[]),...(CAREER_JAN_SUCCESS_STORIES_2027[id]||[]),...(CAREER_JAN_ADMISSION_ACTIONS_2027[id]||[]),...(CAREER_JAN_SPECIALTY_2027[id]||[])]]));

// Surface the financial/published-outcome evidence in the relevant actionable
// phase, not merely in the separate evidence accordion. Keep the other phases
// unchanged and suppress duplicate source links.
export function addCareerEvidenceToPhase(id,index,phase){
 const records=(CAREER_EVIDENCE_2026[id]||[]).filter(r=>(r.stage??(r.kind==='scheme'?2:r.kind==='outcome'?4:-1))===index);
 if(!records.length)return phase;
 const known=new Set(phase.links.map(l=>l.url));
 const links=[...phase.links];
 for(const r of records)if(!known.has(r.url)){known.add(r.url);links.push({label:r.title,url:r.url});}
 return {...phase,steps:[...phase.steps,...records.map(r=>r.body)],links};
}

