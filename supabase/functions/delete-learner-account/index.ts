import {createClient} from 'npm:@supabase/supabase-js@2.121.0';
import {createDeleteHandler} from './handler.mjs';
const url=Deno.env.get('SUPABASE_URL')??'';
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??'';
const expected='https://eojcvuizhvqlnoksjuur.supabase.co';
const protectedSubjects=new Set((Deno.env.get('GS_PROTECTED_AUTH_SUBJECTS')??'').split(',').map(v=>v.trim()).filter(v=>/^[0-9a-f-]{36}$/i.test(v)));
const enabled=protectedSubjects.size>0&&Deno.env.get('GS_LEARNER_ACCOUNT_DELETE_ENABLED')==='1'&&url===expected&&Boolean(key);
const client=enabled?createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}):null;
Deno.serve(createDeleteHandler({enabled,
 async authenticate(token){
  if(!client)return null;
  const [verified,claims]=await Promise.all([client.auth.getUser(token),client.auth.getClaims(token)]);
  const u=verified.data?.user,c=claims.data?.claims;
  if(verified.error||claims.error||!u||!c||c.iss!==expected+'/auth/v1'||c.exp<=Math.floor(Date.now()/1000)||c.aud!=='authenticated')return null;
  return {id:u.id,anonymous:u.is_anonymous!==false||c.is_anonymous!==false,learnerOnly:u.app_metadata?.gyansetu_account_role==='learner-only',protectedSubject:protectedSubjects.has(u.id),role:c.role,subject:c.sub,sessionId:c.session_id,amr:c.amr};
 },
 async revoke(token){if(!client)throw Error('disabled');const {error}=await client.auth.admin.signOut(token,'global');if(error)throw error;},
 async erase(id){if(!client)throw Error('disabled');const {error}=await client.auth.admin.deleteUser(id,false);if(error)throw error;}
}));
