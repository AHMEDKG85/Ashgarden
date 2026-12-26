import { localStaffCode } from './staff/appearance.js';
import { createRemoteStaff } from './staff/remote.js';

// Both duels use the reliable room, even if movement has a direct link.
// The two sides exchange cosmetics after 'go', never in the pose stream
// or score report. Older players and practice opponents keep the original.
export function createDuelStaff(held) {
  let pair = null;

  function announce(reconnect = false) {
    if (!pair || !pair.meUp || !pair.themUp) return;
    const code = localStaffCode();
    if (code === pair.sent && !(reconnect && code)) return;
    try {
      pair.room.send({ k: 'staff', code }, { to: pair.id });
      pair.sent = code;
    } catch { /* An unavailable room must never delay the fight. */ }
  }
  const changed = () => announce();
  function clear() {
    if (!pair) return;
    window.removeEventListener('sm-staff-change', changed);
    pair.remote?.dispose();
    pair = null;
  }
  function start(room, player) {
    clear();
    if (!held) return;
    pair = { room, id: player.id, meUp: true, themUp: true, sent: '', remote: null };
    window.addEventListener('sm-staff-change', changed);
    queueMicrotask(changed);
  }
  function receive(room, from, code) {
    if (pair?.room !== room || from !== pair.id) return;
    pair.remote ??= createRemoteStaff(held);
    pair.remote.set(code);
  }
  function connection(room, up, player = null) {
    if (pair?.room !== room || (player && player.id !== pair.id)) return;
    const side = player ? 'themUp' : 'meUp';
    if (pair[side] === up) return;
    pair[side] = up;
    if (up) announce(true);
  }
  return { start, clear, receive, connection };
}
