import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { projectService } from '../scripts/projects.mjs';
import { catalog } from '../dist/catalog.mjs';
import { sampleProject,validateProject,renderScene } from '../dist/engine.mjs';
import { directedFigures } from '../dist/direction.mjs';
import { projectPresets } from '../dist/presets.mjs';

const demo=projectPresets.find(p=>p.id==='luma-storm').project;
test('Migración, ida y vuelta JSON y compatibilidad visual',()=>{
  for(const p of [sampleProject,...projectPresets.map(item=>item.project)]){
    const normalized=validateProject(p,catalog);
    assert.deepEqual(normalized,validateProject(JSON.parse(JSON.stringify(normalized)),catalog));
    assert.equal(renderScene(p.scenes[0],.7,catalog),renderScene(normalized.scenes[0],.7,catalog));
  }
});
test('Dirección reproducible e identidad independiente',()=>{
  const s=validateProject(demo,catalog).scenes[0];
  const at=t=>directedFigures(s,t).map(f=>[f.entry.actorId,f.entry.x]);
  assert.deepEqual(at(0),[['refugio',625],['luma',187],['companero',140]]);
  assert.deepEqual(at(5),[['luma',625],['refugio',625],['companero',464]]);
  assert.equal(at(7)[0][1],741);assert.equal(at(2)[1][1],474);
  const repeat=structuredClone(s); repeat.sceneId='segunda';
  assert.equal(validateProject({scenes:[s,repeat]},catalog).scenes[1].animals[1].actorId,'luma');
  repeat.animals[1].actions=[{type:'hide',start:1,length:1},{type:'show',start:2,length:1},{type:'turn',start:3,length:1}];
  assert.equal(directedFigures(repeat,1.5).length,2);
  assert.equal(directedFigures(repeat,3.1).find(f=>f.entry.actorId==='luma').entry.flip,true);
});
test('Errores de referencias, tiempos, IDs',()=>{
  for(const edit of [
    s=>{s.animals[1].actions[2].target='ausente';},
    s=>{s.animals[1].actions[1].start=1;},
    s=>{s.duration=4;},
    s=>{s.animals[1].actorId='refugio';},
  ]){
    const p=structuredClone(demo);edit(p.scenes[0]);assert.throws(()=>validateProject(p,catalog));
  }
});
test('API autenticada, concurrencia, reintento, reinicio y error recuperable',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'fauna-test-'));
  let handle;
  try{
    const env={FAUNA_API_TOKEN:'test-token'};
    let count=0;
    const generate=async()=>{count++;await new Promise(r=>setTimeout(r,10));return Response.json({project:demo});};
    const post=(narration='Luma nada',key='demo',token=env.FAUNA_API_TOKEN)=>new Request('http://localhost/api/v1/projects',{method:'POST',headers:{Authorization:'Bearer '+token,'Idempotency-Key':key},body:JSON.stringify({narration})});
    handle=projectService(dir,catalog);
    assert.equal((await handle(post('abc','demo','x'),env,generate)).status,401);
    const responses=await Promise.all([1,2,3].map(()=>handle(post(),env,generate)));
    const records=await Promise.all(responses.map(r=>r.json()));assert.equal(count,1);
    assert.deepEqual(records[0],records[2]);assert.deepEqual(responses.map(r=>r.status),[201,200,200]);
    handle.close();
    handle=projectService(dir,catalog);
    assert.equal((await handle(post(),env,generate)).status,200);assert.equal(count,1);
    assert.equal((await handle(post('otro'),env,generate)).status,409);
    const {editorUrl,projectId}=records[0];
    const token=new URLSearchParams(new URL(editorUrl).hash.slice(1)).get('read');
    const get=key=>new Request('http://localhost/api/v1/projects/'+projectId,{headers:{Authorization:'Bearer '+key}});
    assert.equal((await handle(get('otro'),env,generate)).status,404);
    assert.deepEqual(await (await handle(get(token),env,generate)).json(),records[0]);
    assert.equal((await handle(post('fallo','retry'),env,async()=>Response.json({project:{}}))).status,422);
    assert.equal((await handle(post('fallo','retry'),env,generate)).status,201);
  } finally {handle?.close();await rm(dir,{recursive:true,force:true});}
});
