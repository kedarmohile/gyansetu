// Programme-specific public minimum score observations, reviewed 2026-12-24.
// English tests are alternatives. Check waivers, validity, academic prerequisites
// and the intake-specific application deadline before applying. Passing a score
// screen is not an admission decision. No score conversion between scales.
const bands=(n)=>({listening:n,reading:n,speaking:n,writing:n});
const ielts=(min,component)=>({exam:'ielts',min,...(component==null?{}:{components:bands(component)})});
const toefl=(scale,min,components)=>({exam:scale==='1–6'?'toefl':'toeflLegacy',min,...(components?{components}:{})});
const oxford=(id,program,slug,note)=>({
 id:'oxford-'+id,institution:'University of Oxford',program,country:'United Kingdom',state:'England',
 source:'https://www.ox.ac.uk/admissions/graduate/courses/'+slug,year:'2027-28',
 requirements:[ielts(7.5,7)],
 note:note+' Oxford currently excludes TOEFL tests taken from 21 January 2026 pending review; check its current application guide. IELTS test date must be within two years before course start.'
});
const melbourne=(id,program,slug,note,nursing=false)=>({
 id:'melbourne-'+id,institution:'University of Melbourne',program,country:'Australia',state:'Victoria',
 source:'https://study.unimelb.edu.au/find/courses/graduate/'+slug+'/entry-requirements/',year:'Reviewed 2026-12-24',
 requirements:nursing?[ielts(7,7),toefl('0–120',94,{listening:24,reading:24,speaking:24,writing:27})]:[ielts(6.5,6),toefl('0–120',81,{listening:16,reading:16,speaking:19,writing:19})],
 note:note+' The university asks for TOEFL reports on the 0–120 scale; confirm accepted test format and visa requirements separately.'
});
const nus=(id,program,slug,note)=>({
 id:'nus-'+id,institution:'National University of Singapore',program,country:'Singapore',state:'Singapore',
 source:'https://www.comp.nus.edu.sg/programmes/pg/'+slug+'/admissions/',year:'Reviewed 2026-12-24',
 requirements:[ielts(6),toefl('1–6',4.5),toefl('0–120',90),{exam:'gre',min:320,partial:true,qualifier:'Also requires GRE Analytical Writing ≥ 3.5.'}],
 note:note+' GRE combined Verbal + Quantitative minimum 320 and Analytical Writing minimum 3.5; GATE may substitute for graduates of Indian universities. GMAT 650 is also published but the edition is not specified, so no automated GMAT comparison. English evidence requirements depend on medium of instruction.'
});
export const INTERNATIONAL=Object.freeze([
 oxford('advanced-cs','MSc Advanced Computer Science','msc-advanced-computer-science','First-class honours degree in CS or mathematics; mathematical notation and programming required. GRE/GMAT not sought.'),
 oxford('education','MSc Education (Higher Education)','msc-education-higher-education','Check course-specific degree equivalence, research interests and supporting materials.'),
 oxford('mathematics','MSc Mathematical Sciences','msc-mathematical-sciences','First-class degree or equivalent in mathematics, statistics, data science or related discipline. GRE/GMAT not sought.'),
 oxford('public-policy','Master of Public Policy','master-public-policy','First-class or strong upper second-class degree or equivalent in any discipline; evidence of commitment to public service.'),
 oxford('global-health','MSc Global Health Science and Epidemiology','msc-global-health-science-and-epidemiology','Check academic equivalence, references and quantitative preparation for epidemiology.'),
 melbourne('electrical','Master of Electrical Engineering','master-of-electrical-engineering','Check required undergraduate subjects and grade conversion using the linked admissions calculator.'),
 melbourne('computer-science','Master of Computer Science','master-of-computer-science','Academic relevance, prior study and supervision capacity affect selection.'),
 melbourne('management','Master of Management','master-of-management','Check bachelor qualification, grade conversion and possible graduate-certificate pathway.'),
 melbourne('nursing','Master of Nursing Science','master-of-nursing-science','Nursing and Midwifery Board of Australia English standard must also be satisfied; single sitting required and TOEFL Special Home Edition not accepted.',true),
 {
 id:'ucl-economics',institution:'University College London',program:'MSc Economics',country:'United Kingdom',state:'England',
 source:'https://www.ucl.ac.uk/social-historical-sciences/economics/study/economics-msc/entry-requirements-and-funding',
 year:'Reviewed 2026-12-24',requirements:[ielts(7,6.5),toefl('1–6',5,bands(4.5)),toefl('0–120',96,{listening:22,reading:24,speaking:22,writing:24}),{exam:'greQuant',min:162}],
 additionalSources:['https://www.ucl.ac.uk/study/prospective-students/graduate/how-apply/english-language-requirements'],
 note:'GRE Quantitative ≥162 for applicants whose undergraduate university was outside the UK. Strong quantitative degree required. TOEFL 1–6 is for tests from 21 January 2026; older scale applies only to earlier valid tests. English level 2 applies.'
 },
 nus('computing-general','Master of Computing (General Track)','mcomp-gen','Good honours degree or equivalent in any discipline; preference for IT-related experience.'),
 nus('computing-ai','Master of Computing in Artificial Intelligence','mcomp-ai','Computing or related degree and applicable IT experience; strong mathematics and experience preferred.'),
 {
 id:'ntu-ai',institution:'Nanyang Technological University',program:'MSc Artificial Intelligence',country:'Singapore',state:'Singapore',
 source:'https://www.ntu.edu.sg/spms/admissions/grad/detail/master-of-science-in-artificial-intelligence',
 year:'Reviewed 2026-12-24',requirements:[ielts(6.5),toefl('1–6',5),toefl('0–120',100)],
 note:'English-medium instruction certification may substitute. Relevant honours degree with mathematics or relevant bachelor degree plus two years of sector experience. GRE optional.'
 },
 {
 id:'ntu-information-systems',institution:'Nanyang Technological University',program:'MSc Information Systems',country:'Singapore',state:'Singapore',
 source:'https://www.ntu.edu.sg/spms/admissions/grad/detail/master-in-science-in-information-systems',
 year:'Reviewed 2026-12-24',requirements:[ielts(6.5,6),toefl('0–120',100)],
 note:'English scores valid for two years at application. GRE and GMAT not required. No 1–6 TOEFL threshold displayed on linked programme page; confirm directly if using new test.'
 },
 {
 id:'ubc-computer-science',institution:'University of British Columbia',program:'MSc Computer Science',country:'Canada',state:'British Columbia',
 source:'https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/master-of-science-computer-science',
 year:'Reviewed 2026-12-24',requirements:[ielts(7,6.5),toefl('1–6',5,{listening:5,reading:4.5,speaking:4,writing:4.5}),toefl('0–120',100,{listening:22,reading:22,speaking:21,writing:21})],
 note:'TOEFL 1–6 for tests on or after 21 January 2026; 0–120 for tests before then. English tests must be within previous 24 months if required; GRE not required. Check upcoming intake deadlines.'
 },
 {
 id:'bocconi-finance',institution:'Bocconi University',program:'MSc Finance (Finance Track)',country:'Italy',state:'Lombardy',
 source:'https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/application-and-admissions/gmat-and-gre-test',
 year:'2027-28',requirements:[{exam:'gmat',min:485},ielts(6.5,6),toefl('1–6',4.5),toefl('0–120',88)],
 additionalSources:['https://www.unibocconi.it/en/programs/master-science/finance','https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/application-and-admissions/language-requirements-mscma-programs','https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/application-and-admissions/admissions'],
 note:'GMAT current edition (205–805) minimum 485 for consideration; old edition 500/800, and GRE or Bocconi test are alternatives. GRE minimum uses paired section combinations, not a single sum. Standard Finance Track only; Finance Global Experience has different C1 language requirements. IELTS Academic is required at enrollment if no alternative English proof. Selection is competitive.'
 },
 {
 id:'nus-mba',institution:'National University of Singapore',program:'Master of Business Administration (Full-time)',country:'Singapore',state:'Singapore',
 source:'https://mba.nus.edu.sg/admissions-and-funding/',year:'August 2027',
 requirements:[ielts(7),toefl('0–120',100)],
 note:'Accepted aptitude exams: GMAT/GMAT Focus, GRE or Executive Assessment unless waived; no numerical aptitude minimum is published here. English-language waiver may apply case by case. Upcoming admissions rounds: 20 January and 31 March 2027; verify the latest timetable directly.'
 }
]);
