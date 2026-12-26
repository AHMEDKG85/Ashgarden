import { getEquipped } from './storage.js';
import { options } from './catalog.js';
import { dyes } from './palette.js';

// Wire order is permanent. Append new IDs, leaving retired slots in place.
// The menu may be rearranged independently. A name never crosses the wire.
const slots = {
  shaft: ['birch','rosewood','elderwood','willow','ironwood','obsidian','bamboo','ivory','coral','clockwork','crystal','serpent'],
  head: ['wings','bloom','crescent','orrery','spire','thorn','lotus','antlers','tide','escapement','glacier','cobra'],
  core: ['moon','rose','amethyst','solar','storm','singularity','butterfly','eye','pearl','dial','snowflake','emerald'],
  finish: ['silver','champagne','gold','copper','verdigris','blacksteel','cloisonne','bone','nacre','damascus','cobalt','garnet'],
  dye: ['natural','blush','ivory','teal','wine','night','lilac','moss'],
};
const keys = Object.keys(slots);
const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';

export function staffCode(design) {
  if (!design) return '';
  let code = '1';
  for (const key of keys) {
    const value = key === 'dye' ? design.dye ?? 'natural' : design[key];
    const digit = alphabet[slots[key].indexOf(value)];
    if (!digit) return '';
    code += digit;
  }
  return code;
}

export function localStaffCode() {
  return staffCode(getEquipped());
}

// The original staff, a missing field from a previous build and unknown
// appearances all use the game's existing default model.
export function readStaffCode(code) {
  if (typeof code !== 'string' || code.length !== 6 || code[0] !== '1') return null;
  const design = {};
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i], value = slots[key][alphabet.indexOf(code[i + 1])];
    if (!value) return null;
    if (key === 'dye' ? value !== 'natural' && !Object.hasOwn(dyes,value) : !options[key].includes(value)) return null;
    design[key] = value;
  }
  return design;
}

export function normalizeStaffCode(code) {
  return readStaffCode(code) ? code : '';
}
