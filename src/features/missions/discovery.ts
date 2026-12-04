import type {Mission,Instrument} from './mission'
import type {Finding,Step} from './execution'
export type Review='candidate'|'interesting'|'dismissed'
export function discoveryKey(instrument:Instrument,label:string){return JSON.stringify([instrument,label])}
export function evidence(m:Mission,f:Finding){const ids=[...new Set(f.ids)];const byId=new Map(m.scope.map(e=>[e.id,e]));return {entries:ids.flatMap(id=>{const e=byId.get(id);return e?[e]:[]}),missing:ids.filter(id=>!byId.has(id))}}
export function discoveries(steps:readonly Step[]){return steps.flatMap(s=>s.findings.map(f=>({key:discoveryKey(s.instrument,f.label),instrument:s.instrument,finding:f})))}
