export type ZoomLevel='territory'|'points'|'names'|'source'
export type Camera={x:number;y:number;z:number}
export function zoomLevel(z:number):ZoomLevel{return z<.65?'territory':z<1.8?'points':z<3.5?'names':'source'}
export function zoomAt(c:Camera,factor:number,anchor:{x:number;y:number}):Camera{const z=Math.max(.2,Math.min(8,c.z*factor));const ratio=z/c.z;return {z,x:anchor.x-(anchor.x-c.x)*ratio,y:anchor.y-(anchor.y-c.y)*ratio}}
export function focusAt(p:{x:number;y:number},z=4):Camera{return {z,x:540-p.x*z,y:325-p.y*z}}
