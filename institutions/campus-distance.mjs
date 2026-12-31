// Published campus/site points, not postcode centroids or surveyed boundaries.
// Exact institution and state matches only. No heuristic geocoding.
const gatishakti='https://iimmumbai.ac.in/pmgatishakti/completed-regular-courses';
const point=(name,state,pin,lat,lon,source,aliases=[],postalSource)=>Object.freeze({name,state,pin,lat,lon,source,aliases:Object.freeze([name,...aliases]),postalSource});
export const CAMPUS_POINTS=Object.freeze([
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
 point('BITS Pilani, K K Birla Goa campus','Goa','403726',15.392177,73.881801,'https://node01.chowgules.ac.in/pub/webassets/NAAC/naac_criteria/criteria6/2023-24/6.3.1/Additional%20Information/6.3.1-2.%20Evidences-Avenues%20for%20staff%20Career%20Developments.pdf#page=71',[],'https://www.bits-pilani.ac.in/bda-26/venue/')
]);
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const points=new Map(CAMPUS_POINTS.flatMap(p=>p.aliases.map(a=>[p.state+'|'+norm(a),p])));
export function campusPoint(row){return row?.country==='India'?(points.get(row.state+'|'+norm(row.institution))||null):null}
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
