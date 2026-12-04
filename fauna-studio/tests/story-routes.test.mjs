import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog } from '../dist/catalog.mjs';
import { validateProject, renderProjectFrame } from '../dist/engine.mjs';
import { lumaStory } from '../dist/luma-story.mjs';
import { sceneExits, linearRoute } from '../dist/story-routes.mjs';
import { openInteractiveStory } from '../dist/interactive-story.mjs';

const project = validateProject(lumaStory.project,catalog);

test('Ambos desenlaces se guardan y exportan como recorridos lineales distintos',()=>{
  assert.deepEqual(validateProject(JSON.parse(JSON.stringify(project)),catalog),project);
  assert.deepEqual(sceneExits(project,0).map(c=>c.target),['refugio','destellos']);
  for (const i of [1,2]) {
    assert.deepEqual(sceneExits(project,i),[]);
    const route=validateProject(linearRoute(project,[0,i],true),catalog);
    assert.deepEqual(route.scenes.map(s=>s.name),[project.scenes[0].name,project.scenes[i].name]);
    assert.equal(route.scenes[0].choices,undefined);
    assert.match(renderProjectFrame(route,6,catalog),/svg|<path|<rect/);
  }
});

test('Guiones previos avanzan en orden, las vueltas reciben IDs únicos y las referencias inválidas se rechazan',()=>{
  const old=validateProject({scenes:[{},{}]},catalog);
  assert.deepEqual(sceneExits(old,0),[{label:'Continuar',target:old.scenes[1].sceneId}]);
  assert.deepEqual(sceneExits(old,1),[]);
  assert.doesNotThrow(()=>validateProject(linearRoute(project,[0,0,1],true),catalog));
  const invalid=structuredClone(project);
  invalid.scenes[0].choices[0].target='otro';
  assert.throws(()=>validateProject(invalid,catalog),/destino inexistente/);
  invalid.scenes[0].ending=true;
  assert.throws(()=>validateProject(invalid,catalog),/desenlace/);
});

test('El reproductor espera al final, abre ambos destinos y permite volver',()=>{
  class Element {
    children=[];
    replaceChildren(){this.children=[];}
    append(child){this.children.push(child);}
    get firstElementChild(){return this.children[0];}
    focus(){}
    showModal(){this.open=true;}
    addEventListener(){}
  }
  const elements=new Map();
  const get=id=>{
    if(!elements.has(id))elements.set(id,new Element());
    return elements.get(id);
  };
  const stub={document:{getElementById:id=>get(id.slice(6)),createElement:()=>new Element()},requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{}};
  const before=Object.fromEntries(Object.keys(stub).map(key=>[key,globalThis[key]]));
  // Silent copies let the simulated DOM exercise navigation without Web Audio.
  const silent={...project,scenes:project.scenes.map(({sounds,...scene})=>scene)};
  try {
    Object.assign(globalThis,stub);
    openInteractiveStory(silent,catalog);
    assert.equal(get('dialog').open,true);
    assert.equal(get('choices').children.length,0);
    function end(){
      get('seek').valueAsNumber=5;
      get('seek').oninput();
    }
    end();
    assert.equal(get('choices').children.length,2);
    get('choices').children[0].onclick();
    assert.equal(get('name').textContent,silent.scenes[1].name);
    get('back').onclick();
    assert.equal(get('choices').children.length,2);
    get('choices').children[1].onclick();
    assert.equal(get('name').textContent,silent.scenes[2].name);
    end();
    assert.equal(get('choices').children.length,0);
    assert.equal(get('route').disabled,false);
  } finally {
    for(const [key,value] of Object.entries(before)){
      if(value===undefined)delete globalThis[key];
      else globalThis[key]=value;
    }
  }
});
