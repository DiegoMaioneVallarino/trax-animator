import type {Mission} from '../missions/mission'
import type {ResearchEvent} from '../timeline/timeline'
export function profileStats(missions:readonly Mission[],events:readonly ResearchEvent[]){
 const unique=new Map(missions.map(m=>[m.id,m]));const entries=new Map([...unique.values()].flatMap(m=>m.scope.map(e=>[e.id,e] as const)));
 const instruments=new Map<string,number>();for(const m of unique.values())for(const t of new Set(m.instruments))instruments.set(t,(instruments.get(t)??0)+1);
 const areas=new Map<string,number>();for(const e of events)areas.set(e.area,(areas.get(e.area)??0)+1);
 return {missions:unique.size,declarations:entries.size,files:new Set([...entries.values()].map(e=>e.file)).size,instruments:[...instruments],areas:[...areas],events:events.length};
}
