import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('../assets',{recursive:true});
await build({entryPoints:['src/App.jsx'],bundle:true,minify:true,format:'esm',outfile:'../assets/atlas-entry.js',define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'site-catalog',setup(b){b.onResolve({filter:/^\.\.\/\.\.\/knowledge\/(catalog|notices)\.mjs$/},args=>({path:args.path.replace('../../','../'),external:true}));}}]});
await copyFile('src/atlas.css','../assets/atlas.css');
