import type {LibraryEntry} from '../library/index'
export type Projection='kind'|'operations'|'source'|'area'
export const projections:Record<Projection,string>={kind:'Categoría',operations:'Operadores',source:'Archivo',area:'Área sugerida'}
export function regionKey(e:LibraryEntry,p:Projection):string{
 if(p==='kind')return e.kind;if(p==='operations')return e.fingerprint||'Sin huella';if(p==='source')return e.file;
 const parts=e.file.toLowerCase().split(/[\\/]/);const areas:Record<string,string>={algebra:'Álgebra',topology:'Topología',analysis:'Análisis',order:'Orden',numbertheory:'Teoría de números',geometry:'Geometría',logic:'Lógica',data:'Datos',measuretheory:'Teoría de la medida'};
 return parts.map(x=>areas[x]).find(Boolean)??'Sin clasificar';
}
export function buildAtlas(entries:LibraryEntry[],projection:Projection='kind'){
 const groups=new Map<string,LibraryEntry[]>();for(const e of entries){const key=regionKey(e,projection);const g=groups.get(key)??[];g.push(e);groups.set(key,g)}
 const regions=[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([kind,items],i)=>({kind,items:items.sort((a,b)=>a.id.localeCompare(b.id)),x:180+(i%3)*360,y:160+Math.floor(i/3)*320}));
 const points=regions.flatMap(r=>r.items.map((entry,i)=>{const radius=12*Math.sqrt(i);const angle=i*2.399963229728653;return {entry,region:r.kind,x:r.x+radius*Math.cos(angle),y:r.y+radius*Math.sin(angle)}}));return {regions,points}
}
export function related(a:LibraryEntry,b:LibraryEntry){return a.id!==b.id&&!!a.fingerprint&&a.fingerprint===b.fingerprint}
