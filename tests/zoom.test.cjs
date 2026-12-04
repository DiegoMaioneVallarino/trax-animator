const a=require('node:assert/strict');const {zoomAt,zoomLevel,focusAt}=require(process.argv[2]);
a.equal(zoomLevel(.4),'territory');a.equal(zoomLevel(1),'points');a.equal(zoomLevel(2),'names');a.equal(zoomLevel(4),'source');
const c={x:20,y:30,z:2},p={x:100,y:120},n=zoomAt(c,2,p);a.equal((p.x-c.x)/c.z,(p.x-n.x)/n.z);a.equal((p.y-c.y)/c.z,(p.y-n.y)/n.z);a.equal(zoomAt(c,100,p).z,8);a.equal(zoomAt(c,.001,p).z,.2);a.deepEqual(focusAt({x:100,y:50}),{x:140,y:125,z:4});console.log('semantic zoom PASS');
