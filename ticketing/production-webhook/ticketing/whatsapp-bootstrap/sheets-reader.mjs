import {loadRegistry} from './routing.mjs';
// Server-side only. Caller supplies a short-lived read-only credential and a private sheet ID.
// No question, topic, name, or private draft columns are requested.
export const RANGES=Object.freeze(["'Form Responses 1'!A:A","'Form Responses 1'!F:F","'Form Responses 1'!G1:G1","'Tickets'!A:B","'Tickets'!H:H"]);
export async function readRegistry({spreadsheetId,getAccessToken,fetchImpl=globalThis.fetch}) {
 if(typeof spreadsheetId!=='string'||!/^[-\w]{10,150}$/.test(spreadsheetId)||typeof getAccessToken!=='function')throw Error('registry unavailable');
 const url=new URL('https://sheets.googleapis.com/v4/spreadsheets/'+spreadsheetId+'/values:batchGet');
 for(const range of RANGES)url.searchParams.append('ranges',range);
 url.searchParams.set('majorDimension','ROWS');url.searchParams.set('valueRenderOption','FORMATTED_VALUE');
 try {
  const token=await getAccessToken();if(typeof token!=='string'||!token||/\s/.test(token))throw Error();
  const res=await fetchImpl(url,{headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(8000),redirect:'error',cache:'no-store'});
  if(!res.ok)throw Error();
  const body=await res.json();const v=body.valueRanges;
  if(body.spreadsheetId!==spreadsheetId||!Array.isArray(v)||v.length!==RANGES.length||v.some(x=>!Array.isArray(x.values)||x.values.length>10001))throw Error();
  const [timestamps,contacts,languageHead,tickets,statuses]=v.map(x=>x.values);
  if(contacts.length>timestamps.length||statuses.length>tickets.length||timestamps.length>10000||tickets.length>10000)throw Error();
  const formRows=timestamps.map((row,i)=>[i===0?row[0]:'',null,null,null,null,contacts[i]?.[0]??'',i===0?languageHead[0]?.[0]:'']);
  const ticketRows=tickets.map((row,i)=>[row[0],row[1],null,null,null,null,null,statuses[i]?.[0]??'']);
  return loadRegistry(formRows,ticketRows);
 } catch {throw Error('registry unavailable');}
}

