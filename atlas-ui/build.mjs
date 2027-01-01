import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
import {EXTRA_JOURNEYS} from './src/extra-journeys.mjs';
await mkdir('../assets',{recursive:true});
await build({entryPoints:['src/App.jsx'],bundle:true,minify:true,format:'esm',outfile:'../assets/atlas-entry.js',define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'compact-journey-index',setup(b){b.onResolve({filter:/^\.\/extra-journeys\.mjs$/},()=>({path:'extra-journeys',namespace:'atlas-index'}));b.onLoad({filter:/.*/,namespace:'atlas-index'},()=>({contents:'export const EXTRA_JOURNEYS='+JSON.stringify(EXTRA_JOURNEYS)+';',loader:'js'}));}},{name:'site-catalog',setup(b){b.onResolve({filter:/^\.\.\/\.\.\/knowledge\/(catalog|notices)\.mjs$/},args=>({path:args.path.replace('../../','../'),external:true}));}}]});
await copyFile('src/atlas.css','../assets/atlas.css');
