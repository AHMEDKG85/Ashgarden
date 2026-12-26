import { createStage } from './stage.js';
import { getRack, saveStaff, equipStaff } from './storage.js';
import { workshopSound } from './sound.js';
import { categories, names, choices, designs, sameDesign } from './catalog.js';
import { prepareGallery } from './gallery.js';
import { icon } from './illustrations.js';
import './workshop.css';

const base={...designs[2],name:''};
const designName=config=>designs.find(d=>sameDesign(d,config))?.name;
const coreName={singularity:'The Astral Thorn',amethyst:'Amethyst Bough',solar:'Daybreak',storm:'Tempest',rose:'Rosewater',moon:'Moonbeam',
  butterfly:'Golden Hour',eye:'The Watcher',pearl:'Salt & Sky',dial:'Borrowed Time',snowflake:'First Snow',emerald:'Wildheart'};

let preparing;
export function prepareWorkshop(){
  if(!preparing){
    const room=new Image();
    room.src='./ui/workshop.webp';
    const backdrop=Promise.race([room.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1200))]);
    preparing=Promise.all([backdrop,prepareGallery()]);
  }
  return preparing;
}

export function openWorkshop(root,sound,close,play) {
  const cue=workshopSound(sound);
  const rack=getRack();
  let slot=rack.active<0?rack.slots.indexOf(null):rack.active;
  let original={...base,...rack.slots[slot]};
  const state={ config:{...original},preview:null,mode:'edit',category:'designs',slots:rack.slots,
    selected:0,spin:0,alternate:false,fit:-Infinity,changedAt:-Infinity,since:performance.now() };
  let timer,drag,grid,items,hoverTimer,pending;
  const history=[],scrolls={};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  root.innerHTML='<div class="room"></div><div class="shade"></div><div class="view"><canvas class="air"></canvas><canvas class="models"></canvas></div><div class="actions"></div><div class="notice" role="status"></div>';
  const actions=root.querySelector('.actions'),notice=root.querySelector('.notice'),view=root.querySelector('.view');
  const stage=createStage(view,state);
  const ctrl=new AbortController();
  const stop=()=>{cue('close');close()};
  function add(parent,css,copy='',tag='div'){
    const node=document.createElement(tag);
    node.className=css;node.textContent=copy;parent.append(node);return node;
  }
  function button(id,css,label,run,parent=actions) {
    const b=add(parent,css,label,'button');
    b.dataset.action=id;b.type='button';
    b.onclick=run;
    b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag)cue('hover')};
    return b;
  }
  const find=id=>actions.querySelector('[data-action="'+id+'"]');
  function flash(label){
    notice.textContent=label;
    notice.getAnimations().forEach(a=>a.cancel());
    notice.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:2200});
  }
  const dirty=()=>!sameDesign(original,state.config);
  function back(){
    if(state.mode==='bind')open('rack',slot);
    else if(state.mode==='edit'){if(dirty())open('discard');else stop()}
    else if(state.mode==='rack'&&slot<0)stop();
    else open('edit');
  }
  function changeSlot(i){
    history.length=0;slot=i;original={...base,...getRack().slots[i]};
    state.config={...original};state.category='designs';state.spin=0;
  }
  function save(){
    const input=actions.querySelector('input');
    if(!input||slot<0)return;
    const persisted=saveStaff(slot,{...state.config,name:input.value.trim()||input.placeholder});
    changeSlot(slot);
    open('bind');
    timer=setTimeout(()=>open('rack',slot),reduced.matches?100:1250);
    if(!persisted)flash('Equipped for this visit only');
  }
  function caption(){
    const c=state.preview??state.config,kind=state.category;
    actions.querySelector('.item-name').textContent=kind==='designs'?
      designName(c)||c.name||'Custom staff':names[c[kind]];
  }
  function cancelHover(){
    clearTimeout(hoverTimer);
    pending=null;
  }
  // A pointer crossing the grid can hit several choices and the gaps between
  // them in one sweep. Keep the last preview until it settles on a new one.
  // Clicks, touch, keyboard and explicit drags always take effect immediately.
  function hover(config,e){
    if(e.pointerType!=='mouse'||e.buttons||drag)return;
    if(state.preview===config){cancelHover();return}
    const x=e.clientX,y=e.clientY;
    if(pending?.config===config&&Math.hypot(x-pending.x,y-pending.y)<5)return;
    cancelHover();
    pending={config,x,y};
    hoverTimer=setTimeout(()=>preview(config),config?55:145);
  }
  function preview(config){
    cancelHover();
    if(drag||state.mode!=='edit'||state.preview===config)return;
    state.preview=config;
    state.changedAt=performance.now();
    caption();
  }
  function mark(){
    const {category,config}=state;
    for(const [key,label] of Object.entries(categories)){
      const b=find(key);
      b.setAttribute('aria-pressed',String(key===category));
      b.setAttribute('aria-label',label+', '+(key==='designs'?designName(config)||'Custom':names[config[key]]));
    }
    items.forEach(({config:c},i)=>{
      const active=sameDesign(c,config);
      grid.children[i].setAttribute('aria-pressed',String(active));
    });
    stage.warmTiles(config);
    find('undo').disabled=!history.length;
    caption();
  }
  function choose(i){
    const {config,category}=state;
    const next=items[i].config;
    preview(null);
    if(sameDesign(config,next))return;
    if(history.length===60)history.shift();
    history.push({config,category});
    state.config=next;
    state.changedAt=state.fit=performance.now();
    cue('fit');
    // Changing wood drops an old dye, which can also change the thumbnail
    // of the previous shaft. The other grids stay in place during selection.
    if(category==='shaft'&&config.dye!==next.dye)populate();
    else mark();
  }
  // A mouse can also carry a fitting to the live staff. Touch
  // keeps vertical swipes available for scrolling the collection.
  function allowDrop(b,i){
    let press,held=false;
    b.onpointerdown=e=>{
      if(e.pointerType!=='mouse'||e.button!==0)return;
      cancelHover();held=false;
      press={id:e.pointerId,x:e.clientX,y:e.clientY};
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if(!press){hover(items[i].config,e);return}
      if(e.pointerId!==press.id)return;
      const image=b.querySelector('canvas');
      if(!image||(!held&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<7))return;
      if(!held){
        held=true;
        b.classList.add('is-held');
        preview(items[i].config);
      }
      image.style.left=e.clientX+'px';image.style.top=e.clientY+'px';
    };
    b.onlostpointercapture=()=>{
      press=null;
      b.classList.remove('is-held');
      b.querySelector('canvas')?.removeAttribute('style');
      if(held)preview(null);
    };
    b.onpointerup=e=>{
      if(!held||e.pointerId!==press?.id)return;
      const rect=view.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
      if(x<0||x>1||y<0||y>1)return;
      choose(i);
    };
    b.onclick=e=>{if(!held||!e.detail)choose(i)};
  }
  function scrollEdges(){
    const top=grid.scrollTop;
    grid.classList.toggle('more-above',top>1);
    grid.classList.toggle('more-below',top+grid.clientHeight<grid.scrollHeight-1);
  }
  const layoutObserver=new ResizeObserver(()=>{if(grid?.isConnected)scrollEdges()});
  function populate(){
    const {category,config}=state;
    cancelHover();state.preview=null;
    root.dataset.category=category;
    grid.replaceChildren();
    grid.setAttribute('aria-label',categories[category]);
    items=choices(category,config);
    items.forEach(({id,label,config:c},i)=>{
      const b=button(id,'choice','',()=>choose(i),grid);
      b.setAttribute('aria-label',label);
      add(b,'caption',label,'span');
      b.onpointermove=e=>hover(c,e);
      b.onpointerleave=e=>hover(null,e);
      b.onblur=()=>{if(state.preview===c)preview(null)};
      if(category==='finish')allowDrop(b,i);
    });
    stage.showTiles(grid,category,items);
    grid.scrollTop=scrolls[category]||0;
    scrollEdges();
    mark();
  }
  function browse(kind){
    scrolls[state.category]=grid.scrollTop;
    if(kind!==state.category)state.alternate=false;
    state.category=kind;
    state.fit=-Infinity;
    state.changedAt=-Infinity;
    populate();
  }
  function undo(){
    const entry=history.pop();
    if(!entry)return;
    state.config=entry.config;
    browse(entry.category);cue('part');
  }
  function editor(){
    add(actions,'title','Staff Workshop','h1');
    const tabs=add(actions,'tabs','', 'nav');
    const tab=(id,label,run)=>{
      const b=button(id,'category',label,run,tabs);
      b.insertAdjacentHTML('afterbegin',icon(id));
    };
    for(const [kind,label] of Object.entries(categories)){
      tab(kind,label,()=>{cue('part');browse(kind)});
    }
    tab('rack','My Staffs',()=>open('rack',Math.max(slot,0)));
    grid=add(actions,'gallery');
    grid.setAttribute('role','group');
    grid.onpointerleave=e=>{if(e.pointerType==='mouse'&&!e.buttons)preview(null)};
    grid.onscroll=()=>{
      scrollEdges();
      if(!grid.matches(':focus-within')||pending)preview(null);
    };
    layoutObserver.observe(grid);
    const tools=add(actions,'tools');
    const undoButton=button('undo','undo','↶',undo,tools);
    undoButton.setAttribute('aria-label','Undo');
    add(undoButton,'',' Undo','span');
    const zoom=button('zoom','zoom','',()=>{
      state.alternate=!state.alternate;cue('part');
    },tools);
    zoom.setAttribute('aria-label','Toggle close-up');
    zoom.title='Toggle close-up';
    zoom.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="10" cy="10" r="6.6"/><path d="M15 15l6 6M7 10h6m-3-3v6"/></svg>';
    const detail=add(actions,'detail');
    add(detail,'item-name');
    add(detail,'hint','Drag to rotate');
    button('bind','confirm','Save & Equip',()=>open('name'),detail);
    browse(state.category);
  }
  function naming(){
    add(actions,'name-title','Name your staff');
    const input=add(actions,'','', 'input');
    input.type='text';input.maxLength=30;input.autocomplete='off';input.spellcheck=false;
    input.placeholder=designName(state.config)||coreName[state.config.core];
    input.value=state.config.name;input.setAttribute('aria-label','Staff name');
    const resize=()=>input.style.setProperty('--chars',Math.max(16,input.value.length||input.placeholder.length));
    resize();input.oninput=resize;
    input.onkeydown=e=>{
      e.stopPropagation();
      if(e.isComposing)return;
      if(e.code==='Escape'){e.preventDefault();back()}
      else if(e.key==='Enter'){e.preventDefault();save()}
      else if(e.key==='Tab'){e.preventDefault();find(e.shiftKey?'back':'save').focus()}
    };
    button('save','confirm sole','Save & Equip',save);
    if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
  }
  function shelf(i){
    const {active,slots}=getRack();
    state.slots=slots;
    add(actions,'heading','My Staffs');
    slots.forEach((s,j)=>{
      const b=button('slot'+j,'slot',s?'':'+',()=>open('rack',j));
      b.setAttribute('aria-label',s?.name||'Empty slot '+(j+1));
      b.setAttribute('aria-pressed',String(i===j));
      b.style.setProperty('--n',j-1.5);
    });
    add(actions,'item-name',slots[i]?(slots[i].name+(active===i?'  ·  Equipped':'')):'Empty slot');
    const line=add(actions,'rack-row');
    if(dirty()){
      button('resume','confirm','Resume editing',()=>open('edit'),line);
      return;
    }
    if(active===i)button('play','confirm','Play Sandbox',play,line);
    else if(slots[i])button('equip','confirm','Equip',()=>{
      if(!equipStaff(i))flash('Equipped for this visit only');
      changeSlot(i);cue('equip');open('rack',i);
    },line);
    button('edit',slots[i]?'':'confirm',slots[i]?'Edit':'New Staff',()=>{
      changeSlot(i);open('edit');
    },line);
    if(active!==-1)button('original','original','Use original',()=>{equipStaff(-1);stop()});
  }
  function open(mode,index=0){
    clearTimeout(timer);cancelHover();
    if(grid?.isConnected)scrolls[state.category]=grid.scrollTop;
    layoutObserver.disconnect();
    Object.assign(state,{mode,selected:index,since:performance.now(),preview:null,fit:-Infinity});
    drag=null;
    root.dataset.mode=mode;
    actions.replaceChildren();
    if(mode!=='bind')button('back','back','‹  Back',back);
    switch(mode){
      case 'edit':editor();break;
      case 'rack':shelf(index);break;
      case 'name':naming();break;
      case 'bind':cue('bind');button('skip','original','Continue',back);break;
      case 'discard':{
        add(actions,'heading','Discard changes?');
        const line=add(actions,'rack-row');
        button('keep','confirm','Keep editing',back,line);
        button('discard','','Discard',stop,line);
        break;
      }
    }
  }
  function key(e){
    const c=e.code,focus=document.activeElement;
    if(c==='Escape'||c==='Backspace'){if(!e.repeat)back();return true}
    if(state.mode==='edit'&&c==='KeyZ'&&(e.ctrlKey||e.metaKey)){undo();return true}
    const list=[...actions.querySelectorAll('button:enabled,input')];
    const d={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-1,KeyW:-1,ArrowDown:1,KeyS:1,Tab:e.shiftKey?-1:1}[c];
    if(d){
      const horizontal=/Left|Right|KeyA|KeyD/.test(c);
      const index=list.indexOf(focus);
      let next;
      if(state.mode==='rack'&&horizontal){open('rack',(state.selected+d+4)%4);return true}
      if(state.mode==='edit'&&c!=='Tab'){
        const buttons=[...grid.children],i=buttons.indexOf(focus);
        const current=grid.querySelector('[aria-pressed=true]')||buttons[0];
        if(i>=0){
          if(horizontal&&d<0&&i%3===0)next=find(state.category);
          else next=buttons[i+d*(horizontal?1:3)]||find('bind');
        }else if(focus?.classList.contains('category')&&horizontal)next=current;
        else if(index<0)next=horizontal?current:find(state.category);
      }
      next??=list[index<0?(d>0?0:list.length-1):(index+d+list.length)%list.length];
      next?.focus({preventScroll:true});
      if(state.mode==='edit'&&next?.parentElement===grid){
        next.scrollIntoView({block:'nearest'});
        preview(items[[...grid.children].indexOf(next)].config);
      }
      cue('hover');return true;
    }
    if(['Enter','Space','NumpadEnter'].includes(c)){
      if(!e.repeat){
        const b=list.includes(focus)?focus:actions.querySelector('.confirm,.choice[aria-pressed=true],.original');
        b?.click();
      }
      return true;
    }
    return false;
  }

  view.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||state.mode!=='edit')return;
    preview(null);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,spin:state.spin};
    view.setPointerCapture(e.pointerId);
  },{signal:ctrl.signal});
  view.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    state.spin=drag.spin+(dx+dy*.4)*.014;
  },{signal:ctrl.signal});
  view.addEventListener('lostpointercapture',()=>{drag=null},{signal:ctrl.signal});
  cue('open');open(slot<0?'rack':'edit');
  return {key,dispose(){clearTimeout(timer);cancelHover();layoutObserver.disconnect();ctrl.abort();stage.dispose()}};
}
