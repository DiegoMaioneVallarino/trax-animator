import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {projectService} from '../scripts/projects.mjs';
import {narrate} from '../scripts/voice.mjs';
import {validateProject,renderScene,sceneCamera} from '../dist/engine.mjs';
import {catalog} from '../dist/catalog.mjs';
import {fitDuration,mixScene,rate,encodePcm,splitCaptions} from '../dist/cinema.mjs';
const short={sceneId:'pantano',name:'Toma',background:'swamp',duration:1,narration:'Luma nada.',animals:[{id:'axolotl',actorId:'luma',actions:[{type:'move',x:720,y:420,start:0,length:1}]}],camera:{mode:'follow',zoom:2,target:'luma'},sounds:[{type:'water',at:.2}],captions:[{start:0,stop:1,text:'Luma <nada>.'}]};
test('Cámara dirigida, subtítulos escapados y sonido determinista',()=>{
  const s=validateProject({scenes:[short]},catalog).scenes[0];
  assert.notDeepEqual(sceneCamera(s,0),sceneCamera(s,.9));assert.match(renderScene(s,.5,catalog),/Luma &lt;nada&gt;/);
  const raw=mixScene(s);assert.ok(raw.some(v=>Math.abs(v)>.1));assert.ok(raw.subarray(0,rate*.2).every(v=>v===0));
  assert.deepEqual(raw,mixScene(s));
  const voice=encodePcm(raw);assert.equal(mixScene({...s,sounds:[],voice}).length,rate);
  fitDuration(s,2);assert.equal(s.animals[0].actions[0].length,2);assert.equal(s.sounds[0].at,.4);assert.equal(s.captions[0].stop,2);
  assert.throws(()=>validateProject({scenes:[{...s,voice:'invalid'}]},catalog));
});
test('Voz por fragmentos usa la duración del audio recibido',async()=>{
  const original=globalThis.fetch;let count=0;
  try{
    globalThis.fetch=async(url,opts)=>{assert.match(url,/audio\/speech$/);assert.equal(JSON.parse(opts.body).response_format,'pcm');count++;return new Response(Buffer.alloc(count*rate*2));};
    const result=await narrate('Hola. Adiós.','fixture');
    assert.equal(result.duration,3);assert.deepEqual(result.captions.map(c=>[c.start,c.stop]),[[0,1],[1,3]]);
    assert.equal(Buffer.from(result.voice,'base64').length,rate*6);
  }finally{globalThis.fetch=original;}
});
test('Revisión de figura aislada y MP4 descargable del trabajo',async t=>{
  const root=await mkdtemp(join(tmpdir(),'fauna-cine-test-')),handler=projectService(root,catalog),env={FAUNA_API_TOKEN:'prueba'};
  const post=(path,data)=>new Request('http://localhost'+path,{method:'POST',headers:{Authorization:'Bearer prueba'},body:JSON.stringify(data)});
  const get=(path,token='prueba')=>new Request('http://localhost'+path,{headers:{Authorization:'Bearer '+token}});
  try{
    const scenes=[short,{...short,sceneId:'final',name:'Final'}];
    const generate=async()=>Response.json({project:{scenes:[{...short,name:'Renombrado',animals:[{...short.animals[0],x:135}]}]}});
    const {projectId,project}=await (await handler(post('/api/v1/projects',{project:{scenes}}),env,generate)).json();
    const url='/api/v1/projects/'+projectId;
    const revised=await (await handler(post(url+'/revisions',{sceneId:'pantano',actorId:'luma',instruction:'Luma empieza más a la izquierda.'}),env,generate)).json();
    assert.notEqual(revised.projectId,projectId);assert.equal(revised.project.scenes[0].name,short.name);assert.equal(revised.project.scenes[0].animals[0].x,135);assert.deepEqual(revised.project.scenes[1],project.scenes[1]);
    assert.deepEqual((await (await handler(get(url),env,generate)).json()).project,project);
    if(!process.env.FAUNA_TEST_RENDER){t.diagnostic('Usa FAUNA_TEST_RENDER=1 para ejecutar también FFmpeg.');return;}
    const res=await handler(post(url+'/renders',{}),env,generate);assert.equal(res.status,202);const job=await res.json();
    let status;
    for(let n=0;n<300;n++){
      status=await (await handler(get(job.statusUrl),env,generate)).json();if(!['queued','rendering'].includes(status.status))break;
      await new Promise(r=>setTimeout(r,200));
    }
    assert.equal(status.status,'ready',status.error);assert.equal((await handler(get(status.downloadUrl,'otro'),env,generate)).status,404);
    const video=await handler(get(status.downloadUrl),env,generate);assert.equal(video.status,200);
    const bytes=Buffer.from(await video.arrayBuffer());assert.equal(bytes.subarray(4,8).toString(),'ftyp');
    const streams=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',join(root,'renders',job.id+'.mp4')])).streams;
    assert.deepEqual(streams.map(s=>s.codec_name),['h264','aac']);assert.equal(Number(streams[0].duration),2);
  }finally{handler.close();await rm(root,{recursive:true,force:true});}
});
