export type StructuralEntity = {id:string;kind:string;text:string}
export type Binding = {left:string;right:string}
export type Match<T> = {a:T;b:T;bindings:Binding[];mode:'literal'|'renamed'}
// Restricted expression grammar: identifiers, numerals, addition and order.
// Names are schematic only; no claim about Lean binders or types.
function expression(text:string){
 const s=text.replace(/^\w+\s*:\s*/,'').trim()
 const tokens:string[]=s.match(/[A-Za-z_][A-Za-z_0-9]*|\d+|≤|\+|\(|\)/g)??[]
 if(tokens.join('')!==s.replace(/\s/g,'')||!tokens.includes('≤'))return null
 return tokens
}
export function alignPair<T extends StructuralEntity>(a:T,b:T,seed:Binding[]=[]):Match<T>|null{
 if(a.kind!==b.kind)return null
 if(a.kind==='lemma')return a.text===b.text?{a,b,bindings:[],mode:'literal'}:null
 if(!['hypothesis','goal','expression'].includes(a.kind))return null
 const x=expression(a.text),y=expression(b.text);if(!x||!y||x.length!==y.length)return null
 const map=new Map(seed.map(v=>[v.left,v.right])),reverse=new Map(seed.map(v=>[v.right,v.left]));const bindings:Binding[]=[]
 for(let i=0;i<x.length;i++){
  const l=x[i],r=y[i],variable=/^[A-Za-z_]/.test(l)
  if(!variable){if(l!==r)return null;continue}
  if(!/^[A-Za-z_]/.test(r)||(map.has(l)&&map.get(l)!==r)||(reverse.has(r)&&reverse.get(r)!==l))return null
  map.set(l,r);reverse.set(r,l);if(!bindings.some(v=>v.left===l))bindings.push({left:l,right:r})
 }
 return {a,b,bindings,mode:bindings.some(v=>v.left!==v.right)?'renamed':'literal'}
}
export function alignEntities<T extends StructuralEntity>(left:T[],right:T[]){
 // Greedy, deterministic, one-to-one; prefer goals, then literal matches.
 const ordered=[...left].sort((a,b)=>Number(b.kind==='goal')-Number(a.kind==='goal'))
 const matches:Match<T>[]=[];const bindings:Binding[]=[];const used=new Set<string>()
 for(const a of ordered){const candidates=right.filter(b=>!used.has(b.id)).map(b=>alignPair(a,b,bindings)).filter((m):m is Match<T>=>m!==null).sort((a,b)=>Number(a.mode==='renamed')-Number(b.mode==='renamed'));const m=candidates[0];if(!m)continue;matches.push(m);used.add(m.b.id);for(const v of m.bindings)if(!bindings.some(w=>w.left===v.left))bindings.push(v)}
 return {matches,bindings,leftOnly:left.filter(a=>!matches.some(m=>m.a.id===a.id)),rightOnly:right.filter(b=>!used.has(b.id))}
}
