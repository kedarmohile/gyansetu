export const LANGS=Object.freeze(['mr','hi','en']);
export const tr=(en,mr,hi)=>({en,mr,hi});
export function local(value,lang='mr'){
  return typeof value==='string'?value:typeof value?.[lang]==='string'?value[lang]:typeof value?.en==='string'?value.en:'';
}
export function getLang(query,stored){return LANGS.includes(query)?query:LANGS.includes(stored)?stored:'mr'}
export function hrefFor(id,lang='mr'){const p=new URLSearchParams();if(id)p.set('path',id);p.set('lang',getLang(lang));return './index.html?'+p.toString()}
export function safeUrl(url){
 if(typeof url!=='string')return null;
 if(url==='GENAI_LAB.md')return '../GENAI_LAB.md';
 try {const q=new URL(url);return q.protocol==='https:'&&!q.username&&!q.password?q.href:null}catch{return null}
}
export function nonNegative(value){const n=Number(value);return Number.isFinite(n)&&n>=0&&n<=1e9?Math.round(n):0}
export function calculateCosts(parts,scholarship=0,family=0){
 const total=parts.reduce((s,n)=>s+nonNegative(n),0),grant=nonNegative(scholarship),contribution=nonNegative(family);
 return {total,grant,contribution,shortfall:Math.max(0,total-grant-contribution),surplus:Math.max(0,grant+contribution-total)};
}
export function validCost(cost){
 const {low,mid,high}=cost||{};return [low,mid,high].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0)&&low<=mid&&mid<=high&&Boolean(cost.unit)&&Boolean(cost.note)
}
export function walk(nodes,fn,parents=[]){for(const node of nodes){fn(node,parents);if(node.children)walk(node.children,fn,[...parents,node])}}
export function findById(nodes,id){let found=null;walk(nodes,(n,p)=>{if(n.id===id||n.profileId===id)found={node:n,parents:p}});return found}
export function search(nodes,query,lang,profiles){const q=String(query||'').normalize('NFC').trim().toLowerCase();if(!q)return [];const out=[];walk(nodes,(n,p)=>{const r=profiles.get(n.profileId);const terms=[local(n.label,lang),local(n.label,'en'),n.profileId,n.id, ...(r?.aliases||[])].filter(Boolean).join(' ').normalize('NFC').toLowerCase();if(terms.includes(q))out.push({node:n,parents:p})});return out}
