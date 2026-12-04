import {useState} from 'react'
import type {Entity} from '../../design/grammar'
import {fixtureEdges} from './dependencies'
import {foldGraph} from './fold'
export function Fold({hypotheses,lemma,goal,onCommit}:{hypotheses:Entity[];lemma:Entity;goal:Entity;onCommit:(id:string,n:number)=>void}){
 const edges=fixtureEdges(hypotheses.map(h=>h.id),lemma.id,goal.id,hypotheses.length===1&&lemma.text==='add_le_add');
 const nodes=[...new Set(edges.flatMap(e=>[e.from,e.to]))];const [selected,setSelected]=useState<string[]>([]);const [folded,setFolded]=useState(false);
 const fold=folded?foldGraph(nodes,edges,selected,'fold'):null;const labels=new Map([...hypotheses,lemma,goal].map(e=>[e.id,e.text]));const label=(id:string)=>labels.get(id)??(id==='fold'?'Abstracción candidata':`Uso ${Number(id.split(':').pop())+1}`);
 return <div className="fold-lab"><small>Selecciona componentes para plegar · proyección reversible</small><div className="fold-nodes">{(fold?.nodes??nodes).map(id=><button key={id} aria-pressed={id==='fold'||selected.includes(id)} disabled={folded&&id!=='fold'} onClick={()=>{if(id==='fold'){setFolded(false);return}setSelected(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id])}}>{label(id)}{id==='fold'&&` · ${selected.length} componentes`}</button>)}</div><div className="fold-edges">{(fold?.edges??edges).map(e=><div key={e.from+'>'+e.to}>{label(e.from)} → {label(e.to)}</div>)}</div>{fold&&<small>{fold.incoming.length} entradas · {fold.outgoing.length} salidas · {fold.internal.length} conexiones internas</small>}<button disabled={!folded&&selected.length<2} onClick={()=>{if(!folded)onCommit('Plegar',selected.length);setFolded(!folded)}}>{folded?'Desplegar':'Plegar selección'}</button></div>
}
