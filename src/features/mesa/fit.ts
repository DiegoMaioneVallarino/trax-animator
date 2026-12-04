export type Piece = {id:string; label:string; goal:string; needs:string[]}
export const pieces:Piece[]=[{id:'double',label:'add_le_add h h',goal:'x + x ≤ M + M',needs:['h']},{id:'right',label:'add_le_add_right h y',goal:'x + y ≤ M + y',needs:['h']},{id:'sum',label:'add_le_add hx hy',goal:'x + y ≤ M + N',needs:['hx','hy']}]
export function assess(piece:Piece,goal:string,available:string[]){const missing=piece.needs.filter(h=>!available.includes(h));return {compatible:piece.goal===goal,missing,status:piece.goal!==goal?'mismatch':missing.length?'open':'candidate'} }
