import * as THREE from 'three';
import { makeShaft } from './shaft.js';
import { makeHead } from './head.js';
import { makeCore } from './core.js';
import { staffCode } from './appearance.js';

function dispose(group) {
  group.removeFromParent();
  const assets = new Set();
  group.traverse(o => {
    if (o.geometry) assets.add(o.geometry);
    if (!o.material) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      assets.add(m);
      for (const v of Object.values(m)) if (v?.isTexture) assets.add(v);
      for (const u of Object.values(m.uniforms ?? {})) if (u.value?.isTexture) assets.add(u.value);
    }
  });
  for (const asset of assets) asset.dispose();
}

export function makeHeldParts(config) {
  const group = new THREE.Group();
  group.name = 'Workshop staff';
  group.userData.staffCode = staffCode(config);
  const shaft = makeShaft(config, true), head = makeHead(config, true), core = makeCore(config, true);
  const socket = new THREE.Group();
  socket.position.set(.002, .198, 0);
  socket.add(core);
  group.add(shaft, head, socket);
  group.traverse(o => { o.frustumCulled = false; });
  return {
    group,
    update(time, strength, colour, heart) {
      const power = THREE.MathUtils.clamp((strength - 1) * .5, 0, 1);
      // Keep the crystal centred on the rig's live halo through idle bob
      // and cast recoil, even when viewed at first-person scale.
      group.position.copy(heart).multiplyScalar(1 - group.scale.x);
      socket.position.copy(heart);
      shaft.userData.tick?.(time, power, colour);
      head.userData.tick?.(time, power, colour);
      core.userData.tick?.(time, power, colour);
    },
    dispose() { dispose(group); },
  };
}
