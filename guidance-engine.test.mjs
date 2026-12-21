import assert from 'node:assert/strict';
import {classify,nextPlan,validateDraft} from './guidance-engine.mjs';
const examples=[
 ['Collector vs professor','career-compare'],['मला जिल्हाधिकारी व्हायचे आहे','civil-service'],['How do I become a professor?','academia'],['BSc agriculture college near Chandgad','agri-education'],['माती परीक्षण कसे करावे','soil-testing'],['Precision agriculture and drone technology','agritech'],['माझ्या शेतातील पीक','farm-practice'],['How do I become an exporter?','export'],['माझा व्यवसाय वाढवायचा आहे','business-growth'],['I want to learn JCB operation','machinery'],['Study abroad with WeMakeScholars','study-abroad'],['मला शिष्यवृत्ती हवी','scholarships'],['College admission','admissions'],['Help with resume and interview','employment'],['मला इंग्रजी शिकायचे आहे','english'],['I want a GenAI lab project','genai'],['I am a homemaker looking to reskill','adult-learning'],['शिक्षकांसाठी मार्गदर्शन','teacher-parent'],['Something entirely new','open']
];
for(const [text,intent] of examples){assert.equal(classify(text)[0],intent,text);assert.equal(nextPlan(text).mode,'research-and-guide',text);assert.equal(nextPlan(text).questions.length,1,text)}
for(const [text,flag] of [['Could you pay for me?','funding-commitment'],['I want to speak to human','human-request'],['What pesticide dose should I use?','safety-critical'],['Here is my aadhaar number','sensitive-data']]){const p=nextPlan(text);assert.equal(p.mode,'review');assert(p.flags.includes(flag))}
const good={message:'First, identify the subject that interests you.',actions:['Choose a subject'],choices:['Science','Commerce','Other'],nextQuestion:'Which subject interests you?'};
assert.equal(validateDraft(good).mode,'candidate-auto-reply');
assert.equal(validateDraft({...good,timeSensitiveOrSpecific:true}).mode,'research');
assert.equal(validateDraft({...good,timeSensitiveOrSpecific:true},{verifiedEvidence:true}).mode,'candidate-auto-reply');
assert.equal(validateDraft({...good,choices:['A','B','C','D']}).mode,'clarify');
assert.equal(validateDraft(good,{riskFlags:['funding-commitment']}).mode,'review');
assert.equal(validateDraft({...good,requiresHuman:true}).mode,'review');
console.log('PASS: 19 guidance scenarios, 4 escalation scenarios, 6 draft gates');
