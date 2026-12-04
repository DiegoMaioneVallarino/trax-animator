export type Declaration={id:string;name:string;kind:string;start:number;end:number}
// Lexical approximation: preserve line offsets while masking comments and strings.
export function scan(source:string):Declaration[]{
 const lines=source.split(/\r?\n/);let depth=0;let quoted=false;const result:Declaration[]=[];
 lines.forEach((line,i)=>{let clean='';for(let j=0;j<line.length;j++){const pair=line.slice(j,j+2),c=line[j];if(depth){if(pair==='/-'){depth++;j++}else if(pair==='-/'){depth--;j++}continue}if(quoted){if(c==='\\'){j++;continue}if(c==='"')quoted=false;continue}if(pair==='--')break;if(pair==='/-'){depth++;j++;continue}if(c==='"'){quoted=true;continue}clean+=c}const m=clean.match(/^\s*(?:(?:private|protected|noncomputable|unsafe|partial)\s+)*(theorem|lemma|def|abbrev|axiom|opaque|structure|class|inductive|instance|example)\b\s*([^\s(:{\[]*)/u);if(m){if(result.length)result[result.length-1].end=i;result.push({id:`d${i+1}`,kind:m[1],name:m[2]||`${m[1]} @ ${i+1}`,start:i+1,end:lines.length})}});return result
}
