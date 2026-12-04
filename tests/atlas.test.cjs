const assert=require('node:assert/strict');const {buildAtlas,regionKey,related}=require(process.argv[2]);
const a={id:'a',kind:'theorem',file:'Mathlib/Algebra/A.lean',fingerprint:'+ ≤ +'},b={id:'b',kind:'lemma',file:'Mathlib/Topology/B.lean',fingerprint:'+ ≤ +'};const entries=[a,b];
for(const p of ['kind','operations','source','area']){const m=buildAtlas(entries,p);assert.deepEqual(m.points.map(x=>x.entry.id).sort(),['a','b']);assert.deepEqual(m,buildAtlas([...entries].reverse(),p));}
assert.equal(buildAtlas(entries,'operations').regions.length,1);assert.equal(regionKey(a,'area'),'Álgebra');assert.equal(regionKey({...a,file:'unknown.lean'},'area'),'Sin clasificar');assert(related(a,b));console.log('atlas projections PASS');
