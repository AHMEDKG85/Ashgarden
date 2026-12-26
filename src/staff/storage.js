import { options } from './catalog.js';
import { dyes } from './palette.js';

// The original staff has no slot. A damaged save can lose one design
// without changing the others or equipping an unrelated one.
const key = 'small-magic.staff.1';
const count = 4;
const inRack = i => Number.isInteger(i) && i >= 0 && i < count;

function design(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { shaft, head, finish, dye = 'natural' } = value;
  // Migrate retired cores and omit obsolete trail data on the next save.
  const core = value.core === 'sprite' ? 'moon' : value.core === 'hourglass' ? 'dial' : value.core;
  if (!options.shaft.includes(shaft) || !options.head.includes(head) ||
      !options.core.includes(core) || !options.finish.includes(finish) ||
      typeof dye !== 'string' || (dye !== 'natural' && !Object.hasOwn(dyes, dye))) return null;
  const label = typeof value.name === 'string' ? value.name : '';
  const name = [...label.replace(/\s+/g, ' ').replace(/[\p{Cc}<>\u202a-\u202e\u2066-\u2069]/gu, '').trim()]
    .slice(0, 40).join('').trim() || 'The Astral Thorn';
  const slot = { shaft, head, core, finish, name };
  if (dye !== 'natural') slot.dye = dye;
  return slot;
}

function load() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* first visit or unavailable */ }
  const list = Array.isArray(saved?.slots) ? saved.slots : [];
  const slots = Array.from({ length: count }, (_, i) => design(list[i]));
  const active = inRack(saved?.active) && slots[saved.active] ? saved.active : -1;
  return { slots, active };
}

// Only store validated, flat records. The workshop edits copies until Save.
let rack;
export function getRack() {
  rack ??= load();
  return { slots: rack.slots.map(slot => slot && { ...slot }), active: rack.active };
}

export function getEquipped() {
  rack ??= load();
  const slot = rack.slots[rack.active];
  return slot ? { ...slot } : null;
}

function write(next) {
  const data = JSON.stringify(next);
  const changed = data !== JSON.stringify(rack);
  rack = next;
  let persisted = false;
  try {
    localStorage.setItem(key, data);
    persisted = true;
  } catch { /* Still equipped for the current page. */ }
  if (changed) globalThis.window?.dispatchEvent?.(new Event('sm-staff-change'));
  return persisted;
}

export function saveStaff(index, config) {
  if (!inRack(index)) return false;
  const slot = design(config);
  if (!slot) return false;
  const { slots } = getRack();
  slots[index] = slot;
  return write({ slots, active: index });
}

export function equipStaff(index) {
  const { slots } = getRack();
  if (index !== -1 && (!inRack(index) || !slots[index])) return false;
  return write({ slots, active: index });
}
