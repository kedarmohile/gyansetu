// Official published planning dates, not a live application-status feed.
// Dates use India civil dates; no invented time of day. All may change.
export const VERIFIED_ON='2026-12-25';
const tr=(en,mr,hi)=>({en,mr,hi});
export const SOURCES={
 aimMarathon:{name:'AIM School Innovation Marathon 2026–27 (observed 1 Jan 2027)',publication:'2027-01-01',url:'https://aimapp2.aim.gov.in/marathon/',portal:'https://aimapp2.aim.gov.in/marathon/'},
 jeemain:{name:'NTA JEE Main January 2027 city-intimation notice',publication:'2026-12-30',url:'https://nta.ac.in/Download/Notice/Notice_20261230203620.pdf#page=1',portal:'https://jeemain.nta.nic.in/'},
 viteee:{name:'VITEEE 2027 official prospectus (observed 31 Dec 2026)',publication:'2026-12',url:'https://vit.ac.in/files/VITEEE/VITEEE_Prospectus.pdf#page=21',portal:'https://viteee.vit.ac.in/'},
 srm:{name:'SRMJEEE UG 2027 official important dates (observed 31 Dec 2026)',publication:'2026-12',url:'https://webstor.srmist.edu.in/web_assets/downloads/2027/important-dates-for-srmjeee-ug-2027.pdf#page=1',portal:'https://www.srmist.edu.in/admission-india/engineering/'},
 bitsat:{name:'BITSAT 2027 official brochure (observed 31 Dec 2026)',publication:'2026-12',url:'https://www.bitsadmission.com/FD/downloads/BITSAT-2027_Brochure.pdf?29122026=#page=12',portal:'https://www.bitsadmission.com/FD/FD.html'},
 upsc:{name:'UPSC annual calendar 2027',publication:'2026-05-20',url:'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf',portal:'https://www.upsc.gov.in/examination-calendar/'},
 advanced:{name:'JEE Advanced 2027 — IIT Delhi',publication:'2026-11-13',url:'https://jeeadv.ac.in/index.html',portal:'https://jeeadv.ac.in/'},
 comedk:{name:'COMEDK UGET 2027 notification',publication:'2026-12-14',url:'https://www.comedk.org/uploads/Notification-of-UG-Entrance-Test-Date.pdf',portal:'https://comedk.org/about-uget-and-notification-2027'},
 cet:{name:'Maharashtra CET Cell press release',publication:'2026-11-16',url:'https://cetcell.mahacet.org/wp-content/uploads/2026/11/DATES-OF-COMMENCEMENT-OF-MAHA-CET-2027-16-NOV-2026.pdf',portal:'https://cetcell.mahacet.org/'},
 bv:{name:'Bharati Vidyapeeth UG CET schedule 2027–28',publication:'2026-11-16',url:'https://www.bvuniversity.edu.in/Uploads/moduleimg/ug-cet-schedule-2027-28_16Nov2026_latest.pdf#page=1',portal:'https://www.bvuniversity.edu.in/'},
 ipmat:{name:'IIM Indore IPM admissions 2027',publication:'2026-11-09',url:'https://iimidr.ac.in/programmes/academic-programmes/five-year-integrated-programme-in-management-ipm/ipm-admissions-details/',portal:'https://iimidr.ac.in/programmes/academic-programmes/five-year-integrated-programme-in-management-ipm/ipm-admissions-details/'},
 nlsba:{name:'NLSIU BA (Hons) admissions 2027',publication:'2026-10-09',url:'https://www.nls.ac.in/programme/b-a-hons/',portal:'https://www.nls.ac.in/programme/b-a-hons/'},
 nsp:{name:'National Scholarship Portal — observed 27 Dec 2026',publication:'2026-11',url:'https://scholarships.gov.in/All-Scholarships',portal:'https://scholarships.gov.in/All-Scholarships'},
 nlsllb:{name:'NLSIU three-year LLB admissions 2027',publication:'2026-10-09',url:'https://www.nls.ac.in/programme/3-year-llb-hons/',portal:'https://www.nls.ac.in/programme/3-year-llb-hons/'}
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
 ['mht-pcm1','engineering','MHT CET PCM — first attempt','MHT CET PCM — पहिला प्रयत्न','MHT CET PCM — पहला प्रयास','cet',null,null,'2027-04-16','2027-04-26'],
 ["bv-law","law","BV-LAWUG (BA LLB / BBA LLB)","BV-LAWUG (कायदा)","BV-LAWUG (कानून)","bv",null,"2027-05-07","2027-05-16","2027-05-16","2027-05-24","2027-06-08","2027-06-08"],
 ["bv-art","arts","BVA-AA (visual arts)","BVA-AA (दृश्यकला)","BVA-AA (दृश्य कला)","bv",null,"2027-05-15","2027-05-16","2027-05-16","2027-06-20","2027-06-21","2027-06-21"],
 ["bv-bumat","business","BUMAT (BBA / BCA)","BUMAT (BBA / BCA)","BUMAT (BBA / BCA)","bv",null,"2027-05-22","2027-05-29","2027-05-29","2027-06-08","2027-06-14","2027-06-15"],
 ["bv-hotel","hospitality","BV-HotelMgmt (BSc H&HA)","BV-HotelMgmt (हॉटेल व्यवस्थापन)","BV-HotelMgmt (होटल प्रबंधन)","bv",null,"2027-05-22","2027-05-29","2027-05-29","2027-06-08","2027-06-14","2027-06-15"],
 ["bv-bcom","business","BV-BCom (Commerce / Accounting & Finance)","BV-BCom (वाणिज्य / लेखा व वित्त)","BV-BCom (वाणिज्य / लेखा और वित्त)","bv",null,"2027-05-22","2027-05-29","2027-05-29","2027-06-08","2027-06-14","2027-06-15"],
 ["ipmat","business","IPMAT (IIM Indore)","IPMAT (IIM इंदूर)","IPMAT (IIM इंदौर)","ipmat",null,null,"2027-04-24","2027-04-24"],
 ["nlsat-ba","arts","NLSAT-BA (NLSIU Bengaluru)","NLSAT-BA (NLSIU बेंगळुरू)","NLSAT-BA (NLSIU बेंगलुरु)","nlsba",null,"2027-03-23","2027-04-25","2027-04-25"],
 ["nlsat-llb","law","NLSAT-LLB (NLSIU Bengaluru)","NLSAT-LLB (NLSIU बेंगळुरू)","NLSAT-LLB (NLSIU बेंगलुरु)","nlsllb",null,"2027-03-23","2027-04-25","2027-04-25"],
["nsp-aicte-pragati","scholarships","AICTE Pragati (degree/diploma) — student application","AICTE प्रगती (पदवी/पदविका) — विद्यार्थी अर्ज","AICTE प्रगति (डिग्री/डिप्लोमा) — छात्र आवेदन","nsp",null,"2026-12-31",null,null],
["nsp-aicte-saksham","scholarships","AICTE Saksham (degree/diploma) — student application","AICTE सक्षम (पदवी/पदविका) — विद्यार्थी अर्ज","AICTE सक्षम (डिग्री/डिप्लोमा) — छात्र आवेदन","nsp",null,"2026-12-31",null,null],
["nsp-aicte-swanath","scholarships","AICTE Swanath (degree/diploma) — student application","AICTE स्वनाथ (पदवी/पदविका) — विद्यार्थी अर्ज","AICTE स्वनाथ (डिग्री/डिप्लोमा) — छात्र आवेदन","nsp",null,"2026-12-31",null,null],
["nsp-ugc-pg","scholarships","UGC National PG Scholarship — student application","UGC राष्ट्रीय पदव्युत्तर शिष्यवृत्ती — विद्यार्थी अर्ज","UGC राष्ट्रीय स्नातकोत्तर छात्रवृत्ति — छात्र आवेदन","nsp",null,"2026-12-31",null,null],
["nsp-csss","scholarships","PM-USP CSSS — student application","PM-USP CSSS — विद्यार्थी अर्ज","PM-USP CSSS — छात्र आवेदन","nsp",null,"2026-12-31",null,null],
["nsp-icar","scholarships","ICAR NTS UG/PG and PG scholarship — check individual listing","ICAR NTS UG/PG व PG शिष्यवृत्ती — स्वतंत्र योजना तपासा","ICAR NTS UG/PG और PG छात्रवृत्ति — अलग योजना देखें","nsp",null,"2026-12-31",null,null]
];
const legacyEvents=data.flatMap(([id,category,en,mr,hi,source,notice,deadline,start,end,result,counselling,counsellingEnd])=>{
 const base={exam:id,category,title:tr(en,mr,hi),source,certainty:['upsc','cet','bv','nsp'].includes(source)?'provisional':'announced'};
 return [[notice,'notification'],[deadline,'application'],[start,'exam'],[result,'result'],[counselling,'counselling']].filter(([date])=>date).map(([date,type])=>({...base,id:id+'-'+type,type,date,end:type==='exam'?end:type==='counselling'?(counsellingEnd||date):date}));
});
// Each row is a separately published milestone; gaps between papers are not exam days.
const milestones=(exam,source,title,rows,certainty='provisional')=>rows.map(([key,type,date,end])=>({id:exam+'-'+key,exam,category:'engineering',title,source,certainty,type,date,end:end||date}));
export const EVENTS=[...legacyEvents,
 {id:'aim-school-marathon-submission',exam:'aim-school-marathon',category:'school',title:tr('School Innovation Marathon 2026–27 (Classes 6–12; 3–5 students + 1 teacher)','शालेय नवकल्पना मॅरेथॉन २०२६–२७ (इयत्ता ६–१२; ३–५ विद्यार्थी + १ शिक्षक)','स्कूल इनोवेशन मैराथन 2026–27 (कक्षा 6–12; 3–5 विद्यार्थी + 1 शिक्षक)'),source:'aimMarathon',certainty:'announced',type:'submission',date:'2027-01-31',end:'2027-01-31'},
 ...milestones('jee-main-paper1','jeemain',tr('JEE Main 2027 — Paper 1 (BE/BTech)','JEE Main 2027 — पेपर 1 (BE/BTech)','JEE Main 2027 — पेपर 1 (BE/BTech)'),[
 ['city','city','2026-12-30'],['exam-first','exam','2027-01-20','2027-01-24'],['exam-second','exam','2027-01-28']
 ],'announced'),
 ...milestones('jee-main-paper2','jeemain',tr('JEE Main 2027 — Paper 2A/2B (BArch/BPlanning)','JEE Main 2027 — पेपर 2A/2B (BArch/BPlanning)','JEE Main 2027 — पेपर 2A/2B (BArch/BPlanning)'),[['exam','exam','2027-01-28']],'announced'),
 ...milestones('viteee','viteee',tr('VITEEE 2027','VITEEE 2027','VITEEE 2027'),[
 ['deadline','application','2027-03-31'],['admit','admit','2027-04-25','2027-04-30'],['exam','exam','2027-04-27','2027-05-02']]),
 ...milestones('srmjeee-1','srm',tr('SRMJEEE 2027 — Phase I','SRMJEEE 2027 — टप्पा I','SRMJEEE 2027 — चरण I'),[['deadline','application','2027-04-02'],['exam','exam','2027-04-17','2027-04-18']]),
 ...milestones('srmjeee-2','srm',tr('SRMJEEE 2027 — Phase II','SRMJEEE 2027 — टप्पा II','SRMJEEE 2027 — चरण II'),[['deadline','application','2027-06-04'],['exam','exam','2027-06-19','2027-06-20']]),
 ...milestones('bitsat-1','bitsat',tr('BITSAT 2027 — Session 1','BITSAT 2027 — सत्र 1','BITSAT 2027 — सत्र 1'),[
 ['open','registration','2026-12-28'],['deadline','application','2027-03-23'],['edit','edit','2027-03-29','2027-03-30'],['city','city','2027-04-08'],['slot','slot','2027-04-08','2027-04-09'],['admit','admit','2027-04-17'],['exam','exam','2027-04-20','2027-04-22']]),
 ...milestones('bitsat-2','bitsat',tr('BITSAT 2027 — Session 2','BITSAT 2027 — सत्र 2','BITSAT 2027 — सत्र 2'),[
 ['open','registration','2027-04-21'],['deadline','application','2027-05-03'],['edit','edit','2027-05-07'],['city','city','2027-05-14'],['slot','slot','2027-05-14','2027-05-15'],['admit','admit','2027-05-24'],['exam','exam','2027-05-27','2027-05-29']])
];
export const CATEGORIES={
 school:tr('School innovation','शालेय नवकल्पना','स्कूल नवाचार'),
 engineering:tr('Engineering & technology','अभियांत्रिकी व तंत्रज्ञान','इंजीनियरिंग और प्रौद्योगिकी'),
 public:tr('Public services','लोकसेवा','लोक सेवा'),
 defence:tr('Defence examinations','संरक्षण परीक्षा','रक्षा परीक्षाएँ'),
 health:tr('Health & medicine','आरोग्य व वैद्यकीय','स्वास्थ्य और चिकित्सा'),
 law:tr('Law','कायदा','कानून'),
 business:tr('Business & commerce','व्यवसाय व वाणिज्य','व्यवसाय और वाणिज्य'),
 arts:tr('Arts & design','कला व रचना','कला और डिजाइन'),
 scholarships:tr('Scholarships','शिष्यवृत्ती','छात्रवृत्ति'),
 hospitality:tr('Hospitality','आतिथ्य','आतिथ्य')
};
export const TYPES={submission:tr('Submission deadline','सादरीकरण अंतिम तारीख','जमा करने की अंतिम तिथि'),registration:tr('Registration opens','नोंदणी सुरू','पंजीकरण शुरू'),edit:tr('Application correction','अर्ज दुरुस्ती','आवेदन सुधार'),city:tr('Exam city information (not admit card)','परीक्षा शहर माहिती (प्रवेशपत्र नाही)','परीक्षा शहर सूचना (प्रवेश पत्र नहीं)'),slot:tr('Slot booking','वेळ निवड','स्लॉट बुकिंग'),admit:tr('Admit card download starts / window','प्रवेशपत्र डाउनलोड सुरू / कालावधी','प्रवेश पत्र डाउनलोड शुरू / अवधि'),notification:tr('Planned notification','नियोजित अधिसूचना','नियोजित अधिसूचना'),application:tr('Planned application deadline','नियोजित अर्ज अंतिम तारीख','नियोजित आवेदन अंतिम तिथि'),exam:tr('Exam date / window','परीक्षा तारीख / कालावधी','परीक्षा तिथि / अवधि'),result:tr('Planned result','नियोजित निकाल','नियोजित परिणाम'),counselling:tr('Planned counselling','नियोजित समुपदेशन','नियोजित काउंसलिंग')};
export const PORTALS=[
 {name:'AIM School Innovation Marathon',url:SOURCES.aimMarathon.portal},
 {name:'JEE Main',url:SOURCES.jeemain.portal},
 {name:'BITSAT',url:SOURCES.bitsat.portal},
 {name:'VITEEE',url:SOURCES.viteee.portal},
 {name:'SRMJEEE',url:SOURCES.srm.portal},
 {name:'National Testing Agency (JEE Main, NEET, CUET)',url:'https://nta.ac.in/'},
 {name:'National Scholarship Portal',url:'https://scholarships.gov.in/'},
 {name:'MahaDBT',url:'https://mahadbt.maharashtra.gov.in/home/index'},
 {name:'Karnataka Examinations Authority',url:'https://cetonline.karnataka.gov.in/kea/'},
 {name:'Maharashtra CET Cell',url:'https://cetcell.mahacet.org/'},
 {name:'COMEDK',url:'https://www.comedk.org/'},
 {name:'UPSC',url:'https://www.upsc.gov.in/examination-calendar/'},
 {name:'Staff Selection Commission',url:'https://ssc.gov.in/'},
 {name:'Bharati Vidyapeeth',url:SOURCES.bv.portal},
 {name:'IIM Indore IPM',url:SOURCES.ipmat.portal},
 {name:'NLSIU BA (Hons)',url:SOURCES.nlsba.portal},
 {name:'NLSIU LLB (Hons)',url:SOURCES.nlsllb.portal}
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
