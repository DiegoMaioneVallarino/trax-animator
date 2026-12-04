export type Edge = {from:string;to:string}
export function distances(edges:Edge[], root:string):Map<string,number>{
 const result=new Map([[root,0]]), queue=[root];
 for(let i=0;i<queue.length;i++){const from=queue[i];for(const e of edges)if(e.from===from&&!result.has(e.to)){result.set(e.to,result.get(from)!+1);queue.push(e.to)}}
 return result
}
export function fixtureEdges(ids:string[],lemma:string,goal:string,duplicate:boolean):Edge[]{
 return [...ids.flatMap(id=>Array.from({length:duplicate?2:1},(_,i)=>[{from:id,to:`${id}:use:${i}`},{from:`${id}:use:${i}`,to:lemma}]).flat()),{from:lemma,to:goal}]
}

// Structural reachability only; does not establish mathematical necessity.
export function detachImpact(edges:Edge[],root:string){return distances(edges,root)}
