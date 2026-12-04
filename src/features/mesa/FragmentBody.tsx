import {Fold} from './FoldView'
import {useState} from 'react'
import {Fit} from './FitView'
import {Branches} from './BranchesView'
import {Tension} from './Tension'
import {Sweep} from './Sweep'
import {Glyph} from '../../design/GrammarView'
import {entities} from '../../design/grammar'
import type {Entity} from '../../design/grammar'
export type Fragment = {id:string;name:string;formula:string;code:string[];desc:string}
export function FragmentBody({fragment:f,selected,onSelect,onSweep,onTension,onDetach}:{fragment:Fragment;selected:string|null;onSelect:(e:Entity)=>void;onSweep:(n:number)=>void;onTension:(id:string,uses:number)=>void;onDetach:(id:string,affected:number)=>void}){
 const [mode,setMode]=useState<'compact'|'source'|'structure'|'sweep'|'tension'|'branches'|'fit'|'fold'>('source')
 const [pending,setPending]=useState<string|null>(null)
 const [hover,setHover]=useState<string|null>(null)
 const es=entities[f.id]??[]; const hypotheses=es.filter(e=>e.kind==='hypothesis');const lemma=es.find(e=>e.kind==='lemma')!;const goal=es.find(e=>e.kind==='goal')!
 const glyph=(e:Entity)=><span key={e.id} onMouseEnter={()=>setHover(e.id)} onMouseLeave={()=>setHover(null)} onFocus={()=>setHover(e.id)} onBlur={()=>setHover(null)}><Glyph key={e.id} entity={e} selected={selected===e.id||hover===e.id} onSelect={()=>onSelect(e)}/></span>
 function sourceLine(line:string,j:number){
  const tokens=line.split(/(\b(?:add_le_add_right|add_le_add|hx|hy|h)\b)/g)
  return <div key={j}><em>{j+1}</em>{tokens.map((token,k)=>{const e=es.find(e=>e.kind==='lemma'?e.text===token:e.kind==='hypothesis'&&e.text.split(' : ')[0]===token);return e?<button key={k} className={'source-token '+(selected===e.id||hover===e.id?'linked':'')} onMouseEnter={()=>setHover(e.id)} onMouseLeave={()=>setHover(null)} onFocus={()=>setHover(e.id)} onBlur={()=>setHover(null)} onClick={()=>onSelect(e)}>{token}</button>:<span key={k}>{token}</span>})}</div>
 }
 if(!es.length)return <><div className="formula">{f.name}</div><pre>{f.code.map((line,i)=><div key={i}><em>{i+1}</em>{line}</div>)}</pre><div className="status">Segmento importado · sin elaborar</div></>
 const structure=<div className="proof-structure"><label>CONTEXTO Γ</label><div className="proof-row">{hypotheses.map(glyph)}</div><div className="proof-connector" aria-hidden="true">↓</div><label>APLICACIÓN · {f.id==='01'?'h, h':f.id==='02'?'h, y':'hx, hy'}</label><div className="proof-row">{glyph(lemma)}</div><div className="proof-connector" aria-hidden="true">↓</div><label>CONCLUSIÓN P</label><div className="proof-row">{glyph(goal)}</div><small>Esquema manual · no elaborado por Lean</small></div>
 const source=<pre>{f.code.map(sourceLine)}</pre>
 return <><div className="formula">{f.formula}</div><div className="fragment-modes" aria-label="Representación del fragmento">{(['compact','source','structure','sweep','tension','branches','fit','fold'] as const).map((m,i)=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{['Compacta','Código','Estructura','Barrer','Tensar','Bifurcar','Encajar','Plegar'][i]}</button>)}</div>{mode==='tension'&&<Tension hypotheses={hypotheses} lemma={lemma} goal={goal} onCommit={onTension} onDetach={(id,n)=>{setPending(id);onDetach(id,n)}}/>} {mode==='branches'&&<Branches fragment={f} hypotheses={hypotheses} lemma={lemma} goal={goal} pending={pending} onFork={id=>onTension('Rama '+id,0)}/>} {mode==='fit'&&<Fit goal={goal} hypotheses={hypotheses} onCommit={onTension}/>} {mode==='fold'&&<Fold hypotheses={hypotheses} lemma={lemma} goal={goal} onCommit={onTension}/>} {mode==='source'&&source}{mode==='structure'&&structure}{mode==='sweep'&&<Sweep source={source} layer={structure} onCommit={onSweep}/>}{(mode==='compact'||mode==='source')&&<div className="entity-strip">{(mode==='compact'?[goal]:es).map(glyph)}</div>}<div className="status"><i/> Sin verificar · fixture</div></>
}
