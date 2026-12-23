// Data for education, health, engineering, aviation, agriculture and skilled trades.
// All costs must be built from current institution quotes, not invented ranges.
// Current notices, scholarships and eligibility are looked up on the listed portals.
const tr=(s)=>{const [en,mr,hi]=s.split('~'); if(!en||!mr||!hi) throw Error('Missing translation: '+s); return {en,mr,hi}};
const refs={
 cet:['Maharashtra CET Cell and course-specific admission notices','https://cetcell.mahacet.org/'],
 nta:['National Testing Agency','https://nta.ac.in/'],
 dte:['Maharashtra Directorate of Technical Education','https://dte.maharashtra.gov.in/'],
 ugc:['University Grants Commission','https://www.ugc.gov.in/'],
 shivaji:['Shivaji University, Kolhapur','https://www.unishivaji.ac.in/'],
 nmc:['National Medical Commission – recognized medical education','https://www.nmc.org.in/'],
 dgca:['DGCA licensing and regulation','https://www.dgca.gov.in/'],
 dgcaExam:['DGCA examination portal','https://www.pariksha.dgca.gov.in/'],
 mpkv:['Mahatma Phule Krishi Vidyapeeth','https://www.mpkv.ac.in/'],
 icar:['Indian Council of Agricultural Research','https://icar.gov.in/'],
 skill:['Skill India Digital Hub','https://www.skillindiadigital.gov.in/'],
 dgt:['Directorate General of Training','https://dgt.gov.in/'],
 ncs:['National Career Service','https://www.ncs.gov.in/'],
 mahadbt:['MahaDBT scholarships and notices','https://mahadbt.maharashtra.gov.in/'],
 nsp:['National Scholarship Portal','https://scholarships.gov.in/'],
 soil:['Soil Health Card portal','https://soilhealth.dac.gov.in/'],
 swayam:['SWAYAM learning portal','https://swayam.gov.in/'],
 inc:['Indian Nursing Council','https://www.indiannursingcouncil.org/'],
 icar:['Indian Council of Agricultural Research','https://icar.gov.in/'],
 coa:['Council of Architecture','https://www.coa.gov.in/'],
 vci:['Veterinary Council of India','https://vci.dahd.gov.in/'],
 startup:['Startup India','https://www.startupindia.gov.in/'],
};
const pTitles=[
 'Before you begin~सुरुवात करण्यापूर्वी~शुरू करने से पहले',
 'Entry and application~प्रवेश आणि अर्ज~प्रवेश और आवेदन',
 'Compare institutions and financing~संस्था आणि अर्थसहाय्य तुलना~संस्था और वित्तपोषण की तुलना',
 'During learning or training~शिक्षण किंवा प्रशिक्षणादरम्यान~शिक्षा या प्रशिक्षण के दौरान',
 'Completion and first opportunity~पूर्णत्व आणि पहिली संधी~पूर्णता और पहला अवसर',
 'Long-term growth and alternatives~पुढील प्रगती आणि पर्याय~आगे की प्रगति और विकल्प'
];
const rows=[];
function add(id,title,overview,sourceKeys,fit,entry,budget,learn,finish,alt){
 const alternatives=tr(alt);
 rows.push({id,title:tr(title),overview:tr(overview),phases:[fit,entry,budget,learn,finish,alt].map((body,i)=>({title:tr(pTitles[i]),body:tr(body)})),sources:[...new Set(sourceKeys.split(' ').concat(['mahadbt','nsp','ncs']))].map(k=>({label:refs[k][0],url:refs[k][1]})),alternatives});
}
add('group-streams','Education and school pathways~शिक्षण आणि शालेय मार्ग~शिक्षा और विद्यालय के रास्ते','Choose the next educational step based on abilities, school subjects, location and family budget.~क्षमता, विषय, ठिकाण आणि कौटुंबिक आर्थिक स्थितीनुसार पुढील शिक्षण निवडा.~क्षमता, विषय, स्थान और पारिवारिक बजट के अनुसार अगली शिक्षा चुनें.','cet dte shivaji',
'Observe your strengths across mathematics, languages, experiments, society and practical work; discuss with a teacher and parent.~गणित, भाषा, प्रयोग, समाज व प्रात्यक्षिक कामातील आपली ताकद ओळखा; शिक्षक व पालकांशी बोला.~गणित, भाषा, प्रयोग, समाज और व्यावहारिक काम की अपनी ताकत पहचानें; शिक्षक और अभिभावक से बात करें.',
'Compare academic junior college, recognized diploma and vocational entry routes after school; check local admissions and required documents.~शाळेनंतर कनिष्ठ महाविद्यालय, मान्य डिप्लोमा व व्यावसायिक प्रशिक्षण तुलना करा; स्थानिक प्रवेश व कागदपत्रे तपासा.~स्कूल के बाद जूनियर कॉलेज, मान्य डिप्लोमा और व्यावसायिक मार्गों की तुलना करें; स्थानीय प्रवेश और दस्तावेज़ देखें.',
'Calculate fees, books, device, travel and possible room and meals. Ask each institution for written charges; check concessions and scholarships.~फी, पुस्तके, उपकरण, प्रवास व निवास-जेवणाचा खर्च मोजा. प्रत्येक संस्थेकडून लेखी शुल्क घ्या; सवलती व शिष्यवृत्ती तपासा.~फीस, किताबें, उपकरण, यात्रा और आवास-भोजन की लागत जोड़ें। लिखित शुल्क लें; रियायत और छात्रवृत्ति देखें.',
'Build study routines, language confidence and digital literacy. Save examples of projects and practical work.~अभ्यासाची सवय, भाषेचा आत्मविश्वास व डिजिटल कौशल्य वाढवा. प्रकल्प व प्रात्यक्षिक कामाचे नमुने जतन करा.~पढ़ाई की आदत, भाषा का आत्मविश्वास और डिजिटल कौशल बढ़ाएँ। परियोजनाओं और व्यावहारिक काम के नमूने रखें.',
'Keep marksheets and certificates safe, update your preferred options and watch the next admission cycle.~गुणपत्रिका व प्रमाणपत्रे सुरक्षित ठेवा, पसंतीचे पर्याय अद्ययावत करा व पुढील प्रवेश फेरी पाहा.~अंकपत्र और प्रमाणपत्र सुरक्षित रखें, विकल्प अपडेट करें और अगला प्रवेश चक्र देखें.',
'If marks, cost or distance prevent one path, compare another recognized stream or practical course rather than abandoning study.~गुण, खर्च किंवा अंतरामुळे अडथळा असल्यास शिक्षण थांबवण्याऐवजी दुसरी मान्य शाखा किंवा कौशल्य अभ्यासक्रम पहा.~अंक, लागत या दूरी से कठिनाई हो तो पढ़ाई छोड़ने के बजाय दूसरा मान्य विषय या कौशल पाठ्यक्रम देखें.');
add('after10','After class 10~दहावीनंतर~10वीं के बाद','Compare junior college, diploma and trade training without treating any one route as superior.~कनिष्ठ महाविद्यालय, डिप्लोमा आणि ट्रेड प्रशिक्षण यांची निष्पक्ष तुलना करा.~जूनियर कॉलेज, डिप्लोमा और ट्रेड प्रशिक्षण की निष्पक्ष तुलना करें.','cet dte dgt',
'Make a list of subjects you enjoy and the kind of work you want; ask senior students about actual workload.~आवडते विषय व कामाची पद्धत लिहा; वरिष्ठ विद्यार्थ्यांकडून अभ्यासाचा प्रत्यक्ष अनुभव विचारा.~पसंदीदा विषय और काम का प्रकार लिखें; वरिष्ठ छात्रों से वास्तविक अनुभव पूछें.',
'Check class 11 subject combinations, diploma admission and ITI trade requirements in the current prospectuses. Keep the school leaving certificate and marksheet ready.~अकरावीचे विषय, डिप्लोमा प्रवेश व ITI ट्रेडची पात्रता सध्याच्या माहितीपत्रकात तपासा. शाळा सोडल्याचा दाखला व गुणपत्रिका तयार ठेवा.~11वीं के विषय, डिप्लोमा प्रवेश और ITI ट्रेड पात्रता वर्तमान पुस्तिका में देखें। स्कूल छोड़ने का प्रमाणपत्र और अंकपत्र तैयार रखें.',
'Compare the complete two- or multi-year cost and travel time, not only first-year admission fees. Ask about reserved-category concessions where applicable.~फक्त पहिल्या वर्षाची फी नव्हे तर संपूर्ण दोन किंवा अनेक वर्षांचा खर्च व प्रवास तुलना करा. लागू असल्यास प्रवर्ग सवलती विचारा.~केवल पहले साल की फीस नहीं, पूरी अवधि की लागत और यात्रा समय देखें। लागू होने पर श्रेणी रियायत पूछें.',
'Build foundations in the chosen subjects, use a study timetable and practice practical skills safely with supervision.~निवडलेल्या विषयांचा पाया मजबूत करा, वेळापत्रक तयार करा व देखरेखीखाली सुरक्षित प्रात्यक्षिक करा.~चुने विषयों की नींव मजबूत करें, समय-सारणी बनाएँ और निगरानी में सुरक्षित अभ्यास करें.',
'Collect transfer and completion documents; review degree, diploma progression or apprenticeship eligibility before the next admission cycle.~बदली व पूर्णत्व कागदपत्रे गोळा करा; पुढील प्रवेशापूर्वी पदवी, डिप्लोमा प्रगती किंवा अप्रेंटिसशिपची पात्रता तपासा.~स्थानांतरण और पूर्णता दस्तावेज़ लें; अगले प्रवेश से पहले डिग्री, डिप्लोमा या अप्रेंटिसशिप पात्रता देखें.',
'Alternative: another academic stream, recognized skill training or flexible education compatible with family responsibilities.~पर्याय: दुसरी शैक्षणिक शाखा, मान्य कौशल्य प्रशिक्षण किंवा कौटुंबिक जबाबदाऱ्यांना अनुरूप शिक्षण.~विकल्प: दूसरा शैक्षिक विषय, मान्य कौशल प्रशिक्षण या पारिवारिक जिम्मेदारियों के अनुकूल शिक्षा.');
add('after12','After class 12~बारावीनंतर~12वीं के बाद','Choose a recognized qualification and a realistic backup based on subjects and long-term career interest.~विषय व करिअर आवडीनुसार मान्य शिक्षण आणि व्यवहार्य पर्याय निवडा.~विषय और करियर रुचि के अनुसार मान्य योग्यता और व्यावहारिक विकल्प चुनें.','cet nta ugc shivaji',
'Record studied subjects, strengths, preferred occupations and family constraints before selecting courses.~अभ्यासलेले विषय, क्षमता, पसंतीचे काम आणि कौटुंबिक मर्यादा आधी लिहा.~पढ़े विषय, क्षमताएँ, पसंदीदा पेशे और पारिवारिक सीमाएँ पहले लिखें.',
'Read the current admission brochure for each course, subject eligibility, entrance exam and counseling procedure; apply through official channels.~प्रत्येक अभ्यासक्रमाचे प्रवेश माहितीपत्रक, विषय पात्रता, परीक्षा व समुपदेशन प्रक्रिया पहा; अधिकृत मार्गाने अर्ज करा.~प्रत्येक पाठ्यक्रम की प्रवेश पुस्तिका, विषय पात्रता, परीक्षा और काउंसलिंग देखें; आधिकारिक माध्यम से आवेदन करें.',
'Compare degree duration, hostel or commute, exam fees, required equipment and any education loan conditions in writing.~पदवीचा कालावधी, वसतिगृह किंवा प्रवास, परीक्षा शुल्क, साहित्य व कर्जाच्या अटी लेखी तुलना करा.~डिग्री अवधि, छात्रावास या यात्रा, परीक्षा फीस, उपकरण और ऋण शर्तों की लिखित तुलना करें.',
'Attend classes regularly, seek academic help promptly, complete projects and build employability skills alongside the qualification.~नियमित वर्ग, वेळेवर शैक्षणिक मदत, प्रकल्प व अभ्यासासोबत रोजगार कौशल्य वाढवा.~नियमित कक्षा, समय पर शैक्षिक मदद, परियोजनाएँ और रोजगार कौशल विकसित करें.',
'Confirm completion requirements, internships and registration if the profession requires it; begin job or higher-study applications before graduation.~पूर्णत्व अटी, इंटर्नशिप व आवश्यक व्यावसायिक नोंदणी तपासा; पदवीपूर्वीच नोकरी किंवा उच्चशिक्षण अर्ज सुरू करा.~पूर्णता, इंटर्नशिप और आवश्यक पेशेवर पंजीकरण देखें; स्नातक से पहले नौकरी या उच्च शिक्षा आवेदन शुरू करें.',
'If admission is not available, consider a recognized general degree, diploma or a carefully planned reattempt, not an unrecognized course.~प्रवेश न मिळाल्यास मान्य सामान्य पदवी, डिप्लोमा किंवा नियोजित पुनर्परीक्षा पहा; अमान्य अभ्यासक्रम टाळा.~प्रवेश न मिले तो मान्य सामान्य डिग्री, डिप्लोमा या योजनाबद्ध पुनःप्रयास देखें; अमान्य पाठ्यक्रम से बचें.');
add('science','Science (PCM / PCB)~विज्ञान (PCM / PCB)~विज्ञान (PCM / PCB)','Science links mathematics, biology, experiments and analytical thinking to many careers.~विज्ञान गणित, जीवशास्त्र, प्रयोग आणि विश्लेषणात्मक विचार अनेक करिअरशी जोडते.~विज्ञान गणित, जीवविज्ञान, प्रयोग और विश्लेषण को कई करियर से जोड़ता है.','cet nta shivaji',
'Decide whether mathematics, biology or both match your interests; do not choose science solely because of social pressure.~गणित, जीवशास्त्र किंवा दोन्ही आपल्याला आवडतात का ठरवा; सामाजिक दबावामुळे विज्ञान निवडू नका.~गणित, जीवविज्ञान या दोनों में रुचि देखें; सामाजिक दबाव में विज्ञान न चुनें.',
'Check the junior college subject combinations and lab provision; check the entrance subjects for each target degree before committing.~कनिष्ठ महाविद्यालयातील विषय संयोजन व प्रयोगशाळा सुविधा पहा; लक्ष्य पदवीसाठी प्रवेशाचे विषय आधी तपासा.~जूनियर कॉलेज के विषय संयोजन और लैब देखें; लक्षित डिग्री की प्रवेश विषय शर्तें पहले जाँचें.',
'Budget for laboratory materials, textbooks, transport and preparation resources. Begin with school resources and free learning before purchasing coaching.~प्रयोग साहित्य, पुस्तके, प्रवास व परीक्षा तयारीचा खर्च मोजा. महाग क्लासपूर्वी शाळा व मोफत साधने वापरा.~लैब सामग्री, किताब, यात्रा और तैयारी खर्च जोड़ें। महंगी कोचिंग से पहले स्कूल और मुफ्त साधन उपयोग करें.',
'Practice problems and practical records weekly; distinguish theory, measurements, and interpretation. Try a simple supervised science project.~दर आठवड्याला प्रश्न व प्रयोग नोंदी करा; सिद्धांत, मापन व निष्कर्ष वेगळे ओळखा. देखरेखीखाली छोटा विज्ञान प्रकल्प करा.~साप्ताहिक प्रश्न और प्रयोग रिकॉर्ड करें; सिद्धांत, मापन और निष्कर्ष अलग रखें। निगरानी में छोटा विज्ञान प्रोजेक्ट करें.',
'Compare degree options in engineering, life sciences, agriculture, technology and general science; requirements vary by subjects and institution.~अभियांत्रिकी, जीवनविज्ञान, कृषी, तंत्रज्ञान व सामान्य विज्ञान पदवी तुलना करा; पात्रता विषय व संस्थेनुसार बदलते.~इंजीनियरिंग, जीवनविज्ञान, कृषि, तकनीक और सामान्य विज्ञान डिग्री की तुलना करें; पात्रता विषय और संस्था के अनुसार बदलती है.',
'Explore BSc, diploma or other recognized options when your preferred professional seat is unavailable.~पसंतीची व्यावसायिक जागा न मिळाल्यास BSc, डिप्लोमा किंवा इतर मान्य पर्याय पहा.~पसंदीदा पेशेवर सीट न मिले तो BSc, डिप्लोमा या अन्य मान्य विकल्प देखें.');
add('commerce','Commerce~वाणिज्य~वाणिज्य','Commerce connects accounting, business, economics and management to employment and enterprise.~वाणिज्य लेखा, व्यवसाय, अर्थशास्त्र व व्यवस्थापन रोजगार व उद्योगाशी जोडते.~वाणिज्य लेखांकन, व्यवसाय, अर्थशास्त्र और प्रबंधन को रोजगार और उद्यम से जोड़ता है.','shivaji ugc',
'Check whether you enjoy working with numbers, financial records, enterprise and communication; mathematics requirements may differ by course.~आकडे, लेखा नोंदी, उद्योग आणि संवाद आवडतात का पहा; गणिताची अट अभ्यासक्रमानुसार बदलते.~संख्या, हिसाब, उद्यम और संवाद में रुचि देखें; गणित की शर्त पाठ्यक्रम अनुसार बदलती है.',
'Compare junior college commerce subjects, BCom and management courses; check professional accounting routes separately.~कनिष्ठ महाविद्यालयाचे वाणिज्य विषय, BCom व व्यवस्थापन पर्याय पहा; व्यावसायिक लेखा मार्ग स्वतंत्र तपासा.~जूनियर कॉलेज वाणिज्य विषय, BCom और प्रबंधन विकल्प देखें; पेशेवर लेखांकन मार्ग अलग जाँचें.',
'Budget for college, transport, books, calculator or computer and additional professional examination registration only if selected.~कॉलेज, प्रवास, पुस्तके, कॅल्क्युलेटर किंवा संगणक आणि निवडल्यास व्यावसायिक परीक्षा शुल्क मोजा.~कॉलेज, यात्रा, किताबें, कैलकुलेटर या कंप्यूटर तथा चुने जाने पर पेशेवर परीक्षा शुल्क जोड़ें.',
'Practice bookkeeping, spreadsheets, written communication and small business case studies using fictional data.~काल्पनिक माहितीवर लेखा, स्प्रेडशीट, लेखी संवाद आणि छोट्या व्यवसाय प्रकरणांचा सराव करा.~काल्पनिक डेटा पर लेखांकन, स्प्रेडशीट, लिखित संवाद और छोटे व्यावसायिक केस का अभ्यास करें.',
'Consider accounting assistant, operations, retail, banking-related roles or further qualifications; review actual job descriptions.~लेखा सहाय्यक, संचालन, किरकोळ व्यापार, बँकिंग संबंधी भूमिका किंवा पुढील शिक्षण विचारात घ्या; प्रत्यक्ष पदाची माहिती पहा.~लेखा सहायक, संचालन, खुदरा, बैंकिंग से जुड़े काम या आगे की योग्यता देखें; वास्तविक नौकरी विवरण पढ़ें.',
'Alternatives include general BCom, recognized vocational accounting courses or business studies; professional credentials have additional requirements.~पर्याय BCom, मान्य व्यावसायिक लेखा अभ्यासक्रम किंवा व्यवसाय शिक्षण; व्यावसायिक प्रमाणपत्रांस अतिरिक्त अटी आहेत.~विकल्प BCom, मान्य व्यावसायिक लेखांकन पाठ्यक्रम या व्यवसाय शिक्षा हैं; पेशेवर प्रमाणपत्र की अतिरिक्त शर्तें हैं.');
add('arts','Arts and humanities~कला व मानवविद्या~कला और मानविकी','Arts builds understanding of society, languages, history, economics and creative practice.~कला शाखा समाज, भाषा, इतिहास, अर्थशास्त्र व सर्जनशीलतेची समज वाढवते.~कला समाज, भाषा, इतिहास, अर्थशास्त्र और रचनात्मकता की समझ विकसित करती है.','shivaji ugc cet',
'Select subjects that spark curiosity; explore writing, research, people-facing work and creative skills.~जिज्ञासा वाढवणारे विषय निवडा; लेखन, संशोधन, लोकांशी काम व सर्जनशील कौशल्ये शोधा.~जिज्ञासा बढ़ाने वाले विषय चुनें; लेखन, शोध, लोगों के साथ काम और रचनात्मक कौशल देखें.',
'Check available school subject combinations and degree options such as BA, social science, design or law; verify entry requirements separately.~शाळेतील विषय आणि BA, समाजविज्ञान, डिझाइन किंवा कायदा पदवी पहा; प्रत्येकाची प्रवेश पात्रता स्वतंत्र तपासा.~स्कूल विषय और BA, सामाजिक विज्ञान, डिजाइन या कानून विकल्प देखें; प्रत्येक की प्रवेश पात्रता अलग जाँचें.',
'Compare tuition, books, travel and project materials; include any portfolio or entrance preparation only if needed.~फी, पुस्तके, प्रवास व प्रकल्प साहित्य तुलना करा; आवश्यक असल्यास पोर्टफोलिओ किंवा प्रवेश तयारी समाविष्ट करा.~फीस, किताब, यात्रा और परियोजना सामग्री देखें; जरूरी हो तो पोर्टफोलियो या प्रवेश तैयारी जोड़ें.',
'Read widely, write summaries, analyze local issues and build communication and research skills.~विविध वाचन, सारांश लेखन, स्थानिक प्रश्नांचे विश्लेषण आणि संवाद व संशोधन कौशल्य वाढवा.~विविध पढ़ाई, सारांश लेखन, स्थानीय मुद्दों का विश्लेषण और संवाद व शोध कौशल बढ़ाएँ.',
'Explore education, social work, communication, creative industries and postgraduate study; some roles require specific further credentials.~शिक्षण, समाजकार्य, संवाद, सर्जनशील उद्योग व पदव्युत्तर शिक्षण पहा; काही भूमिकांसाठी पुढील विशिष्ट पात्रता लागते.~शिक्षा, सामाजिक कार्य, संवाद, रचनात्मक उद्योग और स्नातकोत्तर पढ़ाई देखें; कुछ कामों में विशेष अतिरिक्त योग्यता चाहिए.',
'An academic BA can be paired with digital, language or practical skills instead of treating a single exam as the only career outcome.~BA सोबत डिजिटल, भाषा किंवा व्यावहारिक कौशल्य जोडता येते; एकच परीक्षा अंतिम करिअर नाही.~BA के साथ डिजिटल, भाषा या व्यावहारिक कौशल जोड़ें; एक परीक्षा ही करियर का एकमात्र परिणाम नहीं.');
add('engineer','Engineering and diploma~अभियांत्रिकी आणि डिप्लोमा~इंजीनियरिंग और डिप्लोमा','Design and solve practical problems in civil, mechanical, electrical, electronics and computing disciplines.~स्थापत्य, यांत्रिकी, विद्युत, इलेक्ट्रॉनिक्स व संगणक क्षेत्रांतील समस्या सोडवा.~सिविल, मैकेनिकल, विद्युत, इलेक्ट्रॉनिक्स और कंप्यूटर क्षेत्र की समस्याएँ हल करें.','cet nta dte ugc',
'Try mathematics, drawing, coding or making a model; select branch by work interest rather than job promises.~गणित, रेखाटन, कोडिंग किंवा मॉडेल करून पहा; नोकरीच्या आश्वासनाऐवजी कामाच्या आवडीवर शाखा निवडा.~गणित, ड्राइंग, कोडिंग या मॉडल बनाकर देखें; नौकरी के वादे के बजाय रुचि से शाखा चुनें.',
'Check JEE Main, MHT-CET or the appropriate diploma prospectus and the current counseling rules. Confirm institutional approval and affiliation.~JEE Main, MHT-CET किंवा संबंधित डिप्लोमा माहितीपत्रक व समुपदेशन नियम तपासा. संस्थेची मान्यता पहा.~JEE Main, MHT-CET या संबंधित डिप्लोमा पुस्तिका और काउंसलिंग नियम देखें। संस्था की मान्यता जाँचें.',
'Compare government, aided and private colleges using all-year tuition, lab charges, laptop, transport or hostel, food and examinations. Request loan collateral and repayment rules in writing.~सरकारी, अनुदानित व खासगी कॉलेजांची सर्व वर्षांची फी, लॅब, लॅपटॉप, प्रवास किंवा वसतिगृह, भोजन व परीक्षा खर्च तुलना करा. कर्जाची तारण व परतफेड अट लेखी घ्या.~सरकारी, सहायता-प्राप्त और निजी कॉलेज की पूरी अवधि की फीस, लैब, लैपटॉप, यात्रा या छात्रावास, भोजन और परीक्षा खर्च देखें। ऋण की जमानत और भुगतान नियम लिखित लें.',
'Build branch-specific design and troubleshooting skills through labs, teamwork, projects and internships. Maintain a portfolio and safety awareness.~लॅब, संघकार्य, प्रकल्प व इंटर्नशिपद्वारे शाखेनुसार रचना व समस्या सोडवण्याचे कौशल्य वाढवा. पोर्टफोलिओ व सुरक्षितता जपा.~लैब, टीम, परियोजनाओं और इंटर्नशिप से शाखा-विशिष्ट डिजाइन व समस्या समाधान सीखें। पोर्टफोलियो और सुरक्षा रखें.',
'Prepare for entry roles such as junior engineer, technician, software developer, site or quality engineer, according to qualification and branch.~पात्रता व शाखेनुसार कनिष्ठ अभियंता, तंत्रज्ञ, सॉफ्टवेअर, साइट किंवा गुणवत्ता अभियंता पदाची तयारी करा.~योग्यता और शाखा के अनुसार जूनियर इंजीनियर, तकनीशियन, सॉफ्टवेयर, साइट या गुणवत्ता इंजीनियर की तैयारी करें.',
'Compare diploma progression subject to rules, general science, computing or recognized trade training; higher study, specialization and entrepreneurship are later options.~नियमांनुसार डिप्लोमातून पुढील शिक्षण, सामान्य विज्ञान, संगणक किंवा मान्य ट्रेड पर्याय पहा; पुढे उच्चशिक्षण, विशेष शाखा व उद्योग शक्य आहेत.~नियमों के अनुसार डिप्लोमा की आगे की पढ़ाई, सामान्य विज्ञान, कंप्यूटर या मान्य ट्रेड देखें; आगे उच्च शिक्षा, विशेषज्ञता व उद्यम संभव हैं.');
add('architecture-design','Architecture and design~वास्तुकला आणि डिझाइन~वास्तुकला और डिजाइन','Create usable spaces or products through drawing, observation and design; architecture has specific professional requirements.~रेखाटन, निरीक्षण व रचनेतून वापरण्यायोग्य जागा किंवा उत्पादने बनवा; वास्तुकलेस विशेष व्यावसायिक अटी आहेत.~ड्राइंग, अवलोकन और डिजाइन से उपयोगी स्थान या उत्पाद बनाएँ; वास्तुकला की विशेष पेशेवर शर्तें हैं.','coa cet ugc',
'Practice sketching and visual problem-solving; explore buildings, layouts and user needs.~रेखाटन व दृश्य समस्या सोडवण्याचा सराव करा; इमारती, मांडणी व वापरकर्त्यांची गरज पहा.~स्केच और दृश्य समस्या समाधान सीखें; इमारत, लेआउट और उपयोगकर्ता की जरूरत देखें.',
'Distinguish architecture from product, graphic or interior design. Verify current course-specific aptitude tests and recognition.~वास्तुकला व उत्पादन, ग्राफिक किंवा इंटिरिअर डिझाइन वेगळे समजा. सध्याची अभ्यासक्रमनिहाय परीक्षा व मान्यता तपासा.~वास्तुकला और उत्पाद, ग्राफिक या इंटीरियर डिजाइन का फर्क समझें। पाठ्यक्रम-विशिष्ट परीक्षा और मान्यता देखें.',
'Include tuition, drawing and model materials, software, field visits and living costs; request written program fees.~फी, रेखाटन व मॉडेल साहित्य, सॉफ्टवेअर, क्षेत्रभेट व राहणी खर्च मोजा; लेखी शुल्क घ्या.~फीस, ड्राइंग और मॉडल सामग्री, सॉफ्टवेयर, क्षेत्र यात्रा और रहने का खर्च जोड़ें; लिखित शुल्क लें.',
'Practice iterative design, critiques, model-making, accessible design and ethical use of images; document a portfolio.~पुनर्रचना, अभिप्राय, मॉडेल निर्मिती, सुलभ रचना व चित्रांचा नैतिक वापर करा; पोर्टफोलिओ तयार करा.~डिजाइन सुधार, समीक्षा, मॉडल, सुलभ डिजाइन और छवियों का नैतिक उपयोग सीखें; पोर्टफोलियो बनाएँ.',
'Complete required practical experience and verify professional registration where applicable; apply with work samples.~आवश्यक प्रात्यक्षिक अनुभव पूर्ण करा व लागू असल्यास नोंदणी तपासा; कामाचे नमुने घेऊन अर्ज करा.~जरूरी व्यावहारिक अनुभव पूरा करें और लागू होने पर पंजीकरण देखें; काम के नमूनों से आवेदन करें.',
'Explore recognized drafting, building technology, visual design and allied programs if the architecture route is not feasible.~वास्तुकला शक्य नसल्यास मान्य ड्राफ्टिंग, इमारत तंत्रज्ञान, दृश्य डिझाइन व संबंधित अभ्यासक्रम पहा.~वास्तुकला संभव न हो तो मान्य ड्राफ्टिंग, भवन तकनीक, दृश्य डिजाइन और संबंधित पाठ्यक्रम देखें.');
add('doctor','Doctor / MBBS~डॉक्टर / MBBS~डॉक्टर / MBBS','Recognized medical education, clinical training and registration are required to practice as a doctor.~डॉक्टर म्हणून कामासाठी मान्य वैद्यकीय शिक्षण, क्लिनिकल प्रशिक्षण व नोंदणी आवश्यक.~डॉक्टर के रूप में काम के लिए मान्य चिकित्सा शिक्षा, क्लिनिकल प्रशिक्षण और पंजीकरण जरूरी.','nmc nta cet',
'Review your interest in biology, patient communication, scientific reasoning and long-term study. Learn about the work respectfully, without accessing private patient information.~जीवशास्त्र, रुग्णांशी संवाद, वैज्ञानिक विचार व दीर्घ अभ्यासाची आवड तपासा. खासगी रुग्ण माहिती न पाहता काम समजून घ्या.~जीवविज्ञान, रोगी संवाद, वैज्ञानिक सोच और लंबे अध्ययन की रुचि देखें। निजी रोगी जानकारी के बिना काम समझें.',
'Use current NEET-UG rules and official counseling; confirm recognition, seat allocation and admission documents before paying.~सध्याचे NEET-UG नियम व अधिकृत समुपदेशन वापरा; पैसे देण्यापूर्वी मान्यता, जागा व कागदपत्रे तपासा.~वर्तमान NEET-UG नियम और आधिकारिक काउंसलिंग देखें; भुगतान से पहले मान्यता, सीट और दस्तावेज़ जाँचें.',
'Compare government and private written fee schedules, recurring living costs, instruments, examination fees, internship arrangements and any service bond. Verify assistance eligibility separately.~सरकारी व खासगी लेखी शुल्क, राहणी, साधने, परीक्षा, इंटर्नशिप आणि सेवा करार तुलना करा. अर्थसहाय्य पात्रता वेगळी तपासा.~सरकारी और निजी लिखित शुल्क, रहने, उपकरण, परीक्षा, इंटर्नशिप और सेवा बंधन देखें। सहायता पात्रता अलग जाँचें.',
'Study foundational and clinical subjects; practice only within supervised training and respect patient safety and confidentiality.~मूलभूत व क्लिनिकल विषय शिका; फक्त देखरेखीखाली सराव करा व रुग्ण सुरक्षा आणि गोपनीयता जपा.~मूलभूत और क्लिनिकल विषय पढ़ें; केवल निगरानी में अभ्यास करें और रोगी सुरक्षा व गोपनीयता रखें.',
'Complete required examinations, internship and professional registration. Review authorized entry roles and further specialization requirements.~आवश्यक परीक्षा, इंटर्नशिप व नोंदणी पूर्ण करा. मान्य सुरुवातीची पदे व विशेष शिक्षणाच्या अटी पहा.~जरूरी परीक्षा, इंटर्नशिप और पंजीकरण पूरा करें। अधिकृत शुरुआती पद और विशेषज्ञ शिक्षा की शर्तें देखें.',
'Consider nursing, pharmacy, allied health, laboratory sciences or research as distinct professions, not substitutes for a medical licence.~नर्सिंग, फार्मसी, पूरक आरोग्यसेवा, प्रयोगशाळा विज्ञान किंवा संशोधन ही स्वतंत्र क्षेत्रे आहेत; वैद्यकीय परवान्याचे पर्याय नाहीत.~नर्सिंग, फार्मेसी, सहयोगी स्वास्थ्य, लैब विज्ञान या शोध अलग पेशे हैं; चिकित्सा लाइसेंस का विकल्प नहीं.');
add('nurse','Nursing and allied health~नर्सिंग आणि पूरक आरोग्यसेवा~नर्सिंग और सहयोगी स्वास्थ्य','Nursing and allied professions provide patient care, diagnostics and rehabilitation within their own scope.~नर्सिंग व पूरक व्यवसाय त्यांच्या कार्यक्षेत्रात रुग्णसेवा, निदान व पुनर्वसन करतात.~नर्सिंग और सहयोगी पेशे अपने कार्यक्षेत्र में देखभाल, निदान और पुनर्वास देते हैं.','inc cet',
'Explore direct patient care, laboratory work or rehabilitation; assess comfort with science, responsibility and shifts.~रुग्णसेवा, प्रयोगशाळा किंवा पुनर्वसन यांची आवड, विज्ञान, जबाबदारी व शिफ्ट विचारात घ्या.~रोगी देखभाल, लैब या पुनर्वास की रुचि, विज्ञान, जिम्मेदारी और शिफ्ट देखें.',
'Compare nursing degrees, diplomas and specific allied courses. Verify subject eligibility, current entrance or selection process, recognized institution and clinical training arrangements.~नर्सिंग पदवी, डिप्लोमा व पूरक अभ्यासक्रम तुलना करा. विषय पात्रता, परीक्षा, मान्यता व क्लिनिकल प्रशिक्षण तपासा.~नर्सिंग डिग्री, डिप्लोमा और सहयोगी पाठ्यक्रम देखें। विषय पात्रता, परीक्षा, मान्यता और क्लिनिकल प्रशिक्षण जाँचें.',
'Ask for full tuition, uniform, instruments, placement and hostel charges; verify scholarships and course eligibility before borrowing.~पूर्ण फी, गणवेश, साधने, प्लेसमेंट व वसतिगृह खर्च विचारा; कर्जापूर्वी शिष्यवृत्ती आणि अभ्यासक्रम पात्रता तपासा.~पूरी फीस, यूनिफॉर्म, उपकरण, प्लेसमेंट और छात्रावास खर्च पूछें; ऋण से पहले छात्रवृत्ति और पाठ्यक्रम पात्रता देखें.',
'Complete supervised clinical practice, communication, documentation, infection prevention and ethical professional conduct.~देखरेखीखाली क्लिनिकल सराव, संवाद, नोंदी, संसर्ग प्रतिबंध व व्यावसायिक नीती पाळा.~निगरानी में क्लिनिकल अभ्यास, संवाद, रिकॉर्ड, संक्रमण रोकथाम और पेशेवर नैतिकता सीखें.',
'Complete course and any required professional registration before applying to authorized roles in hospitals, community clinics or rehabilitation settings.~रुग्णालय, समुदाय दवाखाने किंवा पुनर्वसनातील मान्य भूमिकांना अर्जापूर्वी अभ्यासक्रम व लागू नोंदणी पूर्ण करा.~अस्पताल, सामुदायिक क्लिनिक या पुनर्वास की अधिकृत भूमिकाओं से पहले पाठ्यक्रम और लागू पंजीकरण पूरा करें.',
'If nursing is unsuitable, compare recognized laboratory technology, rehabilitation or health administration routes by scope and entry rules.~नर्सिंग योग्य नसेल तर मान्य प्रयोगशाळा तंत्रज्ञान, पुनर्वसन किंवा आरोग्य प्रशासनाचे कार्यक्षेत्र व पात्रता पहा.~नर्सिंग उपयुक्त न हो तो मान्य लैब टेक्नोलॉजी, पुनर्वास या स्वास्थ्य प्रशासन का कार्यक्षेत्र और पात्रता देखें.');
add('veterinary','Veterinary and animal health~पशुवैद्यक आणि पशू आरोग्य~पशु चिकित्सा और पशु स्वास्थ्य','Animal healthcare includes professional veterinary medicine and distinct supervised animal-support roles.~पशू आरोग्यात व्यावसायिक पशुवैद्यक व स्वतंत्र देखरेखीतील पशू सहाय्य भूमिका आहेत.~पशु स्वास्थ्य में पेशेवर पशु चिकित्सा और अलग निगरानी वाले सहायक कार्य हैं.','vci icar',
'Explore animal biology, welfare, farm visits with permission and the realities of rural fieldwork.~पशू जीवशास्त्र, कल्याण, परवानगीसह शेतभेट व ग्रामीण क्षेत्रकाम पहा.~पशु जीवविज्ञान, कल्याण, अनुमति से खेत भ्रमण और ग्रामीण फील्डवर्क देखें.',
'Check veterinary admission subject requirements, entrance route and recognized institutions through official notices.~पशुवैद्यकीय प्रवेश विषय, प्रवेश मार्ग व मान्य संस्था अधिकृत सूचनेत तपासा.~पशु चिकित्सा प्रवेश विषय, प्रवेश मार्ग और मान्य संस्था आधिकारिक सूचना से देखें.',
'Compare tuition, residential expenses, fieldwork travel, instruments and internship costs across programs.~फी, निवास, क्षेत्रभेट प्रवास, साधने व इंटर्नशिप खर्च तुलना करा.~फीस, आवास, फील्ड यात्रा, उपकरण और इंटर्नशिप खर्च की तुलना करें.',
'Learn under qualified supervision; emphasize animal welfare, biosecurity, clinical records and safe handling.~पात्र देखरेखीखाली शिका; पशू कल्याण, जैवसुरक्षा, नोंदी व सुरक्षित हाताळणीवर भर द्या.~योग्य निगरानी में सीखें; पशु कल्याण, जैव सुरक्षा, रिकॉर्ड और सुरक्षित संभाल पर ध्यान दें.',
'Complete all required professional training and registration for veterinary practice; compare actual job notices for other animal-care roles.~पशुवैद्यकीय कामासाठी आवश्यक प्रशिक्षण व नोंदणी पूर्ण करा; इतर पशू सेवा पदांची प्रत्यक्ष जाहिरात पहा.~पशु चिकित्सा के लिए आवश्यक प्रशिक्षण और पंजीकरण पूरा करें; अन्य पशु देखभाल कार्य की वास्तविक सूचना देखें.',
'Explore dairy management, animal husbandry training or agricultural study as distinct options that do not authorize veterinary practice.~दुग्ध व्यवस्थापन, पशुपालन प्रशिक्षण किंवा कृषी शिक्षण स्वतंत्र पर्याय आहेत; पशुवैद्यकीय कामाची परवानगी देत नाहीत.~डेयरी प्रबंधन, पशुपालन प्रशिक्षण या कृषि अलग विकल्प हैं; पशु चिकित्सा की अनुमति नहीं देते.');
add('scientist','Science, research and biotechnology~विज्ञान, संशोधन आणि जैवतंत्रज्ञान~विज्ञान, शोध और जैव प्रौद्योगिकी','Research careers use experiments, data and evidence to answer questions and develop knowledge.~संशोधनात प्रयोग, माहिती व पुरावा वापरून प्रश्न सोडवले जातात.~शोध में प्रयोग, डेटा और साक्ष्य से प्रश्न हल होते हैं.','ugc shivaji swayam',
'Pick a scientific question you enjoy; learn how evidence differs from a guess, and seek supervised lab exposure.~आवडता विज्ञान प्रश्न निवडा; पुरावा व अंदाजातील फरक समजा, देखरेखीतील प्रयोग पहा.~पसंदीदा वैज्ञानिक प्रश्न चुनें; साक्ष्य और अनुमान का फर्क समझें, निगरानी में लैब देखें.',
'Compare recognized BSc, integrated and applied science programs with subject-specific entry rules.~मान्य BSc, एकात्मिक व उपयोजित विज्ञान अभ्यासक्रम व त्यांची विषय पात्रता तुलना करा.~मान्य BSc, एकीकृत और अनुप्रयुक्त विज्ञान पाठ्यक्रम की विषय पात्रता देखें.',
'Compare fees, books, laboratory, computing and fieldwork expenses; investigate funded research opportunities through official notices.~फी, पुस्तके, लॅब, संगणक व क्षेत्रकाम खर्च तुलना करा; निधीयुक्त संशोधन संधी अधिकृत सूचनेत पहा.~फीस, किताब, लैब, कंप्यूटर और फील्डवर्क खर्च देखें; वित्तपोषित शोध अवसर आधिकारिक सूचना से जाँचें.',
'Practice reproducible observation, statistics, responsible data management and communication. Document experiments and seek research mentoring.~पुनरुत्पादक निरीक्षण, सांख्यिकी, जबाबदार माहिती व्यवस्थापन व संवाद शिका. प्रयोग नोंदवा व मार्गदर्शक शोधा.~दोहराने योग्य अवलोकन, सांख्यिकी, जिम्मेदार डेटा प्रबंधन और संवाद सीखें। प्रयोग दर्ज करें और मार्गदर्शक खोजें.',
'Look for authorized lab assistant, research assistant, quality-control or analytical roles based on actual qualification requirements.~प्रत्यक्ष पात्रतेनुसार लॅब सहाय्यक, संशोधन सहाय्यक, गुणवत्ता नियंत्रण किंवा विश्लेषण पदे शोधा.~वास्तविक योग्यता के अनुसार लैब सहायक, शोध सहायक, गुणवत्ता नियंत्रण या विश्लेषण कार्य देखें.',
'Further MSc, research degrees or applied technology may be appropriate depending on subject and career goals.~विषय व उद्दिष्टानुसार MSc, संशोधन पदवी किंवा उपयोजित तंत्रज्ञान योग्य पर्याय असू शकतात.~विषय और लक्ष्य के अनुसार MSc, शोध डिग्री या अनुप्रयुक्त तकनीक उपयुक्त विकल्प हो सकते हैं.');
add('pilot','Commercial pilot~व्यावसायिक वैमानिक~कमर्शियल पायलट','Pilot training requires medical fitness, examination, approved flying training and licence requirements; employment is separate.~वैमानिक प्रशिक्षणास वैद्यकीय पात्रता, परीक्षा, मान्य उड्डाण प्रशिक्षण व परवाना अटी लागतात; नोकरी स्वतंत्र आहे.~पायलट प्रशिक्षण में मेडिकल योग्यता, परीक्षा, मान्य उड़ान प्रशिक्षण और लाइसेंस शर्तें हैं; नौकरी अलग है.','dgca dgcaExam',
'Review the current DGCA medical and educational requirements before paying for training. Discuss lifestyle, travel and financial risk with family.~प्रशिक्षण शुल्कापूर्वी सध्याच्या DGCA वैद्यकीय व शैक्षणिक अटी पहा. जीवनशैली, प्रवास व आर्थिक जोखीम कुटुंबाशी ठरवा.~प्रशिक्षण भुगतान से पहले DGCA की वर्तमान मेडिकल और शिक्षा शर्तें देखें। जीवनशैली, यात्रा और आर्थिक जोखिम परिवार से तय करें.',
'Compare approved flight training organizations, written training arrangements, flying availability and examination process. Verify status directly with DGCA.~मान्य उड्डाण संस्था, लेखी प्रशिक्षण, उड्डाण उपलब्धता व परीक्षा प्रक्रिया तुलना करा. DGCA वर स्थिती तपासा.~मान्य उड़ान संस्थाएँ, लिखित प्रशिक्षण, उड़ान उपलब्धता और परीक्षा प्रक्रिया देखें। DGCA से स्थिति जाँचें.',
'Request itemized flight hours, ground school, exams, medical, accommodation, travel, repeat-training and post-licence costs. Compare realistic financing and refund terms; do not assume a guaranteed airline job.~उड्डाण तास, ग्राउंड स्कूल, परीक्षा, वैद्यकीय, निवास, प्रवास, पुनर्प्रशिक्षण व परवान्यानंतरचा खर्च लेखी घ्या. वित्त व परतावा अटी पहा; विमान कंपनीची नोकरी हमखास मानू नका.~उड़ान घंटे, ग्राउंड स्कूल, परीक्षा, मेडिकल, आवास, यात्रा, दोबारा प्रशिक्षण और लाइसेंस बाद के खर्च लिखित लें। वित्त और वापसी नियम देखें; एयरलाइन नौकरी निश्चित न मानें.',
'Complete training and ground examination requirements under approved supervision; maintain your training and flight records and prioritize safety.~मान्य देखरेखीखाली प्रशिक्षण व परीक्षा पूर्ण करा; प्रशिक्षण व उड्डाण नोंदी जपा आणि सुरक्षेला प्राधान्य द्या.~मान्य निगरानी में प्रशिक्षण और परीक्षा पूरी करें; प्रशिक्षण व उड़ान रिकॉर्ड रखें और सुरक्षा पहले रखें.',
'Apply for the relevant licence only when eligible and complete employer selection and any required additional training separately.~पात्रतेनंतर संबंधित परवान्यास अर्ज करा; नियोक्ता निवड व अतिरिक्त आवश्यक प्रशिक्षण स्वतंत्र पूर्ण करा.~पात्र होने पर संबंधित लाइसेंस के लिए आवेदन करें; नियोक्ता चयन और आवश्यक अतिरिक्त प्रशिक्षण अलग पूरा करें.',
'Compare ground operations, airport services, aviation technical study or other careers if flying is medically or financially impractical.~वैद्यकीय किंवा आर्थिक कारणाने उड्डाण शक्य नसेल तर विमानतळ संचालन, सेवा, तांत्रिक शिक्षण किंवा इतर मार्ग पहा.~मेडिकल या आर्थिक वजह से उड़ान संभव न हो तो एयरपोर्ट संचालन, सेवा, तकनीकी शिक्षा या अन्य रास्ते देखें.');
add('cabin-crew','Cabin crew and airport services~केबिन क्रू आणि विमानतळ सेवा~केबिन क्रू और एयरपोर्ट सेवा','Passenger safety, customer support and airport operations are distinct employer-specific roles.~प्रवासी सुरक्षा, ग्राहक मदत व विमानतळ संचालन स्वतंत्र नियोक्तानिहाय भूमिका आहेत.~यात्री सुरक्षा, ग्राहक सहायता और एयरपोर्ट संचालन नियोक्ता-विशिष्ट कार्य हैं.','dgca ncs',
'Practice communication, teamwork and service skills; explore shift patterns and actual duties.~संवाद, संघकार्य व सेवा कौशल्यांचा सराव करा; शिफ्ट व प्रत्यक्ष काम पहा.~संवाद, टीम और सेवा कौशल सीखें; शिफ्ट और वास्तविक कार्य देखें.',
'Read current job requirements directly from airlines or airports; verify necessary training and recruitment stages. Avoid agents promising guaranteed jobs.~विमान कंपनी किंवा विमानतळावर अधिकृत भरती अटी व प्रशिक्षण पहा; हमखास नोकरी सांगणारे एजंट टाळा.~एयरलाइन या एयरपोर्ट की आधिकारिक भर्ती शर्तें और प्रशिक्षण देखें; नौकरी की गारंटी देने वाले एजेंट से बचें.',
'Compare any recognized course fee, uniforms, travel, relocation and living costs; do not pay large recruitment deposits.~मान्य अभ्यासक्रम शुल्क, गणवेश, प्रवास, स्थलांतर व राहणी खर्च पहा; मोठी भरती ठेव देऊ नका.~मान्य पाठ्यक्रम फीस, यूनिफॉर्म, यात्रा, स्थानांतरण और रहने का खर्च देखें; बड़ी भर्ती जमा राशि न दें.',
'Build customer service, language and teamwork experience; complete the specific employer’s approved safety training after selection where required.~ग्राहक सेवा, भाषा व संघकार्य अनुभव वाढवा; निवडीनंतर आवश्यक नियोक्त्याचे मान्य सुरक्षा प्रशिक्षण पूर्ण करा.~ग्राहक सेवा, भाषा और टीम अनुभव लें; चयन के बाद आवश्यक नियोक्ता का मान्य सुरक्षा प्रशिक्षण पूरा करें.',
'Apply through verified recruitment pages; compare job terms, shift, base city and take-home pay before accepting.~सत्यापित भरती पानावर अर्ज करा; करार, शिफ्ट, शहर व हातात येणारा पगार पाहून स्वीकारा.~सत्यापित भर्ती पेज पर आवेदन करें; अनुबंध, शिफ्ट, शहर और हाथ में वेतन देखकर स्वीकारें.',
'Customer service, hospitality, travel operations and recognized technical aviation courses are alternatives.~ग्राहक सेवा, आदरातिथ्य, पर्यटन संचालन व मान्य तांत्रिक विमान शिक्षण हे पर्याय आहेत.~ग्राहक सेवा, आतिथ्य, यात्रा संचालन और मान्य तकनीकी विमान शिक्षा विकल्प हैं.');
export default rows;

rows.push(...[
  {
    "id": "bsc-agri",
    "title": {
      "en": "BSc Agriculture and careers",
      "mr": "BSc कृषी व करिअर",
      "hi": "BSc कृषि और करियर"
    },
    "overview": {
      "en": "Agriculture degrees cover crops, soils, farm economics and related science; pathways include extension, agribusiness, research and technical roles.",
      "mr": "कृषी पदवीत पीक, माती, शेती अर्थशास्त्र व विज्ञान असते; विस्तार सेवा, कृषी व्यवसाय, संशोधन व तांत्रिक कामाचे मार्ग आहेत.",
      "hi": "कृषि डिग्री में फसल, मिट्टी, कृषि अर्थशास्त्र और विज्ञान हैं; विस्तार, कृषि व्यवसाय, शोध और तकनीकी भूमिकाएँ हैं।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Review MPKV's constituent colleges, including Kolhapur; check current agriculture admission eligibility on Maharashtra CET Cell.",
          "mr": "MPKV ची घटक महाविद्यालये, कोल्हापूरसह, पाहा; महाराष्ट्र CET Cell वर सध्याची कृषी प्रवेश पात्रता तपासा.",
          "hi": "MPKV के घटक कॉलेज, कोल्हापुर सहित, देखें; महाराष्ट्र CET Cell पर वर्तमान कृषि प्रवेश पात्रता जाँचें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Note your current class and subjects, willingness to commute or relocate, and interest in crop science, field work, agribusiness or research.",
          "mr": "इयत्ता, विषय, प्रवास/स्थलांतराची तयारी व पीकविज्ञान, क्षेत्रीय काम, कृषिव्यवसाय किंवा संशोधनातील आवड लिहा.",
          "hi": "कक्षा, विषय, यात्रा/स्थान बदलने की तैयारी और फसल विज्ञान, क्षेत्र कार्य, कृषि व्यवसाय या शोध में रुचि लिखें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Compare nearby recognized agricultural colleges using official admission information. Check course recognition, subjects, practical training and costs, then explore career options.",
          "mr": "अधिकृत प्रवेश माहितीतून जवळची मान्य कृषी महाविद्यालये तुलना करा. मान्यता, विषय, प्रात्यक्षिक प्रशिक्षण व खर्च तपासून करिअर पर्याय पाहा.",
          "hi": "आधिकारिक प्रवेश जानकारी से नज़दीकी मान्य कृषि कॉलेज तुलना करें। मान्यता, विषय, व्यावहारिक प्रशिक्षण और लागत जाँचकर करियर देखें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare instruction, travel, field tools, protective equipment and practical inputs. Seek written quotes and local extension advice before investing; verify scheme eligibility.",
          "mr": "शिक्षण, प्रवास, शेतातील साधने, सुरक्षा साहित्य व प्रात्यक्षिक खर्च तुलना करा. गुंतवणुकीपूर्वी लेखी दर व कृषी सल्ला घ्या; योजना पात्रता तपासा.",
          "hi": "पढ़ाई, यात्रा, खेत के औजार, सुरक्षा सामग्री और व्यावहारिक खर्च देखें। निवेश से पहले लिखित मूल्य और कृषि सलाह लें; योजना पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Check the current admission notification for the academic documents, subjects, dates and application requirements. Keep any marksheets or certificates private.",
          "mr": "शैक्षणिक कागदपत्रे, विषय, तारखा व अर्ज नियमांसाठी नवीन प्रवेश सूचना तपासा. गुणपत्रिका व प्रमाणपत्रे खाजगी ठेवा.",
          "hi": "शैक्षिक दस्तावेज़, विषय, तारीख और आवेदन नियमों के लिए वर्तमान प्रवेश सूचना देखें। अंकपत्र और प्रमाणपत्र निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
          "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
          "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
        }
      }
    ],
    "sources": [
      {
        "label": "MPKV constituent colleges",
        "url": "https://www.mpkv.ac.in/Education/EduConstituenClg"
      },
      {
        "label": "Maharashtra State CET Cell",
        "url": "https://cetcell.mahacet.org/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
      "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
      "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
    }
  },
  {
    "id": "soil",
    "title": {
      "en": "Soil testing / analysis",
      "mr": "माती परीक्षण",
      "hi": "मिट्टी की जाँच"
    },
    "overview": {
      "en": "A soil test helps understand nutrient status and soil conditions; treatment recommendations need crop and local professional context.",
      "mr": "माती परीक्षण पोषकद्रव्ये व मातीची स्थिती समजण्यास मदत करते; उपायांसाठी पीक व स्थानिक तज्ज्ञ संदर्भ आवश्यक आहे.",
      "hi": "मिट्टी की जाँच पोषक तत्व और स्थिति समझने में मदद करती है; उपचार के लिए फसल और स्थानीय विशेषज्ञ संदर्भ चाहिए।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Contact a recognized soil-testing lab or agriculture extension service for sample instructions; keep your report private.",
          "mr": "नमुना घेण्याच्या सूचनांसाठी मान्य माती परीक्षण प्रयोगशाळा किंवा कृषी विस्तार सेवेशी संपर्क करा; अहवाल खाजगी ठेवा.",
          "hi": "नमूना लेने के निर्देश हेतु मान्य मिट्टी जाँच लैब या कृषि विस्तार सेवा से संपर्क करें; रिपोर्ट निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Identify the crop, broad soil concern and whether a recent test exists. Keep a non-identifying observation log; ask a recognized lab about sampling.",
          "mr": "पीक, मातीची मुख्य समस्या व अलीकडील चाचणी आहे का ते लिहा. अनामिक निरीक्षणे ठेवा; नमुन्यासाठी मान्य प्रयोगशाळेला विचारा.",
          "hi": "फसल, मिट्टी की मुख्य समस्या और हाल की जाँच है या नहीं, नोट करें। पहचान रहित निरीक्षण रखें; नमूने के लिए मान्य लैब से पूछें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Use a qualified agronomist or soil laboratory to interpret the report and decide crop-specific actions. Never derive fertilizer or pesticide rates from generic online guidance.",
          "mr": "अहवालाचा अर्थ व पीकविशिष्ट कृती पात्र कृषितज्ज्ञ/प्रयोगशाळेकडून ठरवा. सामान्य ऑनलाइन माहितीतून खत किंवा कीटकनाशकाचे प्रमाण ठरवू नका.",
          "hi": "रिपोर्ट और फसल-विशेष कदम योग्य कृषि विशेषज्ञ/लैब से समझें। सामान्य ऑनलाइन जानकारी से खाद या कीटनाशक की मात्रा तय न करें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare instruction, travel, field tools, protective equipment and practical inputs. Seek written quotes and local extension advice before investing; verify scheme eligibility.",
          "mr": "शिक्षण, प्रवास, शेतातील साधने, सुरक्षा साहित्य व प्रात्यक्षिक खर्च तुलना करा. गुंतवणुकीपूर्वी लेखी दर व कृषी सल्ला घ्या; योजना पात्रता तपासा.",
          "hi": "पढ़ाई, यात्रा, खेत के औजार, सुरक्षा सामग्री और व्यावहारिक खर्च देखें। निवेश से पहले लिखित मूल्य और कृषि सलाह लें; योजना पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Privately keep test date, crop and relevant anonymized test results. Do not upload the full report or personal land details here.",
          "mr": "चाचणीची तारीख, पीक व संबंधित अनामिक निष्कर्ष खाजगी ठेवा. पूर्ण अहवाल किंवा जमिनीची वैयक्तिक माहिती येथे देऊ नका.",
          "hi": "जाँच तारीख, फसल और संबंधित अनाम परिणाम निजी रखें। पूरी रिपोर्ट या निजी जमीन विवरण यहाँ न दें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
          "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
          "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
        }
      }
    ],
    "sources": [
      {
        "label": "Government Soil Health Card scheme",
        "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2104403&lang=2&reg=48"
      },
      {
        "label": "MPKV constituent colleges",
        "url": "https://www.mpkv.ac.in/Education/EduConstituenClg"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
      "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
      "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
    }
  },
  {
    "id": "agritech",
    "title": {
      "en": "Precision agriculture / drones",
      "mr": "स्मार्ट शेती / ड्रोन / सेन्सर",
      "hi": "स्मार्ट खेती / ड्रोन / सेंसर"
    },
    "overview": {
      "en": "Technology can help track water, crop health or farm tasks; test a small measurable improvement before investing.",
      "mr": "तंत्रज्ञान पाणी, पिकाची स्थिती व कामे मोजण्यास मदत करते; गुंतवणुकीपूर्वी छोटा मोजता येणारा प्रयोग करा.",
      "hi": "तकनीक पानी, फसल स्वास्थ्य या कामों को मापने में मदद करती है; निवेश से पहले छोटा मापने योग्य प्रयोग करें।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Choose one problem (water use, record keeping or monitoring); seek a qualified demonstration from an agriculture extension service.",
          "mr": "पाणी, नोंदी किंवा निरीक्षण यापैकी एक समस्या निवडा; कृषी विस्तार सेवेकडून पात्र प्रात्यक्षिक घ्या.",
          "hi": "पानी, रिकॉर्ड या निगरानी में से एक समस्या चुनें; कृषि विस्तार सेवा से योग्य प्रदर्शन लें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Define the crop, farming goal or career interest. Record non-identifying observations and existing test or service information.",
          "mr": "पीक, शेतीचे उद्दिष्ट किंवा करिअरची आवड ठरवा. ओळख न दर्शवणारी निरीक्षणे व उपलब्ध चाचणी/सेवेची माहिती लिहा.",
          "hi": "फसल, खेती का लक्ष्य या करियर रुचि तय करें। पहचान रहित निरीक्षण और मौजूदा जाँच/सेवा की जानकारी लिखें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Discuss the observations with a qualified agricultural extension worker, agronomist or recognized lab. For training, verify admissions and course recognition.",
          "mr": "कृषी विस्तार अधिकारी, पात्र कृषितज्ज्ञ किंवा मान्य प्रयोगशाळेशी निरीक्षणे चर्चा करा. प्रशिक्षणासाठी प्रवेश व अभ्यासक्रमाची मान्यता तपासा.",
          "hi": "कृषि विस्तार कार्यकर्ता, योग्य विशेषज्ञ या मान्य प्रयोगशाला से निरीक्षण पर बात करें। प्रशिक्षण के लिए प्रवेश और मान्यता जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare instruction, travel, field tools, protective equipment and practical inputs. Seek written quotes and local extension advice before investing; verify scheme eligibility.",
          "mr": "शिक्षण, प्रवास, शेतातील साधने, सुरक्षा साहित्य व प्रात्यक्षिक खर्च तुलना करा. गुंतवणुकीपूर्वी लेखी दर व कृषी सल्ला घ्या; योजना पात्रता तपासा.",
          "hi": "पढ़ाई, यात्रा, खेत के औजार, सुरक्षा सामग्री और व्यावहारिक खर्च देखें। निवेश से पहले लिखित मूल्य और कृषि सलाह लें; योजना पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Keep crop observations, test dates and relevant anonymized figures. Obtain the local service’s sampling or enrolment checklist; never share land or identity documents here.",
          "mr": "पीक निरीक्षणे, चाचणीच्या तारखा व संबंधित अनामिक आकडे ठेवा. नमुना किंवा नोंदणीची स्थानिक यादी घ्या; जमीन वा ओळखपत्रे येथे पाठवू नका.",
          "hi": "फसल निरीक्षण, जाँच तारीख और संबंधित अनाम आँकड़े रखें। स्थानीय सेवा की नमूना या नामांकन सूची लें; जमीन या पहचान के दस्तावेज़ यहाँ न भेजें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
          "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
          "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
        }
      }
    ],
    "sources": [
      {
        "label": "MPKV constituent colleges",
        "url": "https://www.mpkv.ac.in/Education/EduConstituenClg"
      },
      {
        "label": "Skill India Digital Hub",
        "url": "https://www.skillindiadigital.gov.in/free-online-courses"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
      "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
      "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
    }
  },
  {
    "id": "farming",
    "title": {
      "en": "Crop farming and productivity",
      "mr": "पीक शेती व उत्पादन",
      "hi": "फसल खेती और उत्पादकता"
    },
    "overview": {
      "en": "Crop planning depends on soil, water, climate and market context; avoid universal pesticide or fertilizer prescriptions.",
      "mr": "पीक नियोजन माती, पाणी, हवामान व बाजारावर अवलंबून आहे; सार्वत्रिक औषध किंवा खताचे प्रमाण देऊ नये.",
      "hi": "फसल योजना मिट्टी, पानी, मौसम और बाजार पर निर्भर है; सार्वभौमिक दवा या खाद मात्रा न अपनाएँ।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Record the crop, main problem and observations, then consult a qualified local agriculture adviser.",
          "mr": "पीक, मुख्य अडचण व निरीक्षणे लिहा; नंतर स्थानिक पात्र कृषी सल्लागाराचा सल्ला घ्या.",
          "hi": "फसल, मुख्य समस्या और निरीक्षण लिखें; फिर योग्य स्थानीय कृषि सलाहकार से पूछें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Define the crop, farming goal or career interest. Record non-identifying observations and existing test or service information.",
          "mr": "पीक, शेतीचे उद्दिष्ट किंवा करिअरची आवड ठरवा. ओळख न दर्शवणारी निरीक्षणे व उपलब्ध चाचणी/सेवेची माहिती लिहा.",
          "hi": "फसल, खेती का लक्ष्य या करियर रुचि तय करें। पहचान रहित निरीक्षण और मौजूदा जाँच/सेवा की जानकारी लिखें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Discuss the observations with a qualified agricultural extension worker, agronomist or recognized lab. For training, verify admissions and course recognition.",
          "mr": "कृषी विस्तार अधिकारी, पात्र कृषितज्ज्ञ किंवा मान्य प्रयोगशाळेशी निरीक्षणे चर्चा करा. प्रशिक्षणासाठी प्रवेश व अभ्यासक्रमाची मान्यता तपासा.",
          "hi": "कृषि विस्तार कार्यकर्ता, योग्य विशेषज्ञ या मान्य प्रयोगशाला से निरीक्षण पर बात करें। प्रशिक्षण के लिए प्रवेश और मान्यता जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare instruction, travel, field tools, protective equipment and practical inputs. Seek written quotes and local extension advice before investing; verify scheme eligibility.",
          "mr": "शिक्षण, प्रवास, शेतातील साधने, सुरक्षा साहित्य व प्रात्यक्षिक खर्च तुलना करा. गुंतवणुकीपूर्वी लेखी दर व कृषी सल्ला घ्या; योजना पात्रता तपासा.",
          "hi": "पढ़ाई, यात्रा, खेत के औजार, सुरक्षा सामग्री और व्यावहारिक खर्च देखें। निवेश से पहले लिखित मूल्य और कृषि सलाह लें; योजना पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Keep crop observations, test dates and relevant anonymized figures. Obtain the local service’s sampling or enrolment checklist; never share land or identity documents here.",
          "mr": "पीक निरीक्षणे, चाचणीच्या तारखा व संबंधित अनामिक आकडे ठेवा. नमुना किंवा नोंदणीची स्थानिक यादी घ्या; जमीन वा ओळखपत्रे येथे पाठवू नका.",
          "hi": "फसल निरीक्षण, जाँच तारीख और संबंधित अनाम आँकड़े रखें। स्थानीय सेवा की नमूना या नामांकन सूची लें; जमीन या पहचान के दस्तावेज़ यहाँ न भेजें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
          "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
          "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
        }
      }
    ],
    "sources": [
      {
        "label": "MPKV constituent colleges",
        "url": "https://www.mpkv.ac.in/Education/EduConstituenClg"
      },
      {
        "label": "Government Soil Health Card scheme",
        "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2104403&lang=2&reg=48"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
      "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
      "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
    }
  },
  {
    "id": "dairy",
    "title": {
      "en": "Dairy and livestock",
      "mr": "दुग्ध व्यवसाय व पशुपालन",
      "hi": "डेयरी और पशुपालन"
    },
    "overview": {
      "en": "Dairy work depends on animal welfare, feed, veterinary care, cold chain and sale price.",
      "mr": "दुग्ध व्यवसाय पशू कल्याण, चारा, वैद्यकीय सेवा, थंड साठवण व विक्रीभावावर अवलंबून आहे.",
      "hi": "डेयरी पशु कल्याण, चारा, चिकित्सा, शीत भंडारण और बिक्री मूल्य पर निर्भर है।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Record milk output, feed costs and buyers for a week; consult a veterinarian for health questions.",
          "mr": "आठवडाभर दूध, चारा खर्च व खरेदीदारांची नोंद ठेवा; आरोग्य प्रश्नासाठी पशुवैद्यकाचा सल्ला घ्या.",
          "hi": "एक सप्ताह दूध, चारा खर्च और खरीदार लिखें; स्वास्थ्य के लिए पशु चिकित्सक से पूछें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Define the crop, farming goal or career interest. Record non-identifying observations and existing test or service information.",
          "mr": "पीक, शेतीचे उद्दिष्ट किंवा करिअरची आवड ठरवा. ओळख न दर्शवणारी निरीक्षणे व उपलब्ध चाचणी/सेवेची माहिती लिहा.",
          "hi": "फसल, खेती का लक्ष्य या करियर रुचि तय करें। पहचान रहित निरीक्षण और मौजूदा जाँच/सेवा की जानकारी लिखें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Discuss the observations with a qualified agricultural extension worker, agronomist or recognized lab. For training, verify admissions and course recognition.",
          "mr": "कृषी विस्तार अधिकारी, पात्र कृषितज्ज्ञ किंवा मान्य प्रयोगशाळेशी निरीक्षणे चर्चा करा. प्रशिक्षणासाठी प्रवेश व अभ्यासक्रमाची मान्यता तपासा.",
          "hi": "कृषि विस्तार कार्यकर्ता, योग्य विशेषज्ञ या मान्य प्रयोगशाला से निरीक्षण पर बात करें। प्रशिक्षण के लिए प्रवेश और मान्यता जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare instruction, travel, field tools, protective equipment and practical inputs. Seek written quotes and local extension advice before investing; verify scheme eligibility.",
          "mr": "शिक्षण, प्रवास, शेतातील साधने, सुरक्षा साहित्य व प्रात्यक्षिक खर्च तुलना करा. गुंतवणुकीपूर्वी लेखी दर व कृषी सल्ला घ्या; योजना पात्रता तपासा.",
          "hi": "पढ़ाई, यात्रा, खेत के औजार, सुरक्षा सामग्री और व्यावहारिक खर्च देखें। निवेश से पहले लिखित मूल्य और कृषि सलाह लें; योजना पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Keep crop observations, test dates and relevant anonymized figures. Obtain the local service’s sampling or enrolment checklist; never share land or identity documents here.",
          "mr": "पीक निरीक्षणे, चाचणीच्या तारखा व संबंधित अनामिक आकडे ठेवा. नमुना किंवा नोंदणीची स्थानिक यादी घ्या; जमीन वा ओळखपत्रे येथे पाठवू नका.",
          "hi": "फसल निरीक्षण, जाँच तारीख और संबंधित अनाम आँकड़े रखें। स्थानीय सेवा की नमूना या नामांकन सूची लें; जमीन या पहचान के दस्तावेज़ यहाँ न भेजें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
          "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
          "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
        }
      }
    ],
    "sources": [
      {
        "label": "MPKV constituent colleges",
        "url": "https://www.mpkv.ac.in/Education/EduConstituenClg"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      }
    ],
    "alternatives": {
      "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
      "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
      "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
    }
  },
  {
    "id": "machinery",
    "title": {
      "en": "JCB / heavy machinery operator",
      "mr": "JCB / जड यंत्रसामग्री ऑपरेटर",
      "hi": "JCB / भारी मशीन ऑपरेटर"
    },
    "overview": {
      "en": "Heavy equipment work requires supervised practical training, safety habits and job-specific credentials. Do not operate without training.",
      "mr": "जड यंत्रसामग्रीसाठी देखरेखीखाली प्रशिक्षण, सुरक्षा सवयी व कामानुसार पात्रता आवश्यक आहे. प्रशिक्षणाशिवाय यंत्र चालवू नका.",
      "hi": "भारी मशीन के लिए निगरानी में प्रशिक्षण, सुरक्षा और काम के अनुसार योग्यता आवश्यक है। प्रशिक्षण बिना मशीन न चलाएँ।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Look for recognized operator training or manufacturer-supervised apprenticeships; compare safety curriculum and total cost.",
          "mr": "मान्य ऑपरेटर प्रशिक्षण किंवा उत्पादकांच्या देखरेखीतील प्रशिक्षण शोधा; सुरक्षा अभ्यासक्रम व खर्च तुलना करा.",
          "hi": "मान्य ऑपरेटर प्रशिक्षण या निर्माता की निगरानी में अप्रेंटिसशिप खोजें; सुरक्षा पाठ्यक्रम और कुल खर्च तुलना करें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Decide whether you want operator training, a job or an equipment-service business. Check recognized practical training and safety prerequisites with the provider.",
          "mr": "ऑपरेटर प्रशिक्षण, नोकरी किंवा यंत्रसेवा व्यवसाय यापैकी ध्येय ठरवा. संस्थेकडून मान्य प्रत्यक्ष प्रशिक्षण व सुरक्षा पूर्वअटी तपासा.",
          "hi": "ऑपरेटर प्रशिक्षण, नौकरी या मशीन सेवा व्यवसाय में लक्ष्य तय करें। संस्था से मान्य व्यावहारिक प्रशिक्षण और सुरक्षा शर्तें जाँचें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Seek supervised practical instruction or an apprenticeship with a qualified provider. Never operate or repair heavy machinery based solely on online guidance.",
          "mr": "पात्र संस्थेकडून देखरेखीखाली प्रात्यक्षिक प्रशिक्षण किंवा अप्रेंटिसशिप घ्या. केवळ ऑनलाइन माहितीवरून अवजड यंत्र चालवू किंवा दुरुस्त करू नका.",
          "hi": "योग्य संस्था से निगरानी में व्यावहारिक प्रशिक्षण या अप्रेंटिसशिप लें। केवल ऑनलाइन जानकारी से भारी मशीन न चलाएँ या मरम्मत न करें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare recognized trade training, travel, safety gear, assessment and apprenticeship terms. Obtain itemized quotes and verify placement claims before paying.",
          "mr": "मान्य ट्रेड प्रशिक्षण, प्रवास, सुरक्षा साहित्य, परीक्षा व अप्रेंटिसशिप अटी तुलना करा. पैसे देण्यापूर्वी लेखी खर्च व प्लेसमेंट दावा तपासा.",
          "hi": "मान्य ट्रेड प्रशिक्षण, यात्रा, सुरक्षा सामग्री, परीक्षा और अप्रेंटिसशिप शर्तें देखें। भुगतान से पहले लिखित लागत और प्लेसमेंट दावा जाँचें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Ask the training provider or employer for exact entry, certification and safety requirements. Record training fees and supervised practice arrangements.",
          "mr": "प्रशिक्षण संस्था किंवा नियोक्त्याकडून पात्रता, प्रमाणपत्र व सुरक्षा अटींची अचूक यादी घ्या. शुल्क व देखरेखीच्या सरावाची माहिती लिहा.",
          "hi": "प्रशिक्षण संस्था या नियोक्ता से पात्रता, प्रमाणपत्र और सुरक्षा की सही सूची लें। फीस और निगरानी वाले अभ्यास की व्यवस्था नोट करें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider another recognized trade, an apprenticeship, a diploma if eligible, or related entry-level work. Compare actual employer requirements.",
          "mr": "दुसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रतेनुसार डिप्लोमा किंवा संबंधित प्रारंभिक नोकरी पहा. प्रत्यक्ष नियोक्ता अटी तुलना करा.",
          "hi": "दूसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रता अनुसार डिप्लोमा या संबंधित शुरुआती नौकरी देखें। वास्तविक नियोक्ता शर्तें तुलना करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "Skill India Digital Hub",
        "url": "https://www.skillindiadigital.gov.in/free-online-courses"
      },
      {
        "label": "National Apprenticeship Promotion Scheme",
        "url": "https://ncs.gov.in/naps2"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      }
    ],
    "alternatives": {
      "en": "Consider another recognized trade, an apprenticeship, a diploma if eligible, or related entry-level work. Compare actual employer requirements.",
      "mr": "दुसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रतेनुसार डिप्लोमा किंवा संबंधित प्रारंभिक नोकरी पहा. प्रत्यक्ष नियोक्ता अटी तुलना करा.",
      "hi": "दूसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रता अनुसार डिप्लोमा या संबंधित शुरुआती नौकरी देखें। वास्तविक नियोक्ता शर्तें तुलना करें।"
    }
  },
  {
    "id": "iti",
    "title": {
      "en": "ITI / electrician / welder / mechanic",
      "mr": "ITI / इलेक्ट्रिशियन / वेल्डर / मेकॅनिक",
      "hi": "ITI / इलेक्ट्रीशियन / वेल्डर / मैकेनिक"
    },
    "overview": {
      "en": "Trade training combines practical skills with safety and recognized credentials; apprenticeships build experience.",
      "mr": "व्यावसायिक प्रशिक्षणात कौशल्य, सुरक्षा व मान्य पात्रता असतात; शिकाऊ उमेदवारी अनुभव देते.",
      "hi": "ट्रेड प्रशिक्षण में व्यावहारिक कौशल, सुरक्षा और मान्य योग्यता हैं; अप्रेंटिसशिप अनुभव देती है।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Choose a trade and compare recognized ITI programmes and apprenticeship opportunities.",
          "mr": "एक व्यवसाय-कौशल्य निवडा व मान्य ITI अभ्यासक्रम व शिकाऊ उमेदवारी संधी तुलना करा.",
          "hi": "एक ट्रेड चुनें और मान्य ITI पाठ्यक्रम व अप्रेंटिसशिप अवसर तुलना करें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "List current skills, previous tasks and the type of work you want. Identify one skill gap and a recognized training or practice option.",
          "mr": "सध्याची कौशल्ये, केलेली कामे व हवे असलेले काम लिहा. एक कौशल्याची कमतरता आणि मान्य प्रशिक्षण पर्याय ओळखा.",
          "hi": "मौजूदा कौशल, किए काम और इच्छित काम लिखें। एक कौशल की कमी और मान्य प्रशिक्षण विकल्प पहचानें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Prepare a simple CV or practice checklist. Verify legitimate training centres, apprenticeships or vacancies through official sources; avoid upfront job fees.",
          "mr": "साधा बायोडाटा किंवा सराव यादी करा. अधिकृत स्रोतांतून खरे प्रशिक्षण केंद्र, अप्रेंटिसशिप वा रिक्त जागा तपासा; नोकरीसाठी आगाऊ पैसे देऊ नका.",
          "hi": "सरल बायोडाटा या अभ्यास सूची बनाएँ। आधिकारिक स्रोत से प्रशिक्षण केंद्र, अप्रेंटिसशिप या रिक्तियाँ देखें; नौकरी के लिए अग्रिम भुगतान न करें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare recognized trade training, travel, safety gear, assessment and apprenticeship terms. Obtain itemized quotes and verify placement claims before paying.",
          "mr": "मान्य ट्रेड प्रशिक्षण, प्रवास, सुरक्षा साहित्य, परीक्षा व अप्रेंटिसशिप अटी तुलना करा. पैसे देण्यापूर्वी लेखी खर्च व प्लेसमेंट दावा तपासा.",
          "hi": "मान्य ट्रेड प्रशिक्षण, यात्रा, सुरक्षा सामग्री, परीक्षा और अप्रेंटिसशिप शर्तें देखें। भुगतान से पहले लिखित लागत और प्लेसमेंट दावा जाँचें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Keep qualifications, experience and work samples privately. Follow the actual employer or training provider’s checklist and never send confidential personal records here.",
          "mr": "पात्रता, अनुभव व कामाचे नमुने खाजगी ठेवा. नियोक्ता किंवा प्रशिक्षण संस्थेची अचूक यादी वापरा; गोपनीय नोंदी येथे पाठवू नका.",
          "hi": "योग्यता, अनुभव और काम के नमूने निजी रखें। नियोक्ता या प्रशिक्षण संस्था की वास्तविक सूची देखें; गोपनीय रिकॉर्ड यहाँ न भेजें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider another recognized trade, an apprenticeship, a diploma if eligible, or related entry-level work. Compare actual employer requirements.",
          "mr": "दुसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रतेनुसार डिप्लोमा किंवा संबंधित प्रारंभिक नोकरी पहा. प्रत्यक्ष नियोक्ता अटी तुलना करा.",
          "hi": "दूसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रता अनुसार डिप्लोमा या संबंधित शुरुआती नौकरी देखें। वास्तविक नियोक्ता शर्तें तुलना करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "Skill India Digital Hub",
        "url": "https://www.skillindiadigital.gov.in/free-online-courses"
      },
      {
        "label": "National Apprenticeship Promotion Scheme",
        "url": "https://ncs.gov.in/naps2"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      }
    ],
    "alternatives": {
      "en": "Consider another recognized trade, an apprenticeship, a diploma if eligible, or related entry-level work. Compare actual employer requirements.",
      "mr": "दुसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रतेनुसार डिप्लोमा किंवा संबंधित प्रारंभिक नोकरी पहा. प्रत्यक्ष नियोक्ता अटी तुलना करा.",
      "hi": "दूसरा मान्य ट्रेड, अप्रेंटिसशिप, पात्रता अनुसार डिप्लोमा या संबंधित शुरुआती नौकरी देखें। वास्तविक नियोक्ता शर्तें तुलना करें।"
    }
  },
  {
    "id": "jee",
    "title": {
      "en": "JEE Main / engineering entrance",
      "mr": "JEE Main / अभियांत्रिकी प्रवेश",
      "hi": "JEE Main / इंजीनियरिंग प्रवेश"
    },
    "overview": {
      "en": "JEE Main is an engineering entrance route; dates, eligibility and counselling are cycle-specific.",
      "mr": "JEE Main हा अभियांत्रिकी प्रवेशाचा मार्ग आहे; तारीख, पात्रता व समुपदेशन प्रत्येक वर्षी बदलू शकते.",
      "hi": "JEE Main इंजीनियरिंग प्रवेश का मार्ग है; तारीख, पात्रता और काउंसलिंग हर चक्र में बदल सकती हैं।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Open NTA's current JEE information bulletin; record registration deadline and subjects yourself.",
          "mr": "NTA चे सध्याचे JEE माहितीपत्रक उघडा; नोंदणीची अंतिम तारीख व विषय लिहा.",
          "hi": "NTA का वर्तमान JEE सूचना पत्र खोलें; पंजीकरण की अंतिम तारीख और विषय लिखें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Read the latest official notification for the relevant exam cycle. Note eligibility, syllabus, exam pattern and any selection stages.",
          "mr": "संबंधित परीक्षा चक्राची नवीन अधिकृत सूचना वाचा. पात्रता, अभ्यासक्रम, परीक्षा पद्धत आणि निवड टप्पे लिहा.",
          "hi": "संबंधित परीक्षा चक्र की नवीन आधिकारिक सूचना पढ़ें। पात्रता, पाठ्यक्रम, परीक्षा पैटर्न और चयन चरण नोट करें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Create a weekly study plan from the official syllabus. Verify registration window, fees and examination instructions on the official portal before submitting.",
          "mr": "अधिकृत अभ्यासक्रमावरून साप्ताहिक अभ्यास योजना करा. अर्जापूर्वी अधिकृत पोर्टलवर नोंदणी कालावधी, शुल्क व सूचना तपासा.",
          "hi": "आधिकारिक पाठ्यक्रम से साप्ताहिक योजना बनाएँ। आवेदन से पहले पोर्टल पर पंजीकरण अवधि, शुल्क और निर्देश जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Budget official application charges, study resources, travel and possible counseling costs. Start with free official syllabi and practice questions; expensive coaching is not required to create a study plan.",
          "mr": "अधिकृत अर्ज शुल्क, अभ्यास साधने, प्रवास व समुपदेशन खर्च मोजा. मोफत अधिकृत अभ्यासक्रम व प्रश्नांपासून सुरुवात करा; अभ्यास आराखड्यास महाग क्लास आवश्यक नाही.",
          "hi": "आधिकारिक आवेदन शुल्क, अध्ययन संसाधन, यात्रा और काउंसलिंग खर्च जोड़ें। मुफ्त आधिकारिक पाठ्यक्रम और प्रश्नों से शुरुआत करें; अध्ययन योजना के लिए महंगी कोचिंग जरूरी नहीं।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Use the current recruitment/admission notice for exact documents, photograph specifications, category requirements and the closing date. Retain application confirmation privately.",
          "mr": "अचूक कागदपत्रे, फोटोचे नियम, प्रवर्गाच्या अटी व अंतिम तारखेसाठी नवीन भरती/प्रवेश सूचना वापरा. अर्जाची पावती खाजगी ठेवा.",
          "hi": "सही दस्तावेज़, फोटो नियम, श्रेणी की शर्तें और अंतिम तारीख के लिए वर्तमान सूचना देखें। आवेदन की पुष्टि निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
          "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
          "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "National Testing Agency",
        "url": "https://nta.ac.in/"
      },
      {
        "label": "Maharashtra State CET Cell",
        "url": "https://cetcell.mahacet.org/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
      "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
      "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
    }
  },
  {
    "id": "neet",
    "title": {
      "en": "NEET-UG medical entrance",
      "mr": "NEET-UG वैद्यकीय प्रवेश",
      "hi": "NEET-UG चिकित्सा प्रवेश"
    },
    "overview": {
      "en": "NEET-UG is the undergraduate medical entrance exam; current eligibility and counselling must be checked each cycle.",
      "mr": "NEET-UG ही पदवीपूर्व वैद्यकीय प्रवेश परीक्षा आहे; सध्याची पात्रता व प्रवेश प्रक्रिया तपासा.",
      "hi": "NEET-UG स्नातक चिकित्सा प्रवेश परीक्षा है; वर्तमान पात्रता और काउंसलिंग जाँचें।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Read the official current NTA bulletin and verify the applicable counselling authority.",
          "mr": "NTA चे सध्याचे अधिकृत माहितीपत्रक व संबंधित प्रवेश प्राधिकरण तपासा.",
          "hi": "NTA का वर्तमान आधिकारिक सूचना पत्र और संबंधित काउंसलिंग प्राधिकरण देखें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Read the latest official notification for the relevant exam cycle. Note eligibility, syllabus, exam pattern and any selection stages.",
          "mr": "संबंधित परीक्षा चक्राची नवीन अधिकृत सूचना वाचा. पात्रता, अभ्यासक्रम, परीक्षा पद्धत आणि निवड टप्पे लिहा.",
          "hi": "संबंधित परीक्षा चक्र की नवीन आधिकारिक सूचना पढ़ें। पात्रता, पाठ्यक्रम, परीक्षा पैटर्न और चयन चरण नोट करें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Create a weekly study plan from the official syllabus. Verify registration window, fees and examination instructions on the official portal before submitting.",
          "mr": "अधिकृत अभ्यासक्रमावरून साप्ताहिक अभ्यास योजना करा. अर्जापूर्वी अधिकृत पोर्टलवर नोंदणी कालावधी, शुल्क व सूचना तपासा.",
          "hi": "आधिकारिक पाठ्यक्रम से साप्ताहिक योजना बनाएँ। आवेदन से पहले पोर्टल पर पंजीकरण अवधि, शुल्क और निर्देश जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Budget official application charges, study resources, travel and possible counseling costs. Start with free official syllabi and practice questions; expensive coaching is not required to create a study plan.",
          "mr": "अधिकृत अर्ज शुल्क, अभ्यास साधने, प्रवास व समुपदेशन खर्च मोजा. मोफत अधिकृत अभ्यासक्रम व प्रश्नांपासून सुरुवात करा; अभ्यास आराखड्यास महाग क्लास आवश्यक नाही.",
          "hi": "आधिकारिक आवेदन शुल्क, अध्ययन संसाधन, यात्रा और काउंसलिंग खर्च जोड़ें। मुफ्त आधिकारिक पाठ्यक्रम और प्रश्नों से शुरुआत करें; अध्ययन योजना के लिए महंगी कोचिंग जरूरी नहीं।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Use the current recruitment/admission notice for exact documents, photograph specifications, category requirements and the closing date. Retain application confirmation privately.",
          "mr": "अचूक कागदपत्रे, फोटोचे नियम, प्रवर्गाच्या अटी व अंतिम तारखेसाठी नवीन भरती/प्रवेश सूचना वापरा. अर्जाची पावती खाजगी ठेवा.",
          "hi": "सही दस्तावेज़, फोटो नियम, श्रेणी की शर्तें और अंतिम तारीख के लिए वर्तमान सूचना देखें। आवेदन की पुष्टि निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
          "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
          "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "NTA medical examination information",
        "url": "https://nta.ac.in/medicalexam"
      },
      {
        "label": "National Testing Agency",
        "url": "https://nta.ac.in/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
      "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
      "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
    }
  },
  {
    "id": "mhtcet",
    "title": {
      "en": "MHT-CET / state admissions",
      "mr": "MHT-CET / राज्य प्रवेश",
      "hi": "MHT-CET / राज्य प्रवेश"
    },
    "overview": {
      "en": "Maharashtra CET Cell manages professional-course entrance and admission information.",
      "mr": "महाराष्ट्र CET Cell व्यावसायिक अभ्यासक्रमांच्या प्रवेशाची माहिती देतो.",
      "hi": "महाराष्ट्र CET Cell पेशेवर पाठ्यक्रमों की प्रवेश जानकारी देता है।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Select your chosen course on the official current CET portal and check its information brochure.",
          "mr": "सध्याच्या अधिकृत CET पोर्टलवर अभ्यासक्रम निवडा व माहितीपत्रक तपासा.",
          "hi": "वर्तमान आधिकारिक CET पोर्टल पर पाठ्यक्रम चुनें और सूचना पुस्तिका देखें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Read the latest official notification for the relevant exam cycle. Note eligibility, syllabus, exam pattern and any selection stages.",
          "mr": "संबंधित परीक्षा चक्राची नवीन अधिकृत सूचना वाचा. पात्रता, अभ्यासक्रम, परीक्षा पद्धत आणि निवड टप्पे लिहा.",
          "hi": "संबंधित परीक्षा चक्र की नवीन आधिकारिक सूचना पढ़ें। पात्रता, पाठ्यक्रम, परीक्षा पैटर्न और चयन चरण नोट करें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Create a weekly study plan from the official syllabus. Verify registration window, fees and examination instructions on the official portal before submitting.",
          "mr": "अधिकृत अभ्यासक्रमावरून साप्ताहिक अभ्यास योजना करा. अर्जापूर्वी अधिकृत पोर्टलवर नोंदणी कालावधी, शुल्क व सूचना तपासा.",
          "hi": "आधिकारिक पाठ्यक्रम से साप्ताहिक योजना बनाएँ। आवेदन से पहले पोर्टल पर पंजीकरण अवधि, शुल्क और निर्देश जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Budget official application charges, study resources, travel and possible counseling costs. Start with free official syllabi and practice questions; expensive coaching is not required to create a study plan.",
          "mr": "अधिकृत अर्ज शुल्क, अभ्यास साधने, प्रवास व समुपदेशन खर्च मोजा. मोफत अधिकृत अभ्यासक्रम व प्रश्नांपासून सुरुवात करा; अभ्यास आराखड्यास महाग क्लास आवश्यक नाही.",
          "hi": "आधिकारिक आवेदन शुल्क, अध्ययन संसाधन, यात्रा और काउंसलिंग खर्च जोड़ें। मुफ्त आधिकारिक पाठ्यक्रम और प्रश्नों से शुरुआत करें; अध्ययन योजना के लिए महंगी कोचिंग जरूरी नहीं।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Use the current recruitment/admission notice for exact documents, photograph specifications, category requirements and the closing date. Retain application confirmation privately.",
          "mr": "अचूक कागदपत्रे, फोटोचे नियम, प्रवर्गाच्या अटी व अंतिम तारखेसाठी नवीन भरती/प्रवेश सूचना वापरा. अर्जाची पावती खाजगी ठेवा.",
          "hi": "सही दस्तावेज़, फोटो नियम, श्रेणी की शर्तें और अंतिम तारीख के लिए वर्तमान सूचना देखें। आवेदन की पुष्टि निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
          "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
          "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "Maharashtra State CET Cell",
        "url": "https://cetcell.mahacet.org/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
      "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
      "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
    }
  },
  {
    "id": "cuet",
    "title": {
      "en": "CUET / university entrance",
      "mr": "CUET / विद्यापीठ प्रवेश",
      "hi": "CUET / विश्वविद्यालय प्रवेश"
    },
    "overview": {
      "en": "CUET offers an undergraduate entry route for participating universities; subject combinations differ by program.",
      "mr": "CUET सहभागी विद्यापीठांच्या पदवी प्रवेशाचा मार्ग आहे; विषयांची अट अभ्यासक्रमानुसार बदलते.",
      "hi": "CUET भाग लेने वाले विश्वविद्यालयों के स्नातक प्रवेश का मार्ग है; विषय संयोजन अलग हो सकते हैं।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Check NTA and the chosen university's current subject and application criteria.",
          "mr": "NTA व निवडलेल्या विद्यापीठाची सध्याची विषय व अर्ज पात्रता तपासा.",
          "hi": "NTA और चुने हुए विश्वविद्यालय की वर्तमान विषय और आवेदन पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Read the latest official notification for the relevant exam cycle. Note eligibility, syllabus, exam pattern and any selection stages.",
          "mr": "संबंधित परीक्षा चक्राची नवीन अधिकृत सूचना वाचा. पात्रता, अभ्यासक्रम, परीक्षा पद्धत आणि निवड टप्पे लिहा.",
          "hi": "संबंधित परीक्षा चक्र की नवीन आधिकारिक सूचना पढ़ें। पात्रता, पाठ्यक्रम, परीक्षा पैटर्न और चयन चरण नोट करें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Create a weekly study plan from the official syllabus. Verify registration window, fees and examination instructions on the official portal before submitting.",
          "mr": "अधिकृत अभ्यासक्रमावरून साप्ताहिक अभ्यास योजना करा. अर्जापूर्वी अधिकृत पोर्टलवर नोंदणी कालावधी, शुल्क व सूचना तपासा.",
          "hi": "आधिकारिक पाठ्यक्रम से साप्ताहिक योजना बनाएँ। आवेदन से पहले पोर्टल पर पंजीकरण अवधि, शुल्क और निर्देश जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Budget official application charges, study resources, travel and possible counseling costs. Start with free official syllabi and practice questions; expensive coaching is not required to create a study plan.",
          "mr": "अधिकृत अर्ज शुल्क, अभ्यास साधने, प्रवास व समुपदेशन खर्च मोजा. मोफत अधिकृत अभ्यासक्रम व प्रश्नांपासून सुरुवात करा; अभ्यास आराखड्यास महाग क्लास आवश्यक नाही.",
          "hi": "आधिकारिक आवेदन शुल्क, अध्ययन संसाधन, यात्रा और काउंसलिंग खर्च जोड़ें। मुफ्त आधिकारिक पाठ्यक्रम और प्रश्नों से शुरुआत करें; अध्ययन योजना के लिए महंगी कोचिंग जरूरी नहीं।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Use the current recruitment/admission notice for exact documents, photograph specifications, category requirements and the closing date. Retain application confirmation privately.",
          "mr": "अचूक कागदपत्रे, फोटोचे नियम, प्रवर्गाच्या अटी व अंतिम तारखेसाठी नवीन भरती/प्रवेश सूचना वापरा. अर्जाची पावती खाजगी ठेवा.",
          "hi": "सही दस्तावेज़, फोटो नियम, श्रेणी की शर्तें और अंतिम तारीख के लिए वर्तमान सूचना देखें। आवेदन की पुष्टि निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
          "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
          "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "National Testing Agency",
        "url": "https://nta.ac.in/"
      },
      {
        "label": "University Grants Commission",
        "url": "https://www.ugc.gov.in/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
      "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
      "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
    }
  },
  {
    "id": "iit",
    "title": {
      "en": "IIT / JEE Advanced",
      "mr": "IIT / JEE Advanced",
      "hi": "IIT / JEE Advanced"
    },
    "overview": {
      "en": "IIT undergraduate engineering is one pathway; admission requirements and JEE Advanced eligibility are cycle-specific.",
      "mr": "IIT मधील पदवी अभियांत्रिकी हा एक मार्ग आहे; प्रवेश व JEE Advanced पात्रता प्रत्येक वर्षी बदलू शकते.",
      "hi": "IIT स्नातक इंजीनियरिंग एक मार्ग है; प्रवेश और JEE Advanced पात्रता हर चक्र में बदल सकती हैं।"
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Read the current JEE Advanced eligibility and syllabus, and compare other recognized engineering routes as alternatives.",
          "mr": "सध्याची JEE Advanced पात्रता व अभ्यासक्रम वाचा आणि इतर मान्य अभियांत्रिकी पर्यायही तुलना करा.",
          "hi": "वर्तमान JEE Advanced पात्रता और पाठ्यक्रम पढ़ें और अन्य मान्य इंजीनियरिंग मार्ग भी तुलना करें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Read the latest official notification for the relevant exam cycle. Note eligibility, syllabus, exam pattern and any selection stages.",
          "mr": "संबंधित परीक्षा चक्राची नवीन अधिकृत सूचना वाचा. पात्रता, अभ्यासक्रम, परीक्षा पद्धत आणि निवड टप्पे लिहा.",
          "hi": "संबंधित परीक्षा चक्र की नवीन आधिकारिक सूचना पढ़ें। पात्रता, पाठ्यक्रम, परीक्षा पैटर्न और चयन चरण नोट करें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Create a weekly study plan from the official syllabus. Verify registration window, fees and examination instructions on the official portal before submitting.",
          "mr": "अधिकृत अभ्यासक्रमावरून साप्ताहिक अभ्यास योजना करा. अर्जापूर्वी अधिकृत पोर्टलवर नोंदणी कालावधी, शुल्क व सूचना तपासा.",
          "hi": "आधिकारिक पाठ्यक्रम से साप्ताहिक योजना बनाएँ। आवेदन से पहले पोर्टल पर पंजीकरण अवधि, शुल्क और निर्देश जाँचें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Budget official application charges, study resources, travel and possible counseling costs. Start with free official syllabi and practice questions; expensive coaching is not required to create a study plan.",
          "mr": "अधिकृत अर्ज शुल्क, अभ्यास साधने, प्रवास व समुपदेशन खर्च मोजा. मोफत अधिकृत अभ्यासक्रम व प्रश्नांपासून सुरुवात करा; अभ्यास आराखड्यास महाग क्लास आवश्यक नाही.",
          "hi": "आधिकारिक आवेदन शुल्क, अध्ययन संसाधन, यात्रा और काउंसलिंग खर्च जोड़ें। मुफ्त आधिकारिक पाठ्यक्रम और प्रश्नों से शुरुआत करें; अध्ययन योजना के लिए महंगी कोचिंग जरूरी नहीं।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Use the current recruitment/admission notice for exact documents, photograph specifications, category requirements and the closing date. Retain application confirmation privately.",
          "mr": "अचूक कागदपत्रे, फोटोचे नियम, प्रवर्गाच्या अटी व अंतिम तारखेसाठी नवीन भरती/प्रवेश सूचना वापरा. अर्जाची पावती खाजगी ठेवा.",
          "hi": "सही दस्तावेज़, फोटो नियम, श्रेणी की शर्तें और अंतिम तारीख के लिए वर्तमान सूचना देखें। आवेदन की पुष्टि निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
          "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
          "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
        }
      }
    ],
    "sources": [
      {
        "label": "JEE Advanced official site",
        "url": "https://jeeadv.ac.in/"
      },
      {
        "label": "National Testing Agency",
        "url": "https://nta.ac.in/"
      },
      {
        "label": "Maharashtra State CET Cell",
        "url": "https://cetcell.mahacet.org/"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      },
      {
        "label": "National Career Service",
        "url": "https://ncs.gov.in/"
      }
    ],
    "alternatives": {
      "en": "If the result does not permit the preferred institution, compare other recognized programs and current admissions; assess a reattempt by time, cost and wellbeing.",
      "mr": "पसंतीची संस्था न मिळाल्यास इतर मान्य अभ्यासक्रम व सध्याचे प्रवेश पहा; पुनर्परीक्षेचा वेळ, खर्च व आरोग्य विचारात घ्या.",
      "hi": "पसंदीदा संस्था न मिले तो अन्य मान्य पाठ्यक्रम और वर्तमान प्रवेश देखें; पुनःप्रयास का समय, खर्च और स्वास्थ्य विचार करें।"
    }
  },
  {
    "id": "group-farm",
    "title": {
      "en": "Farming & agriculture",
      "mr": "शेती व कृषी",
      "hi": "खेती और कृषि"
    },
    "overview": {
      "en": "Explore agriculture education, soil health, practical farming, technology and dairy as different but related pathways.",
      "mr": "कृषी शिक्षण, मृदा आरोग्य, प्रत्यक्ष शेती, तंत्रज्ञान व दुग्धव्यवसाय हे संबंधित पण स्वतंत्र मार्ग पहा.",
      "hi": "कृषि शिक्षा, मिट्टी स्वास्थ्य, खेती, तकनीक और डेयरी को जुड़े लेकिन अलग रास्तों के रूप में देखें."
    },
    "phases": [
      {
        "title": {
          "en": "Before you begin",
          "mr": "सुरुवात करण्यापूर्वी",
          "hi": "शुरू करने से पहले"
        },
        "body": {
          "en": "Review MPKV's constituent colleges, including Kolhapur; check current agriculture admission eligibility on Maharashtra CET Cell.",
          "mr": "MPKV ची घटक महाविद्यालये, कोल्हापूरसह, पाहा; महाराष्ट्र CET Cell वर सध्याची कृषी प्रवेश पात्रता तपासा.",
          "hi": "MPKV के घटक कॉलेज, कोल्हापुर सहित, देखें; महाराष्ट्र CET Cell पर वर्तमान कृषि प्रवेश पात्रता जाँचें।"
        }
      },
      {
        "title": {
          "en": "Preparation and eligibility",
          "mr": "तयारी व पात्रता",
          "hi": "तैयारी और पात्रता"
        },
        "body": {
          "en": "Note your current class and subjects, willingness to commute or relocate, and interest in crop science, field work, agribusiness or research.",
          "mr": "इयत्ता, विषय, प्रवास/स्थलांतराची तयारी व पीकविज्ञान, क्षेत्रीय काम, कृषिव्यवसाय किंवा संशोधनातील आवड लिहा.",
          "hi": "कक्षा, विषय, यात्रा/स्थान बदलने की तैयारी और फसल विज्ञान, क्षेत्र कार्य, कृषि व्यवसाय या शोध में रुचि लिखें।"
        }
      },
      {
        "title": {
          "en": "Entry route and application",
          "mr": "प्रवेशमार्ग व अर्ज",
          "hi": "प्रवेश मार्ग और आवेदन"
        },
        "body": {
          "en": "Compare nearby recognized agricultural colleges using official admission information. Check course recognition, subjects, practical training and costs, then explore career options.",
          "mr": "अधिकृत प्रवेश माहितीतून जवळची मान्य कृषी महाविद्यालये तुलना करा. मान्यता, विषय, प्रात्यक्षिक प्रशिक्षण व खर्च तपासून करिअर पर्याय पाहा.",
          "hi": "आधिकारिक प्रवेश जानकारी से नज़दीकी मान्य कृषि कॉलेज तुलना करें। मान्यता, विषय, व्यावहारिक प्रशिक्षण और लागत जाँचकर करियर देखें।"
        }
      },
      {
        "title": {
          "en": "Financing and comparison",
          "mr": "आर्थिक मदत आणि तुलना",
          "hi": "वित्तीय मदद और तुलना"
        },
        "body": {
          "en": "Compare instruction, travel, field tools, protective equipment and practical inputs. Seek written quotes and local extension advice before investing; verify scheme eligibility.",
          "mr": "शिक्षण, प्रवास, शेतातील साधने, सुरक्षा साहित्य व प्रात्यक्षिक खर्च तुलना करा. गुंतवणुकीपूर्वी लेखी दर व कृषी सल्ला घ्या; योजना पात्रता तपासा.",
          "hi": "पढ़ाई, यात्रा, खेत के औजार, सुरक्षा सामग्री और व्यावहारिक खर्च देखें। निवेश से पहले लिखित मूल्य और कृषि सलाह लें; योजना पात्रता देखें।"
        }
      },
      {
        "title": {
          "en": "Documents and completion",
          "mr": "कागदपत्रे व पूर्णत्व",
          "hi": "दस्तावेज़ और पूर्णता"
        },
        "body": {
          "en": "Check the current admission notification for the academic documents, subjects, dates and application requirements. Keep any marksheets or certificates private.",
          "mr": "शैक्षणिक कागदपत्रे, विषय, तारखा व अर्ज नियमांसाठी नवीन प्रवेश सूचना तपासा. गुणपत्रिका व प्रमाणपत्रे खाजगी ठेवा.",
          "hi": "शैक्षिक दस्तावेज़, विषय, तारीख और आवेदन नियमों के लिए वर्तमान प्रवेश सूचना देखें। अंकपत्र और प्रमाणपत्र निजी रखें।"
        }
      },
      {
        "title": {
          "en": "Later options",
          "mr": "पुढील पर्याय",
          "hi": "आगे के विकल्प"
        },
        "body": {
          "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
          "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
          "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
        }
      }
    ],
    "sources": [
      {
        "label": "MPKV constituent colleges",
        "url": "https://www.mpkv.ac.in/Education/EduConstituenClg"
      },
      {
        "label": "Government Soil Health Card scheme",
        "url": "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2104403&lang=2&reg=48"
      },
      {
        "label": "National Scholarship Portal",
        "url": "https://scholarships.gov.in/"
      },
      {
        "label": "MahaDBT official portal and current notices",
        "url": "https://mahadbt.maharashtra.gov.in/home/index"
      }
    ],
    "alternatives": {
      "en": "Consider local demonstration, supervised practical training, an agricultural degree or a related livelihood; choose based on local resources and written evidence.",
      "mr": "स्थानिक प्रात्यक्षिक, देखरेखीतील प्रशिक्षण, कृषी पदवी किंवा संबंधित उपजीविका विचारात घ्या; स्थानिक साधने व लेखी पुराव्यानुसार निवडा.",
      "hi": "स्थानीय प्रदर्शन, निगरानी में प्रशिक्षण, कृषि डिग्री या संबंधित आजीविका देखें; स्थानीय संसाधन और लिखित प्रमाण के अनुसार चुनें।"
    }
  }
]);
// Specializations inherit shared financing/application steps but replace their core learning and outcome.
function specialize(id,parent,title,overview,fit,learn,finish,alt,sourceKeys,group='careers'){
 const base=rows.find(r=>r.id===parent);
 const phases=base.phases.map(p=>({...p}));
 phases[0].body=tr(fit); phases[3].body=tr(learn); phases[4].body=tr(finish); phases[5].body=tr(alt);
 rows.push({id,parent,group,title:tr(title),overview:tr(overview),phases,sources:[...base.sources,...sourceKeys.split(' ').filter(Boolean).map(k=>({label:refs[k][0],url:refs[k][1]}))].filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i),alternatives:tr(alt)});
}
specialize('fyjc-admission','after10','FYJC / Class 11 admission~अकरावी प्रवेश~11वीं प्रवेश','Find a junior college with subjects and teaching language suitable for the next qualification.~पुढील शिक्षणाला अनुरूप विषय व माध्यम असलेले कनिष्ठ महाविद्यालय शोधा.~आगे की योग्यता के लिए उपयुक्त विषय और भाषा वाला जूनियर कॉलेज खोजें.',
'Check nearby colleges, travel time, school-subject results and your preferred stream.~जवळचे कॉलेज, प्रवास वेळ, विषयांचे गुण व पसंतीची शाखा पहा.~नजदीकी कॉलेज, यात्रा समय, विषय के अंक और पसंदीदा विषय देखें.',
'Set a weekly routine for board subjects, attendance and assignments; develop English and digital skills.~बोर्ड विषय, उपस्थिती व गृहपाठासाठी साप्ताहिक नियोजन करा; इंग्रजी व डिजिटल कौशल्य वाढवा.~बोर्ड विषय, उपस्थिति और गृहकार्य का साप्ताहिक कार्यक्रम बनाएँ; अंग्रेजी व डिजिटल कौशल विकसित करें.',
'After class 12, use the course-specific admission and subject eligibility notices to choose the next qualification.~बारावीनंतर अभ्यासक्रमनिहाय प्रवेश व विषय पात्रता पाहून पुढील मार्ग निवडा.~12वीं के बाद पाठ्यक्रम-विशिष्ट प्रवेश और विषय पात्रता से अगला मार्ग चुनें.',
'Compare diploma and recognized vocational pathways if junior college is unsuitable.~कनिष्ठ महाविद्यालय योग्य नसल्यास डिप्लोमा व मान्य कौशल्य शिक्षण पहा.~जूनियर कॉलेज उपयुक्त न हो तो डिप्लोमा और मान्य कौशल शिक्षा देखें.','cet','streams');
specialize('polytechnic','engineer','Polytechnic diploma~पॉलिटेक्निक डिप्लोमा~पॉलिटेक्निक डिप्लोमा','A recognized technical diploma emphasizes practical learning and may connect to further education subject to current rules.~मान्य तांत्रिक डिप्लोमामध्ये प्रात्यक्षिक शिक्षणावर भर असतो व सध्याच्या नियमानुसार पुढील शिक्षण शक्य आहे.~मान्य तकनीकी डिप्लोमा व्यावहारिक शिक्षा पर केंद्रित है और वर्तमान नियमों के अनुसार आगे पढ़ाई से जुड़ सकता है.',
'Compare branches by workshop facilities, laboratories, travel and practical interest.~कार्यशाळा, लॅब, प्रवास व प्रात्यक्षिक आवडीनुसार शाखा तुलना करा.~वर्कशॉप, लैब, यात्रा और व्यावहारिक रुचि से शाखा तुलना करें.',
'Practice workshop procedures under supervision, drawings, measurements, technical documentation and applied mathematics.~देखरेखीखाली कार्यशाळा प्रक्रिया, रेखाटन, मापन, तांत्रिक नोंदी व उपयोजित गणित शिका.~निगरानी में वर्कशॉप प्रक्रिया, ड्राइंग, मापन, तकनीकी रिकॉर्ड और व्यावहारिक गणित सीखें.',
'Explore technician and apprenticeship postings; verify any direct-second-year degree admission eligibility separately.~तंत्रज्ञ व अप्रेंटिसशिप जाहिराती पहा; पदवीच्या थेट द्वितीय वर्ष पात्रता स्वतंत्र तपासा.~तकनीशियन और अप्रेंटिसशिप सूचना देखें; डिग्री के सीधे दूसरे वर्ष की पात्रता अलग जाँचें.',
'Recognized ITI or a regular degree may better suit different entry conditions and goals.~प्रवेश अटी व उद्दिष्टांनुसार मान्य ITI किंवा नियमित पदवी योग्य ठरू शकते.~प्रवेश शर्तों और लक्ष्य अनुसार मान्य ITI या नियमित डिग्री उपयुक्त हो सकती है.','dte','streams');
specialize('computer-science','engineer','Computer science and software~संगणकशास्त्र आणि सॉफ्टवेअर~कंप्यूटर विज्ञान और सॉफ्टवेयर','Build software and reason about computing, data and networks.~सॉफ्टवेअर तयार करा व संगणन, माहिती आणि नेटवर्क समजा.~सॉफ्टवेयर बनाएँ और कंप्यूटिंग, डेटा और नेटवर्क समझें.',
'Try a small webpage or program and see whether problem-solving and debugging suit you.~छोटे वेबपेज किंवा प्रोग्राम करून समस्या सोडवणे आवडते का पहा.~छोटा वेबपेज या प्रोग्राम बनाकर देखें कि समस्या समाधान पसंद है या नहीं.',
'Learn algorithms, programming, databases, version control and privacy-conscious development; publish only fictional projects and public data.~अल्गोरिदम, प्रोग्रामिंग, डेटाबेस, आवृत्ती नियंत्रण व गोपनीय विकास शिका; फक्त काल्पनिक प्रकल्प व सार्वजनिक माहिती प्रकाशित करा.~एल्गोरिदम, प्रोग्रामिंग, डेटाबेस, संस्करण नियंत्रण और गोपनीय विकास सीखें; केवल काल्पनिक परियोजनाएँ और सार्वजनिक डेटा प्रकाशित करें.',
'Apply for software, testing, data analysis or support roles with working projects and demonstrations.~चालणारे प्रकल्प व प्रात्यक्षिकांसह सॉफ्टवेअर, परीक्षण, माहिती विश्लेषण किंवा सहाय्य पदांना अर्ज करा.~चलती परियोजनाओं और डेमो से सॉफ्टवेयर, टेस्टिंग, डेटा विश्लेषण या सहायता भूमिकाओं में आवेदन करें.',
'Compare BSc computing, BCA, diploma or other recognized pathways based on subject eligibility.~विषय पात्रतेनुसार BSc संगणक, BCA, डिप्लोमा किंवा इतर मान्य पर्याय पहा.~विषय पात्रता अनुसार BSc कंप्यूटर, BCA, डिप्लोमा या अन्य मान्य विकल्प देखें.','swayam');
specialize('civil-engineering','engineer','Civil engineering~स्थापत्य अभियांत्रिकी~सिविल इंजीनियरिंग','Work with structures, roads, water and construction within professional safety requirements.~व्यावसायिक सुरक्षेनुसार इमारती, रस्ते, पाणी व बांधकाम क्षेत्रात काम करा.~पेशेवर सुरक्षा नियमों के अंतर्गत संरचना, सड़क, पानी और निर्माण क्षेत्र में काम करें.',
'Explore maps, measurement, local infrastructure and supervised site visits.~नकाशे, मापन, स्थानिक पायाभूत सुविधा व देखरेखीतील साइट भेट पहा.~नक्शे, मापन, स्थानीय आधारभूत सुविधा और निगरानी में साइट भ्रमण देखें.',
'Study materials, surveying, drawing, estimation and project coordination; never carry out unsupervised safety-critical work.~साहित्य, सर्वेक्षण, रेखाटन, अंदाजपत्रक व समन्वय शिका; धोकादायक काम स्वतः करू नका.~सामग्री, सर्वेक्षण, ड्राइंग, अनुमान और परियोजना समन्वय सीखें; जोखिम वाले काम अकेले न करें.',
'Explore site, estimating, quality or drafting roles under qualified supervision.~पात्र देखरेखीखाली साइट, अंदाजपत्रक, गुणवत्ता किंवा ड्राफ्टिंग भूमिका पहा.~योग्य निगरानी में साइट, अनुमान, गुणवत्ता या ड्राफ्टिंग भूमिकाएँ देखें.',
'Consider technical diploma, drafting or construction management training depending on eligibility.~पात्रतेनुसार तांत्रिक डिप्लोमा, ड्राफ्टिंग किंवा बांधकाम व्यवस्थापन प्रशिक्षण पहा.~पात्रता अनुसार तकनीकी डिप्लोमा, ड्राफ्टिंग या निर्माण प्रबंधन प्रशिक्षण देखें.','');
specialize('mechanical-engineering','engineer','Mechanical engineering~यांत्रिकी अभियांत्रिकी~मैकेनिकल इंजीनियरिंग','Explore manufacturing, machines, mechanisms and maintenance processes.~उत्पादन, यंत्रे, यंत्ररचना व देखभाल प्रक्रिया समजा.~निर्माण, मशीन, यंत्ररचना और रखरखाव प्रक्रिया समझें.',
'Try supervised model-building and learn measurement and drawing basics.~देखरेखीखाली मॉडेल बनवा; मापन व रेखाटनाचा पाया शिका.~निगरानी में मॉडल बनाएं; मापन और ड्राइंग की नींव सीखें.',
'Develop CAD, materials, manufacturing, measurement and quality skills using supervised laboratories.~देखरेखीतील लॅबमध्ये CAD, साहित्य, उत्पादन, मापन व गुणवत्ता कौशल्य वाढवा.~निगरानी की लैब में CAD, सामग्री, निर्माण, मापन और गुणवत्ता कौशल सीखें.',
'Compare production, design, maintenance and quality roles in local and regional industries.~स्थानिक व प्रादेशिक उद्योगातील उत्पादन, डिझाइन, देखभाल व गुणवत्ता पदे तुलना करा.~स्थानीय और क्षेत्रीय उद्योग में उत्पादन, डिजाइन, रखरखाव और गुणवत्ता कार्य देखें.',
'Explore recognized mechanical diploma, machining or maintenance trades.~मान्य यांत्रिकी डिप्लोमा, मशीनिंग किंवा देखभाल ट्रेड पहा.~मान्य मैकेनिकल डिप्लोमा, मशीनिंग या रखरखाव ट्रेड देखें.','');
specialize('electronics-engineering','engineer','Electrical and electronics engineering~विद्युत आणि इलेक्ट्रॉनिक्स अभियांत्रिकी~विद्युत और इलेक्ट्रॉनिक्स इंजीनियरिंग','Learn electrical systems, electronics, instrumentation and automation through supervised practical training.~देखरेखीतील प्रशिक्षणातून विद्युत प्रणाली, इलेक्ट्रॉनिक्स, मापन व स्वयंचलन शिका.~निगरानी में व्यावहारिक प्रशिक्षण से विद्युत सिस्टम, इलेक्ट्रॉनिक्स, उपकरण और ऑटोमेशन सीखें.',
'Start with safe low-voltage supervised projects and explore diagrams and measurements.~देखरेखीखाली सुरक्षित कमी व्होल्टेज प्रकल्प, आकृत्या व मापन पहा.~निगरानी में सुरक्षित कम-वोल्टेज प्रोजेक्ट, चित्र और मापन देखें.',
'Study circuits, controls, digital systems and safety principles; never work on live mains without appropriate qualified supervision.~सर्किट, नियंत्रण, डिजिटल प्रणाली व सुरक्षा शिका; पात्र देखरेखीशिवाय जिवंत विद्युत जोडणीवर काम करू नका.~सर्किट, नियंत्रण, डिजिटल सिस्टम और सुरक्षा सीखें; योग्य निगरानी के बिना लाइव मेन्स पर काम न करें.',
'Explore electronics testing, automation support, qualified maintenance and embedded-system opportunities.~इलेक्ट्रॉनिक्स चाचणी, ऑटोमेशन सहाय्य, पात्र देखभाल व एम्बेडेड प्रणाली संधी पहा.~इलेक्ट्रॉनिक्स परीक्षण, ऑटोमेशन सहायता, योग्य रखरखाव और एम्बेडेड सिस्टम के अवसर देखें.',
'Compare recognized ITI, diploma or related instrumentation programs.~मान्य ITI, डिप्लोमा किंवा मापनतंत्र अभ्यासक्रम पहा.~मान्य ITI, डिप्लोमा या इंस्ट्रूमेंटेशन पाठ्यक्रम देखें.','');
specialize('ai-data-science','computer-science','AI and data science~कृत्रिम बुद्धिमत्ता आणि माहिती विज्ञान~कृत्रिम बुद्धिमत्ता और डेटा विज्ञान','Explore programming, statistics, machine learning and responsible AI development.~प्रोग्रामिंग, सांख्यिकी, मशीन लर्निंग व जबाबदार AI विकास शिका.~प्रोग्रामिंग, सांख्यिकी, मशीन लर्निंग और जिम्मेदार AI विकास सीखें.',
'Check your interest in mathematics and computing; try interpreting a public dataset.~गणित व संगणनाची आवड तपासा; सार्वजनिक माहिती संचाचे विश्लेषण करा.~गणित और कंप्यूटिंग में रुचि देखें; सार्वजनिक डेटासेट समझें.',
'Learn programming, statistics, data cleaning, model evaluation and privacy; use public or fictional data only.~प्रोग्रामिंग, सांख्यिकी, माहिती स्वच्छता, मॉडेल मूल्यमापन व गोपनीयता शिका; केवळ सार्वजनिक किंवा काल्पनिक माहिती वापरा.~प्रोग्रामिंग, सांख्यिकी, डेटा सफाई, मॉडल मूल्यांकन और गोपनीयता सीखें; केवल सार्वजनिक या काल्पनिक डेटा इस्तेमाल करें.',
'Build evidence of reliable projects; compare junior data analysis, software and AI support roles by actual requirements.~विश्वसनीय प्रकल्प दाखवा; प्रत्यक्ष अटीनुसार कनिष्ठ विश्लेषण, सॉफ्टवेअर व AI सहाय्य पदे पहा.~विश्वसनीय परियोजनाएँ दिखाएँ; वास्तविक शर्तों के अनुसार जूनियर विश्लेषण, सॉफ्टवेयर और AI सहायता भूमिकाएँ देखें.',
'General computer science, statistics or a related degree can also support specialization later.~सामान्य संगणकशास्त्र, सांख्यिकी किंवा संबंधित पदवीतून पुढे विशेष अभ्यास शक्य.~सामान्य कंप्यूटर विज्ञान, सांख्यिकी या संबंधित डिग्री से आगे विशेषज्ञता संभव है.','swayam');
