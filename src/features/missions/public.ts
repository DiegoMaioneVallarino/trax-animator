import {createMission} from './mission'
import type {Mission} from './mission'
export type Publication={id:string;publishedAt:string;mission:Mission;status:'open'|'withdrawn'}
export function publish(items:readonly Publication[],mission:Mission,at:string):Publication[]{
 if(items.some(p=>p.mission.id===mission.id))return [...items];
 return [...items,{id:`public-${mission.id}`,publishedAt:at,mission:createMission(mission.id,mission.createdAt,mission.scope,mission.instruments),status:'open'}]
}
export function withdraw(items:readonly Publication[],id:string):Publication[]{return items.map(p=>p.id===id?{...p,status:'withdrawn'}:p)}
export function adopt(p:Publication,id:string,at:string):Mission{if(p.status!=='open'||id===p.mission.id)throw new Error('Misión no disponible');return {...createMission(id,at,p.mission.scope,p.mission.instruments),originPublicationId:p.id}}
