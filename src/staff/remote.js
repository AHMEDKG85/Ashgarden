import { readStaffCode } from './appearance.js';

// Several existing players can arrive in the same roster. Spread assembly
// across frames and keep at most one pending job per held rig.
const jobs = new Set();
let scheduled = false;
function runNext() {
  scheduled = false;
  const build = jobs.values().next().value;
  if (!build) return;
  jobs.delete(build);
  build();
  if (jobs.size) schedule();
}
function schedule() {
  if (scheduled) return;
  scheduled = true;
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(runNext);
  else queueMicrotask(runNext);
}

export function createRemoteStaff(held) {
  let current = '', mounted = false, closed = false, build;
  function clear() {
    if (build) jobs.delete(build);
    build = null;
    if (mounted) held.equip(null);
    mounted = false;
  }
  function fail(error) {
    current = '';
    clear();
    console.warn('Unable to display a remote staff', error);
  }
  async function set(code) {
    if (closed || !held?.equip || code === current) return;
    const design = readStaffCode(code);
    clear();
    current = design ? code : '';
    if (!design) return;
    try {
      const { makeHeldParts } = await import('./held.js');
      if (closed || current !== code || build || mounted) return;
      build = () => {
        build = null;
        try {
          const parts = makeHeldParts(design);
          held.equip(parts);
          mounted = true;
        } catch (error) { fail(error); }
      };
      jobs.add(build);
      schedule();
    } catch (error) {
      if (!closed && current === code) fail(error);
    }
  }
  return { set, dispose() { closed = true; clear(); } };
}
