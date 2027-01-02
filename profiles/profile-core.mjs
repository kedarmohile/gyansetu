import {GROUPS, PROFILES} from '../knowledge/catalog.mjs';
import contentA from '../journeys/content-a.mjs';
import contentB from '../journeys/content-b.mjs';
export const journeys = [...PROFILES, ...[...contentA,...contentB].filter(r=>r.id && !r.id.startsWith('group-') && !PROFILES.some(p=>p.id===r.id)).map(r=>({id:r.id,group:r.group||'careers',label:r.title,overview:r.overview}))];

const languages = new Set(['mr','hi','en']);
const groups = new Set(GROUPS.map(x => x.id));
const paths = new Set(journeys.map(x => x.id));
const pick = (values, allowed, max) => [...new Set(Array.isArray(values) ? values.filter(v => allowed.has(v)) : [])].slice(0,max);
export function normalizeProfile(value = {}) {
  return {
    language: languages.has(value.language) ? value.language : 'mr',
    interests: pick(value.interests,groups,9),
    saved_paths: pick(value.saved_paths,paths,30),
  };
}
export function recommendations(value) {
  const p = normalizeProfile(value);
  return journeys.filter(x=>p.interests.includes(x.group)&&!p.saved_paths.includes(x.id)).slice(0,12);
}
export function savedJourneys(value) {
  return normalizeProfile(value).saved_paths.map(id=>journeys.find(x=>x.id===id));
}
export function journeyLink(id,lang) {
  if (!paths.has(id)) throw new Error('Unknown pathway');
  return '../journeys/?path='+encodeURIComponent(id)+'&lang='+encodeURIComponent(normalizeProfile({language:lang}).language);
}
export function profileStore(client) {
  const user = async (expectedSubject) => {
    const {data,error}=await client.auth.getUser();
    if(error || !data?.user?.id) throw new Error('Sign in is required');
    if (expectedSubject && data.user.id !== expectedSubject) throw new Error('Account changed');
    return data.user.id;
  };
  const check=({data,error})=>{if(error) throw new Error('Profile service unavailable');return data;};
  return {
    async eligible(expectedSubject){
      const user_id=await user(expectedSubject);
      const row=check(await client.from('learner_adult_access').select('user_id').eq('user_id',user_id).maybeSingle());
      return row?.user_id===user_id;
    },
    async load(expectedSubject,defaultLanguage='mr'){const user_id=await user(expectedSubject);return normalizeProfile(check(await client.from('learner_preferences').select('language,interests,saved_paths').eq('user_id',user_id).maybeSingle())||{language:defaultLanguage});},
    async save(value,expectedSubject){const user_id=await user(expectedSubject);const p=normalizeProfile(value);check(await client.from('learner_preferences').upsert({user_id,...p},{onConflict:'user_id'}));return p;},
    async remove(expectedSubject){const user_id=await user(expectedSubject);check(await client.from('learner_preferences').delete().eq('user_id',user_id));},
  };
}

// Guard UI against late asynchronous responses after logout or account changes.
export function sessionFence() {
 let subject=null, generation=0;
 return {
  subject:()=>subject,
  start(id){subject=id||null;return {subject,generation:++generation};},
  snapshot(){return {subject,generation};},
  current(token){return Boolean(token?.subject && token.subject===subject && token.generation===generation);},
  clear(){subject=null;generation++;},
 };
}


// Consent is bound to this exact account and UI session generation, not URL,
// OAuth callback, local storage, or a previous account's checkbox.
export function adultConsentFence() {
 let consent=null;
 return {
  confirm(ticket,checked){ if(checked!==true||!ticket?.subject||!Number.isSafeInteger(ticket.generation))return false; consent={subject:ticket.subject,generation:ticket.generation};return true;},
  permits(ticket){return Boolean(consent&&ticket?.subject===consent.subject&&ticket.generation===consent.generation);},
  clear(){consent=null;},
 };
}
