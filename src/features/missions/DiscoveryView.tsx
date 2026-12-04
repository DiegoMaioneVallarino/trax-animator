import {researchPackage,sourceExcerpt} from '../export/package'
import {downloadText} from '../export/download'
import type {Run} from './execution'
import {useEffect,useState} from 'react'
import type {Mission} from './mission'
import {instrumentLabels} from './mission'
import type {Step} from './execution'
import {discoveries,evidence} from './discovery'
import type {Review} from './discovery'
export function Discovery({mission,steps,onTrace,run,onEvidence}:{mission:Mission;steps:Step[];run:Run;onTrace:(s:string)=>void;onEvidence:(record:import("../value/value").EvidenceRecord)=>void}){
 const [selected,S]=useState(''),[source,E]=useState(''),[reviews,R]=useState<Record<string,Review>>({}),[page,P]=useState(0)
 useEffect(()=>{onEvidence({mission,steps,reviews})},[mission,steps,reviews,onEvidence])
 const all=discoveries(steps),active=all.find(d=>d.key===selected)??all[0];if(!active)return null
 const ev=evidence(mission,active.finding),entry=ev.entries.find(e=>e.id===source)??ev.entries[0];const current=reviews[active.key]??'candidate';const safePage=Math.min(page,Math.max(0,Math.ceil(all.length/30)-1))
 return <section className="discovery-inspector"><button onClick={()=>downloadText("research-package.json",researchPackage(mission,run,reviews,[],new Date().toISOString()),"application/json")}>Exportar investigación JSON</button><label>DISCOVERY INSPECTOR · {all.length} resultados</label><div className="discovery-layout"><div className="discovery-list">{all.slice(safePage*30,safePage*30+30).map(d=><button key={d.key} aria-pressed={active.key===d.key} onClick={()=>{S(d.key);E('')}}><strong>{d.finding.label}</strong><small>{instrumentLabels[d.instrument]} · {d.finding.ids.length} fuentes · {reviews[d.key]??'candidate'}</small></button>)}<div className="execution-actions"><button disabled={!safePage} onClick={()=>P(safePage-1)}>Anterior</button><small>{safePage+1}/{Math.ceil(all.length/30)}</small><button disabled={(safePage+1)*30>=all.length} onClick={()=>P(safePage+1)}>Siguiente</button></div></div><div className="discovery-detail"><h3>{active.finding.label}</h3><small>{instrumentLabels[active.instrument]} · {active.finding.detail}</small><p>Sin verificación formal · {ev.entries.length} evidencias recuperadas</p><div className="execution-actions">{(['candidate','interesting','dismissed'] as const).map(r=><button key={r} aria-pressed={current===r} onClick={()=>{R(old=>({...old,[active.key]:r}));onTrace(`Revisión ${mission.id} · ${active.key} · ${r}`)}}>{({candidate:'Candidato',interesting:'Interesante',dismissed:'Descartar'})[r]}</button>)}</div><label>EVIDENCIAS ORIGINALES</label><div className="discovery-sources">{ev.entries.map(e=><button key={e.id} aria-pressed={entry?.id===e.id} onClick={()=>E(e.id)}>{e.name}<small>{e.file}:{e.start}–{e.end}</small></button>)}</div>{ev.missing.length>0&&<p>{ev.missing.length} referencias no recuperadas.</p>}{entry&&<><pre>{entry.code.join('\n')}</pre><button onClick={()=>downloadText("source-excerpt.lean",sourceExcerpt(entry.code))}>Exportar fragmento Lean</button></>}<small>La revisión humana indica interés, no validez matemática.</small></div></div></section>
}
