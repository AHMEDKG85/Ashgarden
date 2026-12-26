// node tools/staff-geometry-check.mjs
// Geometry and material inputs, without a canvas. Counts include every instance
// of a part's motes. The original staff's shared halo and lights are separate.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Box3, Color } from 'three';
import { makeShaft } from '../src/staff/shaft.js';
import { makeHead } from '../src/staff/head.js';
import { makeCore } from '../src/staff/core.js';
import { makeFitting } from '../src/staff/fittings.js';
import { options, designs } from '../src/staff/catalog.js';
import { dyes } from '../src/staff/palette.js';

const parts = { shaft: makeShaft, head: makeHead, core: makeCore };
const base = { shaft:'elderwood', head:'crescent', core:'amethyst', finish:'gold', dye:'natural' };
const failures = [];

// Leave enough room for the new carvings but catch a bench mesh in a held
// staff. These are regression limits, not measurements of GPU frame time.
const heldLimit = { shaft: 5000, head: 5000, core: 1200 };
const finite = (values, name) => assert(values.every(Number.isFinite), name + ' has a non-finite component');

function inspect(part, config, compact, previewFinish) {
  const root = part === 'fitting' ? makeFitting(config.finish) : parts[part](config, compact);
  const materials = new Set(), geometries = new Set();
  const signature = createHash('sha256');
  const shape = createHash('sha256');
  let triangles = 0, meshes = 0;
  try {
    // The large preview reuses its shaft/head while browsing metal, whereas
    // a gallery tile starts directly with its specified finish.
    if (previewFinish) root.userData.polish(previewFinish);
    root.updateMatrixWorld(true);
    root.traverse(obj => {
      if (!obj.isMesh) return;
      meshes++;
      const g = obj.geometry, p = g.getAttribute('position'), idx = g.index;
      geometries.add(g);
      const instances = g.isInstancedBufferGeometry ? g.instanceCount : obj.isInstancedMesh ? obj.count : 1;
      assert(Number.isSafeInteger(instances) && instances > 0, 'instance count');
      assert(p?.itemSize === 3 && p.count > 0, 'empty positions');
      const count = idx ? idx.count : p.count;
      assert(count > 0 && count % 3 === 0, 'incomplete triangles');
      triangles += instances * count / 3;
      const placement = JSON.stringify([instances, obj.matrixWorld.elements]);
      signature.update(placement);
      shape.update(placement).update(p.array);
      if (idx) {
        assert(idx.itemSize === 1 && idx.array.every(n => Number.isInteger(n) && n >= 0 && n < p.count),
          'invalid vertex index');
        signature.update(idx.array);
        shape.update(idx.array);
      }
      for (const [name, attr] of Object.entries(g.attributes)) {
        if (attr.isInstancedBufferAttribute) assert(attr.count * attr.meshPerAttribute >= instances, name);
        else assert.equal(attr.count, p.count, name + ' does not cover all vertices');
        finite(attr.array, name);
        signature.update(name).update(attr.array);
      }
      for (const mat of [obj.material].flat()) {
        materials.add(mat);
        // Some cores are shader effects on the same quad. Compare the shader
        // and its initial parameters, excluding object names and random UUIDs.
        signature.update(mat.vertexShader ?? '').update(mat.fragmentShader ?? '');
        for (const [name, {value}] of Object.entries(mat.uniforms ?? {})) {
          if (value?.isTexture) continue;
          const data = value?.toArray?.() ?? value;
          if (typeof data === 'number') assert(Number.isFinite(data), name);
          if (Array.isArray(data) && typeof data[0] === 'number') finite(data, name);
          signature.update(name).update(JSON.stringify(data) ?? '');
        }
      }
    });
    assert(meshes > 0, 'missing mesh');
    for (const [time, power] of [[0, 0], [1.75, 1], [30, .4]]) {
      root.userData.tick?.(time, power, new Color('#d951ff'));
      root.updateMatrixWorld(true);
      root.traverse(o => finite(o.matrixWorld.elements, 'animated transform'));
      const box = new Box3().setFromObject(root, true);
      const { min, max } = box;
      finite([...min, ...max], 'bounds');
      const reach = Math.max(-min.x, max.x, -min.z, max.z);
      assert(max.x - min.x > .01 && max.y - min.y > .01 && reach < (part === 'fitting' ? .6 : .4), 'unexpected width or depth');
      if (part === 'fitting') assert(Math.abs(min.y) < .1 && Math.abs(max.y - 1) < .1, 'fitting extent');
      if (part === 'shaft') assert(min.y > -1.5 && min.y < -1 && Math.abs(max.y) < .1, 'shaft length');
      if (part === 'head') assert(Math.abs(min.y) < .12 && max.y > .2 && max.y < .6, 'head extent');
      // The socket offset belongs to the assembled staff. A billboard can be flat.
      if (part === 'core') assert(min.y < 0 && max.y > 0 && Math.max(-min.y, max.y) < .4, 'core extent');
    }
    return { triangles, meshes, signature: signature.digest('hex'), shape: shape.digest('hex') };
  } finally {
    for (const m of materials) m.dispose();
    for (const g of geometries) g.dispose();
  }
}

function check(part, axis, values, compact) {
  const seen = new Map(), results = [];
  const label = (compact ? 'held ' : 'bench ') + part + (part === axis ? '' : ' ' + axis);
  for (const option of values) {
    try {
      const result = inspect(part, { ...base, [axis]: option }, compact);
      results.push({ ...result, option });
      if (compact && result.triangles > heldLimit[part])
        failures.push(label + ' ' + option + ' exceeds ' + heldLimit[part] + ' triangles');
      if (!compact && axis === 'finish' && part !== 'fitting') {
        const otherMetal = option === 'gold' ? 'blacksteel' : 'gold';
        const preview = inspect(part, { ...base, finish: otherMetal }, false, option);
        assert.equal(preview.signature, result.signature, 'preview and equipped finish disagree');
      }
      // Changing only colour, UVs or a shader parameter cannot count as a
      // different carving. Cores can legitimately share a billboard mesh.
      const carved = axis === part && (part === 'shaft' || part === 'head');
      const key = carved ? result.shape : result.signature;
      const other = seen.get(key);
      if (other) failures.push(label + ' ' + option + ' duplicates ' + other + (carved ? ' geometry' : ' render inputs'));
      else seen.set(key, option);
    } catch (e) {
      failures.push(label + ' ' + option + ': ' + e.message);
    }
  }
  return results;
}

for (const compact of [true, false]) {
  let total = 0, meshes = 0;
  console.log(compact ? 'Held triangles' : 'Bench triangles');
  for (const part of Object.keys(parts)) {
    const rows = check(part, part, options[part], compact);
    console.log(part, rows.map(r => r.option + '=' + r.triangles).join(' '));
    total += Math.max(0, ...rows.map(r => r.triangles));
    meshes += Math.max(0, ...rows.map(r => r.meshes));
  }
  console.log('Largest combination:', total, 'triangles, at most', meshes, 'meshes');
  check('shaft', 'dye', ['natural', ...Object.keys(dyes)], compact);
  for (const part of ['shaft', 'head']) check(part, 'finish', options.finish, compact);
  if (!compact) check('fitting', 'finish', options.finish, false);

  // Actual presets combine a head's wood, a shaft's dye, and an alloy.
  // Check the assembled inputs as well as isolated variants above.
  const seen = new Map();
  for (const design of designs) {
    try {
      const signature = Object.keys(parts).map(part => inspect(part, design, compact).signature).join('/');
      if (seen.has(signature)) failures.push(design.name + ' duplicates ' + seen.get(signature));
      seen.set(signature, design.name);
    } catch (e) {
      failures.push((compact ? 'held' : 'bench') + ' ' + design.name + ': ' + e.message);
    }
  }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log('PASS staff geometry, distinct variants, finishes, dyes and', designs.length, 'designs');
