// Source registry: public information only. "identified" means a directory,
// never verification of a specific current notice or application deadline.
export const SOURCES = {
 fyjc:{name:'Maharashtra Std. 11 centralized admission portal',url:'https://mahafyjcadmissions.in/',kind:'official',cadence:'daily'},
 dte:{name:'Maharashtra Directorate of Technical Education admissions directory',url:'https://dte.maharashtra.gov.in/sitemap-e/',kind:'official',cadence:'daily'},
 dvet:{name:'Maharashtra official ITI admissions',url:'https://admission.dvet.gov.in/',kind:'official',cadence:'daily'},
 nta:{name:'National Testing Agency',url:'https://nta.ac.in/',kind:'official',cadence:'daily'},
 cet:{name:'Maharashtra State CET Cell',url:'https://cetcell.mahacet.org/',kind:'official',cadence:'daily'},
 upsc:{name:'UPSC examination notifications',url:'https://www.upsc.gov.in/exam-notification/',kind:'official',cadence:'daily'},
 mpsc:{name:'Maharashtra Public Service Commission',url:'https://mpsc.gov.in/',kind:'official',cadence:'daily'},
 ssc:{name:'Staff Selection Commission',url:'https://ssc.gov.in/',kind:'official',cadence:'daily'},
 ibps:{name:'IBPS recruitment notices',url:'https://www.ibps.in/',kind:'official',cadence:'daily'},
 railway:{name:'Indian Railways (official directory)',url:'https://indianrailways.gov.in/',kind:'official',cadence:'daily'},
 dgca:{name:'DGCA examination portal',url:'https://www.pariksha.dgca.gov.in/Form/About_US',kind:'official',cadence:'daily'},
 nmc:{name:'National Medical Commission — college and course search',url:'https://nmc.org.in/information-desk-college-and-course-search',kind:'official',cadence:'daily'},
 ugc:{name:'University Grants Commission',url:'https://www.ugc.gov.in/',kind:'official',cadence:'weekly'},
 shivaji:{name:'Shivaji University, Kolhapur',url:'https://www.unishivaji.ac.in/',kind:'official',cadence:'weekly'},
 vtu:{name:'VTU affiliated institutions',url:'https://vtu.ac.in/en/affiliated-institute/',kind:'official',cadence:'weekly'},
 mpkv:{name:'MPKV constituent colleges',url:'https://www.mpkv.ac.in/Education/EduConstituenClg',kind:'official',cadence:'weekly'},
 nsp:{name:'National Scholarship Portal',url:'https://scholarships.gov.in/',kind:'official',cadence:'daily'},
 mahadbt:{name:'MahaDBT official portal and current notices',url:'https://mahadbt.maharashtra.gov.in/home/index',kind:'official',cadence:'daily'},
 ncs:{name:'National Career Service',url:'https://ncs.gov.in/',kind:'official',cadence:'daily'},
 apprenticeship:{name:'National Apprenticeship Promotion Scheme',url:'https://ncs.gov.in/naps2',kind:'official',cadence:'weekly'},
 skill:{name:'Skill India Digital Hub',url:'https://www.skillindiadigital.gov.in/free-online-courses',kind:'official',cadence:'weekly'},
 swayam:{name:'SWAYAM learning portal',url:'https://swayam.gov.in/',kind:'official',cadence:'weekly'},
 icai:{name:'ICAI',url:'https://www.icai.org/overview.shtml?mod=7',kind:'official',cadence:'weekly'},
 icaiStudent:{name:'ICAI student services',url:'https://eservices.icai.org/',kind:'official',cadence:'weekly'},
 soil:{name:'Government Soil Health Card scheme',url:'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2104403&lang=2&reg=48',kind:'official',cadence:'weekly'},
 dgft:{name:'DGFT Foreign Trade Policy',url:'https://content.dgft.gov.in/Website/dgftprod/61d61bc2-272e-4880-b96c-c8f685a3b244/Foreign%20Trade%20Policy%202023.pdf',kind:'official',cadence:'weekly'},
 apeda:{name:'APEDA product and export information',url:'https://apeda.gov.in/ProcessedFruitsJuicesAndNuts',kind:'official',cadence:'weekly'},
 udyam:{name:'Government Udyam Registration Portal',url:'https://udyamregistration.gov.in/Important.aspx',kind:'official',cadence:'weekly'},
 wemake:{name:'WeMakeScholars (optional external service; independently verify terms)',url:'https://www.wemakescholars.com/',kind:'external',cadence:'manual'},
 nchm:{name:'NCHMCT hospitality programme',url:'https://www.nchm.gov.in/admission/bsc-hospitality-and-hotel-administration-generic',kind:'official',cadence:'weekly'},
 tourism:{name:'Ministry of Tourism skilling and capacity building',url:'https://www.tourism.gov.in/ministry/our-division/details/skilling-capacity-building-division-gzN3MTMtQWa',kind:'official',cadence:'weekly'},
 adventure:{name:'Ministry of Tourism operator safety guidelines (verify latest)',url:'https://nidhi.tourism.gov.in/uploads/gallery/1673603369.pdf',kind:'official',cadence:'weekly'},
 shipping:{name:'Directorate General of Shipping safe seafaring advisory',url:'https://dgshipping.gov.in/writereaddata/News/202406031237419982356DGSAdvisorytoseafarers.pdf',kind:'official',cadence:'weekly'},
 startupindia:{name:'Startup India recognition',url:'https://www.startupindia.gov.in/content/sih/en/startupgov/startup_recognition_page.html',kind:'official',cadence:'weekly'},
 nsws:{name:'National Single Window System',url:'https://www.nsws.gov.in/about-us',kind:'official',cadence:'weekly'},
 jeeadv:{name:'JEE Advanced official site',url:'https://jeeadv.ac.in/',kind:'official',cadence:'daily'},
 cat:{name:'IIM Common Admission Test',url:'https://iimcat.ac.in/',kind:'official',cadence:'daily'},
 ugcnet:{name:'UGC-NET official examination site',url:'https://ugcnet.nta.ac.in/',kind:'official',cadence:'daily'},
 lab:{name:'GyanSetu GenAI Lab',url:'GENAI_LAB.md',kind:'project',cadence:'manual'}
};
export const DIRECTORY_REVIEWED='2026-12-21';
// Links point to authoritative institutions, not guaranteed availability or eligibility.
export function sourceLinks(ids) {
 return ids.map(id=>({id,...SOURCES[id]})).filter(s=>s.name);
}
