// Project the canonical supplemental journey records to metadata at build time.
// The browser must not download the full long-form journey content to search.
import contentA from '../../journeys/content-a.mjs';
import contentB from '../../journeys/content-b.mjs';
import {GROUPS,PROFILES} from '../../knowledge/catalog.mjs';

const known=new Set([...GROUPS.map(g=>'group-'+g.id),...PROFILES.map(p=>p.id)]);
const aliases={
 'computer-science':['cse','computer engineering','software engineering','programming','संगणक','कंप्यूटर'],
 'civil-engineering':['civil','construction','structural engineering','स्थापत्य','सिविल'],
 'mechanical-engineering':['mechanical','mechanical engineer','यांत्रिकी','मैकेनिकल'],
 'electronics-engineering':['ece','eee','electrical engineering','electronics','विद्युत','इलेक्ट्रॉनिक्स'],
 'ai-data-science':['artificial intelligence','machine learning','data scientist','ai ml','कृत्रिम बुद्धिमत्ता','डेटा विज्ञान']
};
export const EXTRA_JOURNEYS=[...contentA,...contentB].filter(r=>{if(known.has(r.id))return false;known.add(r.id);return true;}).map(r=>({
 id:r.id,group:r.group,label:r.title,aliases:aliases[r.id]||[]
}));
