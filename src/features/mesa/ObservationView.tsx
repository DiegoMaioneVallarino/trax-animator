import {useState} from 'react'
import type {StructuralEntity} from './alignment'
import {observe,compareObservations,instruments,type Instrument} from './observation'
const labels:Record<Instrument,string>={entities:'Entidades',operations:'Operaciones',variables:'Variables',dependencies:'Dependencias'}
export function ObservationPanel({left,right}:{left:StructuralEntity[];right:StructuralEntity[]}){
 const [mode,setMode]=useState<Instrument>('operations');const [selected,setSelected]=useState<string|null>(null)
 const a=observe(left,mode),b=observe(right,mode),matches=compareObservations(a,b)
 return <section className="observation-panel"><label>INSTRUMENTOS DE OBSERVACIÓN</label><div className="observation-tabs">{instruments.map(i=><button key={i} className="outline" aria-pressed={mode===i} onClick={()=>{setMode(i);setSelected(null)}}>{labels[i]}</button>)}</div><small>{matches.length} coincidencias de proyección · no equivalencias</small><div className="observation-columns">{[a,b].map((rows,side)=><div key={side}>{rows.map(r=>{const match=matches.find(m=>(side?m.b:m.a).id===r.id);const key=match?match.a.id+'|'+match.b.id:`${side}:${r.id}`;return <button key={r.id} className={`observation-item ${selected===key?'active':''}`} onClick={()=>setSelected(key)}><strong>{r.signature}</strong><small>{r.label}</small><small>{r.sourceIds.join(' · ')}</small></button>})}</div>)}</div><small>{mode==='dependencies'?'Grafo de referencia, no extraído de Lean.':'Proyección esquemática; conserva referencias al original.'}</small></section>
}
