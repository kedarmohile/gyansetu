// Only called by the verified-signature webhook when production inbound is explicitly enabled.
import {withSheetsAccess} from './oidc-probe.mjs';
import {readRegistry} from './sheets-reader.mjs';
import {ledgerCall} from './ledger-client.mjs';
import {productionConfig,runProductionDelivery} from './production-inbound.mjs';
export async function runConfiguredProduction(event,env=process.env){
 const config=productionConfig(env);
 if(!config)return {enabled:false};
 return runProductionDelivery({authenticatedEvent:event,config,
  ledger:request=>ledgerCall({url:config.ledgerUrl,secret:config.ledgerSecret,request}),
  getRegistry:async()=>{
   const result=await withSheetsAccess(env.GYANSETU_SHEETS_CONFIG,async ({c,token})=>({ok:true,registry:await readRegistry({spreadsheetId:c.spreadsheetId,getAccessToken:async()=>token})}));
   if(!result.ok)throw Error('registry unavailable');
   return result.registry;
  }
 });
}

