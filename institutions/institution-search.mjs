// Search-only aliases. Each registry entry is scoped to the exact published
// institution name, state and country; never use this table for record joins,
// admission evidence, contact enrichment, or inferring a campus relationship.
const entry=(institution,state,aliases,source,country='India')=>({institution,state,country,aliases,source});
export const INSTITUTION_ALIASES=[
 entry("Jyoti Nivas College Autonomous, Bengaluru","Karnataka",["Jyoti Nivas College","JNC Bengaluru","JNC Bangalore"],"https://www.jyotinivas.org/"),
 entry('Punjab Engineering College, Chandigarh','Chandigarh',['PEC Chandigarh','PEC','Punjab Engineering College (Deemed to be University)'],'https://pec.ac.in/admissions/btech'),
 entry('Sindhu Central University, Khaltse','Ladakh',['SCU','Sindhu Central University Khaltsi'],'https://sindhucu.ac.in/Contact'),
 entry('Government College of Arts & Science, Androth','Lakshadweep',['Government College Androth','Government College of Arts & Science Andrott'],'https://ecounselling.utl.gov.in/seats/view/755'),
 entry('Government College of Arts & Science, Kadmat','Lakshadweep',['Government College Kadmat'],'https://ecounselling.utl.gov.in/seats/view/760'),
 entry('Dr. B. R. Ambedkar Institute of Technology, Sri Vijaya Puram','Andaman and Nicobar Islands',['DBRAIT','BRAIT','Dr.B.R. Ambedkar Institute of Technology','Ambedkar Institute of Technology Port Blair'],'https://dbrait.andamannicobar.gov.in/about.aspx'),
 entry('Mahatma Gandhi Government College, Mayabunder','Andaman and Nicobar Islands',['MGGCM','MGGC Mayabunder','Mahatma Gandhi Govt. College'],'https://mggcm.and.nic.in/'),
 entry('National Institute of Fashion Technology, Daman','Dadra and Nagar Haveli and Daman and Diu',['NIFT Daman'],'https://www.nift.ac.in/contact-us/daman'),
 entry('National Institute of Technology Srinagar','Jammu and Kashmir',['NIT Srinagar','NIT SRI'],'https://nitsri.ac.in/'),
 entry('National Institute of Technology Puducherry, Karaikal','Puducherry',['NIT Puducherry','NIT Karaikal','NITPY'],'https://nitpy.ac.in/institute'),
 entry('National Institute of Technology Arunachal Pradesh, Jote','Arunachal Pradesh',['NIT Arunachal Pradesh','NITAP'],'https://www.nitap.ac.in/'),
 entry('National Institute of Technology Nagaland, Chümoukedima','Nagaland',['NIT Nagaland'],'https://www.nitnagaland.ac.in/'),
 entry('Manipur Institute of Technology, Manipur University, Canchipur','Manipur',['MIT Manipur','MIT Imphal'],'https://mitimphal.manipuruniv.ac.in/'),
 entry('Maulana Abul Kalam Azad University of Technology (in-house), Haringhata','West Bengal',['MAKAUT','West Bengal University of Technology','WBUT'],'https://makaut.wb.gov.in/'),
 entry('Birla Institute of Technology, Patna','Bihar',['BIT','BIT Patna'],'https://bitmesra.ac.in/bitpatna'),
 entry('Bangalore Institute of Technology-V V Puram, Bengaluru','Karnataka',['BIT','BIT Bangalore','BIT Bengaluru'],'https://www.bit-bangalore.edu.in/explore-about'),
 entry('Manav Rachna University, Faridabad','Haryana',['MRU'],'https://manavrachna.edu.in/mru/about/about-mru'),
 entry('Guru Ghasidas Vishwavidyalaya, Bilaspur','Chhattisgarh',['GGV','GGU','Guru Ghasidas University'],'https://new.ggu.ac.in/ggv-at-glance/0/'),
 entry('Ramaiah University of Applied Sciences, Bengaluru','Karnataka',['RUAS','MSRUAS'],'https://www.msruas.ac.in/why-us/university-at-glance'),
 entry('M.S. Ramaiah University of Applied Sciences-MSR Nagar, Bengaluru','Karnataka',['RUAS','MSRUAS'],'https://www.msruas.ac.in/why-us/university-at-glance'),
 entry('Manipal Institute of Technology, Bengaluru','Karnataka',['MIT','MIT Bengaluru','MIT Bangalore'],'https://www.manipal.edu/mit-bengaluru'),
 entry('Manipal Institute of Technology, Manipal','Karnataka',['MIT','MIT Manipal'],'https://www.manipal.edu/mit-manipal'),
 entry('MIT World Peace University, Pune','Maharashtra',['MIT-WPU','MITWPU'],'https://mitwpu.edu.in/about-us/about-mit'),
 entry('Lovely Professional University, Phagwara','Punjab',['LPU'],'https://www.lpu.in/about-lpu/'),
 entry('DES Pune University','Maharashtra',['DESPU','DES PU'],'https://registrar.despu.edu.in/about-us/despu'),
 entry("St Joseph's University, Bengaluru",'Karnataka',['SJU'],'https://www.sju.edu.in/'),
 entry('Sikkim Manipal Institute of Technology, Majitar','Sikkim',['SMIT'],'https://www.smu.edu.in/smit/overview.php'),
 entry('Symbiosis University of Applied Sciences, Indore','Madhya Pradesh',['SUAS'],'https://suas.ac.in/about-us/about-symbiosis-indore/'),
 entry('P P Savani University, Surat','Gujarat',['PPSU'],'https://www.ppsu.ac.in/'),
 entry('P P Savani University, Vesu, Surat','Gujarat',['PPSU'],'https://www.ppsu.ac.in/'),
 entry('Graphic Era (Deemed to be University), Dehradun','Uttarakhand',['GEU'],'https://geu.ac.in/contact-us'),
 entry('Jyothi Engineering College, Cheruthuruthy','Kerala',['JECC'],'https://www.jecc.ac.in/Admission/Home/contact'),
 entry('National Law University Meghalaya, Shillong','Meghalaya',['NLU Meg','NLUMEG','NLU Meghalaya'],'https://nlumeg.ac.in/content?q=recognitions-accreditations'),
 entry('Govind Ramnath Kare College of Law, Margao','Goa',['GRK Law College','GR Kare Law College'],'https://www.grkarelaw.edu.in/'),
 entry('Nanyang Technological University','Singapore',['NTU'],'https://www.ntu.edu.sg/about-us','Singapore'),
 entry('National University of Singapore','Singapore',['NUS'],'https://nus.edu.sg/about','Singapore'),
 entry('University of British Columbia','British Columbia',['UBC'],'https://www.ubc.ca/about/facts.html','Canada'),
 entry('University College London','England',['UCL'],'https://www.ucl.ac.uk/','United Kingdom'),
];
// Preserve native-script combining marks rather than indiscriminately removing
// diacritics; normalize apostrophes, whitespace, and ASCII dotted initialisms.
function normalise(value=''){
 return String(value??'').normalize('NFKC').toLowerCase()
  .replace(/\b(?:[a-z]\s*\.\s*)+[a-z]\b\.?/g,s=>s.replace(/[.\s]/g,''))
  .replace(/['’ʼ]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
}
const cities={
 bangalore:'bengaluru',belgaum:'belagavi',mangalore:'mangaluru',
 mysore:'mysuru',hubli:'hubballi',shimoga:'shivamogga',gulbarga:'kalaburagi',
 bombay:'mumbai',calcutta:'kolkata',poona:'pune',madras:'chennai',cochin:'kochi',
 trivandrum:'thiruvananthapuram',baroda:'vadodara',gurgaon:'gurugram'
};
const searchText=value=>normalise(value).split(' ').map(word=>Object.hasOwn(cities,word)?cities[word]:word).join(' ');
const registryKey=r=>[r.institution,r.state,r.country].map(normalise).join('|');
const registry=new Map(INSTITUTION_ALIASES.map(r=>[registryKey(r),new Set(r.aliases.map(searchText))]));
const recognised=[...new Set(INSTITUTION_ALIASES.flatMap(r=>r.aliases.map(searchText)))]
 .map(phrase=>({phrase,words:phrase.split(' ')})).sort((a,b)=>b.words.length-a.words.length);
const hasPhrase=(text,phrase)=>(' '+text+' ').includes(' '+phrase+' ');

// A recognised alias matches only an exact registered institution/campus or
// the literal whole phrase in the displayed institution name (never a substring
// of an unrelated token). Shared aliases intentionally return multiple campuses;
 // users may combine the alias with a programme/city or existing state filter.
export function compileInstitutionSearch(value){
 const raw=String(value??'').trim().toLowerCase();
 if(!raw)return ()=>true;
 const q=searchText(raw);
 if(!q)return row=>[row.institution,row.program,row.route,row.state,row.country].join(' ').toLowerCase().includes(raw);
 const words=q.split(' '),terms=[],aliases=[];
 for(let i=0;i<words.length;){
  const alias=recognised.find(({words:parts})=>parts.every((part,j)=>words[i+j]===part));
  if(alias){aliases.push(alias.phrase);i+=alias.words.length}
  else {terms.push(words[i]);i++}
 }
 return row=>{
  const fields=[row.institution,row.program,row.route,row.state,row.country].join(' ');
  if(!aliases.length&&fields.toLowerCase().includes(raw))return true;
  const text=searchText(fields);
  if(!aliases.length)return text.includes(q);
  const names=searchText(row.institution),registered=registry.get(registryKey(row));
  return aliases.every(alias=>registered?.has(alias)||hasPhrase(names,alias))
   &&terms.every(term=>hasPhrase(text,term));
 };
}
