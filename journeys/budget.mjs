// Separate from live WhatsApp: reuse the site's established education cost engine.
import {DEFAULTS,LIVING,PRESETS,estimate} from '../fee-estimator.mjs';
const L=(en,mr,hi)=>({en,mr,hi});
export const COST_ROWS=[
 ['fee',L('Tuition and college charges','शिक्षण व कॉलेज शुल्क','शिक्षण और कॉलेज शुल्क')],
 ['exam',L('Examinations and registration','परीक्षा व नोंदणी','परीक्षा और पंजीकरण')],
 ['books',L('Books and stationery','पुस्तके व लेखनसाहित्य','किताबें और लेखन सामग्री')],
 ['equipment',L('Equipment and uniforms','उपकरणे व गणवेश','उपकरण और यूनिफॉर्म')],
 ['housing',L('Accommodation','वसतिगृह / भाडे','छात्रावास / किराया')],
 ['utilities',L('Utilities','वीज-पाणी','बिजली-पानी')],
 ['meals',L('Meals','जेवण','भोजन')],
 ['transport',L('Local travel','स्थानिक प्रवास','स्थानीय यात्रा')],
 ['homeTrips',L('Trips home','घरी जाण्याचा प्रवास','घर आने-जाने का खर्च')],
 ['data',L('Phone and data','फोन व इंटरनेट','फोन और इंटरनेट')],
 ['personal',L('Personal expenses','वैयक्तिक खर्च','निजी खर्च')],
 ['health',L('Health expenses','आरोग्य खर्च','स्वास्थ्य खर्च')],
 ['other',L('Other recurring expenses','इतर वार्षिक खर्च','अन्य वार्षिक खर्च')]
];
export const BUDGET_LABELS=[
 L('Economical: commute','कमी खर्च: घरून प्रवास','कम खर्च: घर से यात्रा'),
 L('Moderate: hostel','मध्यम: वसतिगृह','मध्यम: छात्रावास'),
 L('Higher: shared rental','जास्त: सामायिक भाडे','अधिक: साझा किराया')
];
const eligible=new Set(['after10','after12','fyjc-admission','science','commerce','arts','polytechnic','engineer','bsc-agri','college','iti','nurse','architecture-design','doctor','veterinary','law','ca','professor','scientist','phd','hotel','chef','merchant-navy','pilot','cabin-crew','iim','iit','abroad','scholarship','funding','jee','neet','mhtcet','cuet']);
const years={after10:2,'fyjc-admission':2,science:2,commerce:2,arts:2,polytechnic:3,engineer:4,'bsc-agri':4,iti:2,nurse:4,'architecture-design':5,doctor:5,veterinary:5,law:5,phd:4,hotel:3,chef:2,'merchant-navy':3,pilot:2,'cabin-crew':1,iim:2,iit:4,abroad:3,jee:1,neet:1,mhtcet:1,cuet:1};
const quoteOnly=new Set(['doctor','veterinary','pilot','merchant-navy','iim','abroad','ca','phd','cabin-crew','architecture-design','law','nurse','iit','jee','neet','mhtcet','cuet','professor','scientist','hotel','chef','iti']);
export function budgetFor(id){
 if(!eligible.has(id))return null;
 // Avoid implying a generic tuition figure is the cost of specialised regulated courses.
 if(quoteOnly.has(id)) return {quoteOnly:true,years:years[id]||3};
 const preset=id==='polytechnic'?PRESETS.polytechnic:['engineer','iit'].includes(id)?PRESETS.engineering:PRESETS.custom;
 // IIT fees differ from regional government engineering: use explicitly editable assumptions.
 const fee=id==='iit'?0:preset.fee;
 const base={...DEFAULTS,...preset,fee,years:years[id]||preset.years};
 const scenarios=['home','hostel','rental'].map(key=>estimate({...base,...LIVING[key]}));
 return {quoteOnly:false,yearCount:base.years,fee,scenarios,feeIsPlaceholder:id==='iit',months:base.months,inflation:base.inflation,buffer:base.buffer};
}
