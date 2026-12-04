import type {Mission,Instrument} from './mission'
export type Finding={label:string;ids:string[];detail:string}
export type Step={instrument:Instrument;findings:Finding[]}
export type Run={status:'running'|'paused'|'completed'|'failed'|'cancelled';steps:Step[];error?:string}
export function executeInstrument(m:Mission,instrument:Instrument):Step{
 const groups=new Map<string,Set<string>>()
 const add=(key:string,id:string)=>{if(!key)return;const ids=groups.get(key)??new Set<string>();ids.add(id);groups.set(key,ids)}
 if(instrument==='source')return {instrument,findings:m.scope.map(e=>({label:e.name,ids:[e.id],detail:`${e.file}:${e.start}-${e.end}`}))}
 for(const e of m.scope){if(instrument==='fingerprints')add(e.fingerprint,e.id);else for(const t of e.tokens)add(t,e.id)}
 return {instrument,findings:[...groups].filter(([,ids])=>ids.size>1).sort((a,b)=>b[1].size-a[1].size||a[0].localeCompare(b[0])).map(([label,ids])=>({label,ids:[...ids],detail:`${ids.size} declaraciones · coincidencia léxica`}))}
}
export function advance(m:Mission,r:Run):Run{if(r.status!=='running')return r;const instrument=m.instruments[r.steps.length];if(!instrument)return {...r,status:'completed'};try{const steps=[...r.steps,executeInstrument(m,instrument)];return {steps,status:steps.length===m.instruments.length?'completed':'running'}}catch(e){return {...r,status:'failed',error:String(e)}}}
