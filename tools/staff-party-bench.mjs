// node tools/staff-party-bench.mjs [--baseline=shots/preflight/before-remote] [--grade=low] [--seconds=8]
// Use --reverse to check for warm-up bias. By default compare stock vs equipped in dist. A saved baseline can also test
// a build that predates the feature. Only the host renders. Three lightweight
// peers do the real Patch handshake and keep sending idle poses at 20 Hz.
import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { guard } from './no-pointer-lock.mjs';
import { localServer } from './serve.mjs';
import { mockPatch } from './friends-mock-patch.mjs';
import { openFour } from './friends-four-check.mjs';
import { createPatchLink } from '../src/friends/patch-link.js';
import { staffCode } from '../src/staff/appearance.js';
import { designs } from '../src/staff/catalog.js';
import { summarizeFrames } from '../src/vale/perf.js';

const { values: args } = parseArgs({ options: {
  baseline: { type: 'string', default: 'dist' },
  'baseline-only': { type: 'boolean' },
  reverse: { type: 'boolean' },
  grade: { type: 'string', default: 'low' },
  seconds: { type: 'string', default: '8' },
} });
const { grade } = args, seconds = Number(args.seconds);
assert(['performance', 'low', 'medium', 'high'].includes(grade));
assert(seconds >= 2 && seconds <= 60);
const codes = [9, 11, 6].map(i => staffCode(designs[i]));
assert(codes.every(Boolean) && new Set(codes).size === 3);
const out = 'shots/staff-party-' + grade;
mkdirSync(out, { recursive: true });

function join(mock, room, seat, pos, staff) {
  const token = 'guest' + seat;
  const me = { id: token, name: 'Guest ' + seat, connected: true };
  const events = new EventEmitter();
  const client = mock.attach(me, ({ event, args }) => {
    if (event === 'stream') args[0] = Buffer.from(args[0], 'base64');
    events.emit(event, ...args);
  });
  const request = (type, payload) => client.call({ type, token, ...payload });
  assert(!request('join', { options: { code: room.code } }).error);
  const sdk = Object.assign(events, {
    me, code: room.code, data: room.data, status: 'connected',
    leave: client.close,
    send(d, { to } = {}) { request('send', { json: JSON.stringify({ t: 'send', d, to }) }); },
    stream(bytes) { request('stream', { encoded: Buffer.from(bytes).toString('base64') }); return true; },
  });
  Object.defineProperty(sdk, 'players', { get: () => room.players });
  const [x, y, z] = pos;
  const frame = {
    p: pos, v: [0, 0, 0], eye: [x, y + 1.66, z], tip: [x - .3, y + 1.6, z + .45],
    y: -Math.PI / 2, pitch: 0, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2], fov: 70, aspect: 16 / 9,
    down: false, dash: false, grounded: true, levitating: false, hand: 'fire', guard: false,
  };
  let timer;
  const link = createPatchLink({
    openRoom: async () => ({ room: sdk, host: false }),
    onStatus() {},
    onMessage({ op, epoch, id }, from) {
      if (from !== 0 || op !== 'end') return;
      link.send({ op: 'joined', epoch, id, frame, staff }, 0);
      let n = 0;
      clearInterval(timer);
      timer = setInterval(() => link.send({ op: 'player', epoch, n: ++n, frame }), 50);
    },
  });
  return () => { clearInterval(timer); link.close(); };
}

async function measure(browser, tag, folder, staffs) {
  console.log(tag, folder, grade, seconds + 's');
  const server = localServer(folder), mock = mockPatch(), guests = [], errors = [];
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port + '/';
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  try {
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
    await page.route('**/*', r => r.request().url().startsWith(origin) ? r.continue() : r.abort());
    await page.routeWebSocket('**/*', s => s.close());
    await page.addInitScript(() => { navigator.getGamepads = () => []; });
    await mock.install(page, { name: 'Host' });
    await openFour(page, 0, origin + '?sandbox&nosound&nopad&q=' + grade + '&friends=host');
    await page.waitForFunction(() => lab.friends?.mine === 0 && lab.friends.players.length === 1);
    const [room] = mock.rooms.values();
    const positions = await page.evaluate(() => {
      lab.third = false;
      lab.walker.place(-113, 25, Math.PI / 2);
      lab.walker.pitch = .08;
      lab.vale.resetCamera();
      lab.friends.travel();
      // Leave the right side of the screen clear for the host's own staff.
      return [21.4, 23.4, 25.4].map(z => [-108, lab.world.ground(-108, z), z]);
    });
    for (let i = 1; i <= 3; i++) {
      guests.push(join(mock, room, i, positions[i - 1], staffs[i - 1]));
      await page.waitForFunction(i => lab.friends.active(i) && lab.friends.seats[i].model.body.visible, i, { timeout: 15000 });
    }
    await page.waitForTimeout(2000);
    await page.screenshot({ path: out + '/' + tag + '.jpg', quality: 88 });
    const sample = await page.evaluate(async ({ seconds, tag }) => {
      const { camera, friends, renderer, vale: { perf } } = lab;
      const check = () => friends.seats.slice(1).map(({ model }, i) => {
        const tip = model.held.heart(camera.position.clone()).project(camera);
        const equipped = model.held.group.getObjectByName('Workshop staff');
        if (!friends.active(i + 1) || !model.body.visible || !model.held.group.visible ||
            !tip.toArray().every(n => Math.abs(n) <= 1) || equipped?.visible === false)
          throw Error('Staff out of view at seat ' + (i + 1));
        return equipped?.userData.staffCode ?? '';
      });
      const before = check();
      perf.reset();
      perf.start(tag);
      await new Promise(resolve => setTimeout(resolve, seconds * 1000));
      const { rows, after } = perf.stop(true);
      await perf.settleQueries();
      return { rows, after, before, codes: check(), grade: lab.grade.name, glError: renderer.getContext().getError() };
    }, { seconds, tag });
    assert.deepEqual(sample.before, staffs);
    assert.deepEqual(sample.codes, staffs);
    assert.equal(sample.grade, grade);
    assert.deepEqual([...errors, ...mock.stats.errors], []);
    assert.equal(sample.glError, 0);
    const summary = summarizeFrames(sample.rows);
    assert(summary.fps && summary.calls && summary.triangles);
    console.log({ fps: summary.fps.toFixed(1), p95ms: summary.interval.p95.toFixed(2),
      gpuMs: summary.glMs?.p50.toFixed(2), calls: summary.calls.p50, triangles: summary.triangles.p50 });
    return { tag, folder, grade, seconds, staffs, summary, stats: sample.after, network: mock.stats };
  } finally {
    for (const leave of guests) leave();
    await page.close();
    server.close();
    server.closeAllConnections();
  }
}

guard(chromium);
const browser = await chromium.launch({ channel: 'chrome', headless: true,
  args: ['--mute-audio', '--disable-background-networking'] });
try {
  const cases = [['stock', args.baseline, ['', '', '']]];
  if (!args['baseline-only']) cases.push(['equipped', 'dist', codes]);
  if (args.reverse) cases.reverse();
  const results = [];
  for (const entry of cases) results.push(await measure(browser, ...entry));
  writeFileSync(out + '/results.json', JSON.stringify(results, null, 2) + '\n');
  console.log(out + '/results.json');
} finally {
  await browser.close();
}
