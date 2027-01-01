// Published campus/site points, not postcode centroids or surveyed boundaries.
// Exact institution and state matches only. No heuristic geocoding.
const gatishakti='https://iimmumbai.ac.in/pmgatishakti/completed-regular-courses';
const point=(name,state,pin,lat,lon,source,aliases=[],postalSource,programmeScope)=>Object.freeze({name,state,pin,lat,lon,source,aliases:Object.freeze([name,...aliases]),postalSource,programmeScope});
const kjuInstitution="Kristu Jayanti (Deemed to be University), Bengaluru";
const kjuProgrammeSource="https://kristujayanti.edu.in/programmes/?campus=central";
// Use the programme directory's campus assignments, not a blanket university-name match.
const scope=(institution,source,programs)=>Object.freeze({institution,source,programs:Object.freeze(programs)});
const kiitInstitution='KIIT Deemed to be University, Bhubaneswar';
const kiitPoint=(name,lat,lon,programmeSource,programs,postalSource='https://kiit.ac.in/contact/')=>
 point('KIIT '+name+', Bhubaneswar','Odisha','751024',lat,lon,
  'https://digital.kiit.ac.in/map/map.php?lat='+lat.toFixed(6)+'&lng='+lon.toFixed(6),[],postalSource,scope(kiitInstitution,programmeSource,programs));
export const CAMPUS_POINTS=Object.freeze([
 // Explicit government directory Plus Code VWGF+7QG, recovered against Mayabunder locality
 // (full 7M4JVWGF+7QG, cell centre). The college's 2026 prospectus identifies a campus about 7 km from town.
 // https://mggcm.and.nic.in/download/prospectus-08052026.pdf#page=2
 // Locality reference: https://anifisheries.andamannicobar.gov.in/hindi/pdf/rti/Stat.pdf#page=10
 point('Mahatma Gandhi Government College, Mayabunder','Andaman and Nicobar Islands','744204',12.8756875,92.924453125,'https://www.bopter.gov.in/assets/pdf/Non_Engg_Institute.pdf#page=33',[],'https://www.bopter.gov.in/assets/pdf/Non_Engg_Institute.pdf#page=33'),
 // Institution-issued geotagged campus activity photographs; mailing PINs checked separately.
 point('Cotton University, Guwahati','Assam','781001',26.187401,91.746816,'https://cottonuniversity.ac.in/storage/uploads/pdf/events391-160824044757.pdf#page=5',[],'https://cottonuniversity.ac.in/index_contact_us'),
 point('Lovely Professional University, Phagwara','Punjab','144411',31.252824,75.70414,'https://assets.lpuonline.com/ciqa/Report/Session-25-26/Part-II/2.1.8.pdf#page=16',[],'https://www.lpu.in/contact-us/contact-us.php'),
 point('Manipal Institute of Technology, Bengaluru','Karnataka','560063',13.125051,77.590305,'https://compliance.manipal.edu/wp-content/uploads/2023/naac/Criteria-3/3-6-1-Extension-and-outreach-activities/3-6-1-NAAC-CRITERIA_264/16_CodeJam.pdf#page=5',[],'https://evbab.manipal.edu/mu/campuses/mahe-bengaluru/contact-us.html'),
 point('Jyoti Nivas College Autonomous, Bengaluru','Karnataka','560095',12.9335397,77.6166242,'https://jyotinivas.org/style/pdf/IQAC_NEWSLETTER/IQAC_NEWSLETTER_MAY_2023.pdf#page=4',[],'https://www.jyotinivas.org/'),
 // KIIT's official Navigator lists named School destinations:
 // https://digital.kiit.ac.in/map/?org=kiit
 // The destination coordinates in the actual navigation links are not camera viewports.
 // The current KIITEE course catalogue is organised by school. Match only published programme assignments,
 // not all university records or every classroom; distance is to the named school visit destination.
 kiitPoint('School of Civil Engineering',20.352812,85.816911,'https://civil.kiit.ac.in/programme/',[
  'B.Tech Civil Engineering','B.Tech Construction Technology'
 ]),
 kiitPoint('School of Electrical Engineering',20.355382,85.820690,'https://electrical.kiit.ac.in/programme/',[
  'B.Tech Electrical Engineering','B.Tech Electrical and Computer Engineering'
 ]),
 kiitPoint('School of Mechanical Engineering',20.351065,85.820497,'https://kiitee.kiit.ac.in/courses-available/',[
  'B.Tech Mechanical Engineering','B.Tech Mechatronics Engineering','B.Tech Mechanical Engineering (Automobile)'
 ]),
 kiitPoint('School of Chemical Engineering',20.359460,85.822622,'https://chemical.kiit.ac.in/bachelor-of-technology-b-tech-in-chemical-engineering/',[
  'B.Tech Chemical Engineering'
 ],'https://chemical.kiit.ac.in/contact-us/'),
 kiitPoint('School of Electronics Engineering',20.355506,85.820735,'https://electronics.kiit.ac.in/programme/',[
  'B.Tech Electronics & Telecommunication Engineering','B.Tech Electronics & Computer Science Engineering','B.Tech Electronics & Electrical Engineering','B.Tech Electronics Engineering (VLSI)'
 ]),
 // Campus 25 is the current visitor/contact location for CSE, rather than the other CSE map pin.
 kiitPoint('School of Computer Science and Engineering, Campus 25',20.349266,85.815596,'https://cse.kiit.ac.in/',[
  'B.Tech Computer Science & Engineering','B.Tech Information Technology','B.Tech Computer Science & Engineering (AI & ML)','B.Tech Computer Science & Engineering (Artificial Intelligence)','B.Tech Computer Science & Engineering (Cyber Security)','B.Tech Computer Science & Engineering (Data Science)','B.Tech Computer Science & System Engineering','B.Tech Computer Science & Communication Engineering','B.Tech Computer Science & Engineering (Internet of Things)','B.Tech Computer Science & Engineering (IoT & Cyber Security including Blockchain)'
 ],'https://cse.kiit.ac.in/contact-us/'),
 kiitPoint('School of Computer Applications',20.346389,85.823532,'https://kiitee.kiit.ac.in/courses-available/',[
  'BCA','B.Sc Computer Science','MCA','M.Sc Computer Science'
 ]),
 kiitPoint('School of Biotechnology',20.359552,85.822410,'https://biotech.kiit.ac.in/programme/',[
  'B.Tech Biotechnology','M.Sc Biotechnology','M.Sc Applied Microbiology'
 ]),
 // Both schools share this Campus 17 destination on the official Navigator, with matching published addresses.
 kiitPoint('School of Architecture & Planning, Campus 17',20.348647,85.819407,'https://cdn.kiit.ac.in/schools/architecture-planning/',[
  'B.Arch','M.Arch','Master Urban & Regional Planning'
 ],'https://ksap.kiit.ac.in/contact-us/'),
 kiitPoint('School of Design, Campus 17',20.348647,85.819407,'https://ksod.kiit.ac.in/',[
  'B.Des Automobile & Transportation Design','B.Des Product Design','B.Des Graphic Design'
 ],'https://ksod.kiit.ac.in/contact-us/'),
 kiitPoint('School of Fashion Technology',20.356421,85.823795,'https://ksoft.kiit.ac.in/admission/',[
  'B.Des Fashion Design','B.Des Textile Design','MA Fashion Management'
 ]),
 kiitPoint('School of Film & Media Sciences',20.356391,85.823814,'https://kiitee.kiit.ac.in/courses-available/',[
  'BA Film & Media','MA Film & Media'
 ]),
 kiitPoint('School of Mass Communication',20.356255,85.823770,'https://kiitee.kiit.ac.in/courses-available/',[
  'BA Communication & Journalism','MA Communication & Journalism'
 ]),
 kiitPoint('School of Law, Campus 16',20.362289,85.822593,'https://law.kiit.ac.in/programme/',[
  'BA LL.B','BBA LL.B','B.Sc LL.B','LL.M'
 ],'https://law.kiit.ac.in/contact-us/'),
 kiitPoint('School of Economics & Commerce',20.352683,85.817662,'https://ksec.kiit.ac.in/programme/',[
  'BA Economics','B.Sc Economics & Data Analytics','B.Com','B.Sc Fintech & Business Analytics','MA Economics','M.Com'
 ]),
 kiitPoint('School of Liberal Studies',20.355382,85.820690,'https://ksls.kiit.ac.in/programme/',[
  'BA Japanese','BA Spanish','BA German','BA French','BA Sociology','BA English','BA Psychology','M.Lib.I.Sc','MA Sociology','MA English','MA Psychology'
 ]),
 kiitPoint('School of Applied Sciences',20.352907,85.817979,'https://ksas.kiit.ac.in/',[
  'B.Sc Statistics & Data Analytics','B.Sc Chemistry (Medicinal Chemistry & Drug Design)','B.Sc Physics (Quantum Technology)'
 ]),
 // Named campus locations, not map viewports, PIN centroids or institutional headquarters.
 // PEC's official embedded Railway Station to campus directions name this destination (the !3m2 marker, not map centre).
 point('Punjab Engineering College, Chandigarh','Chandigarh','160012',30.7672804,76.7869835,'https://pec.ac.in/location',[],'https://pec.ac.in/location'),
 // IIT Madras-hosted NIT Arunachal internship report explicitly publishes Jote campus at two-decimal precision (~1 km).
 point('National Institute of Technology Arunachal Pradesh, Jote','Arunachal Pradesh','791113',27.14,93.61,'https://dost.iitm.ac.in/iitmdost/common/images/nicUpload/846ca90553e4640ae551c0eceebd697ccb5c6f0923d7d26e53ea0d68cf0207fa_Consolidated%20New%20India%20Internship%20NIT%20Arunachal%20Pradesh%20Report%20-%20I..pdf#page=10',[],'https://www.nitap.ac.in/institute/establishment/'),
 // Official campus seminar geotag; do not map Chitkara's separate Punjab campus here.
 point('Chitkara University, Himachal Pradesh','Himachal Pradesh','174103',30.877723,76.87209,'https://www.chitkarauniversity.edu.in/pdf/sdg/Internal-Hackathon_SIH%202024.pdf#page=17',[],'https://www.chitkarauniversity.edu.in/mandatory-disclosures/'),
 // September 2026 classroom evidence within the current Rupaspur campus, rather than the former Bailey Road site.
 point('Amity University Bihar, Patna','Bihar','801503',25.612223,85.054173,'https://patna.amity.edu/pdf/AIIT-Quarterly-Newsletter.pdf#page=12',[],'https://patna.amity.edu/contact_us.aspx'),
 // More explicit campuses, using campus geotags, institution AISHE and named research survey locations.
 point('The ICFAI University, Mizoram, Aizawl','Mizoram','796025',23.80064,92.72789,'https://www.iumizoram.edu.in/Events/A6NQanF7KZ541dGlY836fvf1cGwIsHdMf2509ZP1Og%3D.pdf#page=2',[],'https://www.iumizoram.edu.in/contact-us'),
 // T-1 in Manipur University's researchers' published survey is the Canchipur campus entrance.
 // The teaching institute has had a separate Takyelpat site; do not apply this point to that campus.
 point('Manipur University Canchipur campus entrance (MIT)','Manipur','795003',24.7507,93.9336,'https://neptjournal.com/upload-images/%284%29B-3850.pdf#page=3',['Manipur Institute of Technology, Manipur University, Canchipur'],'https://mitimphal.manipuruniv.ac.in/'),
 point('Sharda University, Greater Noida','Uttar Pradesh','201310',28.47384,77.484725,'https://www.sharda.ac.in/iqac/attachments/unsdg/SDG13.pdf#page=32',[],'https://www.sharda.ac.in/Contacts/'),
 point('V. M. Salgaocar College of Law, Panaji','Goa','403002',15.482287,73.811517,'https://vmslaw.edu.in/wp-content/uploads/2025/04/C-30825-DCF_2023-24.pdf#page=2',[],'https://vmslaw.edu.in/contact-us/'),
 // Primary published campus field study; coordinates refer to BIT Mesra's Patna off-campus, not Ranchi.
 point('Birla Institute of Technology, Patna','Bihar','800014',25.5956,85.0860,'https://www.afjbs.com/uploads/paper/e09df7ae644a612262222bbac6c2251e.pdf#page=3',[],'https://bitmesra.ac.in/bitpatna'),
 point('CHRIST University, Bangalore Central Campus','Karnataka','560029',12.933743,77.606527,'https://christuniversity.in/uploads/activities/Report%20of%20Department%20Fest%20Jeevotsav_20250319050348.pdf#page=14',[],'https://christuniversity.in/bangalore-central-campus'),
 // Institution-submitted AISHE and statutory disclosures, and signed geotagged campus evidence.
 point('Daulat Ram College, Delhi','Delhi','110007',28.6881826,77.2057117,'https://www.dr.du.ac.in/sites/default/files/2025-03/C-6367-DCF_2021-22.pdf#page=2',[],'https://www.dr.du.ac.in/contact-us'),
 // The current Dwarka campus rather than the former location; 110078 is shared with NSUT.
 point('Deen Dayal Upadhyaya College, Delhi','Delhi','110078',28.605602,77.037462,'https://dducollegedu.ac.in/Datafiles/cms/NAAC/7.1.5.pdf#page=29',[],'https://ddu-college.du.ac.in/contact-us/administration'),
 point('M.D. Shah Mahila College, Mumbai','Maharashtra','400064',19.190806,72.842170,'https://mdshahmahilacollege.ac.in/uploaded_files/Statutary_Declaration_Under_RTI.docx.pdf#page=2'),
 point('M.S. Ramaiah College of Arts, Science and Commerce, Bengaluru','Karnataka','560054',13.031844,77.565902,'https://www.msrcasc.edu.in/uploads/2023-12/4_1_1_Infrastructure.pdf#page=40',[],'https://www.msrcasc.edu.in/contact'),
 point('Appasaheb Jedhe Arts, Commerce & Science College, Pune','Maharashtra','411002',18.507315,73.856425,'https://www.jedhecollege.ac.in/upload/IQACAttachment_2020_21_114.pdf#page=10'),
 point('Manipal Institute of Technology, Manipal','Karnataka','576104',13.352031,74.793832,'https://compliance.manipal.edu/wp-content/uploads/naac25/Criteria-2/2-3-1-Student-centric-methods/MIT-2_3_1-Final.pdf#page=27',[],'https://www.manipal.edu/content/dam/manipal/mu/mit/documents/MIT%20Manipal%20AICTE%20Mandatory%20Disclosures%202026-27.pdf#page=1'),
 // Official geotagged campus facilities (sports complex and student mess), not main gates or postcode centroids. Match only the explicit campus label.
 point('Shoolini University, Solan','Himachal Pradesh','173229',30.8643,77.1188,'https://iqac.shooliniuniversity.com/storage/app/public/images/202406280428facility%20on%20Campus.pdf#page=1',[],'https://shooliniuniversity.com/media/contact'),
 point('Chandigarh University, Gharuan, Mohali','Punjab','140413',30.770091,76.573129,'https://www.cuchd.in/usb/business-management/brochure/sar_mba.pdf#page=706',[],'https://www.cuchd.in/dsaa/contact.php'),
 // Official campus activity photographs; mailing PINs are sourced separately (not camera reverse geocodes).
 point('MIT Arts, Commerce & Science College, Alandi, Pune','Maharashtra','412105',18.671869,73.889134,'https://mitacsc.ac.in/uploads/1699007630_748290_Guest%20Lecture%20-%20Careers%20To%20Pursue%20After%20Graduation%20%281%29.pdf#page=3',['MIT Arts Commerce and Science College, Alandi'],'https://mitacsc.ac.in/fees-structure.php'),
 point('Dhempe College of Arts & Science, Miramar, Panaji','Goa','403001',15+28/60+59.1276/3600,73+48/60+39.0384/3600,'https://dhempecollege.edu.in/wp-content/uploads/2024/12/IIC-Report-2021-22-NAAC_compressed-1.pdf#page=9',['Dhempe College of Arts and Science, Panaji'],'https://dhempecollege.edu.in/admission-instructions/'),
 point('Parvatibai Chowgule College of Arts and Science, Margao','Goa','403602',15.290289,73.98043,'https://node01.chowgules.ac.in/pub/MonthlyAcademicReports/2023-24/Highlights%20%20-%20March%202024.pdf#page=20',['Parvatibai Chowgule College of Arts and Science'],'https://www.chowgules.ac.in/contact-us/'),
 point("St. Joseph's College of Commerce, Bengaluru",'Karnataka','560025',12.970344,77.607422,'https://sjcc.edu.in/aqar23-24/pdf/7.1.11.pdf#page=17',["St. Joseph's College of Commerce","St Joseph's College of Commerce (Autonomous) Bengaluru"],'https://www.sjcc.edu.in/'),
 // Geotagged official campus photographs, not the generic geographic coordinates in the old disclosure.
 // Current admission catalogue distinguishes the Beeri PG programme group; the official calendar places the arts,
 // science, commerce and business undergraduate groups under Mangaluru 575003. Exact programme scope only.
 // https://aimit.edu.in/storage/files/documents/academic%20calendar/Aloysius%20Calendar%20-%20%202025-26.pdf#page=189
 // The current programme brochure separately lists the Beeri postgraduate courses.
 // https://staloysius.edu.in/storage/files/admission%20portal/All%20programs%202027-28.pdf#page=3
 // No blanket match for the university. IT undergraduate, vocational, education and law campus assignments remain unknown.
 point('St Aloysius Main Campus, Mangaluru','Karnataka','575003',12.873074,74.845944,'https://naac.staloysius.edu.in/AQAR_2024/Criteria4/4.1/4.1.1/4.1.1%20Admin%20Block.pdf#page=11',[],'https://staloysius.edu.in/contact-us',scope('St Aloysius (Deemed to be University), Mangaluru','https://staloysius.edu.in/admissions',[
  "BA - History, Economics, Political Science",
  "BA - History, Economics, English Major",
  "BA - History, Kannada Major, Political Science",
  "BA - Sociology, Economics, Political Science",
  "BA - Media & Communication, Economics, English Major",
  "BA - Political Science, Psychology, Media & Communication",
  "BA - Political Science, Psychology, Sociology",
  "BA - Political Science, Kannada Major, Media & Communication",
  "BA - English Major, Kannada Major, Sociology",
  "BA - English Major, Psychology, Sociology",
  "BA - English Major, Psychology, History",
  "BA - English Major, Kannada Major, Media & Communication",
  "BA - Social Work, Economics, Sociology",
  "BA - Social Work, Economics, Media & Communication",
  "BA - Social Work, Kannada Major, History",
  "BA - Social Work, Kannada Major, Sociology",
  "BA - Social Work, Psychology, History",
  "BA - Social Work, Psychology, Media & Communication",
  "BA - Hindi Major, Economics, History",
  "BA - Hindi Major, Economics, Media & Communication",
  "BA - Hindi Major, Psychology, Sociology",
  "BA - Hindi Major, Psychology, Media & Communication",
  "B.Sc. - Physics, Chemistry, Mathematics",
  "B.Sc. - Physics, Electronics, Mathematics",
  "B.Sc. - Physics, Computer Science, Mathematics",
  "B.Sc. - Computer Science, Statistics, Mathematics",
  "B.Sc. - Computer Science, Electronics, Mathematics",
  "B.Sc. - Statistics, Computer Science, Economics",
  "B.Sc. - Physics, Statistics, Mathematics",
  "B.Sc. - Statistics, Mathematics, Economics",
  "B.Sc. - Chemistry, Botany, Zoology",
  "B.Sc. - Chemistry, Microbiology, Zoology",
  "B.Sc. - Microbiology, Zoology, Botany",
  "B.Sc. - Microbiology, Chemistry, Food Science",
  "B.Sc. - Food Science, Psychology, Chemistry",
  "B.Sc. - Biochemistry, Psychology, Zoology",
  "B.Sc. - Biochemistry, Botany, Food Science",
  "B.Sc. - Biochemistry, Botany, Zoology",
  "B.Sc. - Biotechnology, Chemistry, Botany",
  "B.Sc. - Biotechnology, Chemistry, Zoology",
  "B.Sc. - Biotechnology, Botany, Zoology",
  "B.Com.",
  "B.Com. (Investment Management)",
  "B.Com. (Logistics & Supply Chain Management)",
  "B.Com. (Applied Finance & Accounting)",
  "B.Com. (International Accounting & Audit) US CPA Embedded",
  "B.Com. (Strategic Finance) US CMA Embedded - 7AM",
  "B.Com. (International Finance & Audit) ACCA Embedded - 7AM",
  "B.Com. (Accounting & Audit) CA Integrated - 7AM",
  "B.Com. (Business Analytics) - 7AM",
  "B.B.A.",
  "B.B.A. (Logistics and Inventory Management)",
  "B.B.A. (Business Analytics - 7AM Batch / 9 AM Batch)",
  "B.B.A. (Branding & Advertising)",
  "B.B.A. (Artificial Intelligence)",
  "B.Tech. (Computer Science and Engineering)",
  "B.Tech. (Computer Science and Engineering - AI & ML)",
  "B.Tech. (Information Science and Engineering)",
  "B.Tech. (Electronics and Communication Engineering)",
  "M.A. (Business Economics)",
  "M.A. (Media & Communication)",
  "M.S.W",
  "M.S.W. (Medical Social Work)",
  "M.Sc. (Corporate Psychology)",
  "M.Sc. (Clinical Psychology)",
  "M.A. (English)",
  "M.A. Kannada (Professional)",
  "M.A. Konkani",
  "M.Com.",
  "M.Sc. (Chemistry)",
  "M.Sc. (Analytical Chemistry)",
  "M.Sc. (Organic Chemistry)",
  "M.Sc. (Physics)",
  "M.Sc. (Mathematics)",
  "M.Sc. (Biotechnology)",
  "M.Sc. (Biochemistry)",
  "M.Sc. (Food Science and Technology)",
  "M.Sc. (Food Science, Nutrition & Dietetics)",
  "M.Voc. (Artificial Intelligence and Machine Learning)",
  "PGDBM (1 year)"
 ])),
 // AIMIT auditorium explicitly documented in the January 2025 IQAC publication.
 point('St Aloysius Beeri AIMIT Campus, Mangaluru','Karnataka','575022',12.789474,74.866109,'https://staloysius.edu.in/storage/files/bulletin/SAU%20-%20IQAC%20Bulletin%20December%202024%20-%20January%202025_compressed.pdf#page=15',[],'https://aimit.edu.in/contact-us',scope('St Aloysius (Deemed to be University), AIMIT Centre, Mangaluru','https://apply.staloysius.edu.in/',[
  "M.B.A.",
  "M.C.A.",
  "M.Sc. (Data Science)",
  "M.Sc. (Artificial Intelligence & Cyber Security)",
  "M.Sc. (Artificial Intelligence & Intelligent Systems)"
 ])),
 // DU NCWEB documents an event hosted in Keshav Mahavidyalaya's Pitampura auditorium.
 point('Keshav Mahavidyalaya, Delhi','Delhi','110034',28.687492,77.120245,'https://ncweb.du.ac.in/wp-content/uploads/2025/04/Lokmata-Ahilya-Bai-Holkar.pdf#page=17',['Keshav Mahavidyalaya'],'https://keshav.du.ac.in/'),

 point('IIT Bombay','Maharashtra','400076',19.1334,72.9133,gatishakti,['Indian Institute of Technology Bombay','Indian Institute of Technology, Bombay']),
 point('NIT Calicut','Kerala','673601',11.3216,75.9336,gatishakti,['National Institute of Technology Calicut']),
 point('NIT Silchar','Assam','788010',24.7577,92.7923,gatishakti,['National Institute of Technology Silchar']),
 point('MNIT Jaipur','Rajasthan','302017',26.8640,75.8108,gatishakti,['Malaviya National Institute of Technology Jaipur']),
 point('IIM Raipur','Chhattisgarh','493661',21.1203,81.8246,gatishakti),
 point('IIM Kashipur','Uttarakhand','244713',29.232611,79.012861,gatishakti),
 point('IIM Tiruchirappalli','Tamil Nadu','620024',10.663611,78.744722,gatishakti),
 point('IIFT New Delhi','Delhi','110016',28.5372,77.1833,gatishakti),
 point('Institute of Management Technology, Ghaziabad','Uttar Pradesh','201001',28.6743,77.4488,gatishakti),
 point('Graphic Era (Deemed to be University), Dehradun','Uttarakhand','248002',30.2686,77.9948,gatishakti),
 point("St. Joseph's Institute of Management",'Karnataka','560025',12.9725,77.6132,gatishakti),
 point('Delhi Technological University (DTU)','Delhi','110042',28.7500198,77.1173218,'https://www.dtu.ac.in/Web/AICTE/Organizationalchart.pdf#page=1',['Delhi Technological University','DTU']),
 point('VIT Vellore','Tamil Nadu','632014',12.971596,79.157796,'https://vit.ac.in/files/sustainability-initiatives/Green-Audit-Report-2024-25.pdf#page=34',['VIT Vellore (VAIAL)','Vellore Institute of Technology, Vellore']),
 point('NALSAR University of Law, Hyderabad','Telangana','500101',17.604187,78.545297,'https://nalsar.ac.in/wp-content/uploads/2026/05/Annual-Report-2024.pdf#page=57',[],'https://nalsar.ac.in/campus/reaching-nalsar/'),
 point('M. S. Ramaiah Medical College, Bengaluru','Karnataka','560054',13.028583,77.568973,'https://www.msrmc.ac.in/uploads/images/cme-student-faculty-awards.pdf#page=203'),
 point('BITS Pilani, K K Birla Goa campus','Goa','403726',15.392177,73.881801,'https://node01.chowgules.ac.in/pub/webassets/NAAC/naac_criteria/criteria6/2023-24/6.3.1/Additional%20Information/6.3.1-2.%20Evidences-Avenues%20for%20staff%20Career%20Developments.pdf#page=71',[],'https://www.bits-pilani.ac.in/bda-26/venue/'),
 // DMS values from the GGV Green Audit, converted directly to decimal degrees.
 point('Guru Ghasidas Vishwavidyalaya, Bilaspur','Chhattisgarh','495009',22+7/60+45.7/3600,82+8/60+9.9/3600,'https://www.ggu.ac.in/media/attachments/qs-ranking/GGV_Social_aspects_of_Sustainability.pdf#page=6',[],'https://www.ggu.ac.in/contact'),
 point('Maulana Abul Kalam Azad University of Technology (in-house), Haringhata','West Bengal','741249',22.957029,88.543967,'https://makautwb.ac.in/naac-2022/dvv/7.1.4.pdf#page=1'),
 point('Manav Rachna University, Faridabad','Haryana','121004',28.450021,77.285997,'https://manavrachna.edu.in/assets/campus/mru/images/pdfs/Annual%20Report%202024-25_compressed.pdf#page=56',[],'https://manavrachna.edu.in/mru/about'),
 point('Sikkim Manipal Institute of Technology, Majitar','Sikkim','737136',27.18251,88.501998,'https://www.smu.edu.in/admin/photo/2/eventpdf/1029.pdf#page=4'),
 point('Tripura University, Suryamaninagar','Tripura','799022',23.761081,91.265648,'https://www.tripurauniv.ac.in/site/images/aqar-2023-2024/4_3_1.pdf#page=23'),
 // Official mailing PIN is from the institute's campus page, rather than the camera's reverse-geocoded PIN.
 point('National Institute of Technology Puducherry, Karaikal','Puducherry','609609',10.988855,79.845832,'https://www.nitpy.ac.in/assets/docs/campusconnect/campusConnectMay2025.pdf#page=4',[],'https://www.nitpy.ac.in/institute/campus'),
 point('The ICFAI University, Jharkhand, Ranchi','Jharkhand','835222',23.37387,85.235636,'https://iujharkhand.edu.in/Notifications/2582025164332_Notifications.pdf#page=3',[],'https://www.iujharkhand.edu.in/contact-us'),
 point('Netaji Subhas University of Technology (NSUT)','Delhi','110078',28.608501,77.033768,'https://msit.in/media/uploads/2025/11/06/nss-report2024-2025.pdf#page=19',[],'https://nsut.ac.in/en/location'),
 // The fee directory's main campus rows and explicitly labelled Vesu rows are distinct.
 point('P P Savani University, Surat','Gujarat','394125',21.497899,73.007824,'https://www.ppsu.ac.in/school-of-engineering/news/TechVrutam_July%202024.pdf#page=4',[],'https://www.ppsu.ac.in/about'),
 point('BITS Pilani, Hyderabad campus','Telangana','500078',17.544325,78.571213,'https://ikac.bits-pilani.ac.in/NAAC-SSR_2018-19_2022-23/Criteria_4/4.1.1/4.1.1_hyd_supporting.pdf#page=5',[],'https://ipcservices.bits-pilani.ac.in/contact'),
 // The VGU inspection land table swaps latitude/longitude headings; the same form's facility table identifies the values correctly.
 point('Vivekananda Global University, Jaipur','Rajasthan','303012',26.81218,75.893789,'https://vgu.ac.in/assets/Standard%20Inspection%20Form%202-5-25.pdf#page=5',[],'https://vgu.ac.in/contact'),
 // Explicit Ludhiana campus only; do not match the Ballowal Saunkhri campus or general institution name.
 point('Punjab Agricultural University, Ludhiana','Punjab','141004',30.898446,75.80946,'https://new.pau.edu/content/iqac/meetings/M27723_1-new.pdf#page=3',[],'https://pau.edu/index.php?_page=admission'),
 // Official campus mailing PIN, not the camera's reverse-geocoded PIN.
 point('Symbiosis University of Applied Sciences, Indore','Madhya Pradesh','453112',22.752981,75.795431,'https://www.suas.ac.in/suas_ohio/wp-content/uploads/2025/12/Annual-Report-AY-2023-24.pdf#page=49',[],'https://suas.ac.in/contact-page/'),
 point('MIT World Peace University, Pune','Maharashtra','411038',18.518582,73.814861,'https://mitwpu.edu.in/uploads/images/Report-IGBC-STUDENT-CHAPTER-2024-25.pdf#page=6',[],'https://mitwpu.edu.in/contact-us'),
 point('Jyothi Engineering College, Cheruthuruthy','Kerala','679531',10.727434,76.290587,'https://www.jecc.ac.in/Department/admin/uploads/eResource/2019-23_MAGAZINE.pdf#page=23',[],'https://www.jecc.ac.in/Admission/Home/contact'),
 // Kamala Nehru College publishes campus photo EXIF DMS coordinates on its IQAC report.
 point('Kamala Nehru College, Delhi','Delhi','110049',28+33/60+22.43/3600,77+13/60+0.88/3600,'https://knc.du.ac.in/uploads/iqac/IQAC/Capacity-Building%20Programme%20for%20Teaching%20and%20Non_Teaching%20Staff.pdf#page=8',[],'https://knc.du.ac.in/uploads/focus/Emergency_Contact_.pdf#page=1'),
 // College AISHE form expressly declares this is not the evening college.
 point('Dyal Singh College, Delhi','Delhi','110003',28.59081,77.23119,'https://www.dsc.du.ac.in/wp-content/uploads/2022/07/C-6432-DCF-survey-year-2020-27.2.22.pdf#page=1'),
 // Current Jaipur campus, not the former C-Scheme campus.
 point('St. Xavier’s College Jaipur','Rajasthan','302029',26.804974,75.677041,'https://sxcjpr.edu.in/wp-content/uploads/2026/01/Photographs_Department-Orientation.pdf#page=6',[],'https://sxcjpr.edu.in/contact/'),
 point("St Xavier's College, Mapusa, Goa",'Goa','403507',15.597961,73.808095,'https://xavierscollegegoa.ac.in/wp-content/uploads/2024/11/Workshop_Introduction-to-Angular.JS.pdf#page=3',['St. Xavier’s College, Mapusa'],'https://xavierscollegegoa.ac.in/contact/'),
 // Academic-block and on-campus activity photographs; use official mailing PINs rather than reverse-geocoded camera PINs.
 point('VIT Chennai','Tamil Nadu','600127',12.8440956,80.1535214,'https://chennai.vit.ac.in/files/ANNUAL%20REPORT%202023-2024.pdf#page=129',[],'https://chennai.vit.ac.in/undergraduate/'),
 point('VIT Bhopal','Madhya Pradesh','466114',23.078246,76.850535,'https://drmcet.ac.in/wp-content/uploads/2025/03/1_AIML_NEWSLETTER-_FEBUARY-2025.pdf#page=22',[],'https://sites.google.com/vitbhopal.ac.in/icrtasc-2025/contacts'),
 point('VIT-AP, Amaravati','Andhra Pradesh','522241',16.495533,80.500033,'https://universitywebsitbucket.s3.ap-south-1.amazonaws.com/Academic_Council/MoM-16th-ACM_21-Sep-2026.pdf#page=23',[],'https://www.vitap.ac.in/contact-us'),
 // Primary research photograph of the Jorhat entomology site, and visiting college report of the Biswanath entrance.
 point('Assam Agricultural University, Jorhat','Assam','785013',26.721113,94.193757,'https://pmc.ncbi.nlm.nih.gov/articles/PMC12751296/pdf/#page=3',[],'https://www.aau.ac.in/registrars'),
 point('Biswanath College of Agriculture, Biswanath Chariali','Assam','784176',26.727031,93.142346,'https://chaiduarcollege.ac.in/upload/criteria/1719475492.pdf#page=14',[],'https://www.aau.ac.in/degree_programmes'),
 // Hardware installed at the campus, as explicitly described by NIT Srinagar's electrical engineering researchers.
 point('National Institute of Technology Srinagar','Jammu and Kashmir','190006',34.1217,74.8370,'https://www.ieindia.org/webui/img/IEC38/Book_of_Abstracts_2024.pdf?v1=#page=1354',[],'https://gpu2.nitsri.ac.in/Pages/DisplayPages.aspx?ItemID=36&page=cg'),
 point('Kristu Jayanti Central Campus, Bengaluru','Karnataka','560077',13.058958,77.64179,'https://www.kristujayanti.edu.in/AQAR24/5.3.3/2023-24/Cultural/32.pdf#page=9',[],'https://kristujayanti.edu.in/campus/central-campus/',scope(kjuInstitution,kjuProgrammeSource,[
  'BA History & Political Science','BA Political Science & Sociology','BA Psychology & English Literature','BSc Psychology','BA English Literature','BSc Visual Communication','BA Media and Communication','BA Political Science (Integrated with UPSC/ State Civil Service Examination Coaching)',
  'B.Com. International Finance and Accounting (ACCA Integrated)','B.Com. Strategic Finance (CMA Integrated)','B.Com. Professional Accounting','B.Com. Business Analytics','B.Com. Investment Banking','B.Com. Logistics and Supply Chain Management','B.Com. International Business and Finance (CPA Integrated)',
  'BSc Computer Science & Electronics','BSc Computer Science & Physics','BSc Physics & Mathematics','BSc Computer Science & Statistics','BSc Computer Science & Mathematics','BSc Artificial Intelligence and Machine Learning','BSc Data Science',
  'BCA Block Chain Technology','BCA Quantum Computing','BCA Animation and Game Design','BCA Internet of Things (IoT)','BCA Analytics','BCA','BCA Cloud Computing','BCA Cyber Security','BCA in Networking and System Administration',
  'BSc Biotechnology & Genetics','BSc Biotechnology & Biochemistry','BSc Biotechnology & Botany','BSc Microbiology & Genetics','BSc Forensic Science & Biotechnology','BSc Forensic Science & Biochemistry','BSc Forensic Science and Criminology','BSc Forensic Science and Computer Science','BSc Forensic Science'
 ])),
 // The university publishes the Airport Road map with a short Plus Code 4M99+HGG and map center in the same cell.
 // Recovered prefix 7J5V from the published center; the full code 7J5V4M99+HGG yields the cell center below.
 point('Kristu Jayanti Airport Road Campus, Bengaluru','Karnataka','562149',13.1189375,77.668828125,'https://kristujayanti.edu.in/campus/airport-road-campus/',[],'https://kristujayanti.edu.in/campus/airport-road-campus/',scope(kjuInstitution,'https://kristujayanti.edu.in/programmes/?campus=arc',[
  'BBA','BBA Aviation Management','BBA Business Analytics','BBA Branding and Advertising','BBA Artificial Intelligence and Data Science','BBA Fintech and Banking','BBA International Business','BBA Enterprise Resource Management (SAP Integrated)','BBA Entrepreneurship'
 ]))
]);
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const points=new Map(CAMPUS_POINTS.flatMap(p=>p.aliases.map(a=>[p.state+'|'+norm(a),p])));
const programmePoints=new Map(CAMPUS_POINTS.flatMap(p=>(p.programmeScope?.programs||[]).map(program=>[p.state+'|'+norm(p.programmeScope.institution)+'|'+norm(program),p])));
export function campusPoint(row){
 if(row?.country!=='India')return null;
 const key=row.state+'|'+norm(row.institution);
 return programmePoints.get(key+'|'+norm(row.program))||points.get(key)||null;
}
export function pinReference(pin){const matches=CAMPUS_POINTS.filter(p=>p.pin===pin);return matches.length===1?matches[0]:null}
export function validOrigin(o){return !!o&&Number.isFinite(o.lat)&&Number.isFinite(o.lon)&&Math.abs(o.lat)<=90&&Math.abs(o.lon)<=180}
export function coarseOrigin(position){
 const {latitude,longitude}=position?.coords||{};
 if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude<6||latitude>38.5||longitude<68||longitude>98)return null;
 return {kind:'device',lat:Math.round(latitude*100)/100,lon:Math.round(longitude*100)/100};
}
export function distanceKm(a,b){
 if(!validOrigin(a)||!validOrigin(b))return null;
 const rad=Math.PI/180, dlat=(b.lat-a.lat)*rad, dlon=(b.lon-a.lon)*rad;
 const h=Math.sin(dlat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlon/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
export function distanceToRow(row,origin){return distanceKm(origin,campusPoint(row))}
export function distanceLabel(km){return km===null?'Campus coordinates unavailable':(km<1?'Less than 1':Math.round(km).toLocaleString('en-IN'))+' km · approximate straight-line distance'}
