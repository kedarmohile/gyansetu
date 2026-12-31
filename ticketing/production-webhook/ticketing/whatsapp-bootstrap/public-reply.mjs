// Deterministic, concise public guidance. No generative claims, off-site
// redirects from user input, raw question echo, or case-data access.
import {routeQuery,profileAnswer,PROFILES} from '../../knowledge/engine.mjs';
import {FORM_URL} from './routing.mjs';
const root='https://gyansetuindia.org/';
export const GUIDANCE_URL=FORM_URL; // Replace only after the richer intake is published and verified.
const specialist=[
 ['computer-science',/\b(?:computer science|cse|computer engineering|software engineering)\b|संगणक अभियांत्रिकी|कंप्यूटर साइंस/iu,{en:'Computer science',mr:'संगणक अभियांत्रिकी',hi:'कंप्यूटर विज्ञान'}],
 ['civil-engineering',/\b(?:civil engineering|civil engineer)\b|स्थापत्य अभियांत्रिकी|सिविल इंजीनियर/iu,{en:'Civil engineering',mr:'स्थापत्य अभियांत्रिकी',hi:'सिविल इंजीनियरिंग'}],
 ['mechanical-engineering',/\b(?:mechanical engineering|mechanical engineer)\b|यांत्रिक अभियांत्रिकी|मैकेनिकल इंजीनियर/iu,{en:'Mechanical engineering',mr:'यांत्रिक अभियांत्रिकी',hi:'मैकेनिकल इंजीनियरिंग'}],
 ['electronics-engineering',/\b(?:electronics engineering|electronics engineer|ece)\b|इलेक्ट्रॉनिक्स अभियांत्रिकी|इलेक्ट्रॉनिक्स इंजीनियर/iu,{en:'Electronics engineering',mr:'इलेक्ट्रॉनिक्स अभियांत्रिकी',hi:'इलेक्ट्रॉनिक्स इंजीनियरिंग'}],
 ['ai-data-science',/\b(?:artificial intelligence|data science|machine learning|ai engineering)\b|कृत्रिम बुद्धिमत्ता|डेटा साइंस/iu,{en:'AI and data science',mr:'कृत्रिम बुद्धिमत्ता व डेटा विज्ञान',hi:'एआई और डेटा विज्ञान'}]
];
const known=new Set([...PROFILES.map(p=>p.id),...specialist.map(x=>x[0])]);
const t={
 en:{welcome:'Hello! What would you like help with: education, careers, scholarships or finding a college?',selected:'English selected. Ask me your question.',more:'Language: 1 मराठी · 2 हिंदी · 3 English',read:'Start here:',choice:'Which topic do you mean?',unknown:'I couldn’t find a reliable answer. Please describe your question in our private guidance form:',cost:'Compare costs and check the latest published fee evidence:',school:'Search schools by district or PIN:',college:'Find colleges by marks, fees and location:',abroad:'Compare international study options and entry requirements:',dates:'Check the published application and exam dates:',noSecrets:'Please don’t share passwords, ID numbers or documents here.'},
 mr:{welcome:'नमस्कार! शिक्षण, करिअर, शिष्यवृत्ती किंवा कॉलेज शोध यापैकी कशाबद्दल मदत हवी?',selected:'मराठी निवडली. तुमचा प्रश्न विचारा.',more:'भाषा: 1 मराठी · 2 हिंदी · 3 English',read:'इथून सुरुवात करा:',choice:'कोणता विषय हवा?',unknown:'विश्वसनीय उत्तर सापडले नाही. कृपया खासगी मार्गदर्शन अर्जात प्रश्न लिहा:',cost:'खर्चाची तुलना करा व प्रकाशित फी तपासा:',school:'जिल्हा किंवा पिनकोडनुसार शाळा शोधा:',college:'गुण, फी व ठिकाणानुसार कॉलेज शोधा:',abroad:'परदेशातील शिक्षण व प्रवेश अटी तपासा:',dates:'प्रकाशित अर्ज व परीक्षांच्या तारखा तपासा:',noSecrets:'पासवर्ड, ओळख क्रमांक किंवा कागदपत्रे इथे पाठवू नका.'},
 hi:{welcome:'नमस्ते! शिक्षा, करियर, छात्रवृत्ति या कॉलेज खोज में किस बारे में मदद चाहिए?',selected:'हिंदी चुनी गई। अपना सवाल पूछें।',more:'भाषा: 1 मराठी · 2 हिंदी · 3 English',read:'यहाँ से शुरू करें:',choice:'कौन-सा विषय चाहिए?',unknown:'विश्वसनीय उत्तर नहीं मिला। कृपया निजी मार्गदर्शन फॉर्म में सवाल लिखें:',cost:'खर्च की तुलना और प्रकाशित फीस देखें:',school:'जिले या पिनकोड से स्कूल खोजें:',college:'अंक, फीस और स्थान के अनुसार कॉलेज खोजें:',abroad:'विदेश में अध्ययन और प्रवेश शर्तें देखें:',dates:'प्रकाशित आवेदन और परीक्षा की तारीखें देखें:',noSecrets:'पासवर्ड, पहचान नंबर या दस्तावेज़ यहाँ न भेजें।'}
};
export const localized=(lang,path)=>root+path+(path.includes('?')?'&':'?')+'lang='+lang;
export const journeyUrl=(id,lang)=>known.has(id)?localized(lang,'journeys/index.html?path='+encodeURIComponent(id)):null;
const line=(s,u)=>s+'\n'+u;
export function welcome(lang,selected=false){const c=t[lang]??t.en;return (selected?c.selected:c.welcome)+'\n'+c.more;}
export function unresolved(lang){const c=t[lang]??t.en;return line(c.unknown,GUIDANCE_URL)+'\n'+c.noSecrets+'\n'+c.more;}
const fee=/\b(fees?|cost|budget|expenses|tuition)\b|फी|शुल्क|खर्च|फीस/iu;
const school=/\b(?:school|schools)\b|शाळा|स्कूल|विद्यालय/iu;
const nearby=/\b(?:near|nearby|find|search|list|district|pin|admission)\b|जवळ|शोध|जिल्हा|पास|खोज/iu;
const international=/\b(?:abroad|overseas|usa|united states|uk|canada|australia|germany|ielts|toefl|gmat|gre)\b|परदेश|विदेश/iu;
const deadline=/\b(?:calendar|important dates|application dates|exam dates|deadlines)\b|महत्त्वाच्या तारखा|परीक्षा तारीख|अंतिम तिथि/iu;
export function publicReply(question,lang){
 const c=t[lang]??t.en,q=String(question??'').normalize('NFKC').trim();
 const decision=routeQuery(q.slice(0,600));
 if(decision.flags.length||!q||q.length>300)return unresolved(lang);
 const p=decision.matches;
 if(school.test(q)&&nearby.test(q))return line(c.school,localized(lang,'institutions/directory.html?kind=school'))+'\n'+c.more;
 if(international.test(q))return line(c.abroad,localized(lang,'international.html'))+'\n'+c.more;
 if(deadline.test(q)&&!p.length)return line(c.dates,localized(lang,'opportunities.html'))+'\n'+c.more;
 if(p.length===1&&p[0].id==='college')return line(c.college,localized(lang,'institutions/explore.html'))+'\n'+c.more;
 const detailed=specialist.filter(x=>x[1].test(q));
 if(detailed.length===1)return line(detailed[0][2][lang]+': '+(fee.test(q)?c.cost:c.read),journeyUrl(detailed[0][0],lang))+'\n'+c.more;
 if(detailed.length>1)return c.choice+'\n'+detailed.slice(0,3).map(x=>x[2][lang]+': '+journeyUrl(x[0],lang)).join('\n')+'\n'+c.more;
 if(!p.length&&fee.test(q))return line(c.cost,localized(lang,'fees.html'))+'\n'+c.more;
 if(!p.length)return unresolved(lang);
 // Do not choose among genuinely different matches; keep options compact.
 if(p.length>1){
  return c.choice+'\n'+p.slice(0,3).map(x=>(x.label[lang]??x.label.en)+': '+journeyUrl(x.id,lang)).join('\n')+'\n'+c.more;
 }
 const a=profileAnswer(p[0].id,lang),url=journeyUrl(p[0].id,lang);
 if(!a||!url)return unresolved(lang);
 // Answer with a concrete existing action when compact, not unsupported fee,
 // ranking or admission assertions. Fee queries direct to pathway cost evidence.
 const action=!fee.test(q)&&typeof a.action==='string'&&a.action.length<=135?a.action:'';
 return [a.title,action|| (fee.test(q)?c.cost:c.read),url,c.more].join('\n');
}
