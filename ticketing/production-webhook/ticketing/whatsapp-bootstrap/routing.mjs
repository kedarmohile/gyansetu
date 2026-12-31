// Pure routing and private Sheet schema adapter. No network, logs, or side effects.
export const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSe8-yzFHXEVbV2689N3s71jBNtrsKa7MRDZXjL33JkNeVCfKQ/viewform';
export function normalizePhone(value, defaultIndia = false) {
  if (typeof value !== 'string' || !/^[+\d\s().-]+$/.test(value.trim())) return null;
  const s = value.trim().replace(/[\s().-]/g, '');
  if (/^\+[1-9]\d{7,14}$/.test(s)) return s.slice(1);
  if (defaultIndia && /^[6-9]\d{9}$/.test(s)) return '91'+s;
  if (defaultIndia && /^0[6-9]\d{9}$/.test(s)) return '91'+s.slice(1);
  if (defaultIndia && /^91[6-9]\d{9}$/.test(s)) return s;
  if (!defaultIndia && /^[1-9]\d{7,14}$/.test(s)) return s;
  return null;
}
const statusMap = Object.freeze({
  'new':'received','received':'received','registered':'received','open':'received',
  'in progress':'review','in_progress':'review','under review':'review','pending':'review',
  'human review':'review','needs human review':'review','human required':'review','researching':'review','ready not sent':'review','guidance sent':'review','reopened':'review','clarification needed':'waiting','waiting for applicant':'waiting',
  'resolved':'resolved','closed':'closed'
});
// Data must come from authenticated, restricted owner storage; never from browser input.
// Intake row is a 1-based spreadsheet row, not an array offset after filtering.
export function loadRegistry(formRows,ticketRows) {
  if (!Array.isArray(formRows)||!Array.isArray(ticketRows)) throw Error('registry unavailable');
  const fh=formRows[0], th=ticketRows[0];
  if (!Array.isArray(fh)||!Array.isArray(th)||fh[0]!=='Timestamp'||
      !String(fh[5]).includes('Adult email OR mobile')||!String(fh[6]).includes('Preferred reply language')||
      th[0]!=='Ticket ID'||th[1]!=='Intake row'||th[7]!=='Status') throw Error('registry schema mismatch');
  const seen=new Set(); const result=[];
  for(const t of ticketRows.slice(1)) {
    if(!t?.[0])continue;
    const id=String(t[0]); const intake=Number(t[1]);
    if(!/^GS-[A-Z0-9-]{4,64}$/.test(id)||seen.has(id)||!Number.isInteger(intake)||intake<2||intake>formRows.length) throw Error('registry integrity check failed');
    seen.add(id); const f=formRows[intake-1];
    const phone=normalizePhone(f?.[5],true); if(!phone)continue;
    result.push({id,phone,status:statusMap[String(t[7]??'').trim().toLowerCase()]??'unknown'});
  }
  return result;
}
const copy={
 mr:{new:'नमस्कार! ज्ञानसेतूमध्ये आपले स्वागत आहे. मोफत मार्गदर्शनासाठी हा अर्ज भरा:',known:'आपल्या WhatsApp क्रमांकावर नोंद असू शकते. गोपनीयतेसाठी तपशील देण्यापूर्वी ओळख पडताळणी आवश्यक आहे. नवीन प्रश्न असल्यास हा अर्ज भरा:',retry:'सध्या नोंद तपासता येत नाही. कृपया थोड्या वेळाने पुन्हा संदेश पाठवा.',stop:'आपली पुढील संदेश न पाठवण्याची विनंती नोंदवण्यासाठी पाठवली जाईल.',status:{received:'प्रश्न प्राप्त झाला आहे.',review:'प्रश्न तपासला जात आहे.',waiting:'पुढील माहितीची प्रतीक्षा आहे.',resolved:'प्रश्न निकाली काढला आहे.',closed:'नोंद बंद आहे.',unknown:'स्थितीची पुष्टी आवश्यक आहे.'}},
 hi:{new:'नमस्कार! ज्ञानसेतु में आपका स्वागत है। निःशुल्क मार्गदर्शन के लिए यह फॉर्म भरें:',known:'इस WhatsApp नंबर से अनुरोध दर्ज हो सकता है। निजी विवरण के लिए पहचान की पुष्टि आवश्यक है। नया प्रश्न हो तो यह फॉर्म भरें:',retry:'अभी अनुरोध की जाँच नहीं हो पा रही है। कृपया थोड़ी देर बाद संदेश भेजें।',stop:'आगे संदेश न भेजने का आपका अनुरोध दर्ज करने के लिए भेजा जाएगा।',status:{received:'प्रश्न प्राप्त हुआ है।',review:'प्रश्न की समीक्षा हो रही है।',waiting:'अधिक जानकारी की प्रतीक्षा है।',resolved:'प्रश्न हल हो गया है।',closed:'अनुरोध बंद है।',unknown:'स्थिति की पुष्टि आवश्यक है।'}},
 en:{new:'Welcome to GyanSetu. For free guidance, complete this form:',known:'A request may be registered for this WhatsApp number. Verify your identity before receiving private details. For a new question, use this form:',retry:'We cannot check your request right now. Please message again later.',stop:'Your opt-out request will be sent for recording.',status:{received:'Request received.',review:'Under review.',waiting:'Waiting for more information.',resolved:'Resolved.',closed:'Closed.',unknown:'Status needs confirmation.'}}
};
// verifiedTicketIds must be supplied by a future independent case-authorization service.
// No ID from message text, form contact or WhatsApp sender alone grants access.
export function route({sender, text='', language='mr', registry, verifiedTicketIds=[]}) {
  const c=copy[language]??copy.mr;
  const phone=normalizePhone(sender);
  if(!phone)return {kind:'invalid_sender',reply:null};
  if(/^(stop|unsubscribe|बंद करा|बंद करो)$/iu.test(String(text).trim())) return {kind:'opt_out',reply:c.stop,requiresDurableWrite:true};
  if(!Array.isArray(registry))return {kind:'registry_unavailable',reply:c.retry};
  const matches=registry.filter(t=>t.phone===phone);
  if(!matches.length)return {kind:'new_contact',reply:c.new+'\n'+FORM_URL};
  const verified=matches.filter(t=>verifiedTicketIds.includes(t.id));
  if(!verified.length)return {kind:'verification_required',reply:c.known+'\n'+FORM_URL};
  const lines=verified.slice(0,5).map(t=>t.id+' — '+(c.status[t.status]??c.status.unknown));
  return {kind:'verified_status',reply:lines.join('\n'),more:verified.length>5};
}

