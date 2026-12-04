import type {Edge} from './dependencies'
export function foldGraph(nodes:string[],edges:Edge[],members:string[],id:string){
 const selected=new Set(members);if(selected.size<2||id===''||nodes.includes(id)||[...selected].some(n=>!nodes.includes(n)))throw Error('Invalid fold');
 const internal=edges.filter(e=>selected.has(e.from)&&selected.has(e.to));
 const incoming=edges.filter(e=>!selected.has(e.from)&&selected.has(e.to));
 const outgoing=edges.filter(e=>selected.has(e.from)&&!selected.has(e.to));
 const projected=edges.filter(e=>!selected.has(e.from)||!selected.has(e.to)).map(e=>({from:selected.has(e.from)?id:e.from,to:selected.has(e.to)?id:e.to}));
 return {id,members:[...selected],internal,incoming,outgoing,nodes:[...nodes.filter(n=>!selected.has(n)),id],edges:projected.filter((e,i)=>projected.findIndex(x=>x.from===e.from&&x.to===e.to)===i)};
}
