import { FRIEND_COLOURS, friendName } from '../friends/colours.js';
import { markerIcons, createMarkerRenderer } from '../friends/markers.js';
import { glyph, kindOf } from '../pads.js';
import { nearestDowned } from './party.js';
import './hud.css';
import { flourish, sparkle, crown, chain } from '../friends/ornaments.js';

const set = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const show = (node, visible) => { if (node.hidden === !!visible) node.hidden = !visible; };
const progress = (node, n) => {
  const value = 'scaleX(' + Math.min(1, Math.max(0, n)).toFixed(3) + ')';
  if (node.style.transform !== value) node.style.transform = value;
};
const blocked = () => document.body.matches('.menued,.booked,.shot,.titled') ||
  !!document.querySelector('#title:not([hidden]):not(.gone), .tm-reading');

export function createCoopHud({host, start, retry, camera, boss, level = 'normal',
  copyInvite, invite, leave, switchBoss, pad, lock}) {
  const night = boss === 'night', name = night ? 'Erebus' : 'Hyperion';
  const other = night ? 'Hyperion' : 'Erebus';
  const levels = ['easy','normal','hard'];
  const root = document.createElement('section');
  root.id = 'coop-hud';
  root.hidden = true;
  root.dataset.boss = night ? 'night' : 'sun';
  root.innerHTML = `
    <div class="cp-screen" role="dialog" aria-modal="true" aria-labelledby="cp-title" hidden>
      <div class="cp-frame">
      <div class="cp-corners" aria-hidden="true">${flourish.repeat(4)}</div>
      <button type="button" class="cp-leave" aria-label="Leave party" aria-keyshortcuts="Backspace" title="Leave party" hidden>
        <kbd data-pad="east" data-key="Backspace"></kbd><span aria-hidden="true">×</span>
      </button>
      <div class="cp-portrait" aria-hidden="true">
        <img src="ui/boss-${night?'night':'sun'}.webp" alt="" draggable="false">
        <span>${name}</span>
      </div>
      <div class="cp-panel">
        <div class="cp-kind"></div>
        <h1 id="cp-title"></h1>
        <div class="cp-group" role="group" aria-label="Party" aria-live="polite"></div>
        <div class="cp-actions">
          <button type="button" class="cp-copy" hidden>${chain}<span>Copy invite link</span><kbd data-pad="west" data-key="C"></kbd></button>
          <button type="button" class="cp-play" hidden><span></span><kbd data-pad="south" data-key="Enter"></kbd></button>
        </div>
        <input class="cp-link" type="text" readonly aria-label="Party invite link" hidden>
        <p class="cp-description" role="status"></p>
        <div class="cp-choices" hidden>
          <button type="button" class="cp-switch"><kbd data-pad="north" data-key="B"></kbd>Switch to ${other}</button>
          <button type="button" class="cp-level" title="Change difficulty"><kbd data-pad="r1" data-key="E"></kbd><span></span></button>
        </div>
      </div>
      </div>
    </div>
    <div class="cp-fight" hidden>
      <div class="cp-markers" aria-hidden="true"></div>
      <div class="cp-roster"></div>
      <div class="cp-info">
        <div class="cp-time"></div>
      </div>
      <div class="cp-hint" hidden>
        <span></span>
        <button type="button" class="cp-hold">Hold to revive</button>
        <div class="cp-line"><i></i></div>
      </div>
      <div class="cp-grab" hidden>Click to take control</div>
    </div>
  `;
  document.body.append(root);
  const find = s => root.querySelector(s);
  const screen = find('.cp-screen'), kind = find('.cp-kind'), title = find('h1'), group = find('.cp-group');
  const description = find('.cp-description'), play = find('.cp-play'), playText = play.querySelector('span');
  const copy = find('.cp-copy'), caption = copy.querySelector('span'), link = find('.cp-link');
  const back = find('.cp-leave'), choices = find('.cp-choices'), swap = find('.cp-switch'), difficulty = find('.cp-level');
  const grab = find('.cp-grab'), keys = [...root.querySelectorAll('kbd')];
  set(difficulty.querySelector('span'), level[0].toUpperCase() + level.slice(1));
  const fight = find('.cp-fight'), roster = find('.cp-roster'), time = find('.cp-time');
  const hint = find('.cp-hint'), prompt = hint.querySelector('span'), hold = find('.cp-hold'), line = find('.cp-line');
  const fill = line.querySelector('i'), layer = find('.cp-markers');
  const seats = FRIEND_COLOURS.map((colour, seat) => {
    function make(parent, cls, markup) {
      const el = document.createElement('div');
      el.className = cls;
      el.style.setProperty('--ink', colour);
      el.innerHTML = markup;
      parent.append(el);
      return el;
    }
    const card = make(group, 'cp-card vacant', `<div class="cp-seal" aria-hidden="true">
      <i><img alt="" draggable="false" hidden></i>${sparkle}${seat ? '' : crown}</div><bdi></bdi><em></em>`);
    const photo = card.querySelector('img');
    photo.addEventListener('error', () => { photo.hidden = true; });
    photo.addEventListener('load', () => { photo.hidden = !photo.naturalWidth; });
    const row = make(roster, 'cp-row', '<div><bdi></bdi><em></em></div><div class="cp-line"><i></i></div>');
    const pin = make(layer,'cp-pin','<div class="cp-caption"><bdi></bdi><em hidden></em></div>'+markerIcons);
    pin.hidden = true;
    pin.dataset.seat = seat;
    const [diamond, arrow] = pin.querySelectorAll('svg');
    return {seat,card,row,pin,photo,src:'',diamond,arrow,side:1,
      name:card.querySelector('bdi'), label:card.querySelector('em'),
      who:row.querySelector('bdi'), health:row.querySelector('em'), bar:row.querySelector('i'),
      area:pin.querySelector('bdi'), distance:pin.querySelector('em'), legend:pin.querySelector('.cp-caption')};
  });
  const draw = createMarkerRenderer(seats, camera, measure);

  let action, waiting, pointer = null, padHold = false, lastPad;
  const padActions = [invoke, () => { if (!back.hidden) leave(); }, copyLink, change, null, cycle];
  const held = padActions.map(() => false);
  let copying = false, closed = false, timer, keyboardFocus = false;
  function release() { pointer = null; padHold = false; }
  function invoke() {
    if (!action || blocked()) return;
    if (waiting && !lastPad && !document.documentElement.classList.contains('touch-mode')) lock?.();
    const run = action;
    action = null;
    run();
  }
  async function copyLink() {
    if (copying || !copyInvite || copy.hidden) return;
    copying = true;
    clearTimeout(timer);
    show(link,false);
    set(caption,'Copying…');
    let copied = false;
    try { copied = await copyInvite(); } catch { /* The browser may deny clipboard access. */ }
    copying = false;
    if (closed || copy.hidden) return;
    const url = invite?.(), manual = !copied && /^https?:\/\//i.test(url);
    set(caption,copied?'Link copied':manual?'Select link below':'Try copying again');
    if (manual) {
      link.value = url;
      show(link,true);
      link.focus();
      link.select();
    }
    timer = setTimeout(()=>set(caption,'Copy invite link'), 2500);
  }
  function change() {
    if (!choices.hidden) switchBoss?.(night?'sun':'night',level);
  }
  function cycle() {
    if (!choices.hidden) switchBoss?.(boss,levels[(levels.indexOf(level)+1)%levels.length]);
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || screen.hidden || blocked()) return;
    let call;
    if (e.code === 'Tab') {
      const buttons = [copy,play,link,swap,difficulty,back].filter(b => !b.hidden && !b.parentElement.hidden);
      if (buttons.length) {
        const i = buttons.indexOf(document.activeElement), n = buttons.length;
        const next = i < 0 ? (e.shiftKey ? n-1 : 0) : (i+(e.shiftKey ? -1 : 1)+n)%n;
        keyboardFocus = true;
        buttons[next].focus();
      }
      e.preventDefault(); e.stopImmediatePropagation();
      return;
    }
    if (keyboardFocus && (e.key === 'Enter' || e.code === 'Space') && screen.contains(e.target) && e.target.matches('button')) call = () => e.target.click();
    else if (e.key === 'Enter' || (!waiting && e.code === 'KeyR')) call = invoke;
    else if (e.code === 'KeyC' && !copy.hidden) call = copyLink;
    else if (e.code === 'Backspace' && !back.hidden) call = leave;
    else if (e.code === 'KeyB' && !choices.hidden) call = change;
    else if (e.code === 'KeyE' && !choices.hidden) call = cycle;
    if (!call) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) call();
  }
  function controller(gamepad, live, transitioned) {
    const type = gamepad ? kindOf(gamepad.id) : null;
    if (lastPad !== type) {
      for (const k of keys) {
        if (type) k.innerHTML = glyph(type,k.dataset.pad);
        else k.textContent = k.dataset.key;
      }
      lastPad = type;
    }
    // Never let the last dash of a fight also leave the room on defeat,
    // or a held menu button skip a second boss during a LAN reload.
    let pressed;
    for (let i=0; i<held.length; i++) {
      const down = !!gamepad?.buttons?.[i]?.pressed;
      if (down && !held[i]) pressed ??= padActions[i];
      held[i] = down;
    }
    padHold = live && held[2] && !document.hidden && !blocked();
    if (!live && !transitioned && pressed && !document.hidden && !blocked()) pressed();
  }
  // Leave the canvas free to take pointer lock on the guest's first click.
  for (const button of [screen,hold]) {
    for (const k of ['pointerdown','mousedown','pointerup','mouseup','touchstart','touchend']) {
      button.addEventListener(k,e=>e.stopPropagation());
    }
  }
  screen.addEventListener('pointerdown',()=>{keyboardFocus=false;});
  play.addEventListener('click',invoke);
  copy.addEventListener('click',copyLink);
  link.addEventListener('click',()=>link.select());
  back.addEventListener('click',()=>leave?.());
  swap.addEventListener('click',change);
  difficulty.addEventListener('click',cycle);
  hold.addEventListener('pointerdown',e=>{
    if (pointer !== null || e.button !== 0) return;
    e.preventDefault();
    hold.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
  });
  for (const k of ['pointerup','pointercancel','lostpointercapture']) {
    hold.addEventListener(k,e=>{ if (e.pointerId===pointer) release(); });
  }
  window.addEventListener('keydown', key, true);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);

  // Bounds are relative to screen centre. The boss bar moves from the
  // bottom to the top on touch, with the party list beneath it in portrait.
  function measure(w, h, touch) {
    const style = getComputedStyle(layer), em = parseFloat(style.fontSize);
    const insetX = parseFloat(style.paddingLeft), portrait = touch && h >= w;
    const halfWidth = Math.min((touch ? 6 : 8) * em, .42 * w), gap = 3.15 * em;
    const party = roster.getBoundingClientRect();
    const buttons = touch && document.getElementById('touch-play');
    const unit = buttons ? parseFloat(getComputedStyle(buttons).fontSize) : 46;
    const foot = h - parseFloat(style.paddingBottom) - em;
    const bar = touch ? (portrait ? unit * 4.7 : w < 360 ? 132 : 98) : .30 * h;
    const bottom = Math.max(1, foot - bar);
    const top = Math.min(bottom - 2 * gap, -h + parseFloat(style.paddingTop) +
      (portrait ? 225 : touch ? 63 : .16 * h) + 2.6 * em);
    const side = touch && !portrait ? foot - unit * 4 : bottom;
    function topAt(textAt) {
      const left = textAt + w - halfWidth;
      if (left < party.right) return Math.min(bottom - 2 * gap, Math.max(top, party.bottom - h + 2.6 * em));
      if (!touch && left < w * .68) return Math.min(bottom - 2 * gap, -.64 * h + 2.6 * em);
      return top;
    }
    return { w, h, em, insetX, halfWidth, gap, top, topAt, bottom, side, inlineEdges:true };
  }

  // Run after interpolation, rather than chasing the last 20 Hz network pose.
  function markers(actors, feet) {
    if (fight.hidden || !camera) return;
    let count = 0;
    for (const s of seats) {
      if (!s.listed) continue;
      count++;
      s.body = actors[s.seat]?.model.body;
      if (s.body) s.meters = feet.distanceTo(s.body.position);
    }
    draw(document.documentElement.classList.contains('touch-mode'), count);
  }

  function update(data,seat,connected,frames=[],controls=false,status={}) {
    show(root,true);
    const players=data?.players||[], me=players.find(p=>p.seat===seat);
    const phase=status?.ended?'ended':connected && data ? data.phase : 'connecting';
    const touch=document.documentElement.classList.contains('touch-mode');
    const gamepad=pad?.();
    waiting=phase==='waiting';
    const live=phase==='fight';
    const transitioned=root.dataset.phase!==phase;
    if(transitioned){ root.dataset.phase=phase; keyboardFocus=false; }
    show(screen,!live);
    show(fight,live);
    action=null;
    if (!waiting || !host || !copyInvite || players.length>=4) {
      show(copy,false);
      show(link,false);
    }
    if (!live) {
      if (transitioned) {
        draw(null);
        for (const s of seats) show(s.pin,false);
      }
      release();
      const ready=waiting&&players.length>=2&&players.every(p=>p.ready);
      const ending=phase==='won'||phase==='lost';
      show(back,!!leave);
      show(choices,host&&switchBoss&&(waiting||ending));
      if (host&&waiting&&copyInvite&&players.length<4) show(copy,true);
      show(group,waiting);
      if (waiting) for (const s of seats) {
        const p=players.find(entry=>entry.seat===s.seat);
        // A reused seat may belong to a new account. Always resolve a
        // portrait from this browser's SDK roster, never a host-sent URL.
        const profile = p && status.players?.find(member => member.seat === s.seat && member.name === p.name);
        const src = profile && status.portraits?.get(profile.id) || '';
        if (src !== s.src) {
          s.src = src;
          s.photo.hidden = true;
          if (src) s.photo.src = src;
          else s.photo.removeAttribute('src');
        }
        s.card.classList.toggle('vacant',!p);
        s.card.classList.toggle('ready',!!p?.ready);
        set(s.name,p?friendName(p):'Open');
        if (s.name.title!==s.name.textContent) s.name.title=s.name.textContent;
        set(s.label,p?(p.ready?(s.seat===0?(p===me?'You · Host':'Host'):p===me?'You':'Ready'):'Joining…'):'');
      }
      set(kind,(ending?name:'Co-op')+'  ·  '+level);
      set(title,ending?(phase==='won'?'Victory':'Defeat'):phase==='ended'?'Party closed':name);
      if (host&&ready) action=start;
      if (host&&ending) action=retry;
      show(play,!!action);
      set(playText,waiting?'Start fight':'Fight again');
      set(description,phase==='ended'?(status.reason||'This party is no longer available.')
        : ending?(host?'':'Waiting for the host to start again')
        : status.waitingForHost?'Waiting for the host to return…'
        : !waiting?(status?.reason?'Reconnecting…':host?'Opening the party…':'Joining the party…')
        : players.length<2?(host&&copyInvite?'Invite up to three friends to face '+name+'.':'Waiting for another wizard…')
        : !host?'Waiting for the host to start'
        : !ready?'Waiting for everyone to join…':'');
      show(description,!!description.textContent);
      controller(gamepad,false,transitioned);
      return;
    }

    controller(gamepad,true,transitioned);
    show(grab,!!me&&!touch&&!gamepad&&!controls&&me.hp>0);
    const nearest=me?.hp>0?nearestDowned(players,frames,seat):-1;
    const ally=nearest<0?null:players.find(p=>p.seat===nearest);
    const down=me&&me.hp<=0;
    for(const s of seats) {
      const p=players.find(entry=>entry.seat===s.seat);
      const other=p&&p!==me;
      show(s.row,other);
      // The nearest fallen ally already has a dedicated revive prompt.
      s.listed=!!other&&s.seat!==nearest&&!!frames[s.seat];
      if(!other)continue;
      const name=friendName(p);
      set(s.who,name);
      set(s.health,p.hp>0?String(Math.ceil(p.hp)):p.revive>0?'Reviving':'Down');
      s.row.classList.toggle('down',p.hp<=0);
      progress(s.bar,p.hp>0?p.hp/100:p.revive);
      s.downed=p.hp<=0;
      s.pin.classList.toggle('down',s.downed);
      set(s.area,name);
    }
    set(time,data.frozen>0?'Time stopped · '+Math.ceil(data.frozen)+'s'
      :data.cooldown>0?'Time ready in '+Math.ceil(data.cooldown)+'s':'');
    time.classList.toggle('frozen',data.frozen>0);
    show(hint,!me||down||ally);
    show(hold,touch&&ally);
    if (!ally||!controls) release();
    if(!hint.hidden) {
      const revive=down?me.revive:ally?.revive??0;
      set(prompt,!me?'Spectating · Join the next fight'
        :down?(revive>0?'Being revived':'You fell · Waiting for a revive')
        :touch?friendName(ally):'Hold '+(lastPad==='ps'?'□':lastPad?'X':'F')+' to revive '+friendName(ally));
      show(line,revive>0);
      progress(fill,revive);
    }
  }

  return {
    update, markers,
    get reviving(){return pointer!==null||padHold;},
    dispose(){
      closed=true;
      clearTimeout(timer);
      window.removeEventListener('keydown',key,true);
      window.removeEventListener('blur',release);
      document.removeEventListener('visibilitychange',release);
      release();root.remove();
    },
  };
}
