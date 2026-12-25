// Official published planning dates, not a live application-status feed.
// Dates use India civil dates; no invented time of day. All may change.
export const VERIFIED_ON='2026-12-25';
const tr=(en,mr,hi)=>({en,mr,hi});
export const SOURCES={
 upsc:{name:'UPSC annual calendar 2027',publication:'2026-05-20',url:'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf',portal:'https://www.upsc.gov.in/examination-calendar/'},
 advanced:{name:'JEE Advanced 2027 — IIT Delhi',publication:'2026-11-13',url:'https://jeeadv.ac.in/index.html',portal:'https://jeeadv.ac.in/'},
 comedk:{name:'COMEDK UGET 2027 notification',publication:'2026-12-14',url:'https://www.comedk.org/uploads/Notification-of-UG-Entrance-Test-Date.pdf',portal:'https://comedk.org/about-uget-and-notification-2027'},
 cet:{name:'Maharashtra CET Cell press release',publication:'2026-11-16',url:'https://cetcell.mahacet.org/wp-content/uploads/2026/11/DATES-OF-COMMENCEMENT-OF-MAHA-CET-2027-16-NOV-2026.pdf',portal:'https://cetcell.mahacet.org/'}
};
const data=[
 ['nda1','defence','NDA & NA I','NDA व NA I','NDA और NA I','upsc','2026-12-02','2026-12-22','2027-04-11','2027-04-11'],
 ['cds1','defence','CDS I','CDS I','CDS I','upsc','2026-12-02','2026-12-22','2027-04-11','2027-04-11'],
 ['cse','public','Civil Services Preliminary','नागरी सेवा पूर्व परीक्षा','सिविल सेवा प्रारंभिक परीक्षा','upsc','2027-01-13','2027-02-02','2027-05-23','2027-05-23'],
 ['ifs','public','Indian Forest Service Preliminary','भारतीय वन सेवा पूर्व परीक्षा','भारतीय वन सेवा प्रारंभिक परीक्षा','upsc','2027-01-13','2027-02-02','2027-05-23','2027-05-23'],
 ['iesiss','public','Indian Economic/Statistical Service','भारतीय आर्थिक/सांख्यिकी सेवा','भारतीय आर्थिक/सांख्यिकी सेवा','upsc','2027-02-10','2027-03-02','2027-06-18',null],
 ['capf','defence','CAPF Assistant Commandants','CAPF सहाय्यक कमांडंट','CAPF सहायक कमांडेंट','upsc','2027-02-17','2027-03-09','2027-07-04','2027-07-04'],
 ['cms','health','Combined Medical Services','संयुक्त वैद्यकीय सेवा','संयुक्त चिकित्सा सेवा','upsc','2027-03-03','2027-03-23','2027-07-18','2027-07-18'],
 ['nda2','defence','NDA & NA II','NDA व NA II','NDA और NA II','upsc','2027-05-12','2027-06-01','2027-09-19','2027-09-19'],
 ['cds2','defence','CDS II','CDS II','CDS II','upsc','2027-05-12','2027-06-01','2027-09-19','2027-09-19'],
 ['ese','engineering','Engineering Services Preliminary','अभियांत्रिकी सेवा पूर्व परीक्षा','इंजीनियरिंग सेवा प्रारंभिक परीक्षा','upsc',null,null,'2027-01-31','2027-01-31'],
 ['geo','public','Combined Geo-Scientist Preliminary','संयुक्त भूवैज्ञानिक पूर्व परीक्षा','संयुक्त भूवैज्ञानिक प्रारंभिक परीक्षा','upsc',null,null,'2027-01-10','2027-01-10'],
 ['ese-main','engineering','Engineering Services Main','अभियांत्रिकी सेवा मुख्य परीक्षा','इंजीनियरिंग सेवा मुख्य परीक्षा','upsc',null,null,'2027-06-18','2027-06-18'],
 ['geo-main','public','Combined Geo-Scientist Main','संयुक्त भूवैज्ञानिक मुख्य परीक्षा','संयुक्त भूवैज्ञानिक मुख्य परीक्षा','upsc',null,null,'2027-06-19',null],
 ['cse-main','public','Civil Services Main','नागरी सेवा मुख्य परीक्षा','सिविल सेवा मुख्य परीक्षा','upsc',null,null,'2027-08-20',null],
 ['ifs-main','public','Indian Forest Service Main','भारतीय वन सेवा मुख्य परीक्षा','भारतीय वन सेवा मुख्य परीक्षा','upsc',null,null,'2027-11-21',null],
 ['jee-advanced','engineering','JEE Advanced','JEE Advanced','JEE Advanced','advanced',null,null,'2027-05-23','2027-05-23'],
 ['comedk','engineering','COMEDK UGET (Karnataka)','COMEDK UGET (कर्नाटक)','COMEDK UGET (कर्नाटक)','comedk',null,null,'2027-05-08','2027-05-08'],
 ['mht-pcm1','engineering','MHT CET PCM — first attempt','MHT CET PCM — पहिला प्रयत्न','MHT CET PCM — पहला प्रयास','cet',null,null,'2027-04-16','2027-04-26']
];
export const EVENTS=data.flatMap(([id,category,en,mr,hi,source,notice,deadline,start,end])=>{
 const base={exam:id,category,title:tr(en,mr,hi),source,certainty:source==='upsc'||source==='cet'?'provisional':'announced'};
 return [[notice,'notification'],[deadline,'application'],[start,'exam']].filter(([date])=>date).map(([date,type])=>({...base,id:id+'-'+type,type,date,end:type==='exam'?end:date}));
});
export const CATEGORIES={
 engineering:tr('Engineering & technology','अभियांत्रिकी व तंत्रज्ञान','इंजीनियरिंग और प्रौद्योगिकी'),
 public:tr('Public services','लोकसेवा','लोक सेवा'),
 defence:tr('Defence examinations','संरक्षण परीक्षा','रक्षा परीक्षाएँ'),
 health:tr('Health & medicine','आरोग्य व वैद्यकीय','स्वास्थ्य और चिकित्सा')
};
export const TYPES={notification:tr('Planned notification','नियोजित अधिसूचना','नियोजित अधिसूचना'),application:tr('Planned application deadline','नियोजित अर्ज अंतिम तारीख','नियोजित आवेदन अंतिम तिथि'),exam:tr('Exam date / window','परीक्षा तारीख / कालावधी','परीक्षा तिथि / अवधि')};
export const PORTALS=[
 {name:'National Testing Agency (JEE Main, NEET, CUET)',url:'https://nta.ac.in/'},
 {name:'National Scholarship Portal',url:'https://scholarships.gov.in/'},
 {name:'MahaDBT',url:'https://mahadbt.maharashtra.gov.in/home/index'},
 {name:'Karnataka Examinations Authority',url:'https://cetonline.karnataka.gov.in/kea/'},
 {name:'Maharashtra CET Cell',url:'https://cetcell.mahacet.org/'},
 {name:'COMEDK',url:'https://www.comedk.org/'},
 {name:'UPSC',url:'https://www.upsc.gov.in/examination-calendar/'},
 {name:'Staff Selection Commission',url:'https://ssc.gov.in/'}
];
export function indiaDate(now=new Date()){
 return new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Kolkata'}).format(now);
}
export function selectEvents({category='',type='',query='',includePast=false,today=indiaDate()}={}){
 const q=query.normalize('NFKC').toLowerCase().trim();
 return EVENTS.filter(e=>(!category||e.category===category)&&(!type||e.type===type)&&(includePast||(e.end||e.date)>=today)&&(!q||[e.exam,...Object.values(e.title),SOURCES[e.source].name].join(' ').normalize('NFKC').toLowerCase().includes(q))).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
const esc=s=>String(s).replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(';','\\;').replaceAll(',','\\,');
const nextDate=s=>{const d=new Date(s+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10).replaceAll('-','');};
const compact=s=>s.replaceAll('-','');
export function calendarICS(events,now=new Date()){
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//GyanSetu//Opportunity calendar//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const e of events){
  // A multi-day window is not a promise of an individual's assigned date.
  const source=SOURCES[e.source];
  lines.push('BEGIN:VEVENT','UID:'+e.id+'-2027@gyansetuindia.org','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(e.date),'DTEND;VALUE=DATE:'+nextDate(e.end||e.date),'SUMMARY:'+esc(e.title.en+' – '+TYPES[e.type].en),'DESCRIPTION:'+esc('Planning date from '+source.name+'. Confirm current dates and eligibility directly: '+source.portal+'. Published snapshot; not an application confirmation.'),'URL:'+source.url,'STATUS:TENTATIVE','END:VEVENT');
 }
 // RFC 5545 fold at <=75 UTF-8 octets; continuation starts with a space.
 const fold=line=>{let out='',part='';for(const cp of line){if(new TextEncoder().encode(part+cp).length>75){out+=part+'\r\n';part=' ';}part+=cp;}return out+part;};
 return lines.concat('END:VCALENDAR').map(fold).join('\r\n')+'\r\n';
}
