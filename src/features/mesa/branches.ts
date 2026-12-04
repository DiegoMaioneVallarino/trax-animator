export type Branch={id:string;fragmentId:string;parentId:string|null;removed:string[];affected:string[];created:string;source:string[];status:'unverified'}
export function fork(fragmentId:string,source:string[],parent:Branch|null,hypothesis:string,affected:string[],id:string,created:string):Branch{
 if(parent&&parent.fragmentId!==fragmentId)throw Error('Parent fragment mismatch')
 return {id,fragmentId,parentId:parent?.id??null,removed:[...new Set([...(parent?.removed??[]),hypothesis])],affected:[...new Set([...(parent?.affected??[]),...affected])],created,source:[...(parent?.source??source)],status:'unverified'}
}
export function loadBranches(key:string):Branch[]{try{const data=JSON.parse(localStorage.getItem(key)??'[]');return Array.isArray(data)?data.filter(b=>b&&typeof b.id==='string'&&Array.isArray(b.removed)&&Array.isArray(b.affected)&&Array.isArray(b.source)&&b.status==='unverified'):[]}catch{return []}}
