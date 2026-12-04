import {useRef,useState,useEffect} from 'react'
import type {PointerEvent} from 'react'
import {distances,fixtureEdges,detachImpact} from './dependencies'
import type {Entity} from '../../design/grammar'
export function Tension({hypotheses,lemma,goal,onCommit,onDetach}:{hypotheses:Entity[];lemma:Entity;goal:Entity;onCommit:(id:string,uses:number)=>void;onDetach:(id:string,affected:number)=>void}){
 const [active,setActive]=useState<string|null>(null),[offset,setOffset]=useState(0)
 const [detached,setDetached]=useState<string|null>(null)
 const drag=useRef<{id:string;x:number;time:number;distance:number;pointer:number}|null>(null)
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const root=useRef<SVGSVGElement>(null)
 function clear(){if(timer.current!==null)clearTimeout(timer.current);timer.current=null;drag.current=null;setActive(null);setOffset(0)}
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current)},[])
 function start(e:PointerEvent<SVGGElement>,id:string){if(e.button!==0||drag.current||detached)return;e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);drag.current={id,x:e.clientX,time:performance.now(),distance:0,pointer:e.pointerId};timer.current=setTimeout(()=>setActive(id),300)}
 function move(e:PointerEvent<SVGGElement>){const d=drag.current;if(!d||d.pointer!==e.pointerId||performance.now()-d.time<300)return;const scale=300/(root.current?.getBoundingClientRect().width||300);d.distance=Math.max(-125,Math.min(125,(e.clientX-d.x)*scale));setOffset(d.distance)}
 const duplicate=hypotheses.length===1&&lemma.text==='add_le_add'
 const edges=fixtureEdges(hypotheses.map(h=>h.id),lemma.id,goal.id,duplicate)
 const field=detached?detachImpact(edges,detached):active?distances(edges,active):new Map<string,number>()
 const detach=(id:string)=>{setDetached(id);onDetach(id,detachImpact(edges,id).size-1);clear()}
 const uses=edges.filter(e=>e.from===active).length
 const [depth,setDepth]=useState<'direct'|'all'>('all')
 const lit=(id:string)=>field.has(id)&&(depth==='all'||field.get(id)===1)
 const cls=(id:string)=>'tension-node '+(detached&&field.has(id)?'affected':lit(id)?field.get(id)===1?'lit':'transitive':'')
 const useCount=(id:string)=>edges.filter(e=>e.from===id).length
 return <div className="tension"><small>Mantén pulsada una hipótesis y tira lateralmente. Supera el umbral de 95 unidades para desprender.</small><div className="fragment-modes"><button aria-pressed={depth==='direct'} onClick={()=>setDepth('direct')}>Directas</button><button aria-pressed={depth==='all'} onClick={()=>setDepth('all')}>Campo completo</button></div><svg ref={root} viewBox="0 0 300 255" aria-label="Exploración de dependencias directas y transitivas">
 {hypotheses.map((h,i)=>{const x=hypotheses.length===1?150:80+i*140;const a=active===h.id;const removed=detached===h.id;const px=x+(a?offset:0);return <g key={h.id}>{edges.filter(e=>e.from===h.id).map((edge,j)=>{const ux=duplicate?120+j*60:x;return <g key={edge.to}><path d={`M${px} 48 Q${px} 68 ${ux} 83`} className={'tension-edge '+(removed?'affected':lit(edge.to)?'lit':'')} fill="none"/><circle cx={ux} cy="93" r="10" className={cls(edge.to)}/><text x={ux} y="97" textAnchor="middle">{h.text.split(' : ')[0]}</text><path d={`M${ux} 103 L150 145`} className={'tension-edge '+(lit(lemma.id)&&a?'transitive':'')} fill="none"/></g>})}<g role="button" tabIndex={0} aria-label={'Tensar '+h.text} className="tension-handle" onPointerDown={e=>start(e,h.id)} onPointerMove={move} onPointerUp={()=>{const d=drag.current;if(d?.id===h.id&&Math.abs(d.distance)>=95){detach(h.id);return}if(d?.id===h.id&&Math.abs(d.distance)>5)onCommit(h.id,useCount(h.id));clear()}} onPointerCancel={clear} onLostPointerCapture={clear} onKeyDown={e=>{if(e.key==='Delete'&&!detached){e.preventDefault();detach(h.id);return}if(!detached&&(e.key===' '||e.key==='Enter')){e.preventDefault();setActive(h.id);setOffset(35)}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){onCommit(h.id,useCount(h.id));clear()}}} onBlur={clear}><rect x={px-63} y="16" width="126" height="32" rx="16" className={removed?'tension-node affected':a?'tension-node lit':'tension-node'}/><text x={px} y="36" textAnchor="middle">{h.text}</text></g></g>})}
 <rect x="65" y="145" width="170" height="34" rx="4" className={cls(lemma.id)}/><text x="150" y="166" textAnchor="middle">{lemma.text}</text><path d="M150 179 V208" className={'tension-edge '+(lit(goal.id)?'transitive':'')}/><rect x="40" y="208" width="220" height="30" rx="4" className={cls(goal.id)}/><text x="150" y="227" textAnchor="middle">{goal.text}</text></svg><small aria-live="polite">{detached?`Experimento sin ${hypotheses.find(h=>h.id===detached)?.text} · ${field.size-1} nodos alcanzados · sin verificar`:Math.abs(offset)>=95?'Suelta para desprender':active?`${uses} uso(s) directo(s) · ${Math.max(0,field.size-1-uses)} nodos transitivos`:'En reposo · dependencias de referencia, no verificadas'}</small>{detached&&<div className="fragment-modes"><button onClick={()=>setDetached(null)}>Restaurar hipótesis</button></div>}</div>
}
