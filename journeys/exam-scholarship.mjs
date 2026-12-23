// Public resources and original revision exercises. No scraping of private records or copying exam papers.
const tri = s => {
  const values = s.split('~');
  if(values.length !== 3 || values.some(v=>!v.trim())) throw new Error('Expected 3 translations: '+s);
  return Object.fromEntries(['en','mr','hi'].map((lang,i)=>[lang,values[i]]));
};
const link=(label,url,kind='official')=>({label:tri(label),url,kind});
const q=(question,answer)=>({question:tri(question),answer:tri(answer)});
const pack=(title,links,questions)=>({title:tri(title),links,questions});
const nta=link('NTA: official exam notices~NTA: अधिकृत परीक्षा सूचना~NTA: आधिकारिक परीक्षा सूचनाएँ','https://nta.ac.in/');
const mock=link('NTA: computer-based mock tests (not past papers)~NTA: संगणकीय सराव चाचण्या (जुन्या प्रश्नपत्रिका नाहीत)~NTA: कंप्यूटर आधारित मॉक टेस्ट (पुराने पेपर नहीं)','https://nta.ac.in/Quiz/','mock');
const upsc=link('UPSC: previous question papers~UPSC: मागील प्रश्नपत्रिका~UPSC: पिछले प्रश्नपत्र','https://cms.upsc.gov.in/exam-documents/question-papers/','previous');
const cet=link('Maharashtra CET Cell: notices and mock test links~महाराष्ट्र CET सेल: सूचना व सराव चाचण्या~महाराष्ट्र CET सेल: सूचनाएँ व मॉक टेस्ट','https://cetcell.mahacet.org/');
const cbse10=link('CBSE Class X: 2026–27 sample papers and marking schemes~CBSE इयत्ता १०: २०२६–२७ नमुना प्रश्नपत्रिका व गुण योजना~CBSE कक्षा 10: 2026–27 नमूना पेपर और अंक योजना','https://cbseacademic.nic.in/sqp_classx_2026-27.html','sample');
const cbse12=link('CBSE Class XII: 2026–27 sample papers and marking schemes~CBSE इयत्ता १२: २०२६–२७ नमुना प्रश्नपत्रिका व गुण योजना~CBSE कक्षा 12: 2026–27 नमूना पेपर और अंक योजना','https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html','sample');
const arithmetic=[
q('A book marked ₹800 is discounted by 15%. Final price?~₹८०० च्या पुस्तकावर १५% सूट. अंतिम किंमत?~₹800 की पुस्तक पर 15% छूट। अंतिम कीमत?','₹680: 800 − 120.~₹६८०: ८०० − १२०.~₹680: 800 − 120.'),
q('Three numbers average 18. Two are 12 and 21. Find the third.~तीन संख्यांची सरासरी १८. दोन १२ व २१. तिसरी शोधा.~तीन संख्याओं का औसत 18 है। दो 12 और 21 हैं। तीसरी बताएं।','21: 3 × 18 − 12 − 21.~२१: ३ × १८ − १२ − २१.~21: 3 × 18 − 12 − 21.'),
q('Complete the pattern: 3, 7, 15, 31, …~क्रम पूर्ण करा: ३, ७, १५, ३१, …~क्रम पूरा करें: 3, 7, 15, 31, …','63: double each term and add one.~६३: प्रत्येक संख्येच्या दुप्पटात एक मिळवा.~63: हर संख्या को दोगुना करके एक जोड़ें।')];
const physics=[
q('A 2 kg object accelerates at 3 m/s². Net force?~२ किलो वस्तूचे त्वरण ३ मी/से² आहे. एकूण बल?~2 किग्रा वस्तु का त्वरण 3 मी/से² है। कुल बल?','6 N: F = ma.~६ N: F = ma.~6 N: F = ma.'),
q('Differentiate x³ − 4x with respect to x.~x च्या संदर्भात x³ − 4x चे अवकलन करा.~x के सापेक्ष x³ − 4x का अवकलन करें।','3x² − 4 (power rule).~3x² − 4 (घात नियम).~3x² − 4 (घात नियम).'),
q('How many moles are in 18 g of water? Molar mass 18 g/mol.~१८ ग्रॅम पाण्यात किती मोल? मोलर वस्तुमान १८ ग्रॅम/मोल.~18 ग्राम जल में कितने मोल? मोलर द्रव्यमान 18 ग्राम/मोल।','1 mol: mass divided by molar mass.~१ मोल: वस्तुमान ÷ मोलर वस्तुमान.~1 मोल: द्रव्यमान ÷ मोलर द्रव्यमान।')];
const biology=[
q('Which organelle produces most ATP in aerobic eukaryotic cells?~वायवीय युकॅरियोटिक पेशींमध्ये बहुतांश ATP कोणते अंगक तयार करते?~वायवीय यूकैरियोटिक कोशिकाओं में अधिकांश ATP कौन सा अंगक बनाता है?','Mitochondria: oxidative phosphorylation.~तंतुकणिका: ऑक्सिडेटिव्ह फॉस्फोरिलेशन.~माइटोकॉन्ड्रिया: ऑक्सीडेटिव फॉस्फोरिलेशन।'),
q('In a simple Aa × Aa monohybrid cross, probability of aa?~Aa × Aa एकसंकरात aa ची शक्यता किती?~Aa × Aa एकसंकर में aa की संभावना कितनी?','1/4: AA, Aa, Aa, aa.~१/४: AA, Aa, Aa, aa.~1/4: AA, Aa, Aa, aa.'),
physics[2]];
const civics=[
q('Which Article of the Indian Constitution guarantees equality before law?~भारतीय संविधानातील कोणते कलम कायद्यासमोर समानता देते?~भारतीय संविधान का कौन सा अनुच्छेद कानून के समक्ष समानता देता है?','Article 14.~कलम १४.~अनुच्छेद 14.'),
q('Distinguish nominal GDP from real GDP in one sentence.~नाममात्र व वास्तविक GDP मधील फरक एका वाक्यात सांगा.~नाममात्र और वास्तविक GDP का अंतर एक वाक्य में बताएं।','Real GDP adjusts for price changes; nominal GDP uses current prices.~वास्तविक GDP किमतीतील बदल विचारात घेतो; नाममात्र GDP सध्याच्या किमती वापरतो.~वास्तविक GDP कीमतों के बदलाव को समायोजित करता है; नाममात्र GDP वर्तमान कीमतें लेता है।'),
q('What does the Gram Sabha consist of?~ग्रामसभेत कोणाचा समावेश असतो?~ग्राम सभा में कौन शामिल होता है?','People registered in the electoral rolls of the village area (as defined by the Constitution).~गावाच्या क्षेत्रातील मतदार यादीत नोंद असलेल्या व्यक्ती.~ग्राम क्षेत्र की मतदाता सूची में पंजीकृत व्यक्ति।')];
const english=[
q('Choose the correct verb: She ___ to college every day (go/goes).~योग्य क्रियापद निवडा: She ___ to college every day (go/goes).~सही क्रिया चुनें: She ___ to college every day (go/goes).','Goes: third-person singular in simple present.~Goes: साधा वर्तमानकाळ, तृतीय पुरुष एकवचन.~Goes: सरल वर्तमान काल, तृतीय पुरुष एकवचन।'),
q('Rewrite in passive voice: The teacher checked the forms.~कर्मणी प्रयोग करा: The teacher checked the forms.~कर्मवाच्य में लिखें: The teacher checked the forms.','The forms were checked by the teacher.~The forms were checked by the teacher.~The forms were checked by the teacher.'),
q('Explain the meaning of “eligible” in an admission notice.~प्रवेश सूचनेतील “eligible” चा अर्थ सांगा.~प्रवेश सूचना में “eligible” का अर्थ बताएं।','Meets the stated requirements; not guaranteed selection.~दिलेल्या अटी पूर्ण करणे; निवडीची हमी नाही.~दी गई शर्तें पूरी करना; चयन की गारंटी नहीं।')];
export const EXAM_PACKS={
jee:pack('JEE Mathematics, Physics, Chemistry~JEE गणित, भौतिकशास्त्र, रसायनशास्त्र~JEE गणित, भौतिकी, रसायन',[nta,mock,link('JEE Advanced: actual previous question papers~JEE Advanced: मूळ मागील प्रश्नपत्रिका~JEE Advanced: वास्तविक पिछले प्रश्नपत्र','https://jeeadv.ac.in/archive.html','previous')],physics),
neet:pack('NEET-UG biology and chemistry revision~NEET-UG जीवशास्त्र व रसायन उजळणी~NEET-UG जीवविज्ञान व रसायन पुनरावृत्ति',[nta,mock],biology),
mhtcet:pack('MHT-CET PCM practice; select PCB papers if applicable~MHT-CET PCM सराव; लागू असल्यास PCB पेपर निवडा~MHT-CET PCM अभ्यास; लागू होने पर PCB पेपर चुनें',[cet],physics),
cuet:pack('CUET: language and general aptitude revision (confirm your subject combination)~CUET भाषा व सामान्य क्षमता सराव (विषय संयोजन तपासा)~CUET भाषा और सामान्य योग्यता (विषय संयोजन जाँचें)',[nta,mock],english),
upsc:pack('UPSC civil services: polity and economy~UPSC नागरी सेवा: राज्यशास्त्र व अर्थव्यवस्था~UPSC सिविल सेवा: राजव्यवस्था और अर्थव्यवस्था',[upsc],civics),
mpsc:pack('MPSC: polity and local government~MPSC राज्यशास्त्र व स्थानिक स्वराज्य~MPSC राजव्यवस्था और स्थानीय शासन',[link('MPSC official notices and question-paper section~MPSC अधिकृत सूचना व प्रश्नपत्रिका विभाग~MPSC आधिकारिक सूचनाएँ एवं प्रश्नपत्र विभाग','https://mpsc.gov.in/')],civics),
ssc:pack('SSC recruitment: quantitative aptitude~SSC भरती: संख्यात्मक क्षमता~SSC भर्ती: संख्यात्मक योग्यता',[link('Staff Selection Commission: examination notices~कर्मचारी निवड आयोग: परीक्षा सूचना~कर्मचारी चयन आयोग: परीक्षा सूचनाएँ','https://ssc.gov.in/')],arithmetic),
defence:pack('NDA/CDS: school-level quantitative revision~NDA/CDS: शालेय गणित उजळणी~NDA/CDS: स्कूली गणित पुनरावृत्ति',[upsc],arithmetic),
bank:pack('Bank recruitment: quantitative aptitude~बँक भरती: संख्यात्मक क्षमता~बैंक भर्ती: संख्यात्मक योग्यता',[link('IBPS: official recruitment notices~IBPS: अधिकृत भरती सूचना~IBPS: आधिकारिक भर्ती सूचनाएँ','https://www.ibps.in/')],arithmetic),
railway:pack('Railway recruitment: arithmetic and reasoning~रेल्वे भरती: अंकगणित व तर्क~रेलवे भर्ती: अंकगणित और तर्क',[link('Railway Recruitment Board: notices and permitted practice links~रेल्वे भरती मंडळ: सूचना व उपलब्ध सराव दुवे~रेलवे भर्ती बोर्ड: सूचनाएँ और उपलब्ध अभ्यास लिंक','https://www.rrbcdg.gov.in/')],arithmetic),
police:pack('Police recruitment: arithmetic and reasoning~पोलीस भरती: अंकगणित व तर्क~पुलिस भर्ती: अंकगणित और तर्क',[link('Maharashtra Police: recruitment section~महाराष्ट्र पोलीस: भरती विभाग~महाराष्ट्र पुलिस: भर्ती अनुभाग','https://www.mahapolice.gov.in/')],arithmetic),
iim:pack('CAT: quantitative and verbal basics~CAT: गणित व भाषिक मूलतत्त्वे~CAT: गणित व मौखिक मूलभूत अभ्यास',[link('CAT: official bulletin and available mock test~CAT: अधिकृत माहितीपत्रक व उपलब्ध सराव~CAT: आधिकारिक सूचना पुस्तिका व उपलब्ध मॉक','https://iimcat.ac.in/')],[arithmetic[0],arithmetic[1],english[0]]),
net:pack('UGC-NET Paper I: research aptitude~UGC-NET पेपर I: संशोधन क्षमता~UGC-NET पेपर I: शोध योग्यता',[nta,mock],[
q('What makes a random sample useful?~यादृच्छिक नमुन्याचा फायदा काय?~यादृच्छिक नमूना उपयोगी क्यों है?','It helps reduce selection bias; design still matters.~निवड पूर्वग्रह कमी होण्यास मदत; रचना तरीही महत्त्वाची.~चयन पक्षपात कम करने में मदद; डिज़ाइन फिर भी महत्वपूर्ण।'),
q('Does correlation prove causation?~सहसंबंधाने कारण सिद्ध होते का?~क्या सहसंबंध कारण सिद्ध करता है?','No. Other variables or reverse causation may explain it.~नाही; इतर चल किंवा उलट कारण असू शकते.~नहीं; अन्य चर या उल्टा कारण हो सकता है।'),
q('What is plagiarism?~साहित्यचौर्य म्हणजे काय?~साहित्यिक चोरी क्या है?','Presenting another person’s work or ideas as your own without attribution.~दुसऱ्याचे काम किंवा विचार श्रेय न देता स्वतःचे म्हणून मांडणे.~दूसरे का काम या विचार बिना श्रेय अपने रूप में प्रस्तुत करना।')]),
ca:pack('CA Foundation accounting revision~CA Foundation लेखाशास्त्र उजळणी~CA Foundation लेखा पुनरावृत्ति',[link('ICAI Board of Studies: past and mock papers, revision tests and answers~ICAI अभ्यास मंडळ: मागील व सराव पेपर, उजळणी चाचण्या व उत्तरे~ICAI अध्ययन मंडल: पिछले और मॉक पेपर, रिवीजन टेस्ट व उत्तर','https://www.icai.org/post/about-bos-knowledge-portal','previous')],[
q('Assets ₹100,000; liabilities ₹40,000. Equity?~मालमत्ता ₹१,००,०००; देणी ₹४०,०००. भांडवल?~संपत्ति ₹1,00,000; देनदारियाँ ₹40,000। पूंजी?','₹60,000: assets minus liabilities.~₹६०,०००: मालमत्ता वजा देणी.~₹60,000: संपत्ति घटा देनदारियाँ।'),
q('What is a credit sale in a double-entry journal?~दुहेरी नोंद पद्धतीत उधार विक्रीची नोंद?~दोहरी प्रविष्टि में उधार बिक्री की एंट्री?','Debit customer receivable, credit sales (ignoring tax).~ग्राहक येणे डेबिट, विक्री क्रेडिट (कर वगळून).~ग्राहक प्राप्य डेबिट, बिक्री क्रेडिट (कर छोड़कर)।'), arithmetic[0]]),
architecture:pack('NATA: spatial and quantitative foundations~NATA: अवकाशीय व गणिती पाया~NATA: स्थानिक और गणितीय आधार',[link('NATA official admissions and test information~NATA अधिकृत प्रवेश व परीक्षा माहिती~NATA आधिकारिक प्रवेश और परीक्षा जानकारी','https://www.nata.in/')],[
q('A room is 4 m by 3 m. What floor area must be tiled?~खोली ४ मी × ३ मी. फरशीचे क्षेत्रफळ?~कमरा 4 मी × 3 मी है। फर्श का क्षेत्रफल?','12 m² before waste and cuts.~१२ चौ.मी., कापणी व नुकसान वगळून.~12 वर्ग मीटर, कटाई और बर्बादी से पहले।'),
q('At 1:100 scale, how long is a 5 m wall on a drawing?~१:१०० प्रमाणात ५ मी भिंतीची रेखाचित्रातील लांबी?~1:100 पैमाने पर 5 मी दीवार का चित्र कितना लंबा?','5 cm.~५ सेंमी.~5 सेमी.'),
q('Sketch a chair from the front and side. What should stay consistent?~खुर्चीचा पुढचा व बाजूचा आराखडा काढा. काय सुसंगत असावे?~कुर्सी के सामने और बाजू का चित्र बनाएं। क्या समान रहना चाहिए?','Overall height and shared reference levels.~एकूण उंची व समान संदर्भ पातळ्या.~कुल ऊंचाई और साझा संदर्भ स्तर।')]),
imu:pack('IMU-CET: school mathematics and physics~IMU-CET: शालेय गणित व भौतिकशास्त्र~IMU-CET: स्कूली गणित और भौतिकी',[link('Indian Maritime University: official model question papers~भारतीय सागरी विद्यापीठ: अधिकृत नमुना प्रश्नपत्रिका~भारतीय समुद्री विश्वविद्यालय: आधिकारिक मॉडल प्रश्नपत्र','https://www.imu.edu.in/imunew/model-question-papers','sample')],physics),
law:pack('Law entrance: comprehension and reasoning~कायदा प्रवेश: आकलन व तर्क~कानून प्रवेश: समझ और तर्क',[cet,link('Consortium of NLUs: CLAT official notices~NLU संघ: CLAT अधिकृत सूचना~NLU संघ: CLAT आधिकारिक सूचनाएँ','https://consortiumofnlus.ac.in/')],[civics[0],english[2],q('A rule says only members may vote. Mira is not a member. Can she vote under this rule?~नियमानुसार फक्त सदस्य मतदान करतात. मीरा सदस्य नाही. ती मतदान करू शकते का?~नियम के अनुसार केवल सदस्य वोट दे सकते हैं। मीरा सदस्य नहीं है। क्या वह वोट दे सकती है?','No, based solely on the supplied rule.~नाही, फक्त दिलेल्या नियमानुसार.~नहीं, केवल दिए गए नियम के अनुसार।')]),
board10:pack('School-level revision; choose your own board syllabus~शालेय उजळणी; आपले मंडळ निवडा~स्कूली पुनरावृत्ति; अपना बोर्ड चुनें',[cbse10],arithmetic),
board12:pack('School-level revision; choose the papers for your own stream and board~शालेय उजळणी; आपल्या शाखा व मंडळाचे पेपर निवडा~स्कूली पुनरावृत्ति; अपने विषय और बोर्ड के पेपर चुनें',[cbse12],english),
pilot:pack('Aviation study foundations (not operational instruction)~विमानविद्या अभ्यासाचा पाया (उड्डाण सूचना नाहीत)~विमानन अध्ययन की बुनियाद (उड़ान निर्देश नहीं)',[link('DGCA: official licensing and exam information~DGCA: अधिकृत परवाना व परीक्षा माहिती~DGCA: आधिकारिक लाइसेंस और परीक्षा जानकारी','https://www.dgca.gov.in/')],[physics[0],arithmetic[1],english[2]]),
abroad:pack('International admission: English and reasoning basics~परदेशी प्रवेश: इंग्रजी व तर्काचा पाया~विदेश प्रवेश: अंग्रेज़ी और तर्क के मूल अभ्यास',[link('IELTS: official sample test questions~IELTS: अधिकृत नमुना प्रश्न~IELTS: आधिकारिक नमूना प्रश्न','https://ielts.org/take-a-test/preparation-resources/sample-test-questions','sample'),link('GMAT: official preparation resources~GMAT: अधिकृत तयारी संसाधने~GMAT: आधिकारिक तैयारी संसाधन','https://www.mba.com/exams/gmat-exam/prep')],[english[0],arithmetic[1],english[2]])
};
EXAM_PACKS.iit=EXAM_PACKS.jee;
const routePacks={science:['mhtcet','neet'],commerce:['ca','cuet'],arts:['cuet'],after10:['board10'],after12:['board12'], 'fyjc-admission':['board10'], doctor:['neet'],pilot:['pilot'],engineer:['jee','mhtcet'],'collector-professor':['upsc','net'],collector:['upsc','mpsc'],professor:['net'],law:['law'],ca:['ca'],scientist:['cuet'], 'architecture-design':['architecture'],veterinary:['neet'],abroad:['abroad'], 'bsc-agri':['mhtcet'], 'merchant-navy':['imu'],phd:['net'],military:['defence'],'computer-science':['jee'],'civil-engineering':['jee'],'mechanical-engineering':['jee'],'electronics-engineering':['jee'],'ai-data-science':['jee']};
export function examPacksFor(id){return (routePacks[id] || (EXAM_PACKS[id]?[id]:[])).map(key=>EXAM_PACKS[key]);}
const nsp=link('National Scholarship Portal: live schemes, guidelines and deadlines~राष्ट्रीय शिष्यवृत्ती पोर्टल: योजना, नियम व अंतिम तारखा~राष्ट्रीय छात्रवृत्ति पोर्टल: योजनाएँ, नियम व समयसीमा','https://scholarships.gov.in/All-Scholarships');
const nspCheck=link('Check scheme eligibility before applying~अर्जापूर्वी योजनेची पात्रता तपासा~आवेदन से पहले योजना की पात्रता जाँचें','https://scholarships.gov.in/scholarshipEligibility/');
const nspApply=link('Official student application portal~विद्यार्थ्यांचे अधिकृत अर्ज पोर्टल~विद्यार्थियों का आधिकारिक आवेदन पोर्टल','https://scholarships.gov.in/Students');
const scheme=(name,eligibility,steps,stages,refs)=>({name:tri(name),eligibility:tri(eligibility),steps:tri(steps),stages,refs});
export const SCHOLARSHIP_ROUTES=[
scheme('NSP: Central Sector Scholarship (CSSS)~NSP: केंद्रीय क्षेत्र शिष्यवृत्ती (CSSS)~NSP: केंद्रीय क्षेत्र छात्रवृत्ति (CSSS)','Class XII merit percentile, family income, regular recognized course and no overlapping scholarship: verify the current guidelines.~बारावी गुणवत्ता पर्सेंटाइल, कौटुंबिक उत्पन्न, नियमित मान्य अभ्यासक्रम व दुहेरी शिष्यवृत्ती नसणे: चालू नियम तपासा.~बारहवीं मेरिट पर्सेंटाइल, पारिवारिक आय, नियमित मान्य कोर्स और दोहरी छात्रवृत्ति नहीं: वर्तमान नियम देखें।','Open CSSS guidelines, compare your marks and income against the current conditions, prepare institution admission proof, then submit fresh or renewal application and track institute verification.~CSSS नियम उघडा, गुण व उत्पन्न तुलना करा, प्रवेश पुरावा तयार करा, नवीन किंवा नूतनीकरण अर्ज करून संस्था पडताळणी तपासा.~CSSS नियम खोलें, अंक व आय की तुलना करें, प्रवेश प्रमाण तैयार करें, नया या नवीनीकरण आवेदन और संस्था सत्यापन देखें।',['degree','all'],[nsp,nspCheck,nspApply]),
scheme('NSP: AICTE Pragati, Saksham, Swanath~NSP: AICTE प्रगती, सक्षम, स्वनाथ~NSP: AICTE प्रगति, सक्षम, स्वनाथ','Pragati targets eligible girls, Saksham eligible students with disability, Swanath qualifying orphaned/affected students; approved technical degree or diploma and scheme-specific income and admission conditions apply.~प्रगती पात्र मुलींसाठी, सक्षम पात्र दिव्यांग विद्यार्थ्यांसाठी, स्वनाथ पात्र अनाथ/प्रभावित विद्यार्थ्यांसाठी; मान्य तांत्रिक पदवी/डिप्लोमा व स्वतंत्र उत्पन्न-प्रवेश अटी लागू.~प्रगति पात्र छात्राओं, सक्षम पात्र दिव्यांग छात्रों, स्वनाथ पात्र अनाथ/प्रभावित छात्रों के लिए; मान्य तकनीकी डिग्री/डिप्लोमा और योजना की आय-प्रवेश शर्तें लागू।','Choose the correct degree/diploma scheme, confirm institute approval, review qualifying certificate and income requirements, then complete NSP application and institute verification.~योग्य पदवी/डिप्लोमा योजना निवडा, संस्थेची मान्यता व प्रमाणपत्र-उत्पन्न अटी तपासा; NSP अर्ज व संस्था पडताळणी पूर्ण करा.~सही डिग्री/डिप्लोमा योजना चुनें, संस्था मान्यता और प्रमाणपत्र-आय की शर्तें जाँचें; NSP आवेदन एवं संस्था सत्यापन पूरा करें।',['degree','diploma','all'],[nsp,nspCheck,nspApply]),
scheme('NSP: category and disability support~NSP: सामाजिक प्रवर्ग व दिव्यांग सहाय्य~NSP: सामाजिक श्रेणी और दिव्यांग सहायता','Pre/post-matric or top-class schemes may apply to eligible SC, ST, OBC, disability and other notified categories; requirements differ by scheme.~पात्र अनुसूचित जाती, जमाती, OBC, दिव्यांग व अन्य घोषित गटांना पूर्व/उत्तर मॅट्रिक किंवा टॉप-क्लास योजना लागू होऊ शकतात; अटी वेगळ्या.~पात्र SC, ST, OBC, दिव्यांग और अन्य अधिसूचित वर्गों को प्री/पोस्ट मैट्रिक या टॉप-क्लास योजनाएँ मिल सकती हैं; शर्तें अलग हैं।','Filter by domicile, course stage and scheme; verify the current certificate format, income limit, approved institute and application deadline. Do not assume category alone grants eligibility.~अधिवास, अभ्यासक्रम टप्पा व योजना निवडा; चालू प्रमाणपत्र स्वरूप, उत्पन्न मर्यादा, मान्य संस्था व मुदत तपासा. प्रवर्गावरूनच पात्रता गृहीत धरू नका.~निवास, कोर्स चरण और योजना चुनें; प्रमाणपत्र प्रारूप, आय सीमा, मान्य संस्था और अंतिम तिथि जाँचें। केवल श्रेणी से पात्रता न मानें।',['junior','diploma','degree','pg','all'],[nsp,nspCheck,nspApply]),
scheme('Maharashtra: MahaDBT~महाराष्ट्र: महाडीबीटी~महाराष्ट्र: महाडीबीटी','State domicile, course, category and income conditions depend on the department’s scheme.~अधिवास, अभ्यासक्रम, प्रवर्ग व उत्पन्न अटी विभागाच्या योजनेनुसार.~निवास, कोर्स, श्रेणी और आय की शर्तें विभागीय योजना के अनुसार।','Use the official scheme finder, check the department and institute, ask the college scholarship clerk to confirm documents and track your application.~अधिकृत योजना शोधा, विभाग व संस्था तपासा, कॉलेज शिष्यवृत्ती लिपिकाकडून कागदपत्रे निश्चित करून अर्ज स्थिती पहा.~आधिकारिक योजना खोजें, विभाग व संस्था देखें, कॉलेज छात्रवृत्ति कर्मचारी से दस्तावेज पुष्टि कर आवेदन ट्रैक करें।',['junior','diploma','degree','pg','all'],[link('MahaDBT official portal~महाडीबीटी अधिकृत पोर्टल~महाडीबीटी आधिकारिक पोर्टल','https://mahadbt.maharashtra.gov.in/')]),
scheme('Karnataka: State Scholarship Portal (SSP)~कर्नाटक: राज्य शिष्यवृत्ती पोर्टल (SSP)~कर्नाटक: राज्य छात्रवृत्ति पोर्टल (SSP)','Eligible Karnataka students may qualify for department-specific pre/post-matric support. Check course and domicile, income and category rules.~पात्र कर्नाटक विद्यार्थ्यांना विभागनिहाय पूर्व/उत्तर मॅट्रिक मदत मिळू शकते. अभ्यासक्रम, अधिवास, उत्पन्न व प्रवर्ग तपासा.~पात्र कर्नाटक छात्रों को विभागीय प्री/पोस्ट मैट्रिक सहायता मिल सकती है। कोर्स, निवास, आय और श्रेणी जाँचें।','Confirm the correct scheme and current e-attestation/document requirements with your college scholarship officer; apply and monitor status on SSP.~योग्य योजना व ई-अटेस्टेशन/कागदपत्रांच्या अटी कॉलेज अधिकाऱ्याकडून तपासा; SSP वर अर्ज व स्थिती पहा.~सही योजना और ई-अटेस्टेशन/दस्तावेज की शर्त कॉलेज अधिकारी से जाँचें; SSP पर आवेदन और स्थिति देखें।',['junior','diploma','degree','pg','all'],[link('Government scheme directory: Karnataka SSP~शासकीय योजना निर्देशिका: कर्नाटक SSP~सरकारी योजना निर्देशिका: कर्नाटक SSP','https://negd.gov.in/isl/Directory/statedata/391'),link('Karnataka SSP post-matric portal~कर्नाटक SSP उत्तर मॅट्रिक पोर्टल~कर्नाटक SSP पोस्ट मैट्रिक पोर्टल','https://ssp.postmatric.karnataka.gov.in/')]),
scheme('Goa: DHE Bursary Scheme~गोवा: DHE बर्सरी योजना~गोवा: DHE बर्सरी योजना','For eligible study in recognized higher-education institutions in Goa; check current residence, course, income and duplicate-benefit conditions.~गोव्यातील मान्य उच्च शिक्षण संस्थांतील पात्र शिक्षणासाठी; अधिवास, अभ्यासक्रम, उत्पन्न व दुहेरी लाभ अटी तपासा.~गोवा की मान्य उच्च शिक्षा संस्थाओं में पात्र पढ़ाई के लिए; निवास, कोर्स, आय और दोहरे लाभ की शर्तें देखें।','Read current scheme instructions, ask your institute bursary desk whether the cycle is accepting applications, collect fee/admission evidence and apply on the official portal.~सध्याचे नियम वाचा, संस्थेच्या बर्सरी विभागाकडून अर्ज चालू आहेत का तपासा, शुल्क/प्रवेश पुरावे गोळा करून अधिकृत अर्ज करा.~वर्तमान नियम पढ़ें, संस्था बर्सरी डेस्क से आवेदन चक्र पूछें, शुल्क/प्रवेश प्रमाण लेकर आधिकारिक आवेदन करें।',['degree','diploma','pg','all'],[link('Goa DHE bursary official portal~गोवा DHE बर्सरी अधिकृत पोर्टल~गोवा DHE बर्सरी आधिकारिक पोर्टल','https://bursary.dhe.goa.gov.in/')]),
scheme('NSP: postgraduate and agricultural study~NSP: पदव्युत्तर व कृषी अभ्यास~NSP: स्नातकोत्तर और कृषि अध्ययन','UGC and ICAR scholarships have course-specific merit, institution, admission and other eligibility rules; consult the relevant current scheme.~UGC व ICAR शिष्यवृत्तींना अभ्यासक्रमनिहाय गुणवत्ता, संस्था, प्रवेश व इतर अटी; चालू योजना पहा.~UGC और ICAR छात्रवृत्ति में कोर्स-विशिष्ट मेरिट, संस्थान, प्रवेश और अन्य शर्तें हैं; वर्तमान योजना देखें।','For PG or agricultural courses, search the listed UGC/ICAR schemes by exact name, compare eligible programmes, request institute confirmation and submit through the scheme portal.~PG किंवा कृषी अभ्यासासाठी UGC/ICAR योजना नावानुसार शोधा, पात्र अभ्यासक्रम तुलना करा, संस्था पुष्टी घेऊन अर्ज करा.~PG या कृषि कोर्स के लिए UGC/ICAR योजना नाम से खोजें, पात्र कार्यक्रम तुलना करें, संस्था पुष्टि लेकर आवेदन करें।',['pg','all'],[nsp,nspCheck,nspApply])
];
export function scholarshipRoutesFor(stage,education){return education?SCHOLARSHIP_ROUTES.filter(s=>s.stages.includes(stage)):[]}
const copy={
exam:tri('Exam preparation and official question resources~परीक्षा तयारी आणि अधिकृत प्रश्न संसाधने~परीक्षा तैयारी और आधिकारिक प्रश्न संसाधन'),
disclaimer:tri('These are original GyanSetu revision questions, not official past exam questions or a predicted paper. Open the official sources for actual papers, current syllabus, registration dates and format.~हे ज्ञानसेतूचे मूळ उजळणी प्रश्न आहेत; अधिकृत जुने किंवा अंदाजित पेपर नाहीत. खरी प्रश्नपत्रिका, चालू अभ्यासक्रम, नोंदणी तारखा व स्वरूपासाठी अधिकृत दुवे पहा.~ये ज्ञानसेतु के मौलिक पुनरावृत्ति प्रश्न हैं; आधिकारिक पुराने या अनुमानित पेपर नहीं। वास्तविक प्रश्नपत्र, वर्तमान पाठ्यक्रम, पंजीकरण तिथि और प्रारूप के लिए आधिकारिक लिंक देखें।'),
show:tri('Reveal answer~उत्तर पहा~उत्तर देखें'),
fund:tri('Scholarship application: eligibility and next actions~शिष्यवृत्ती अर्ज: पात्रता व पुढील कृती~छात्रवृत्ति आवेदन: पात्रता और आगे के कदम'),
elig:tri('Who should check: ~कोणी तपासावे: ~कौन जाँचें: '),
action:tri('Apply: ~अर्ज: ~आवेदन: '),
note:tri('Verify the academic year, official notice and institution verification dates before applying. A listed scheme does not guarantee current eligibility or funding. Do not pay agents or share OTPs.~अर्जापूर्वी शैक्षणिक वर्ष, अधिकृत सूचना व संस्था पडताळणी तारीख तपासा. योजना असणे म्हणजे पात्रता किंवा निधीची हमी नाही. दलालांना पैसे किंवा OTP देऊ नका.~आवेदन से पहले शैक्षणिक वर्ष, आधिकारिक सूचना और संस्था सत्यापन तिथि जाँचें। सूचीबद्ध योजना पात्रता या राशि की गारंटी नहीं है। एजेंट को पैसे या OTP न दें।')
};
export function renderExamScholarship({profileId,stage,education,lang,h,add,ext,rec}){
const t=x=>x[lang]||x.en;
const exams=examPacksFor(profileId),funding=scholarshipRoutesFor(stage,education);
if(!exams.length&&!funding.length)return null;
const container=h('div');
if(exams.length){
 const section=h('section',null,'section');
 add(section,h('h2',t(copy.exam)),h('p',t(copy.disclaimer),'smallprint'));
 for(const entry of exams){
  const {d,body}=rec(t(entry.title));
  for(const source of entry.links)add(body,add(h('p'),ext(t(source.label),source.url)));
  const list=h('ol');
  for(const item of entry.questions){
    const details=h('details');
    add(details,h('summary',t(copy.show)),h('p',t(item.answer)));
    add(list,add(h('li'),h('p',t(item.question)),details));
  }
  add(body,list);add(section,d);
 }
 add(container,section);
}
if(funding.length){
 const section=h('section',null,'section');
 add(section,h('h2',t(copy.fund)),h('p',t(copy.note),'smallprint'));
 for(const entry of funding){
  const {d,body}=rec(t(entry.name));
  add(body,h('p',t(copy.elig)+t(entry.eligibility)),h('p',t(copy.action)+t(entry.steps)));
  for(const source of entry.refs)add(body,add(h('p'),ext(t(source.label),source.url)));
  add(section,d);
 }
 add(container,section);
}
return container;
}
