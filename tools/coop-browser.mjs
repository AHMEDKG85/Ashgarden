// Shared desktop lobby harness. One Chrome process, isolated players and an
// ephemeral loopback room. No real mouse capture or live Patch connections.
// Add --staff to the boss check to mix equipped and original staffs.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { guard } from './no-pointer-lock.mjs';
import { friendsServer } from './friends-server.mjs';
import { designs } from '../src/staff/catalog.js';
import { staffCode } from '../src/staff/appearance.js';

guard(chromium);
const count = process.argv.includes('--four') ? 4 : 2;
const shots = process.argv.includes('--shots');
const clean = s => String(s).replace(/(?:https?|wss?):\/\/[^/]+\/[\w-]{32}\//gi, '[local room]/');

// Check every seat on every screen. The wizard in the local camera can be
// hidden, but each remote wizard must actually carry the selected mesh.
export async function checkPartyStaffs(pages, selection) {
  const expected = selection.map(d => d && { shaft: d.shaft, code: staffCode(d) });
  await Promise.all(pages.map((page, mine) => page.waitForFunction(({ mine, expected }) => {
    const party = lab.coop;
    return party.seat === mine && expected.every((design, seat) => {
      const model = party.wizards.seats[seat]?.model, rig = model?.held.group;
      if (!rig || (seat !== mine && !model.body.visible)) return false;
      const original = rig.children.find(c => c.geometry?.attributes.coil);
      const custom = rig.children.filter(c => c.name === 'Workshop staff');
      if (!original || original.visible !== (design === null) || custom.length !== (design ? 1 : 0)) return false;
      if (design && custom[0].userData.staffCode !== design.code) return false;
      const shaft = design ? custom[0].getObjectByName(design.shaft) : original;
      if (!shaft?.isMesh) return false;
      let node = shaft;
      while (node && node !== model.body && node.visible) node = node.parent;
      return node === model.body;
    });
  }, { mine, expected })));
}

export async function choose(p, digit, key) {
  await p.keyboard.press('Digit' + digit);
  await p.waitForFunction(key => lab.spells.cast.key === key && lab.spells.cooldown <= 0, key);
}

export async function cast(p) {
  await p.mouse.down();
  await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await p.mouse.up();
}

export async function runBossCheck(id, combat) {
  const night = id === 'night', name = night ? 'Erebus' : 'Hyperion';
  const maxBoss = night ? (count === 4 ? 6820 : 3740) : (count === 4 ? 3100 : 1700);
  const room = friendsServer('127.0.0.1', night ? { erebus: true } : { hyperion: true });
  const out = (night ? 'shots/erebus-' : 'shots/coop-') + count;
  const pages = [], errors = [];
  const selection = process.argv.includes('--staff') ? [designs[9], designs[11], null, designs[7]].slice(0, count) : null;
  const each = fn => Promise.all(pages.map(fn));
  const check = (fn, arg) => each(p => p.waitForFunction(fn, arg));
  const capture = name => shots && each((p, i) => p.screenshot({ path: out + '/' + name + '-' + i + '.jpg' }));
  let browser, stage;
  function step(s) { console.log(s); stage = s; }

  async function begin(page, i, boss) {
    await page.waitForFunction(() => window.lab?.ready, null, { timeout: 150000 });
    assert(await page.evaluate(night => !!lab.coop && !!lab.titan !== night &&
      !!lab.nightFight === night && !lab.friends && !lab.versus, boss === 'night'), 'wrong mode on seat ' + i);
    await page.mouse.click(480, 270);
    if (i !== 0) await page.waitForFunction(() => !!document.pointerLockElement);
  }

  async function lobby() {
    await each((p, i) => p.waitForFunction(([n, id]) => {
      const { seat, data } = lab.coop;
      return seat === id && data?.phase === 'waiting' && data.players.length === n &&
        data.players.every(player => player.ready) && !document.hidden;
    }, [count, i]));
    if (selection) await checkPartyStaffs(pages, selection);
  }

  async function reload(action, boss) {
    const navigation = each(p => p.waitForEvent('framenavigated', {
      predicate: f => f === p.mainFrame() && new URL(f.url()).searchParams.get('boss') === boss,
      timeout: 150000,
    }));
    await Promise.all([navigation, action()]);
    await each((p, i) => begin(p, i, boss));
    await lobby();
  }

  async function rematch() {
    await pages[0].keyboard.press('Enter');
    await lobby();
    await check(hp => lab.bossHud.boss === hp && lab.coop.data.players.every(player => player.hp === 100), maxBoss);
  }

  try {
    if (shots) mkdirSync(out, { recursive: true });
    room.server.listen(0, '127.0.0.1');
    await once(room.server, 'listening');
    const { host, laptop, guest, third, fourth } = room.links();
    const origin = new URL(host).origin;
    const redirect = await fetch(laptop, { redirect: 'manual' });
    assert.equal(redirect.status, 302);
    assert.equal(new URL(redirect.headers.get('location'), origin).href, guest);
    browser = await chromium.launch({ channel: 'chrome', headless: true, args: [
      '--mute-audio', '--disable-background-networking', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    ] });
    for (const url of [host, guest, third, fourth].slice(0, count)) {
      const i = pages.length;
      step('Load participant ' + i);
      const page = await browser.newPage({ viewport: { width: 960, height: 540 }, serviceWorkers: 'block' });
      pages.push(page);
      if (selection?.[i]) await page.addInitScript(design => {
        localStorage.setItem('small-magic.staff.1', JSON.stringify({ active: 0, slots: [design] }));
      }, selection[i]);
      page.setDefaultTimeout(20000);
      page.on('pageerror', e => errors.push(i + ' ' + clean(e.message)));
      page.on('crash', () => errors.push(i + ' renderer crash'));
      page.on('console', m => {
        if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico'))
          errors.push(i + ' ' + clean(m.text()).slice(0, 300));
      });
      await page.route('**/*', r => r.request().url().startsWith(origin + '/') ||
        /^(blob|data):/.test(r.request().url()) ? r.continue() : r.abort());
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
      const response = await page.goto(url + '&q=low&nosound&nopad', { waitUntil: 'domcontentloaded' });
      assert(response.ok(), 'seat ' + i + ' HTTP ' + response.status());
      await begin(page, i, id);
    }
    const [leader, friend] = pages;
    step('Check shared roster and start ' + name);
    await lobby();
    await capture('waiting');
    await leader.keyboard.press('Enter');
    await check(hp => lab.coop.data.phase === 'fight' && lab.coop.data.maxBoss === hp &&
      lab.bossHud.boss === hp && !!document.pointerLockElement, maxBoss);
    await check(() => lab.coop.data.players.every(({ seat }) => seat === lab.coop.seat ||
      lab.coop.wizards.seats[seat]?.model?.body.visible));
    await check(() => {
      const pins = [...document.querySelectorAll('.cp-pin:not([hidden])')];
      const others = lab.coop.data.players.filter(p => p.seat !== lab.coop.seat);
      return pins.length === others.length && others.every(p =>
        pins.some(el => Number(el.dataset.seat) === p.seat && el.querySelector('bdi').textContent === p.name));
    });
    if (selection) {
      step('Verify every staff in the party on each screen');
      await checkPartyStaffs(pages, selection);
    }
    await capture('party');
    await combat({ leader, friend, maxBoss, each, check, capture, step, rematch });
    if (process.argv.includes('--swap')) {
      step('Host switches bosses in the lobby, all guests follow');
      await reload(() => leader.locator('.cp-switch').click(), night ? 'sun' : 'night');
      await capture('swapped');
    }
    assert.deepEqual(errors, []);
    console.log('PASS %s, %d players', name, count);
  } catch (e) {
    console.error(stage, clean(e.stack), errors.slice(0, 6));
    await each(async (p, i) => {
      const state = await p.evaluate(() => {
        const g = window.lab;
        return { lock: !!document.pointerLockElement, seat: g?.coop?.seat, data: g?.coop?.data,
          staffs: g?.coop?.wizards?.seats.map(s => s && (s.model.held.group.getObjectByName('Workshop staff')?.userData.staffCode ?? 'stock')),
          boss: g?.bossHud?.boss, titan: g?.titan?.at, spell: g?.spells?.cast?.key, clip: g?.vermilion?.left,
          night: g?.nightFight && { state: g.nightFight.state, attack: g.nightFight.doing, falls: g.nightFight.falls,
            bound: g.nightFight.bound.on, guard: g.nightFight.guard.n, ending: g.nightFight.ending } };
      }).catch(() => null);
      console.error('seat', i, JSON.stringify(state));
    });
    if (shots) await capture('failure').catch(() => {});
    process.exitCode = 1;
  } finally {
    await browser?.close();
    room.close();
  }
}
