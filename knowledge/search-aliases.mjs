// Curated Roman-script Marathi/Hindi and common everyday learner vocabulary.
// Each phrase is deliberately scoped to a known public pathway. No private queries
// are persisted or sent, no provider, LLM or admission decision is involved.
export const LEARNER_ALIASES = {
 'after10':['dasavi nantar','dahavi nantar','dasvi ke baad','10th ke baad','10th nantar','dahavi zali','dasvi pass'],
 'after12':['baravi nantar','baaravi nantar','barahvi ke baad','12th ke baad','12th nantar','baravi zali'],
 'fyjc-admission':['akaravi admission','11vi admission','11th college admission','gyarahvi admission'],
 science:['vigyan shaka','science shaka','pcm subjects','pcb subjects'],
 commerce:['commerce shaka','vanijya shaka'],
 arts:['arts shaka','kala shaka'],
 polytechnic:['diploma nantar','diploma after tenth','polytecnic'],
 pilot:['vaimanik','viman chalak','hawai jahaj pilot','paylat','pilott','pilot banaycha','pilot banna'],
 doctor:['daktar','doktarr','doktar','doctor banaycha','doctor banna','mbbs fees'],
 engineer:['enginier','engneer','engineer banaycha','abhiyanta','engineering fees'],
 collector:['jilhadhikari','jilhadikari','collector banaycha','collector banna'],
 professor:['pradhyapak','profesor','college lecturer'],
 nurse:['narsing','nars','nursing fees','paricharika'],
 law:['vakil','vakeel','llb','llb fees','kanoon ki padhai'],
 ca:['chartered accountancy','ca kaise bane','ca kasa banaycha'],
 scientist:['shastradnya','vaigyanik','science researcher'],
 'architecture-design':['architect banaycha','b arch','barch','interior design'],
 veterinary:['pashuvaidya','pashu doctor','animal doctor','veterinary fees'],
 jee:['jee preparation','jee question paper','jee mains'],
 neet:['neet preparation','neet question paper'],
 mhtcet:['mhtcet','maharashtra cet','mht cet preparation'],
 cuet:['cuet preparation','cuet question paper'],
 upsc:['upsc preparation','upsc syllabus','civil services exam'],
 mpsc:['mpsc preparation','mpsc syllabus','rajyaseva','rajya seva'],
 ssc:['sarkari nokri','sarkari naukri','सरकारी नोकर्‍या','सरकारी भर्तियां','सरकारी भर्ती'],
 defence:['nda exam','nda preparation','cds exam','sena bharti','sainik bharti'],
 bank:['bank nokri','bank naukri','ibps preparation','bank exam'],
 railway:['railway bharti','railve','railway naukri'],
 police:['police bharti','polis bharti','police recruitment'],
 college:['college shodha','college sujva','mahavidyalay','kollej','which college','college near me','school college search'],
 scholarship:['scholership','scholar ship','shishyavrutti','shishyavritti','chhatravritti','siksha scholarship','scholarship kaise mile'],
 abroad:['videsh mein padhai','videsh me padhai','pardeshat shikshan','paradeshat shikshan','foreign university','study overseas','ielts','toefl','gre exam','gmat','mcat','sat exam'],
 funding:['education loan','student loan','shikshan karj','shikshan karza','shiksha rin','education financing','fee financing'],
 'bsc-agri':['bsc agri','bsc krushi','krushi padvi','krishi college','agriculture degree'],
 soil:['mati parikshan','mati tapasni','mitti jaanch','mitti ki janch','soil testing'],
 agritech:['drone sheti','smart sheti','krushi technology'],
 farming:['sheti','kheti','shetkari','krishi farming'],
 dairy:['dugdh vyavsay','dudh vyavsay','dairy farming','pashupalan'],
 business:['vyavsay vadhva','dhanda vadhva','business kaise badhaye'],
 startup:['swatahcha vyavsay','swarojgar','self employment'],
 export:['niryat','export kaise kare','export kasa karaycha'],
 food:['anna prakriya','food processing business','pickle business'],
 machinery:['jcb operator','excavator operator','heavy machine operator'],
 iti:['iti admission','iti course','electrician course','welder course'],
 jobs:['nokri','naukri','rojgar','rozgar','job kaise mile','nokri pahije'],
 resume:['resume kasa banvaycha','biodata banaye','resume writing'],
 interview:['mulakhat','interview preparation','interview ki tayari'],
 english:['ingraji','inglish','angrezi','english bolayla','english bolna','english speaking'],
 genai:['chat gpt','generative ai','ai tools'],
 digital:['sanganak','computer shikaycha','computer sikhna','digital skills'],
 adult:['gruhini','homemaker job','adult education'],
 teacher:['shikshak','adhyapak','teacher training'],
 parent:['palak','abhivavak','parent guidance'],
 'career-change':['career badlaycha','career badalna','career switch'],
 hotel:['hotel management fees','hotel management course','hospitality course'],
 tourism:['paryatan','travel guide'],
 'adventure-career':['trek guide','trekking instructor'],
 'merchant-navy':['merchant nevy','merchant navee','merchant navy fees','merchant navy course'],
 chef:['pakakala','cookery course','chef training'],
 events:['event planner','event management course'],
 'cabin-crew':['airhostess','air hostess training','cabin crew course'],
 'business-setup':['vyavsay nondani','business registration','udyam registration','company kaise khole'],
 'tech-startup':['tech startup ideas','technology startup'],
 iit:['iit admission','iit fees','jee advanced'],
 iim:['cat preparation','cat percentile','iim admission','mba fees'],
 phd:['ph d','phd admission','doctorate admission'],
 net:['ugc net preparation','net syllabus','jrf preparation'],
 military:['fauj','lashkar','army bharti','air force bharti']
};
// Detailed engineering routes are distinct journey pages, not generic guide profiles.
export const DIRECT_JOURNEYS={
 'computer-science':['computer science engineering','software engineer','software engineering','cse branch','cse','computer engineering','computer science','comp sci','संगणक अभियांत्रिकी','संगणकशास्त्र','कंप्यूटर विज्ञान','कंप्यूटर इंजीनियरिंग','कॉम्प्युटर इंजिनिअरिंग','computer abhiyantriki'],
 'civil-engineering':['civil engineer','civil branch','civil engineering','civil engg','sivil engineering','स्थापत्य अभियांत्रिकी','सिव्हिल इंजिनिअरिंग','सिविल इंजीनियरिंग','civil abhiyantriki'],
 'mechanical-engineering':['mechanical engineer','mechanical branch','mechanical engineering','mechanical engg','mech engineering','यांत्रिक अभियांत्रिकी','मेकॅनिकल इंजिनिअरिंग','मैकेनिकल इंजीनियरिंग'],
 'electronics-engineering':['electronics engineer','ece branch','electronics engineering','electronics and communication','electronics engg','ece','इलेक्ट्रॉनिक्स अभियांत्रिकी','इलेक्ट्रॉनिक्स इंजीनियरिंग','ईसीई'],
 'ai-data-science':['data scientist','data science','ai engineering','machine learning','artificial intelligence engineering','ai and data science','डेटा सायन्स','डेटा साइंस','कृत्रिम बुद्धिमत्ता अभियांत्रिकी']
};

export const DIRECT_LABELS={
 'computer-science':{en:'Computer science & software engineering',mr:'संगणकशास्त्र व सॉफ्टवेअर अभियांत्रिकी',hi:'कंप्यूटर विज्ञान और सॉफ्टवेयर इंजीनियरिंग'},
 'civil-engineering':{en:'Civil engineering',mr:'स्थापत्य अभियांत्रिकी',hi:'सिविल इंजीनियरिंग'},
 'mechanical-engineering':{en:'Mechanical engineering',mr:'यांत्रिक अभियांत्रिकी',hi:'मैकेनिकल इंजीनियरिंग'},
 'electronics-engineering':{en:'Electronics engineering',mr:'इलेक्ट्रॉनिक्स अभियांत्रिकी',hi:'इलेक्ट्रॉनिक्स इंजीनियरिंग'},
 'ai-data-science':{en:'AI & data science',mr:'कृत्रिम बुद्धिमत्ता व डेटा सायन्स',hi:'कृत्रिम बुद्धिमत्ता और डेटा साइंस'}
};

// Explicit requests for public tools, not generic career keywords. No user query is copied into the link.
export const DIRECT_TOOLS=[
 {id:'tool-programmes',href:'institutions/explore.html',label:{en:'Find programmes by score, cost and location',mr:'गुण, खर्च आणि ठिकाणानुसार अभ्यासक्रम शोधा',hi:'अंक, खर्च और स्थान के अनुसार पाठ्यक्रम खोजें'},aliases:['college finder','programme finder','program finder','college by marks','colleges by marks','college cutoff search','filter colleges','college by rank','marks based college search','गुणांनुसार कॉलेज','गुणांनुसार महाविद्यालय','कॉलेज शोधा गुण','अंकों के अनुसार कॉलेज','रैंक के अनुसार कॉलेज','college marks filter']},
 {id:'tool-directory',href:'institutions/directory.html',label:{en:'Find schools and institutions',mr:'शाळा व शिक्षण संस्था शोधा',hi:'स्कूल और शिक्षण संस्थान खोजें'},aliases:['school finder','school search','find schools','school directory','schools near me','शाळा शोधा','शाळांचा शोध','स्कूल खोजें','स्कूल ढूंढें','स्कूल सर्च']},
 {id:'tool-cost',href:'fees.html',label:{en:'Estimate total education expenses',mr:'शिक्षणाचा एकूण खर्च मोजा',hi:'शिक्षा का कुल खर्च अनुमानित करें'},aliases:['fee calculator','cost calculator','education cost calculator','study cost calculator','total study cost','total education expenses','शिक्षणाचा एकूण खर्च','फी कॅल्क्युलेटर','शिक्षा का कुल खर्च','फीस कैलकुलेटर']},
 {id:'tool-calendar',href:'opportunities.html',label:{en:'Find upcoming deadlines and opportunities',mr:'आगामी अंतिम तारखा व संधी पाहा',hi:'आगामी अंतिम तिथियां और अवसर देखें'},aliases:['admission calendar','application calendar','college application calendar','admissions calendar','opportunity calendar','exam calendar','अर्ज दिनदर्शिका','अर्जाचे वेळापत्रक','आवेदन कैलेंडर','प्रवेश आवेदन कैलेंडर','application deadlines','upcoming deadlines','scholarship deadlines','प्रवेश दिनदर्शिका','परीक्षांचे वेळापत्रक','अर्जाची अंतिम तारीख','प्रवेश कैलेंडर','परीक्षा कैलेंडर','आवेदन की अंतिम तिथि']}
];
