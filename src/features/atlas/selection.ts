export type XY={x:number;y:number}
export function inside(p:XY, polygon:XY[]):boolean {
 if(polygon.length<3)return false;let hit=false;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
 const a=polygon[j],b=polygon[i];const dx=b.x-a.x,dy=b.y-a.y;
 if(Math.abs(dx*(p.y-a.y)-dy*(p.x-a.x))<1e-7&&p.x>=Math.min(a.x,b.x)&&p.x<=Math.max(a.x,b.x)&&p.y>=Math.min(a.y,b.y)&&p.y<=Math.max(a.y,b.y))return true;
 if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
 }return hit;
}
export function selectPolygon<T extends XY>(points:T[],polygon:XY[]):T[]{return points.filter(p=>inside(p,polygon))}
export function histogram<T>(items:T[],key:(item:T)=>string){const counts=new Map<string,number>();for(const item of items){const k=key(item);counts.set(k,(counts.get(k)??0)+1)}return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}
