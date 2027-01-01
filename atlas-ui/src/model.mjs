const t=(en,mr,hi)=>({en,mr,hi});
export const text=t;
export const tools=[
 ['schools','school','Find schools','शाळा शोधा','स्कूल खोजें','institutions/directory.html','school schools udise district pin primary secondary education board school search शाळा स्कूल'],
 ['colleges','study','Find colleges','महाविद्यालये शोधा','कॉलेज खोजें','institutions/directory.html','college university aishe district pin admissions महाविद्यालय कॉलेज'],
 ['programmes','study','Compare programmes by score','गुणांनुसार अभ्यासक्रम तुलना','अंकों से पाठ्यक्रम तुलना','institutions/explore.html','marks score rank cutoff jee neet cet ielts gmat cat fee admission course programme'],
 ['fees','study','Calculate total study costs','एकूण शिक्षण खर्च मोजा','पढ़ाई का कुल खर्च निकालें','fees.html','cost tuition hostel fees budget calculator खर्च शुल्क'],
 ['international','study','Study abroad & exam practice','परदेशी शिक्षण व परीक्षा सराव','विदेश अध्ययन और परीक्षा अभ्यास','international.html','ielts toefl gmat gre sat mcat international overseas abroad sample questions'],
 ['scholarships','study','Scholarship finder','शिष्यवृत्ती शोधा','छात्रवृत्ति खोजें','journeys/index.html?path=profile-scholarship','scholarship grant mahadbt nsp आर्थिक'],
 ['funding','study','Education loans & schemes','शिक्षण कर्ज व योजना','शिक्षा ऋण और योजनाएँ','journeys/index.html?path=profile-funding','loan funding collateral bank government scheme finance'],
 ['exams','exams','Exams & recruitment','परीक्षा व भरती','परीक्षा और भर्ती','journeys/index.html?path=group-exams','exam dates eligibility syllabus recruitment government jobs'],
 ['career','careers','Explore careers','करिअर शोधा','करियर खोजें','journeys/index.html?path=group-careers','career doctor pilot engineering maritime career pathways'],
 ['training','work','Jobs & skill training','नोकरी व कौशल्य प्रशिक्षण','नौकरी और कौशल प्रशिक्षण','journeys/index.html?path=group-work','jobs apprenticeship training iti resume interview vocational'],
 ['farm','farm','Agriculture & farming','शेती व कृषी','खेती और कृषि','journeys/index.html?path=group-farm','soil farming agriculture dairy crop'],
 ['business','business','Business & entrepreneurship','व्यवसाय व उद्योजकता','व्यवसाय और उद्यमिता','journeys/index.html?path=group-business','business startup export entrepreneurship'],
 ['digital','digital','English, AI & digital skills','इंग्रजी, AI व डिजिटल कौशल्ये','अंग्रेज़ी, AI और डिजिटल कौशल','journeys/index.html?path=group-digital','english ai coding computer digital'],
 ['community','community','Parents & teachers','पालक व शिक्षक','अभिभावक और शिक्षक','journeys/index.html?path=group-community','parents teachers school services mentoring adult'],
 ['guide','streams','Ask a question','प्रश्न विचारा','सवाल पूछें','guide.html','help question guidance tree'],
 ['progress','community','Community progress','उपक्रमाची प्रगती','पहल की प्रगति','dashboard.html','progress dashboard ticket statistics']
].map(([id,group,en,mr,hi,path,keywords])=>({id,group,label:t(en,mr,hi),path,keywords}));
export const calendar={id:'calendar',group:'exams',label:t('Admission, exam & scholarship calendar','प्रवेश, परीक्षा व शिष्यवृत्ती दिनदर्शिका','प्रवेश, परीक्षा और छात्रवृत्ति कैलेंडर'),path:'opportunities.html',keywords:'calendar deadlines key dates important dates schedule application dates परीक्षा दिनदर्शिका तारीख तिथियाँ कैलेंडर'};
export function journeyProfiles(profiles,extras=[]){
 const known=new Set(profiles.map(p=>p.id));
 return [...profiles,...extras.filter(p=>{if(known.has(p.id))return false;known.add(p.id);return true;})];
}
export function url(path,lang,kind='',pin=''){
 const u=new URL(path,'https://gyansetuindia.org/');
 u.searchParams.set('lang',lang);
 if(kind)u.searchParams.set('kind',kind);
 if(pin && /^\d{6}$/.test(pin))u.hash='pin='+pin;
 return './'+u.pathname.slice(1)+u.search+u.hash;
}
export function toolUrl(tool,lang,pin=''){
 const kind=tool.id==='schools'?'school':tool.id==='colleges'?'college':'';
 return url(tool.path,lang,kind,kind?pin:'');
}
export function searchItems(query,items,lang){
 const normalize=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().trim();
 const q=normalize(query);if(!q)return [];
 const words=q.split(/\s+/);
 return items.map(item=>{
  const label=normalize(item.label[lang]);const all=normalize([Object.values(item.label).join(' '),item.keywords,item.id].join(' '));
  return {item,score:label===q?4:label.includes(q)?3:all.includes(q)?2:words.every(w=>all.includes(w))?1:0};
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(x=>x.item);
}
export function catalogItems(groups,profiles){
 return [...tools,calendar,...groups.map(g=>({...g,id:'group-'+g.id,group:g.id,path:'journeys/index.html?path=group-'+g.id,keywords:''})),...profiles.map(p=>({...p,id:'profile-'+p.id,path:'journeys/index.html?path=profile-'+p.id,keywords:p.aliases.join(' ')}))];
}
