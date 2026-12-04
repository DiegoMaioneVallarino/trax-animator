import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, writeFile, readFile, rm, rename, open} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {durationOf, renderProjectFrame} from '../dist/engine.mjs';
import {mixScene,rate} from '../dist/cinema.mjs';
function ffmpeg(args){
  return new Promise((resolve,reject)=>{
    const proc=spawn(process.env.FAUNA_FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{windowsHide:true,stdio:['ignore','ignore','pipe']});
    let detail='';
    proc.stderr.on('data',b=>{detail=(detail+b).slice(-1400);});
    proc.on('error',e=>reject(Error('No se pudo iniciar FFmpeg: '+e.message)));
    proc.on('close',code=>code===0?resolve():reject(Error('FFmpeg: '+detail)));
  });
}
export async function renderMp4(project,catalog,output,progress=()=>{}){
  const temp=await mkdtemp(join(tmpdir(),'fauna-cine-'));
  const fps=24, frames=Math.ceil(durationOf(project)*fps-1e-8),chunks=[];
  try{
    for(let start=0;start<frames;start+=fps*2){
      const count=Math.min(fps*2,frames-start);
      for(let i=0;i<count;i++){
        const art=renderProjectFrame(project,(start+i)/fps,catalog);
        await writeFile(join(temp,'frame-'+String(i).padStart(3,'0')+'.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">'+art+'</svg>');
      }
      const name='part-'+chunks.length+'.mp4';chunks.push(name);
      await ffmpeg(['-framerate',String(fps),'-f','image2','-c:v','librsvg','-i',join(temp,'frame-%03d.svg'),'-frames:v',String(count),'-c:v','libx264','-threads','2','-preset','veryfast','-pix_fmt','yuv420p',join(temp,name)]);
      progress((start+count)/frames*.94);
    }
    const pcm=join(temp,'mix.pcm'),audio=await open(pcm,'w');
    try{
      for(const s of project.scenes){
        const samples=mixScene(s),bytes=Buffer.alloc(samples.length*2);
        for(let i=0;i<samples.length;i++)bytes.writeInt16LE(Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),2*i);
        await audio.writeFile(bytes);
      }
    }finally{await audio.close();}
    await writeFile(join(temp,'parts.txt'),chunks.map(p=>"file '"+p+"'").join('\n'));
    await ffmpeg(['-f','concat','-safe','1','-i',join(temp,'parts.txt'),'-f','s16le','-ar',String(rate),'-ac','1','-i',pcm,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-movflags','+faststart',output]);
  }finally{await rm(temp,{recursive:true,force:true});}
}

export function renderQueue(root,catalog){
  let tail=Promise.resolve();
  const live=new Map();
  const directory=join(root,'renders');
  async function persist(job){
    const path=join(directory,job.id+'.json');await writeFile(path+'.tmp',JSON.stringify(job));await rename(path+'.tmp',path);
  }
  return {
    async create(projectId,project,prepare){
      await mkdir(directory,{recursive:true});
      const job={id:randomUUID(),projectId,status:'queued',progress:0};
      await persist(job);live.set(job.id,job);
      tail=tail.then(async()=>{
        job.status='rendering';
        try{if(prepare)await prepare(project);await renderMp4(project,catalog,join(directory,job.id+'.mp4'),p=>{job.progress=p;});job.status='ready';job.progress=1;}
        catch(e){job.status='failed';job.error=e.message;}
        finally{await persist(job);live.delete(job.id);}
      }).catch(()=>{live.delete(job.id);});
      return {...job};
    },
    async get(id){
      if(live.has(id))return {...live.get(id)};
      try{
        const job=JSON.parse(await readFile(join(directory,id+'.json'),'utf8'));
        if(['rendering','queued'].includes(job.status)){job.status='failed';job.error='El proceso se interrumpió. Solicita otra exportación.';}
        return job;
      }catch{return null;}
    },directory
  };
}
