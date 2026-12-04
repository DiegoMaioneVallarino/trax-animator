import type {Mission} from '../missions/mission'
import type {Run} from '../missions/execution'
import type {Review} from '../missions/discovery'
import type {ResearchEvent} from '../timeline/timeline'
export function researchPackage(mission:Mission,run:Run|null,reviews:Readonly<Record<string,Review>>,events:readonly ResearchEvent[],createdAt:string){
 return JSON.stringify({schema:1,kind:'godels-eye-research-package',createdAt,verification:'not-verified',mission,run,reviews,sessionEvents:events,limitations:['Source excerpts only; imports and namespace context may be missing.','Lexical findings and human reviews are not formal proofs.','Session events may include unrelated research.']},null,2)
}
export function sourceExcerpt(code:readonly string[]){return '-- Unverified source excerpt; original imports and context may be required.\n'+code.join('\n')+'\n'}
