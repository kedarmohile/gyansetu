import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PATHWAY_PHOTO_IDS,pathwayPhoto} from './pathway-photos.mjs';
import {PROFILES} from '../knowledge/catalog.mjs';
import a from './content-a.mjs';
import b from './content-b.mjs';
const ids=[...new Set([...PROFILES.map(p=>p.id),...[...a,...b].filter(p=>!p.id.startsWith('group-')).map(p=>p.id)])].sort();
assert.equal(ids.length,74);
assert.deepEqual(PATHWAY_PHOTO_IDS,ids);
assert.equal(pathwayPhoto('group-careers'),null);
assert.equal(pathwayPhoto('../outside'),null);
const hashes=new Set();let total=0;
for(const id of ids){const src=pathwayPhoto(id);assert.equal(src,'./photos/'+id+'.webp');const b=await readFile(new URL(src,import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length>1024&&b.length<70000,id+' image byte budget');hashes.add(createHash('sha256').update(b).digest('hex'));total+=b.length;}
assert.equal(hashes.size,74,'images must be distinct');assert.equal((await readdir(new URL('./photos/',import.meta.url))).filter(n=>n.endsWith('.webp')).length,74);console.log(JSON.stringify({pathways:ids.length,uniqueImages:hashes.size,totalBytes:total}));
