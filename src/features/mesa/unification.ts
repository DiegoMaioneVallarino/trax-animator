// Schematic anti-unification of ordered addition inequalities, not Lean unification.
export type Term={kind:'atom';value:string}|{kind:'add';left:Term;right:Term}
function parse(s:string):[Term,Term]|null{
 const raw=s.replace(/^\w+\s*:\s*/,'').replace(/\s/g,'');const ts=raw.match(/[A-Za-z_][A-Za-z_0-9]*|\d+|[+≤()]/g)??[];if(ts.join('')!==raw)return null;let i=0;
 function atom():Term{const t=ts[i++];if(t==='('){const a=sum();if(ts[i++]!==')')throw Error();return a}if(!t||!/^([A-Za-z_]\w*|\d+)$/.test(t))throw Error();return {kind:'atom',value:t}}
 function sum():Term{let a=atom();while(ts[i]==='+'){i++;a={kind:'add',left:a,right:atom()}}return a}
 try{const a=sum();if(ts[i++]!=='≤')return null;const b=sum();return i===ts.length?[a,b]:null}catch{return null}
}
function show(t:Term):string{return t.kind==='atom'?t.value:`(${show(t.left)} + ${show(t.right)})`}
export function generalize(left:string,right:string){
 const a=parse(left),b=parse(right);if(!a||!b)return null;
 const slots:{id:string;left:string;right:string}[]=[];
 function walk(x:Term,y:Term):string{if(x.kind==='add'&&y.kind==='add')return `(${walk(x.left,y.left)} + ${walk(x.right,y.right)})`;const l=show(x),r=show(y);if(x.kind==='atom'&&y.kind==='atom'&&/^\d+$/.test(l)&&l===r)return l;let p=slots.find(s=>s.left===l&&s.right===r);if(!p){p={id:`P${slots.length+1}`,left:l,right:r};slots.push(p)}return p.id}
 const pattern=`${walk(a[0],b[0])} ≤ ${walk(a[1],b[1])}`;
 const equalities=(side:'left'|'right')=>slots.flatMap((p,i)=>slots.slice(i+1).filter(q=>p[side]===q[side]).map(q=>`${p.id} = ${q.id}`));
 return {pattern,slots,leftEqualities:equalities('left'),rightEqualities:equalities('right'),status:'candidate' as const}
}
