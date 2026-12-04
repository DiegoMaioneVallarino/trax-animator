import { renderQueue } from './render.mjs';
import { cinemaRoute, voiceProject } from './cinema-api.mjs';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { validateProject } from '../dist/engine.mjs';

const reply = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const digest = text => createHash('sha256').update(text).digest();
const same = (a,b) => Boolean(a && b && timingSafeEqual(digest(a),digest(b)));

export function projectService(directory,catalog) {
  const queue=renderQueue(directory,catalog);
  let db;
  const pending = new Map();
  function database(){
    if(!db){
      mkdirSync(directory,{recursive:true});
      db=new DatabaseSync(join(directory,'projects.sqlite'));
      db.exec('CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, read_token TEXT NOT NULL, idem TEXT UNIQUE, fingerprint TEXT NOT NULL, document TEXT NOT NULL)');
    }
    return db;
  }
  function result(row,origin,status){
    const link=new URL('/',origin);
    link.hash=new URLSearchParams({project:row.id,read:row.read_token});
    return reply({projectId:row.id,editorUrl:link.href,project:JSON.parse(row.document)},status);
  }
  async function handle(req,env,generate){
    const url=new URL(req.url),token=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
    const admin=same(token,env.FAUNA_API_TOKEN);
    const route=url.pathname.match(/^\/api\/v1\/projects\/([a-f0-9-]{36})\/(renders|revisions)(?:\/([a-f0-9-]{36})(?:\/(video\.mp4))?)?$/);
    if(route){
      const row=database().prepare('SELECT * FROM projects WHERE id=?').get(route[1]);
      const save=project=>{
        const id=randomUUID();
        database().prepare('INSERT INTO projects VALUES(?,?,?,?,?)').run(id,randomBytes(24).toString('hex'),randomUUID(),'revision',JSON.stringify(project));
        return result(database().prepare('SELECT * FROM projects WHERE id=?').get(id),url.origin,201);
      };
      return cinemaRoute({parts:route,request:req,env,admin,readable:admin||same(token,row?.read_token),row,queue,catalog,generate,save});
    }
    if(req.method==='GET'){
      const id=url.pathname.match(/^\/api\/v1\/projects\/([a-f0-9-]{36})$/)?.[1];
      if(!id)return reply({error:'Proyecto desconocido.'},404);
      const row=database().prepare('SELECT * FROM projects WHERE id=?').get(id);
      if(!row||(!admin&&!same(token,row.read_token)))return reply({error:'Proyecto desconocido.'},404);
      return result(row,url.origin,200);
    }
    if(req.method!=='POST'||url.pathname!=='/api/v1/projects')return reply({error:'Ruta desconocida.'},404);
    if(!env.FAUNA_API_TOKEN)return reply({error:'Configura FAUNA_API_TOKEN en el servidor.'},503);
    if(!admin)return reply({error:'Token de integración inválido.'},401);
    let payload;
    try{
      const chunks=[];let size=0;
      for await(const chunk of req.body){size+=chunk.length;if(size>32*1024*1024)return reply({error:'Petición demasiado grande.'},413);chunks.push(chunk);}
      payload=JSON.parse(Buffer.concat(chunks).toString());
    }catch{return reply({error:'JSON inválido.'},400);}
    const narration=payload?.narration;
    if(!payload?.project && (typeof narration!=='string'||!narration.trim()||narration.length>12000))return reply({error:'La narración admite entre 1 y 12000 caracteres.'},400);
    const idem=req.headers.get('idempotency-key')??randomUUID();
    if(!/^[\w.-]{1,128}$/.test(idem))return reply({error:'Idempotency-Key inválida.'},400);
    const fingerprint=digest(payload.project?JSON.stringify([payload.project,payload.voice===true]):payload.voice===true?'voice:'+JSON.stringify(narration):narration).toString('hex');
    const conflict=()=>reply({error:'Esta clave pertenece a otra narración.'},409);
    const lookup=()=>database().prepare('SELECT * FROM projects WHERE idem=?').get(idem);
    const previous=lookup();
    if(previous)return previous.fingerprint===fingerprint?result(previous,url.origin,200):conflict();
    const running=pending.get(idem);
    if(running){
      if(running.fingerprint!==fingerprint)return conflict();
      const r=await running.promise;
      return new Response(r.clone().body,{status:r.status===201?200:r.status,headers:r.headers});
    }
    const promise=(async()=>{
      let document=payload.project;
      if(!document){
        const generated=await generate(new Request(new URL('/api/generate',url),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({script:narration})}));
        const data=await generated.json();
        if(!generated.ok)return reply({error:data.error},generated.status);
        document=data.project;
      }
      let project;
      try{project=validateProject(document,catalog);if(payload.voice===true)await voiceProject(project,env.OPENAI_API_KEY);}catch(e){return reply({error:e.message},422);}
      const written=database().prepare('INSERT INTO projects VALUES(?,?,?,?,?) ON CONFLICT(idem) DO NOTHING').run(randomUUID(),randomBytes(24).toString('hex'),idem,fingerprint,JSON.stringify(project));
      const row=lookup();
      return row.fingerprint===fingerprint?result(row,url.origin,written.changes?201:200):conflict();
    })();
    pending.set(idem,{fingerprint,promise});
    try{return (await promise).clone();}finally{pending.delete(idem);}
  };
  handle.close=()=>{ db?.close(); db=undefined; };
  return handle;
}
