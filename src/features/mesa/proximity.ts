export type Point = {x:number;y:number}
export type Pair = {a:string;b:string;gap:number;strength:number}
export function nearestPair(ids:string[],positions:Point[],radius=180):Pair|null {
 let best:Pair|null=null
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
 const a=positions[i],b=positions[j]; if(!a||!b)continue
 const dx=Math.abs(a.x-b.x)-310,dy=Math.abs(a.y-b.y)
 if(dx<0||dy>180||dx>=radius)continue
 const gap=Math.hypot(dx,dy*.5); if(gap>=radius)continue
 if(!best||gap<best.gap)best={a:ids[i],b:ids[j],gap,strength:1-gap/radius}
 }return best
}
export function correspondences<T extends {id:string;kind:string;text:string}>(a:T[],b:T[]){return a.flatMap(x=>b.filter(y=>x.kind===y.kind&&x.text.replace(/^\w+\s*:\s*/,'')===y.text.replace(/^\w+\s*:\s*/,'')).map(y=>({a:x,b:y})))}
