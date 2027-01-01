// Browser helper; destructive endpoint remains off until the two release gates pass.
// No account identifier is sent. The server authenticates the exact bearer token.
const EXPECTED='https://eojcvuizhvqlnoksjuur.supabase.co';
export async function requestAccountDeletion({client,config,subject,isCurrent,confirmed=false,fetcher=fetch}){
 if(config?.enabled!==true||config?.accountDeletionEnabled!==true||config.url!==EXPECTED||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey||''))return 'disabled';
 if(!confirmed)return 'cancelled';
 if(!subject||!isCurrent())return 'account_changed';
 try{
  const {data,error}=await client.auth.getSession();
  const session=data?.session,token=session?.access_token;
  if(error||session?.user?.id!==subject||typeof token!=='string'||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))return 'account_changed';
  // getSession is local state: verify precisely this bearer with Supabase Auth.
  const verified=await client.auth.getUser(token);
  if(verified.error||verified.data?.user?.id!==subject||!isCurrent())return 'account_changed';
  if(verified.data.user.app_metadata?.gyansetu_account_role!=='learner-only')return 'identity_not_eligible';
  const latest=await client.auth.getSession();
  if(latest.error||latest.data?.session?.access_token!==token||latest.data?.session?.user?.id!==subject||!isCurrent())return 'account_changed';
  const response=await fetcher(EXPECTED+'/functions/v1/delete-learner-account',{
   method:'POST',headers:{authorization:'Bearer '+token,apikey:config.publishableKey,'content-type':'application/json'},
   body:JSON.stringify({confirmation:'DELETE_MY_GYANSETU_ACCOUNT'}),cache:'no-store',redirect:'error',credentials:'omit'
  });
  const result=await response.json();
  if(response.status===200&&result?.code==='deleted')return 'deleted';
  if(response.status===403&&['reauthenticate','identity_not_eligible'].includes(result?.code))return result.code;
  return 'not_confirmed'; // Never infer success from a timeout, gateway or partial response.
 }catch{return 'not_confirmed'}
}
