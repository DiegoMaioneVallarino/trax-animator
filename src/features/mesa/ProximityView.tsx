import {Unification} from './UnificationView'
import {ObservationPanel} from './ObservationView'
import {entities} from '../../design/grammar'
import {alignEntities} from './alignment'
import type {Pair} from './proximity'
export function Proximity({pair,onCompare}:{pair:Pair;onCompare:()=>void}){
 const result=alignEntities(entities[pair.a]??[],entities[pair.b]??[])
 return <div className="proximity-panel alignment-panel"><label>ALINEACIÓN ESTRUCTURAL · {pair.a} ↔ {pair.b}</label><div className="proximity-meter"><i style={{width:`${pair.strength*100}%`}}/></div><small>{result.matches.length} correspondencias candidatas</small>{result.matches.map(({a,b,mode})=><div key={a.id+b.id} className="proximity-match"><span>{a.text}</span><span title={mode==='renamed'?'Renombramiento esquemático':'Coincidencia literal'}>{mode==='renamed'?'≈':'↔'}</span><span>{b.text}</span></div>)}{result.bindings.length>0&&<div className="alignment-bindings">{result.bindings.map(v=><span key={v.left}>{v.left} → {v.right}</span>)}</div>}{(result.leftOnly.length+result.rightOnly.length)>0&&<div className="alignment-unmatched"><small>Sin correspondencia</small><div>{result.leftOnly.map(a=><p key={a.id}>← {a.text}</p>)}{result.rightOnly.map(b=><p key={b.id}>→ {b.text}</p>)}</div></div>}<small>Patrones esquemáticos de referencia · sin tipos ni equivalencia formal</small><ObservationPanel left={entities[pair.a]??[]} right={entities[pair.b]??[]}/><Unification key={pair.a+pair.b} left={entities[pair.a]?.find(e=>e.kind==='goal')?.text??''} right={entities[pair.b]?.find(e=>e.kind==='goal')?.text??''}/><button className="outline" onClick={onCompare}>Alinear fichas</button></div>
}
