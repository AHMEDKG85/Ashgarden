// Run with node tools/staff-held-check.mjs. Compare two identical camera
// rigs, changing only the equipped staff, including under spell recoil.
import * as THREE from 'three';
import * as current from '../src/staff.js';
import { makeHeldParts } from '../src/staff/held.js';
import { saveStaff, equipStaff } from '../src/staff/storage.js';
import assert from 'node:assert/strict';
import { designs as cfgs } from '../src/staff/catalog.js';
const V=THREE.Vector3;
const uniforms={uNow:{value:0},uSun:{value:new V(.45,.5,-.9)},uSunCol:{value:new THREE.Color('white')},uSkyCol:{value:new THREE.Color('blue')}};
const air={uniforms};
const walker={speed:4.2,turned:new THREE.Vector2(.1,.2),stride:0,landed:0,grounded:true};
const eye=new THREE.PerspectiveCamera(36,16/9,.01,150);
eye.position.set(-32,1.5,98);eye.rotation.set(.12,.55,.13);eye.updateMatrixWorld();
const color=new THREE.Color('#ff6699');
function originalComponents(rig,baseline){
  assert.equal(rig.children.length,baseline.children.length);
  rig.children.forEach((o,i)=>{
    const t=baseline.children[i];assert.equal(o.type,t.type);
    assert.equal(o.visible,t.visible);assert.equal(o.renderOrder,t.renderOrder);
    if(o.geometry){
      assert.equal(o.geometry.attributes.position.count,t.geometry.attributes.position.count);
      assert.equal(o.geometry.index?.count,t.geometry.index?.count);
    }
    assert(o.position.distanceTo(t.position)<1e-10);
    assert(o.quaternion.equals(t.quaternion));
  });
}
function watch(parts){
  const disposed=new Map();
  function collect(x){if(x&&!disposed.has(x)){disposed.set(x,0);x.addEventListener('dispose',()=>disposed.set(x,disposed.get(x)+1))}}
  parts.group.traverse(o=>{
    assert(!o.isPoints,'No trailing points may be allocated');
    collect(o.geometry);collect(o.material);
  });
  return ()=>{
    assert.equal(parts.group.parent,null);
    for (const n of disposed.values()) assert.equal(n,1,'material or geometry disposal');
  };
}
for (const [name,first,compact] of [['eyes',true,false],['world',false,false],['performance',false,true]]){
  const args={air,atlas:null,compact};
  const std=first?current.createStaff(args):current.createHeld(args);
  const view=first?current.createStaff(args):current.createHeld(args);
  const getRig=v=>first?v.scene.children[0]:v.group;
  const rig=getRig(view),ref=getRig(std);
  const halo=rig.children.at(-8),motes=rig.children.slice(-7);
  assert.equal(motes.length,7);assert(halo.material.uniforms.uSize.value>.1);
  for (const o of [halo,...motes])o.material.addEventListener('dispose',()=>assert.fail('stock material disposed'));
  const tip=v=>first?v.tip(eye,new V()):v.heart(new V());
  function tick(t,power){
    uniforms.uNow.value=t;walker.stride=t*3;
    for(const v of [std,view]){
      if(first){v.resize(16/9);v.cast(color,power,.8,.2,.12);v.update(.04,walker,eye,.9)}
      else {v.group.position.set(-3,2,18);v.group.rotation.set(.02,.13,.22);v.cast(color,power,.12);v.update(.04,eye,.9)}
    }
    assert(tip(view).distanceTo(tip(std))<1e-8,'cast tip has moved');
    for (let i=0;i<8;i++){
      const o=i?motes[i-1]:halo,orig=ref.children.at(-8+i);
      assert(o.visible);assert(o.position.distanceTo(orig.position)<1e-8);
      assert.equal(o.material.uniforms.uPower.value,power);
      assert(o.material.uniforms.uGlow.value.equals(orig.material.uniforms.uGlow.value));
    }
  }
  tick(.3,1);originalComponents(rig,ref);
  let check=null;
  for (const [i,cfg] of cfgs.entries()){
    const parts=makeHeldParts(cfg);
    view.equip(parts);
    check?.();check=watch(parts);
    assert.equal(rig.children.filter(c=>c.visible).length,9);
    assert.equal(parts.group.children.length,3);
    const socket=parts.group.children[2];
    const before=motes[2].position.clone();
    tick(1.35*i+1.25,3);
    assert(before.distanceTo(motes[2].position)>.001);
    assert(socket.getWorldPosition(new V()).distanceTo(halo.getWorldPosition(new V()))<1e-8,'socket left the spell origin');
    const core=socket.children[0];
    let updated=false;
    core.traverse(o=>{const u=o.material?.uniforms;
      if(u?.spell&&u?.power&&u?.time){
        assert(u.spell.value.equals(halo.material.uniforms.uGlow.value));assert.equal(u.power.value,1);assert.equal(u.time.value,uniforms.uNow.value);
        updated=true;
      }
    });
    assert(updated,'No active core uniforms');
    tick(1.35*i+1.65,1);
    assert(socket.getWorldPosition(new V()).distanceTo(halo.getWorldPosition(new V()))<1e-8,'socket left the spell origin');
    if(first)assert.equal(view.scene.children[1].renderOrder,32);
  }
  view.equip(null);check();
  tick(9,2);originalComponents(rig,ref);
  if(first){
    assert.equal(view.scene.children[1].renderOrder,3);
    view.resize(.46);assert.equal(view.camera.fov,50);
    view.equip(makeHeldParts(cfgs[0]));assert(view.camera.fov>50);
    view.equip(null);assert.equal(view.camera.fov,50);
  }
  console.log('Compared '+name+' against the original. No geometry or casting drift, seven motes + halo retained, '+cfgs.length+' custom swaps released once, no points.');
}
globalThis.window=new EventTarget();
const first=current.createStaff({air,atlas:null}), third=current.createHeld({air,atlas:null});
await current.bindLocalStaff(first,third);
const settle=()=>new Promise(r=>setTimeout(r,10));
saveStaff(0,cfgs[0]);saveStaff(1,cfgs[1]);equipStaff(-1);await settle();
assert(!third.group.getObjectByName('Workshop staff'));
equipStaff(1);await settle();
assert(third.group.getObjectByName('Workshop staff'));assert(first.scene.getObjectByName('Workshop staff'));
equipStaff(-1);await settle();
assert(!third.group.getObjectByName('Workshop staff'));assert(!first.scene.getObjectByName('Workshop staff'));
console.log('Race and restore verified for bound local views.');
