import {createReadStream} from 'node:fs';
import {Readable} from 'node:stream';
import {join} from 'node:path';
import {validateProject} from '../dist/engine.mjs';
import {fitDuration,splitCaptions} from '../dist/cinema.mjs';
import {narrate} from './voice.mjs';

export const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function bodyOf(request,limit){
  if(!request.body)return {};
  const chunks=[];let size=0;
  for await(const b of request.body){size+=b.length;if(size>limit)throw Error('Petición demasiado grande.');chunks.push(b);}
  const value=JSON.parse(Buffer.concat(chunks).toString()||'{}');
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Se esperaba un objeto JSON.');
  return value;
}
export async function voiceProject(project,key){
  for(const scene of project.scenes){
    if(!scene.narration.trim()||scene.voice)continue;
    const media=await narrate(scene.narration,key);
    fitDuration(scene,media.duration);scene.voice=media.voice;scene.captions=media.captions;
  }
}
export async function cinemaRoute({parts,request,env,admin,readable,row,queue,catalog,generate,save}){
  const [,projectId,route,jobId,file]=parts;
  if(!row||!readable)return json({error:'Proyecto desconocido.'},404);
  const project=JSON.parse(row.document);
  const base='/api/v1/projects/'+projectId+'/renders/';
  if(request.method==='GET'&&route==='renders'&&jobId&&(!file||file==='video.mp4')){
    const job=await queue.get(jobId);
    if(job?.projectId!==projectId)return json({error:'Exportación desconocida.'},404);
    if(file){
      if(job.status!=='ready')return json({error:'El vídeo aún no está disponible.'},409);
      return new Response(Readable.toWeb(createReadStream(join(queue.directory,job.id+'.mp4'))),{headers:{'Content-Type':'video/mp4','Content-Disposition':'attachment; filename="fauna.mp4"','Cache-Control':'private, no-store'}});
    }
    return json({...job,...(job.status==='ready'?{downloadUrl:base+job.id+'/video.mp4'}:{})});
  }
  if(request.method!=='POST'||jobId||!['renders','revisions'].includes(route))return json({error:'Ruta desconocida.'},404);
  if(!admin)return json({error:'Se requiere el token de integración.'},401);
  try{
    const payload=await bodyOf(request,32*1024*1024);
    if(route==='renders'){
      const version=payload.project?validateProject(payload.project,catalog):project;
      const job=await queue.create(projectId,version,async snapshot=>{
        if(payload.voice===true)await voiceProject(snapshot,env.OPENAI_API_KEY);
        if(payload.captions===true)for(const s of snapshot.scenes)s.captions??=splitCaptions(s.narration,s.duration);
      });
      return json({...job,statusUrl:base+job.id},202);
    }
    const i=project.scenes.findIndex(s=>s.sceneId===payload.sceneId);
    if(i<0||typeof payload.instruction!=='string'||!payload.instruction.trim()||payload.instruction.length>2000)return json({error:'Indica sceneId e instruction.'},400);
    const old=project.scenes[i];
    if(payload.actorId&&!old.animals.some(a=>a.actorId===payload.actorId))return json({error:'Figura desconocida.'},400);
    const {voice,...visual}=old;
    const script='Modifica exclusivamente esta toma. Devuelve exactamente una escena con los mismos identificadores y duración. '+JSON.stringify(visual)+'\nCambio: '+(payload.actorId?'Modifica solo '+payload.actorId+'. ':'')+payload.instruction;
    const res=await generate(new Request(new URL('/api/generate',request.url),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({script})}));
    const data=await res.json();if(!res.ok)return json(data,res.status);
    if(data.project?.scenes?.length!==1)throw Error('La revisión debe contener una toma.');
    project.scenes[i]={...old,...data.project.scenes[0],duration:old.duration,sceneId:old.sceneId};
    if(payload.actorId){
      const actor=project.scenes[i].animals.find(a=>a.actorId===payload.actorId);
      if(!actor)throw Error('La propuesta perdió la identidad de la figura.');
      project.scenes[i]={...old,animals:old.animals.map(a=>a.actorId===payload.actorId?actor:a)};
    }
    if(project.scenes[i].narration!==old.narration){
      delete project.scenes[i].voice;project.scenes[i].captions=splitCaptions(project.scenes[i].narration,old.duration);
    }
    return save(validateProject(project,catalog));
  }catch(e){return json({error:e.message},422);}
}
