// Server-side integration, explicitly opt-in and limited to one test recipient.
import {withSheetsAccess} from './oidc-probe.mjs';
import {readRegistry} from './sheets-reader.mjs';
import {ledgerCall} from './ledger-client.mjs';
import {runTestDelivery} from './test-delivery-worker.mjs';
export async function runConfiguredTest(event,env=process.env){
 if(env.GS_WHATSAPP_TEST_DELIVERY!=='1')return {enabled:false};
 const config={testEnabled:true,languageMenuEnabled:env.GS_LANGUAGE_MENU_ENABLED==='1',diagnosticsEnabled:env.GS_OUTBOUND_DIAGNOSTICS==='1',phoneNumberId:env.GS_TEST_PHONE_NUMBER_ID,wabaId:env.GS_TEST_WABA_ID,allowedRecipient:env.GS_TEST_RECIPIENT,accessToken:env.META_WHATSAPP_ACCESS_TOKEN};
 if(!config.phoneNumberId||!config.wabaId||!config.allowedRecipient||!config.accessToken||!env.GS_LEDGER_URL||!env.GS_LEDGER_HMAC||!env.GYANSETU_SHEETS_CONFIG)throw Error('test configuration incomplete');
 return runTestDelivery({authenticatedEvent:event,config,ledger:request=>ledgerCall({url:env.GS_LEDGER_URL,secret:env.GS_LEDGER_HMAC,request}),getRegistry:async()=>{
  const result=await withSheetsAccess(env.GYANSETU_SHEETS_CONFIG,async ({c,token})=>({ok:true,registry:await readRegistry({spreadsheetId:c.spreadsheetId,getAccessToken:async()=>token})}));
  if(!result.ok)throw Error('registry unavailable');return result.registry;
 }});
}
