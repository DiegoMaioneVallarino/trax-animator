import {useState} from 'react'
import {generalize} from './unification'
export function Unification({left,right}:{left:string;right:string}){
 const [side,setSide]=useState<'left'|'right'>('left');const r=generalize(left,right);if(!r)return null;
 return <section className="observation-panel"><label>GENERALIZACIÓN ESTRUCTURAL · CANDIDATA</label><strong>{r.pattern}</strong><div className="observation-tabs"><button className="outline" aria-pressed={side==='left'} onClick={()=>setSide('left')}>Origen A</button><button className="outline" aria-pressed={side==='right'} onClick={()=>setSide('right')}>Origen B</button></div><div className="alignment-bindings">{r.slots.map(p=><span key={p.id}>{p.id} → {p[side]}</span>)}</div><small>Igualdades sintácticas del origen: {(side==='left'?r.leftEqualities:r.rightEqualities).join(' · ')||'ninguna adicional'}</small><small>Generalización de expresiones, no de demostraciones. Sin verificación formal.</small></section>
}
