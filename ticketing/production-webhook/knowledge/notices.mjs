// Dated cache entries sourced from the official publisher on 22 Dec 2026.
// Never infer that an application is open after verification expires.
// Date is published local (India) time; each item expires earlier than its deadline.
export const NOTICES=[
 {id:'upsc-nda-2027-i',profileIds:['defence'],source:'upsc',cycle:'2027 (I)',title:{en:'NDA & Naval Academy Examination (I), 2027',mr:'NDA व नौदल अकादमी परीक्षा (I), 2027',hi:'NDA और नौसेना अकादमी परीक्षा (I), 2027'},deadline:'2026-12-22T18:00:00+05:30',checked:'2026-12-22',expires:'2026-12-22T17:59:00+05:30',url:'https://www.upsc.gov.in/exam-notification/'},
 {id:'upsc-cds-2027-i',profileIds:['defence'],source:'upsc',cycle:'2027 (I)',title:{en:'Combined Defence Services Examination (I), 2027',mr:'संयुक्त संरक्षण सेवा परीक्षा (I), 2027',hi:'संयुक्त रक्षा सेवा परीक्षा (I), 2027'},deadline:'2026-12-22T18:00:00+05:30',checked:'2026-12-22',expires:'2026-12-22T17:59:00+05:30',url:'https://www.upsc.gov.in/exam-notification/'},
 {id:'mahadbt-2025-26',profileIds:['scholarship','funding'],source:'mahadbt',cycle:'2025–26 (MahaDBT 1.0 only)',title:{en:'MahaDBT 1.0: 2025–26 fresh application notice (not 2026–27)',mr:'MahaDBT 1.0: 2025–26 नवीन अर्ज सूचना (2026–27 साठी नाही)',hi:'MahaDBT 1.0: 2025–26 नए आवेदन सूचना (2026–27 के लिए नहीं)'},deadline:'2026-12-31',checked:'2026-12-22',expires:'2026-12-22T23:59:59+05:30',url:'https://mahadbt.maharashtra.gov.in/home/index'}
];
export function freshNotices(id,now=Date.now()){
 return NOTICES.filter(n=>n.profileIds.includes(id)&&Number.isFinite(Date.parse(n.expires))&&Date.parse(n.expires)>now);
}

