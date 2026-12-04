import type {StructuralEntity} from './alignment'
import {fixtureEdges} from './dependencies'
export const instruments=['entities','operations','variables','dependencies'] as const
export type Instrument=typeof instruments[number]
export type Observation={id:string;sourceIds:string[];label:string;signature:string}
export function observe(items:readonly StructuralEntity[],instrument:Instrument):Observation[]{
 if(instrument==='dependencies'){
 const hs=items.filter(e=>e.kind==='hypothesis'),l=items.find(e=>e.kind==='lemma'),g=items.find(e=>e.kind==='goal');if(!l||!g)return []
 const edges=fixtureEdges(hs.map(h=>h.id),l.id,g.id,hs.length===1&&l.text==='add_le_add');return edges.map((e,i)=>({id:`edge-${i}`,sourceIds:[e.from.split(':use:')[0],e.to.split(':use:')[0]],label:`${e.from} → ${e.to}`,signature:`${e.from.includes(':use:')?'uso':items.find(x=>x.id===e.from)?.kind} → ${e.to.includes(':use:')?'uso':items.find(x=>x.id===e.to)?.kind}`}))
 }
 return items.flatMap(e=>{
 if(instrument==='entities')return [{id:e.id,sourceIds:[e.id],label:e.text,signature:e.kind}]
 if(e.kind==='lemma')return instrument==='operations'?[{id:e.id,sourceIds:[e.id],label:e.text,signature:e.text}]:[]
 const s=e.text.replace(/^\w+\s*:\s*/,'').replace(/\s/g,'');const tokens:string[]=s.match(/[A-Za-z_][A-Za-z_0-9]*|\d+|≤|\+|\(|\)/g)??[];if(tokens.join('')!==s||!tokens.includes('≤'))return []
 const names=new Map<string,string>();const signature=tokens.map(t=>{if(/^[A-Za-z_]/.test(t)){if(!names.has(t))names.set(t,`v${names.size+1}`);return instrument==='operations'?'□':names.get(t)!}return t}).join(' ')
 return [{id:e.id,sourceIds:[e.id],label:e.text,signature}]
 })
}
export function compareObservations(a:Observation[],b:Observation[]){const used=new Set<string>();return a.flatMap(x=>{const y=b.find(y=>!used.has(y.id)&&y.signature===x.signature);if(!y)return [];used.add(y.id);return [{a:x,b:y}]})}
