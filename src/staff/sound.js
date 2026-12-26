// Keep the tactile cues on the menu bus. The spell layer is optional on phones.
const cues = {
  hover: ['clicks', 'move', 0.16],
  open: ['paper', 'start', 0.45],
  part: ['paper', 'move', 0.14],
  select: ['clicks', 'choose', 0.09],
  fit: ['clicks', 'back', 0.15],
  bind: ['clicks', 'choose', 0.6],
  equip: ['clicks', 'start', 0.7],
  close: ['paper', 'back', 0.4],
};

export function workshopSound(sound) {
  const next = new Map();
  let hoverAfter = 0, lastAction = -1;
  return function cue(name) {
    if (!sound || sound.quiet || sound.master === 0 || sound.ctx.state !== 'running') return;
    if (!Object.hasOwn(cues, name)) return;
    const now = sound.ctx.currentTime;
    const [set, what, gap] = cues[name];
    if (now < (next.get(name) ?? 0)) return;
    if (name === 'hover' ? now < hoverAfter : now - lastAction < 0.06) return;

    const sample = set === 'clicks' ? 'click' : what === 'start' ? 'leaf' : 'page';
    if (!sound.has(sample)) return;
    next.set(name, now + gap);
    if (name !== 'hover') lastAction = now;
    hoverAfter = now + Math.max(0.18, gap);

    // No late downloads or timers. Binding swells, fitting just glints.
    const bubbles = name === 'equip' && sound.has('bubbles');
    sound.cue('menu', { set, what: name === 'equip' && !bubbles ? 'choose' : what });
    if (sound.has('glint')) {
      if (name === 'fit') sound.cue('barrier', { what: 'lay' });
      if (name === 'bind') sound.cue('constellation', { what: 'begin' });
    }
  };
}
