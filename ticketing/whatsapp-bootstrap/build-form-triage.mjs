// Build an installable, owner-bound Google Apps Script from the same public knowledge engine.
// Only static public code is bundled, never credentials or real case data.
import {readFileSync,writeFileSync} from 'node:fs';
const dir=new URL('./',import.meta.url);
function wrap(path,name,bindings,outputs){
 const source=readFileSync(new URL(path,dir),'utf8').replace(/^import .*;\s*$/gm,'').replace(/^export \{[^}]+\};\s*$/gm,'').replace(/^export /gm,'');
 if(/^\s*(import|export)\s/m.test(source))throw Error('Unexpected module statement: '+path);
 return `const ${name}=(()=>{\n${bindings}\n${source}\nreturn {${outputs}};\n})();`;
}
const bundle=[
 wrap('../../knowledge/catalog.mjs','GS_CATALOG','','GROUPS,PROFILES'),
 wrap('../../knowledge/sources.mjs','GS_SOURCES','','SOURCES,sourceLinks'),
 wrap('../../knowledge/notices.mjs','GS_NOTICES','','freshNotices'),
 wrap('../../guidance-engine.mjs','GS_RISK','','riskFlags'),
 wrap('../../knowledge/engine.mjs','GS_KNOWLEDGE','const {GROUPS,PROFILES}=GS_CATALOG;const {SOURCES,sourceLinks}=GS_SOURCES;const {freshNotices}=GS_NOTICES;const {riskFlags}=GS_RISK;','routeQuery,profileAnswer,PROFILES'),
 wrap('../../intake-schema.mjs','GS_INTAKE','','parseIntake,intakeMarkdown'),
 wrap('routing.mjs','GS_ROUTING','','route,normalizePhone,FORM_URL'),
 wrap('workflow.mjs','GS_P0','const {routeQuery,profileAnswer,PROFILES}=GS_KNOWLEDGE;const {route,normalizePhone,FORM_URL}=GS_ROUTING;','planGuidance,exceptionBrief')
].join('\n\n');
const runner=readFileSync(new URL('form-triage-runner.gs',dir),'utf8');
writeFileSync(new URL('GyanSetuFormTriage.gs',dir),'// GENERATED: node build-form-triage.mjs. Do not hand-edit.\n'+bundle+'\n\n'+runner);
