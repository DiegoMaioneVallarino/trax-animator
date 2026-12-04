import type {LibraryEntry} from '../library/index'
export const instruments=['fingerprints','symbols','source'] as const
export type Instrument=typeof instruments[number]
export const instrumentLabels:Record<Instrument,string>={fingerprints:'Comparar huellas',symbols:'Explorar símbolos',source:'Revisar fuentes'}
export type Mission={id:string;createdAt:string;scope:LibraryEntry[];instruments:Instrument[];status:'queued';originPublicationId?:string}
export function createMission(id:string,createdAt:string,entries:readonly LibraryEntry[],tools:readonly Instrument[]):Mission{
 const scope=[...new Map(entries.map(e=>[e.id,e])).values()].map(e=>({...e,code:[...e.code],tokens:[...e.tokens]}));const selected=[...new Set(tools)];
 if(!id||!scope.length||!selected.length||selected.some(t=>!instruments.includes(t)))throw new Error('Misión incompleta');
 return {id,createdAt,scope,instruments:selected,status:'queued'}
}
