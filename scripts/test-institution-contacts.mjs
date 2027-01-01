import test from 'node:test';
import assert from 'node:assert/strict';
import {details,directoryContact,programmeContact,indexContacts,safeWebsite} from '../institutions/institution-contacts.mjs';
test('exact AISHE join and safe map fallback',()=>{const i=indexContacts([['C-1','Example College','Street 1','https://example.edu','Pune']]);const d=directoryContact(['C-1','Example College'],'Maharashtra','Pune',i);assert.equal(d.website,'https://example.edu/');assert.equal(d.address,'Street 1');assert.match(d.map,/Street%201/);assert.equal(d.email,'');assert.equal(directoryContact(['C-9','Other College'],'Goa','North Goa',i).website,'');assert.equal(safeWebsite('javascript:alert(1)'),'');assert.equal(safeWebsite('https://user:pass@example.edu'),'')});
test('ambiguous programme names are never joined and country remains separate',()=>{const i=indexContacts([['C-1','Example','A','https://one.edu','Pune'],['C-2','Example','B','https://two.edu','Pune']]);assert.equal(programmeContact({institution:'Example',country:'India',state:'Maharashtra'},i).website,'');assert.equal(details('IIT Bombay','London','','UK').email,'')});
test('official office contact and provenance',()=>{const d=details('IIT Bombay','Maharashtra');assert.equal(d.email,'dracad@iitb.ac.in');assert.equal(d.phone,'+912225767987');assert.match(d.source,/josaa/);assert.match(d.map,/Powai/);assert.match(details('Unknown & College','Goa').search,/%26/)});


import {NEW_OFFICIAL_CONTACTS} from '../institutions/official-contacts-20261227.mjs';
test('added official campus/office contacts use scoped exact names and secure evidence links',()=>{
 assert.equal(NEW_OFFICIAL_CONTACTS.length,220);
 for(const r of NEW_OFFICIAL_CONTACTS){
  const d=details(r.name,r.state);
  assert.equal(d.website,new URL(r.website).href);
  assert.equal(d.address,r.address);
  assert.equal(d.email,r.email);
  assert.equal(d.phone,r.phone);
  assert.ok(d.source.startsWith('https://'));
  assert.ok(!d.phone||/^(?:\+91\d{10}|1800\d{7})$/.test(d.phone));
  assert.ok(!d.email||/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(d.email));
  for(const alias of r.aliases)assert.equal(details(alias,r.state).source,r.source);
 }
 assert.equal(details('VIT Chennai','Maharashtra').email,'');
 assert.equal(details('VIT Chennai','Tamil Nadu','','UK').email,'');
 assert.equal(details('PES University','Karnataka').email,'');
 assert.match(details('NSUT East Campus','Delhi').map,/Geeta%20Colony/);
 assert.match(details('NSUT West Campus','Delhi').map,/Jaffarpur/);
 assert.match(details('NSUT Main Campus','Delhi').map,/Dwarka/);
 assert.match(details('NSUT West Campus','Delhi').addressSource,/202605261990309362/);
 assert.equal(details('SRM Institute of Science and Technology (confirm campus)','Tamil Nadu').address,'');
 assert.equal(details('VIT Bhopal','Madhya Pradesh').phone,'');
});

 test('new admission and Goa contact evidence matches only appropriate campuses',()=>{const d=details('Kristu Jayanti (Deemed to be University), Bengaluru','Karnataka');assert.equal(d.website,'https://kristujayanti.edu.in/');assert.equal(d.email,'admission@kristujayanti.com');assert.match(d.map,/560077/);assert.equal(details("St Xavier's College, Mapusa, Goa",'Goa').website,'https://xavierscollegegoa.ac.in/');assert.equal(details("St Xavier's College Jaipur",'Goa').phone,'');assert.equal(details('Vivekananda Global University','Rajasthan').website,'https://vgu.ac.in/');assert.equal(details('Vivekananda Global University','Goa').phone,'');assert.match(details('IGRUA','Uttar Pradesh').map,/Fursatganj/)});

test('new contact scope, toll-free and conflicting PIN evidence',()=>{assert.match(details('KLS Gogte Institute of Technology','Karnataka').map,/590008/);assert.equal(details('Sikkim Manipal Institute of Technology','Sikkim').email,'smit@smu.edu.in');assert.equal(details('Sikkim Manipal Institute of Technology','Karnataka').email,'');assert.equal(details('Graphic Era Hill University','Uttarakhand').phone,'');assert.equal(details('Graphic Era Deemed to be University','Uttarakhand').phone,'18002701280');const ic=details('ICFAI University Mizoram','Mizoram');assert.match(ic.contactNote,/different PINs/);assert.doesNotMatch(ic.address,/7960/);assert.equal(ic.phone,'18002020835')});

test('literal COMEDK display names resolve official campus contacts, not search only',()=>{assert.equal(details('Acharya Institute of Technology-Soladevanahalli, Bengaluru','Karnataka').email,'admissions@acharya.ac.in');assert.equal(details('A.G.M Rural College of Engineering and Technology-Varur, Hubballi','Karnataka').email,'principal@agmrcet.ac.in');assert.equal(details('KLS Gogte Institute of Technology-Udyambag, Belagavi','Karnataka').phone,'+918312405500');assert.match(details('KLE Technological University, Belagavi campus','Karnataka').address,/590008/);assert.match(details('KLE College of Engineering and Technology, Chikodi','Karnataka').address,/591201/);assert.equal(details('KLE Technological University (university published schedule; confirm campus)','Karnataka').phone,'')});


test('December 29 literal COMEDK aliases and distinct campus locations',()=>{
 const match=(name)=>details(name,'Karnataka');
 assert.equal(match('M.S. Ramaiah Institute of Technology-MSR Nagar, Bengaluru').email,'admn@msrit.edu');
 assert.equal(match('KLE Technological University, Belagavi Campus. Formerly known as KLE Dr. M.S. Sheshgiri College of Engineering and Technology-Udyambag, Belagavi').email,'principal.mss@kletech.ac.in');
 assert.match(match('Jain College of Engineering-T.S Nagar, Belagavi').map,/590014/);
 assert.match(match('Jain College of Engineering and Research-Udyambag, Belagavi').map,/590008/);
 assert.match(match('Srinivas Institute of Technology-Hampankatta, Mangaluru').map,/Valachil/);
 assert.equal(details('Presidency University','West Bengal').email,'');
 const main=details('P P Savani University, Surat','Gujarat'),city=details('P P Savani University, Vesu, Surat','Gujarat');
 assert.match(main.map,/Kosamba/);assert.match(city.map,/Vesu/);assert.notEqual(main.map,city.map);
 assert.equal(main.phone,city.phone);assert.match(city.contactNote,/different PINs/);
});

test('second campus batch respects unrelated institutions and source uncertainties',()=>{
 const match=(name)=>details(name,'Karnataka');
 assert.match(match('Cambridge Institute of Technology-K R Puram, Bengaluru').address,/Puram/);
 assert.equal(match('Cambridge Institute of Technology North Campus').phone,'');
 assert.match(match('PES Institute of Technology and Management-Kotegangoor Cost, Shivamogga').map,/Shivamogga/);
 assert.notEqual(match('Dayananda Sagar Academy of Technology and Management-Kanakpura Road, Bengaluru').map,match('Dayananda Sagar College of Engineering-Kumaraswamy Layout, Bengaluru').map);
 assert.equal(details('Rajiv Gandhi Institute of Technology','Maharashtra').phone,'');
 assert.equal(match("Alva's Institute of Engineering and Technology").phone,'+918050585606');
 assert.match(match("Alva's Institute of Engineering and Technology").contactNote,/differing postal codes/);
 assert.equal(match('Sri Siddhartha School of Engineering').email,'office@ssse.in');
});


test('December 31 COMEDK exact campus aliases resolve all 29 new office records',()=>{
 const names=[
  "SJB Institute of Technology-Kengeri, Bengaluru",
  "SJC Institute of Technology-BB Road, Chikkaballapur",
  "S.E.A. College of Engineering and Technology-K R Puram, Bengaluru",
  "Sai Vidya Institute of Technology-Rajan Kunte, Bengaluru",
  "Shree Devi Institute of Technology-Kenjar, Mangaluru",
  "Tontadarya College of Engineering-Mundaragi Road , Gadag",
  "Vemana Institute of Technology-Koramangala, Bengaluru",
  "Reva University-Yelahanka, Bengaluru",
  "APS College of Engineering-Kanakapura Road, Bengaluru",
  "Basavakalyan Engineering College-NH9 Basavakalyan, Bidar",
  "BMS Institute of Technology and Management-Yelahanka, Bengaluru",
  "Brindavan College of Engineering-Yelahanka, Bengaluru",
  "CMR Institute of Technology, ITPL Main Road, Kundalahalli, Bengaluru",
  "Channabasaveshwara Institute of Technology- Gubbi, Tumakuru",
  "City Engineering College-Doddakalasandra, Bengaluru",
  "Coorg Institute of Technology-Ponnampet, South Kodagu",
  "DON BOSCO Institute of Technology-Kumbalgodu, Bengaluru",
  "East Point College of Engineering and Technology-Avalahalli, Bengaluru",
  "KLS Vishwanathrao Deshpande Institute of Technology-Dandeli Road, Haliyal",
  "Nagarjuna College of Engineering And Technology-Devanahalli, Bengaluru",
  "P.E.S.College of Engineering-PES College Road, Mandya",
  "Sahyadri College of Engineering and Management-Adyar, Mangaluru",
  "Sambhram Institute of Technology-Jalahalli East, Bengaluru",
  "Sri Sairam College of Engineering-Anekal, Bengaluru",
  "Smt. Kamala and Sri Venkappa M. Agadi College of Engineering and Technology- Laxmeswar, Gadag",
  "Sri Venkateshwara College of Engineering-KIAL Road, Bengaluru",
  "ATME College of Engineering-Bannur Road, Mysuru",
  "Mysore College of Engineering and Management-Chikkahalli, Mysuru",
  "CMR University-Bagalur-Chagalatti, Bengaluru"
];
 for(const name of names){const d=details(name,'Karnataka');assert.ok(d.phone&&d.email&&d.website&&d.address&&d.source,name);assert.equal(details(name,'Goa').phone,'')}
 assert.match(details('CMR University-Bagalur-Chagalatti, Bengaluru','Karnataka').address,/562149/);
 assert.match(details('CMR Institute of Technology, ITPL Main Road, Kundalahalli, Bengaluru','Karnataka').address,/560037/);
 assert.equal(details('CMR University City Campus','Karnataka').phone,'');
 assert.match(details('APS College of Engineering','Karnataka').contactNote,/conflicting PINs/);
});


test('December 31 second batch resolves all 29 new COMEDK campus aliases and two regional institutions',()=>{
 const names=[
  "Navkis College of Engineering -Kandali NH75, Hassan",
  "G Madegowda Institute of Technology-Maddur, Mandya District",
  "Vijaya Vittala Institution of Technology-Kothanur, Bengaluru",
  "Cauvery Institute Of Technology-Sundahalli, Mandya",
  "Akshaya Institute of Technology-Koratagere Road, Tumakuru",
  "B.N.M. Institute of Technology-Banashankari, Bengaluru",
  "Dr. Ambedkar Institute of Technology-Malathahalli, Bengaluru",
  "Dr.Shri Shri Shivakumara Mahaswamy College of Engineering-Nelamangala, Bengaluru Rural",
  "Garden City University-Old Madras Road, Bengaluru",
  "Gopalan College of Engineering And Management-Whitefield, Bengaluru",
  "JSS Science and Technology University-Mysuru",
  "Sri Jayachamarajendra College of Engineering constituent college of JSS Science and Technology University-Manasagangothri, Mysuru",
  "Kalpataru Institute of Technology-B H Road, Tiptur",
  "Karavali Institute of Technology, Mangaluru",
  "KNS Institute of Technology-Yelahanka, Bengaluru",
  "Mysuru Royal Institute of Technology-Palahallli, Mandya District",
  "Navodaya Institute of Technology-Bijangera, Raichur",
  "Proudhadevaraya Institute of Technology-TB Dam Road, Hosapete",
  "R.L. Jalappa Institute of Technology-Kodigehalli, Doddaballapur",
  "R T E Societys Rural Engineering College-Hulkoti, Gadag",
  "Raja Rajeswari College of Engineering-Kumbalgodu, Bengaluru",
  "SDM Institute of Technology, Tulu Minority-Ujjire, Dakshina Kannada",
  "SECAB Institute of Engineering andTechnology-Nauraspur-Bagalkot Road, Vijayapura",
  "Siddaganga Institute of Technology-B H Road, Tumakuru",
  "Sri Krishna Institute of Technology-Chikkabanavara, Bengaluru",
  "Sri Taralabalu Jagadguru Institute of Technology-Haveri Dist., Ranebennur",
  "T. John Institute of Technology-Bannerghatta Road, Bengaluru",
  "Veerappa Nisty Engineering College-Shorapur, Yadgir",
  "Vidyavardhaka College of Engineering-Gokulam, Mysuru"
];
 for(const name of names){const d=details(name,'Karnataka');assert.ok(d.phone&&d.email&&d.website&&d.address&&d.source,name);assert.equal(details(name,'Goa').phone,'')}
 assert.match(details('Garden City University-Old Madras Road, Bengaluru','Karnataka').address,/560049/);
 assert.equal(details('Garden City University Hoskote','Karnataka').phone,'');
 assert.match(details('G Madegowda Institute of Technology-Maddur, Mandya District','Karnataka').address,/Maddur/);
 assert.match(details('Cauvery Institute Of Technology-Sundahalli, Mandya','Karnataka').address,/Mandya/);
 assert.match(details('Manav Rachna University, Faridabad','Haryana').address,/Plot B/);
 assert.equal(details('National Law University Meghalaya, Shillong','Meghalaya').email,'admission@nlumeg.ac.in');
});


test("December 31 remaining COMEDK campus rows resolve with all four fields and scope",()=>{
 const names=[
  "Anuvartik Mirji Bharatesh Institute of Technology-Shindhollicross, Belagavi",
  "Chanakya University-Devanahalli, Bengaluru Rural",
  "Dr H N National College Of Engineering-Jayanagar, Bengaluru",
  "GM Institute of Technology-P B Road, Davangere",
  "GSSS Institute of Engineering and Technology for Women-Metagalli, Mysuru",
  "JSS Academy of Technical Education-Kengeri Main Road, Bengaluru",
  "Jnana Vikas Institute of Technology-Bidadi, Ramnagar Taluk, Bengaluru Rural",
  "K.S School of Engineering And Management-Off Kanakapura Road, Bengaluru",
  "K.S. Institute of Technology-Kanakapura Main Road, Bengaluru",
  "KVG College Of Engineering-Sullia, Dakshina Kannada",
  "M.S. Engineering College-Sadahalli, Bengaluru",
  "Malnad College of Engineering-Rangoli Halla, Hassan",
  "Maharaja Institute of Technology-Thandavapura, Mysuru",
  "The National Institute of Engineering North Campus-Koorgalli, Mysuru",
  "Rao Bahadur Y Mahabaleswarappa Engineering College-Cantonment, Ballari",
  "Sapthagiri NPS University-Hesarghatta Main Road, Bengaluru",
  "Shri Madhwa Vadiraja Institute of Technology and Management-Bantakal, Udupi",
  "SJM Institute of Technology-NH 4 Bye-pass, Chitradurga",
  "The National Institute of Engineering South Campus-Mananthavady Road, Mysuru",
  "Vivekananda College of Engineering and Technology-Puttur, Dakshin Kannada",
  "Jyothy Institute of Technology-Tathguni, Bengaluru",
  "Lingaraj Appa Engineering-Gornalli, Bidar",
  "Cambridge Institute of Technology North Campus-Kundana, Bengaluru",
  "GITAM Deemed to be University-Dodaballapur taluk, Bengaluru",
  "Sir M V School Of Architecture-Yelahanka, Bengaluru",
  "Jain College of Engineering and Technology-Unkal, Hubballi",
  "R V Institute of Technology and Management-J P Nagar, Bengaluru",
  "Biluru Gurubasava Mahaswamiji Institute of Technology-Mudhol, Bagalkot",
  "H.K.E. Societys Sir M. Visvesvaraya College of Engineering-Yermarus Camp, Raichur",
  "BGS College of Engineering and Technology-Mahalaxmipuram, Bengaluru",
  "East West College of Engineering-Yelahanka, Bengaluru",
  "Seshadripuram Institute of Technology - Kadakola Industrial Area, Mysuru",
  "Cauvery College of Engineering-KBL Layout, Mysuru",
  "Harsha Institute of Technology-Nelamangala Taluk, Bangalore Rural",
  "Ramaiah University College of Engineering-Jigani, Bangalore",
  "Jain Institute of Technology-Avaragere Village, Davangere",
  "Amruta Institute of Engineering and Management Science-Bidadi,",
  "CMN Institute of Technology- Off Magadi Road, Herohalli, Bengaluru",
  "ISBR College of Engineering and Technology-Electronic City Phase 2, Bengaluru",
  "Koshys Institute of Technology",
  "Shri Swami Nagabhushan Gurukul College of Engineering and Technology - Halasangi, Vijayapura"
];
 for(const name of names){const d=details(name,"Karnataka");assert.ok(d.website&&d.address&&d.email&&d.phone&&d.source,name);assert.equal(details(name,"Goa").phone,"");assert.equal(details(name,"Karnataka","","UK").phone,"")}
 assert.notEqual(details("The National Institute of Engineering North Campus-Koorgalli, Mysuru","Karnataka").map,details("The National Institute of Engineering South Campus-Mananthavady Road, Mysuru","Karnataka").map);
 assert.match(details("Cambridge Institute of Technology North Campus-Kundana, Bengaluru","Karnataka").address,/Kundana/);
 assert.match(details("Ramaiah University College of Engineering-Jigani, Bangalore","Karnataka").address,/Jigani/);
 assert.match(details("ISBR College of Engineering and Technology-Electronic City Phase 2, Bengaluru","Karnataka").address,/Phase II/);
});

 test("Five previously masked email addresses have official sources",()=>{
 for(const [name,email] of [["Dayananda Sagar College of Engineering","ppl-dsce@dayanandasagar.edu"],["East West Institute of Technology","principal@ewit.edu"],["KLE College of Engineering and Technology, Chikodi","principal@klecet.edu.in"],["SDM College of Engineering and Technology, Dharwad","principal@sdmcet.ac.in"],["Sri Siddhartha School of Engineering","office@ssse.in"]]){const d=details(name,"Karnataka");assert.equal(d.email,email);assert.ok(d.source&&d.phone)}
});


test("Regional admission programme contacts stay scoped to their exact campuses",()=>{
 const names=[
  [
    "Maulana Abul Kalam Azad University of Technology (in-house), Haringhata",
    "West Bengal",
    "registrar@makautwb.ac.in"
  ],
  [
    "Jyothi Engineering College, Cheruthuruthy",
    "Kerala",
    "admission@jecc.ac.in"
  ],
  [
    "Amity University Bihar, Patna",
    "Bihar",
    "admissions@ptn.amity.edu"
  ],
  [
    "Birla Institute of Technology, Patna",
    "Bihar",
    "admissionbitp@bitmesra.ac.in"
  ],
  [
    "National Institute of Technology Arunachal Pradesh, Jote",
    "Arunachal Pradesh",
    "nitarunachal@nitap.ac.in"
  ]
];
 for(const [institution,state,email] of names){const d=programmeContact({institution,state,country:"India"});assert.equal(d.email,email);assert.ok(d.website&&d.phone&&d.address&&d.source);assert.equal(details(institution,"Goa").email,"")}
 assert.match(details("MAKAUT Haringhata","West Bengal").map,/741249/);
 assert.equal(details("MAKAUT Salt Lake campus","West Bengal").phone,"");
 assert.equal(details("BIT Patna","Jharkhand").phone,"");
 assert.equal(details("Jyothi Engineering College","Karnataka").phone,"");
});

import {KERALA_BIHAR_BENGAL_ADMISSIONS} from '../institutions/kerala-bihar-bengal-admissions-2027.mjs';
import {ARUNACHAL_ADMISSIONS} from '../institutions/arunachal-admissions-2027.mjs';
test('All regional admission rows from the four-state evidence batches resolve actionable contact fields',()=>{
  const rows=[...KERALA_BIHAR_BENGAL_ADMISSIONS,...ARUNACHAL_ADMISSIONS];
  assert.equal(rows.length,60);
  for(const row of rows){
    const d=programmeContact(row);
    assert.ok(d.phone&&d.email&&d.website&&d.address&&d.source,row.id);
  }
});
