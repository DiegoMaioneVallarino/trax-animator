export type ResearchEvent={id:number;at:string;message:string;area:string}
export function appendEvent(events:readonly ResearchEvent[],message:string,area:string,at:string):ResearchEvent[]{return [...events,{id:(events.at(-1)?.id??0)+1,at,message,area}]}
export function filterEvents(events:readonly ResearchEvent[],area:string,query:string){const q=query.trim().toLowerCase();return events.filter(e=>(!area||e.area===area)&&(!q||e.message.toLowerCase().includes(q)))}
export function exportTimeline(events:readonly ResearchEvent[]){return JSON.stringify({schema:1,kind:'research-event-log',events},null,2)}
