export const kinds = { hypothesis:'Hipótesis', lemma:'Lema', goal:'Objetivo', definition:'Definición', expression:'Expresión', inference:'Inferencia' } as const
export const states = { candidate:'Candidato', checking:'En verificación', verified:'Verificado', broken:'Roto' } as const
export type Kind = keyof typeof kinds
export type State = keyof typeof states
export type Entity = { id:string; kind:Kind; text:string; state:State; origin:'fixture'|'lean'|'human'|'syntaxtral' }
export const entities: Record<string, Entity[]> = Object.fromEntries(['01','02','03'].map(id=>[id,[
 {id:`${id}-h`,kind:'hypothesis',text:id==='03'?'hx : x ≤ M':'h : x ≤ M',state:'candidate',origin:'fixture'},
 ...(id==='03'?[{id:`${id}-hy`,kind:'hypothesis',text:'hy : y ≤ N',state:'candidate',origin:'fixture'} as Entity]:[]),
 {id:`${id}-l`,kind:'lemma',text:id==='02'?'add_le_add_right':'add_le_add',state:'candidate',origin:'fixture'},
 {id:`${id}-g`,kind:'goal',text:id==='01'?'x + x ≤ M + M':id==='02'?'x + y ≤ M + y':'x + y ≤ M + N',state:'candidate',origin:'fixture'}
] as Entity[]]))
