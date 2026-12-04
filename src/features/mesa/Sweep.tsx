import {useRef,useState} from 'react'
import type {ReactNode,PointerEvent} from 'react'
export function Sweep({source,layer,onCommit}:{source:ReactNode;layer:ReactNode;onCommit:(n:number)=>void}){
 const [split,setSplit]=useState(50);const current=useRef(50);const root=useRef<HTMLDivElement>(null);const start=useRef<number|null>(null)
 function update(n:number){current.current=Math.max(0,Math.min(100,n));setSplit(current.current)}
 function move(e:PointerEvent<HTMLDivElement>){const r=root.current?.getBoundingClientRect();if(r&&r.width)update(Math.round((e.clientX-r.left)/r.width*100))}
 return <div className="sweep"><div className="sweep-labels"><span>Código</span><span>Estructura</span></div><div className="sweep-stage" ref={root}>
 <div className="sweep-plane" style={{clipPath:`inset(0 ${100-split}% 0 0)`}}>{source}</div>
 <div className="sweep-plane sweep-overlay" style={{clipPath:`inset(0 0 0 ${split}%)`}}>{layer}</div>
 <div className="sweep-divider" style={{left:`${split}%`}} role="slider" tabIndex={0} aria-label="Divisor código y estructura" aria-valuemin={0} aria-valuemax={100} aria-valuenow={split} onPointerDown={e=>{e.stopPropagation();start.current=current.current;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(start.current!==null)move(e)}} onPointerUp={e=>{if(start.current!==null){move(e);if(start.current!==current.current)onCommit(current.current);start.current=null}}} onPointerCancel={()=>{if(start.current!==null)update(start.current);start.current=null}} onLostPointerCapture={()=>{if(start.current!==null)update(start.current);start.current=null}} onKeyDown={e=>{const n=e.key==='ArrowLeft'?split-5:e.key==='ArrowRight'?split+5:e.key==='Home'?0:e.key==='End'?100:null;if(n!==null){e.preventDefault();update(n);onCommit(current.current)}}}><span>⋮</span></div>
 </div><div className="sweep-labels"><span>{split}% fuente</span><span>{100-split}% estructura</span></div></div>
}
