export type Point={x:number;y:number}
export type Camera=Point&{zoom:number}
export const initialCamera:Camera={x:0,y:0,zoom:1}
export function zoomAt(c:Camera,p:Point,factor:number):Camera{const zoom=Math.max(.25,Math.min(2.5,c.zoom*factor));return {zoom,x:p.x-(p.x-c.x)*zoom/c.zoom,y:p.y-(p.y-c.y)*zoom/c.zoom}}
export function world(c:Camera,p:Point):Point{return {x:(p.x-c.x)/c.zoom,y:(p.y-c.y)/c.zoom}}
