const assert=require('node:assert/strict');const {repairAssessment}=require(process.argv[2]);
const b={removed:['hx']}, g={text:'x + y ≤ M + N'}, hs=[{id:'hx',text:'hx : x ≤ M'},{id:'hy',text:'hy : y ≤ N'}], p={goal:g.text,needs:['hx','hy']};
assert.deepEqual(repairAssessment(b,p,g,hs).missing,['hx']);assert.equal(repairAssessment(b,p,g,hs).status,'open');assert.equal(repairAssessment({...b,removed:[]},p,g,hs).status,'candidate');assert.equal(repairAssessment(b,{...p,goal:'other'},g,hs).status,'mismatch');assert.deepEqual(b.removed,['hx']);console.log('repair: PASS');
