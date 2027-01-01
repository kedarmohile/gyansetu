// Explicit preference only; greetings and script never infer language.
export const MENU='ज्ञानसेतू | GyanSetu\nभाषा निवडा / भाषा चुनें / Choose your language\n1 — मराठी\n2 — हिंदी\n3 — English\nReply 1, 2 or 3. / १, २ किंवा ३ पाठवा.';
const select=new Map([['1','mr'],['१','mr'],['2','hi'],['२','hi'],['3','en'],['३','en'],['marathi','mr'],['मराठी','mr'],['hindi','hi'],['हिंदी','hi'],['हिन्दी','hi'],['english','en'],['इंग्रजी','en'],['अंग्रेजी','en']]);
const reset=/^(language|lang|भाषा|भाषा बदला|change language)$/iu;
export const validLanguage=x=>['mr','hi','en'].includes(x);
export function languageDecision(text,stored=null){
 const q=String(text??'').normalize('NFKC').trim().toLowerCase();
 if(reset.test(q))return {kind:'menu'};
 if(validLanguage(stored))return {kind:'continue',language:stored};
 if(select.has(q))return {kind:'selected',language:select.get(q)};
 return {kind:'menu'};
}
export const VOICE_HINT={
 mr:'तुमच्या फोनच्या कीबोर्डवरील माईक वापरून मराठी किंवा इंग्रजी अक्षरांत प्रश्न लिहू शकता. सध्या WhatsApp ध्वनिसंदेश ऐकण्याची सुविधा सुरू नाही.',
 hi:'फोन के कीबोर्ड के माइक्रोफोन से हिंदी या अंग्रेजी अक्षरों में सवाल लिख सकते हैं। अभी WhatsApp वॉइस नोट सुनने की सुविधा चालू नहीं है।',
 en:'Use your keyboard microphone to dictate your question, or type using English letters. WhatsApp voice-note transcription is not enabled yet.'
};
