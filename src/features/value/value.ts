import type {Mission} from '../missions/mission'
import type {Step} from '../missions/execution'
import {discoveries} from '../missions/discovery'
import type {Review} from '../missions/discovery'
export type EvidenceRecord={mission:Mission;steps:Step[];reviews:Record<string,Review>}
export function valueIndex(records:readonly EvidenceRecord[]){
 const index=new Map<string,{patterns:Set<string>;interesting:Set<string>}>();
 for(const {mission,steps,reviews} of records){const scope=new Map(mission.scope.map(e=>[e.id,JSON.stringify(e.code)]));for(const d of discoveries(steps)){if(d.instrument==='source'||reviews[d.key]==='dismissed')continue;const ids=[...new Set(d.finding.ids)].filter(id=>scope.has(id));if(ids.length<2)continue;for(const id of ids){const key=JSON.stringify([id,scope.get(id)]);const v=index.get(key)??{patterns:new Set<string>(),interesting:new Set<string>()};v.patterns.add(d.key);if(reviews[d.key]==='interesting')v.interesting.add(d.key);index.set(key,v)}}}return index
}
export function valueFor(index:ReturnType<typeof valueIndex>,entry:{id:string;code:string[]}){const v=index.get(JSON.stringify([entry.id,JSON.stringify(entry.code)]));return {patterns:v?.patterns.size??0,interesting:v?.interesting.size??0}}
