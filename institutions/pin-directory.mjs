// India Post's public per-PIN JSON directory. No credentials, geolocation or personal information.
import {districtPinFallback} from './pin-district-snapshot.mjs?v=20261231-1';
export const PIN_SOURCE='https://github.com/IndiaPost/pin';
const root='https://raw.githubusercontent.com/IndiaPost/pin/master/api/v01/json/';
export const validPin=pin=>/^[1-9][0-9]{5}$/.test(pin);
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases=new Map([['ahmednagar','ahilyanagar'],['aurangabad','chhatrapatisambhajinagar'],['osmanabad','dharashiv'],['bangalorerural','bengalururural'],['bangaloreurban','bengaluruurban'],['belgaum','belagavi'],['bijapur','vijayapura'],['gulbarga','kalaburagi'],['mysore','mysuru'],['shimoga','shivamogga'],['tumkur','tumakuru']]);
const key=s=>aliases.get(norm(s))||norm(s);
export async function lookupPin(pin,fetcher=fetch){
 if(!validPin(pin))throw Error('invalid PIN');
 try{
 const r=await fetcher(root+pin+'.json',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('PIN data unavailable');
 const rows=await r.json();
 if(!Array.isArray(rows)||rows.length<1||rows.length>500||rows.some(x=>x.pincode!==pin||![x.officename,x.Districtname,x.statename].every(s=>typeof s==='string'&&s.trim()&&s.length<200)))throw Error('invalid PIN response');
 return rows.map(x=>({office:x.officename,district:x.Districtname,state:x.statename}));
 }catch(error){const fallback=districtPinFallback(pin);if(fallback.length)return fallback;throw error}
}
export function matchPinDistricts(manifest,kind,records){
 const matches=[];
 for(const [stateIndex,s] of (manifest?.kinds?.[kind]?.states||[]).entries()){
  for(const [districtIndex,d] of s.districts.entries()){
   if(records.some(x=>key(x.state)===key(s.name)&&key(x.district)===key(d.name)))matches.push({stateIndex,districtIndex,state:s.name,district:d.name,count:d.count});
  }
 }
 return matches;
}

// A route link is an explicit user action, not a geocoding request or estimate.
export function pinRouteUrl(pin,contact,state,country='India'){
 if(!validPin(pin)||country!=='India'||typeof contact?.name!=='string'||!contact.name.trim())return null;
 const destination=[contact.name,contact.address,state,'India'].filter(Boolean).join(', ');
 return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:pin+', India',destination}).toString();
}


