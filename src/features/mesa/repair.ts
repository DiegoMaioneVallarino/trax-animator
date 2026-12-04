import {assess} from './fit'
import type {Piece} from './fit'
import type {Branch} from './branches'
import type {Entity} from '../../design/grammar'
export function repairAssessment(branch:Branch,piece:Piece,goal:Entity,hypotheses:Entity[]){
 const available=hypotheses.filter(h=>!branch.removed.includes(h.id)).map(h=>h.text.split(' : ')[0])
 return assess(piece,goal.text,available)
}
