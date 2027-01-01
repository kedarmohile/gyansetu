// Service-neutral prototype: no WhatsApp, AI, web, or persistence connections.
// User text is untrusted. Never put contact details or secrets in public Git.
// The routing output is a research/clarification plan, not a factual answer.
export const ROUTES = [
  {id:'career-compare',label:'Career comparison',words:['vs',' versus ','तुलना','फरक','या बीच','better than'],context:['Which two careers are you comparing?','What is your current education or experience?'],resources:['relevant recruiting authority','accredited institution']},
  {id:'civil-service',label:'Public service and administration',words:['collector','ias','upsc','mpsc','government officer','कलेक्टर','जिल्हाधिकारी','अधिकारी','सरकारी अधिकारी'],context:['What have you studied so far?','Which kind of public service interests you?'],resources:['UPSC','MPSC','current official recruitment notices']},
  {id:'academia',label:'Professor, teaching and research',words:['professor','lecturer','researcher','phd','प्राध्यापक','प्रोफेसर','संशोधन','प्रोफेसर बनना'],context:['Which subject do you enjoy?','What is the highest qualification you have completed?'],resources:['UGC','university recruitment and admissions']},
  {id:'agri-education',label:'Agriculture education and careers',words:['bsc agriculture','b.sc agriculture','b.sc. agriculture','bsc agri','agriculture degree','agriculture college','agriculture officer','कृषी पदवी','कृषी महाविद्यालय','बीएससी अ‍ॅग्री','बीएससी अॅग्री','कृषी अधिकारी','agronomist','food technologist'],context:['What class or qualification have you completed?','Do you prefer colleges near home or can you travel?'],resources:['Maharashtra State CET Cell','agricultural universities','official college admissions']},
  {id:'soil-testing',label:'Soil and water testing',words:['soil test','soil analysis','soil health','soil sample','माती परीक्षण','माती तपासणी','मातीचा रिपोर्ट','मिट्टी की जांच','पाणी तपासणी'],context:['Which crop or field are you asking about?','Do you already have a soil test report?'],resources:['Soil Health Card','local Krishi Vigyan Kendra','agriculture extension officer']},
  {id:'agritech',label:'Precision agriculture and farm technology',words:['agritech','precision agriculture','drone','smart farming','sensor','farm automation','agricultural technology','tech agriculture','ड्रोन','सेन्सर','स्मार्ट शेती','शेती तंत्रज्ञान'],context:['What problem are you trying to solve on the farm?','What equipment or smartphone access do you have?'],resources:['Krishi Vigyan Kendra','agricultural university extension services']},
  {id:'farm-practice',label:'Farming and farm productivity',words:['farming','crop','irrigation','dairy','poultry','शेती','पीक','सिंचन','दुग्ध','शेतकरी','खेती','फसल','कृषि','कृषी','farm'],context:['What crop or farming activity are you working on?','What is the main difficulty you face?'],resources:['local Krishi Vigyan Kendra','agriculture extension officer','official crop advisories']},
  {id:'export',label:'Export readiness and market discovery',words:['export','exporter','international buyers','निर्यात','एक्सपोर्ट','विदेशी बाजार','परदेशात माल'],context:['What product do you want to export?','Are you already selling it locally?'],resources:['DGFT','APEDA if product is in scope','destination-market and product-specific official rules']},
  {id:'business-growth',label:'Business growth and entrepreneurship',words:['business','entrepreneur','startup','shop','marketing','उद्योग','व्यवसाय','धंदा','दुकान','स्वयंरोजगार','बिजनेस','कारोबार'],context:['What product or service do you offer?','Is your priority more customers, better margins, or a new location/product?'],resources:['official MSME/Udyam portal','local District Industries Centre','market research']},
  {id:'machinery',label:'Heavy equipment and skilled trades',words:['jcb','jcp','excavator','heavy machinery','operator','welder','electrician','जेसिबी','जेसीबी','मशिन','मशीन','वेल्डिंग','इलेक्ट्रिशियन'],context:['Are you looking to learn, find a job, or start an equipment service?','Have you completed any operator or trade training?'],resources:['recognized trade training centres','ITI','NSDC apprenticeship resources','manufacturer training']},
  {id:'study-abroad',label:'International education and funding',words:['study abroad','foreign university','masters abroad','overseas studies','wemakescholars','परदेशात शिक','विदेश में पढ़','विदेश में पढ','परदेशी शिक्षण'],context:['Which qualification are you pursuing now?','Which subject or countries would you like to explore?'],resources:['official university admissions','official immigration authorities','WeMakeScholars external resource','scholarship awarding bodies']},
  {id:'scholarships',label:'Scholarships and education affordability',words:['scholarship','education loan','शिष्यवृत्ती','छात्रवृत्ति','शैक्षणिक कर्ज','शिक्षणासाठी कर्ज','फीस','fee सहायता'],context:['Which course or level of study are you planning?','Are you looking for scholarship information or application-process support?'],resources:['MahaDBT current portal','institution financial-aid office','official scholarship provider']},
  {id:'admissions',label:'Higher education and admissions',words:['college','admission','diploma','degree','iti','bsc','कॉलेज','महाविद्यालय','प्रवेश','डिप्लोमा','बीएससी','आईटीआई'],context:['Which course are you considering?','What class or qualification have you completed?'],resources:['relevant official admissions authority','accredited institution']},
  {id:'employment',label:'Jobs, resumes and interviews',words:['job','employment','resume','cv','interview','नोकरी','जॉब','बायोडाटा','मुलाखत','रोजगार','नौकरी','रिज्यूमे'],context:['What work or qualifications do you already have?','What kind of job are you looking for?'],resources:['National Career Service','verified employer career pages','apprenticeship portal']},
  {id:'english',label:'English and communication',words:['english','spoken english','communication','इंग्रजी','अंग्रेजी','अंग्रेज़ी','बोलायला'],context:['What is your goal: speaking, interviews, exams, or reading?'],resources:['free practice materials','guided exercises']},
  {id:'genai',label:'Generative AI and digital opportunity lab',words:['genai','generative ai','chatgpt','ai lab','coding','programming','artificial intelligence','एआय','एआई','कोडिंग','कृत्रिम बुद्धिमत्ता'],context:['Would you like to start with using AI, building projects, or programming?','Do you have a smartphone or computer?'],resources:['GyanSetu GenAI Lab','official learning resources']},
  {id:'adult-learning',label:'Adult learning, reskilling and returning to work',words:['adult','reskill','career change','return to work','homemaker','skill','गृहिणी','पुन्हा काम','नवीन कौशल्य','कौशल्य'],context:['What are you doing currently?','What would you most like to change?'],resources:['National Career Service','recognized training providers','apprenticeship portal']},
  {id:'teacher-parent',label:'Teacher and parent support',words:['teacher','parent','शिक्षक','पालक','अभिभावक','मुलांसाठी'],context:['Are you looking for teaching resources or help guiding a learner?'],resources:['official school resources','age-appropriate learning materials']},
  {id:'open',label:'Other or unknown opportunity',words:[],context:['What would you like to achieve or what problem would you like to solve?'],resources:['research the topic using verified and authoritative resources']}
];
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().trim();
const has=(t,words)=>words.some(w=>t.includes(w));
export function classify(text){
  const t=norm(text);
  if(!t) return ['open'];
  const ranked=ROUTES.filter(r=>r.id!=='open').map(r=>({id:r.id,score:r.words.reduce((n,w)=>n+(t.includes(w)?Math.max(1,Math.min(4,w.length/4)):0),0)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  if(has(t,ROUTES[0].words)) return ['career-compare',...ranked.filter(x=>x.id!=='career-compare').slice(0,2).map(x=>x.id)];
  return ranked.length?ranked.slice(0,3).map(x=>x.id):['open'];
}
export function riskFlags(text){
  const t=norm(text), flags=[];
  if(has(t,['pay for me','send money','sponsor me','guarantee loan','give me money','फी भरून द्या','पैसे पाठवा','पैसे द्या','पैसे भेजो','कर्ज मंजूर करून द्या'])) flags.push('funding-commitment');
  if(has(t,['speak to human','speak to a human','talk to a human','talk to human','speak to a person','talk to a person','human assistance','human help','मानवी मदत','माणसाशी बोल','कुणाशी बोल','इंसान से बात','किसी व्यक्ति से बात','संपर्क करा'])) flags.push('human-request');
  if(has(t,['pesticide dose','mix pesticide','chemical dosage','कीटकनाशकाचे प्रमाण','औषधाचे प्रमाण','poison','electric shock','injured','emergency','आत्महत्या','विषबाधा','अपघात'])) flags.push('safety-critical');
  if(has(t,['aadhaar number','bank account number','passport number','otp','password','आधार नंबर','बँक खाते क्रमांक','ओटीपी'])) flags.push('sensitive-data');
  return flags;
}
export function nextPlan(text,opts={}){
  const routes=classify(text), flags=riskFlags(text), route=ROUTES.find(r=>r.id===routes[0]);
  if(opts.userRequestsHuman) flags.push('human-request');
  if(opts.highImpactDecision) flags.push('high-impact-decision');
  if(opts.childSafetyConcern) flags.push('child-safety');
  const needsReview=flags.length>0;
  return {route:route.id,alternatives:routes.slice(1),researchSources:route.resources,questions:route.context.slice(0,1),followupQuestion:route.context[1]??null,flags:[...new Set(flags)],mode:needsReview?'review':'research-and-guide',status:'needs-context-or-evidence',language:opts.language??'same-as-user'};
}
// Prototype output contract. Actual production checks must independently
// validate evidence provenance, authorization, user consent, privacy, and risk.
export function validateDraft(draft,{riskFlags:flags=[],verifiedEvidence=false}={}){
  const errors=[];
  if(!draft || typeof draft!=='object') return {mode:'clarify',errors:['missing-draft']};
  const actions=Array.isArray(draft.actions)?draft.actions:[];
  const choices=Array.isArray(draft.choices)?draft.choices:[];
  if(typeof draft.message!=='string'||!draft.message.trim()) errors.push('missing-message');
  if(String(draft.message??'').length>900) errors.push('message-too-long');
  if(actions.length<1||actions.length>3||actions.some(a=>typeof a!=='string'||!a.trim())) errors.push('one-to-three-actions-required');
  if(choices.length>3) errors.push('too-many-choices');
  if(typeof draft.nextQuestion!=='string'||!draft.nextQuestion.trim()) errors.push('one-followup-question-required');
  if(draft.timeSensitiveOrSpecific && !verifiedEvidence) errors.push('verification-required');
  if(flags.length||draft.requiresHuman===true) return {mode:'review',errors};
  if(errors.includes('verification-required')) return {mode:'research',errors};
  // Clarification is automated; routine unresolved questions need not become cases.
  return {mode:errors.length?'clarify':'candidate-auto-reply',errors};
}

