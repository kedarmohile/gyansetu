// Keyless, read-only header probe. Never returns a token, ticket row or contact.
const sheetsScope='https://www.googleapis.com/auth/spreadsheets.readonly';
function config(raw) {
 const c=JSON.parse(raw);
 if(!c||!/^\d{6,20}$/.test(c.projectNumber)||!/^[-a-z0-9]{4,32}$/.test(c.pool)||!/^[-a-z0-9]{4,32}$/.test(c.provider)||!/^[-a-z0-9]+@[-a-z0-9]+\.iam\.gserviceaccount\.com$/.test(c.serviceAccount)||!/^[-\w]{10,150}$/.test(c.spreadsheetId))throw Error('CONFIG');
 return c;
}
export async function withSheetsAccess(raw,operation,{fetchImpl=globalThis.fetch,getOidc=async audience=>{const {getVercelOidcToken}=await import('@vercel/oidc');return getVercelOidcToken({audience});}}={}) {
 let stage='CONFIG';
 try {
  const c=config(raw);const path=`//iam.googleapis.com/projects/${c.projectNumber}/locations/global/workloadIdentityPools/${c.pool}/providers/${c.provider}`;
  const opts={redirect:'error',cache:'no-store'};
  const json=async(url,body,token)=>{
   const headers={'Content-Type':'application/json',Accept:'application/json'};if(token)headers.Authorization='Bearer '+token;
   const r=await fetchImpl(url,{...opts,method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(6000)});if(!r.ok)throw Error();return r.json();
  };
  stage='OIDC';const oidc=await getOidc('https:'+path);if(typeof oidc!=='string'||!oidc||/\s/.test(oidc))throw Error();
  stage='STS';const st=await json('https://sts.googleapis.com/v1/token',{grantType:'urn:ietf:params:oauth:grant-type:token-exchange',audience:path,scope:'https://www.googleapis.com/auth/cloud-platform',requestedTokenType:'urn:ietf:params:oauth:token-type:access_token',subjectToken:oidc,subjectTokenType:'urn:ietf:params:oauth:token-type:jwt'});if(typeof st.access_token!=='string'||!st.access_token||/\s/.test(st.access_token))throw Error();
  stage='IAM';const sa=await json('https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/'+encodeURIComponent(c.serviceAccount)+':generateAccessToken',{scope:[sheetsScope],lifetime:'600s'},st.access_token);if(typeof sa.accessToken!=='string'||!sa.accessToken||/\s/.test(sa.accessToken))throw Error();
  stage='SHEETS';return await operation({c,token:sa.accessToken,fetchImpl,opts,setStage:v=>{stage=v;}});
 } catch {return {ok:false,stage};}
}
export async function probeSheet(raw,options={}) {
 return withSheetsAccess(raw,async ({c,token,fetchImpl,opts,setStage})=>{const url=new URL('https://sheets.googleapis.com/v4/spreadsheets/'+c.spreadsheetId+'/values:batchGet');
  for(const range of ["'Tickets'!A1:B1","'Form Responses 1'!F1:F1"])url.searchParams.append('ranges',range);
  const res=await fetchImpl(url,{...opts,headers:{Authorization:'Bearer '+token,Accept:'application/json'},signal:AbortSignal.timeout(6000)});if(!res.ok)throw Error();const data=await res.json();
  setStage('SCHEMA');if(data.spreadsheetId!==c.spreadsheetId||data.valueRanges?.length!==2||data.valueRanges[0]?.values?.[0]?.[0]!=='Ticket ID'||data.valueRanges[0]?.values?.[0]?.[1]!=='Intake row'||!String(data.valueRanges[1]?.values?.[0]?.[0]).includes('Adult email OR mobile'))throw Error();
  return {ok:true,stage:'SHEETS_AUTH_OK'};
 },options);
}

