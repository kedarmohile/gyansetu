// Read-only public district snapshots. Never interpret a missing snapshot as zero schools.
const root='https://raw.githubusercontent.com/kedarmohile/gyansetu/national-directory-data/snapshot/';
export const official={college:'https://dashboard.aishe.gov.in/hedirectory/#/institutionDirectory',school:'https://kys.udiseplus.gov.in/home/'};
export function validateManifest(m){
 if(m?.schema!==1||!m.kinds||!m.sources)throw Error('snapshot schema');
 for(const kind of ['college','school']){
   const data=m.kinds[kind]; if(!Number.isSafeInteger(data?.count)||data.count<1||!Array.isArray(data.states))throw Error('snapshot count');
   let total=0;
   for(const s of data.states){if(typeof s.name!=='string'||!Array.isArray(s.districts))throw Error('snapshot state');let subtotal=0;
     for(const d of s.districts){if(typeof d.name!=='string'||!new RegExp('^'+kind+'-[0-9a-f]{20}\\.json$').test(d.file)||!Number.isSafeInteger(d.count)||d.count<1)throw Error('snapshot district');subtotal+=d.count}
     if(subtotal!==s.count)throw Error('snapshot subtotal');total+=subtotal;
   } if(total!==data.count)throw Error('snapshot total');
 }
 return m;
}
export async function nationalManifest(fetcher=fetch){const r=await fetcher(root+'manifest.json',{cache:'no-cache',credentials:'omit'});if(!r.ok)throw Error('directory unavailable');return validateManifest(await r.json())}
export async function districtRecords(kind,district,fetcher=fetch){
 if(!['college','school'].includes(kind)||!new RegExp('^'+kind+'-[0-9a-f]{20}\\.json$').test(district?.file))throw Error('district path');
 const r=await fetcher(root+district.file,{credentials:'omit'});if(!r.ok)throw Error('district unavailable');
 const rows=await r.json();if(!Array.isArray(rows)||rows.length!==district.count||rows.some(x=>!Array.isArray(x)||x.length!==4||x.some(v=>typeof v!=='string')))throw Error('district invalid');
 return rows;
}
function matchingRecords(rows,query){
 const q=String(query??'').normalize('NFKC').toLowerCase().trim();
 return rows.filter(row=>!q||row.join(' ').normalize('NFKC').toLowerCase().includes(q));
}
export function findRecords(rows,query,limit=100){
 const hits=matchingRecords(rows,query);return {count:hits.length,rows:hits.slice(0,Math.max(1,Math.min(200,limit)))};
}
// One loaded district is searched in full; render bounded pages, not an arbitrary result cap.
export function directoryPage(rows,query,requestedPage=1,pageSize=100){
 const size=Number.isSafeInteger(pageSize)?Math.max(1,Math.min(200,pageSize)):100;
 const hits=matchingRecords(rows,query),count=hits.length,pages=Math.max(1,Math.ceil(count/size));
 const page=Math.max(1,Math.min(pages,Number.isSafeInteger(requestedPage)?requestedPage:1)),offset=(page-1)*size;
 return {count,pages,page,start:count?offset+1:0,end:Math.min(offset+size,count),rows:hits.slice(offset,offset+size)};
}

