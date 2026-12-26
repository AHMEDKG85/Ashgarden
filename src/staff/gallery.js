import * as THREE from 'three';
import { makeShaft } from './shaft.js';
import { makeHead } from './head.js';
import { makeCore } from './core.js';
import { makeFitting } from './fittings.js';
import { categories, choices, designs } from './catalog.js';

export const parts={shaft:makeShaft,head:makeHead,core:makeCore};

export function release(root){
  root.removeFromParent();
  const assets=new Set();
  root.traverse(o=>{
    if(o.geometry)assets.add(o.geometry);
    for(const m of [].concat(o.material||[])){
      assets.add(m);
      if(m.map)assets.add(m.map);
      for(const u of Object.values(m.uniforms??{}))if(u.value?.isTexture)assets.add(u.value);
    }
  });
  for(const asset of assets)asset.dispose();
}

function imageKey(kind,c){
  if(kind==='designs')return [kind,c.head,c.core,c.shaft,c.dye,c.finish].join('/');
  if(kind==='shaft')return [kind,c.shaft,c.dye,c.finish].join('/');
  if(kind==='head'){
    const wood=['bloom','thorn','spire','crescent'].includes(c.head);
    return wood?[kind,c.head,c.shaft,c.dye,c.finish].join('/'):[kind,c.head,c.finish].join('/');
  }
  if(kind==='core'&&c.core==='amethyst')return [kind,c.core,c.finish].join('/');
  return kind+'/'+c[kind];
}

// The same meshes and shaders used in the large preview, photographed
// once from a predictable angle. Shafts show the carved section above the grip.
function pose(kind,c){
  const frame=new THREE.Group();
  const add=(model,y)=>{
    model.userData.tick?.(1.46,0);
    model.position.y=y;
    frame.add(model);
  };
  let span=1;
  if(kind==='shaft'){
    add(makeShaft(c),.215);
    span=.376;
    frame.rotation.z=-.62;
  }else if(kind==='head'||kind==='designs'){
    add(makeHead(c),-.157);
    if(kind==='designs')add(makeCore(c),.041);
    frame.rotation.z=-.13;
    span=.437;
  }else if(kind==='core'){
    add(makeCore(c),0);
    span=c.core==='singularity'?.21:.183;
  }else{
    const model=makeFitting(c.finish);
    model.userData.tick?.(1.53,0);
    model.position.y=-.50;
    frame.add(model);
    frame.rotation.x=.27;
    span=1.21;
  }
  frame.rotation.y=.13;
  frame.scale.setScalar(1/span);
  return frame;
}

export function lighting(scene){
  const sun=new THREE.DirectionalLight(0xffe1b9,2.2), rim=new THREE.DirectionalLight(0xffc58b,2);
  sun.position.set(3,4,3);rim.position.set(-3,2,-3);
  scene.add(sun,rim,new THREE.HemisphereLight(0xfff3de,0x574577,1.8));
}

// Rebuild with node tools/staff-gallery.mjs after changing the catalogue,
// art or framing. The baker and live previews use precisely the same pose.
export const tileSize=224,columns=8;
export const stockTiles=Object.keys(categories).flatMap(kind=>
  choices(kind,designs[2]).map(({config})=>({kind,config,key:imageKey(kind,config)}))
);

export function photographer(renderer){
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-.5,.5,.5,-.5,.01,20);
  camera.position.z=6;
  lighting(scene);
  const previous=new THREE.Vector4();
  return (kind,config,ctx,x=0,y=0)=>{
    const frame=pose(kind,config);
    scene.add(frame);
    const source=renderer.domElement,size=Math.min(tileSize,source.width,source.height);
    renderer.getViewport(previous);
    try{
      renderer.setViewport(0,0,size/renderer.getPixelRatio(),size/renderer.getPixelRatio());
      renderer.render(scene,camera);
      ctx.drawImage(source,0,source.height-size,size,size,x,y,tileSize,tileSize);
    }finally{
      renderer.setViewport(previous);
      release(frame);
    }
  };
}

const positions=new Map(stockTiles.map(({key},index)=>[key,index]));
let atlas,loading;
export function prepareGallery(){
  if(!loading){
    const image=new Image();
    image.src=new URL('./gallery.webp',import.meta.url).href;
    const decoded=image.decode().then(()=>{
      if(image.width===columns*tileSize&&image.height===Math.ceil(stockTiles.length/columns)*tileSize)
        atlas=image;
    }).catch(()=>{}); // A missing sheet falls back to the exact same live renderer.
    // If the request stalls, allow live tiles while the download finishes.
    loading=Promise.race([decoded,new Promise(resolve=>setTimeout(resolve,1200))]);
  }
  return loading;
}

// Share one renderer with the inspection camera. Stock art is ready on
// entry. Variants (e.g. an old dye or a new alloy) are prepared offscreen
// after a selection, with the active tab always first in line.
export function gallery(renderer){
  const shoot=photographer(renderer),cache=new Map();
  let active,queue=[],idleAfter=0,ready=false;
  prepareGallery().then(()=>{ready=true});
  const has=key=>(atlas&&positions.has(key))||cache.has(key);
  function blank(){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=tileSize;
    return canvas;
  }
  function paint({kind,config,key}){
    const canvas=blank();
    shoot(kind,config,canvas.getContext('2d'));
    cache.set(key,canvas);
    if(cache.size>48)cache.delete(cache.keys().next().value);
  }
  function getTile(key){
    if(atlas&&positions.has(key)){
      const i=positions.get(key),tile=blank();
      tile.getContext('2d').drawImage(atlas,i%columns*tileSize,Math.floor(i/columns)*tileSize,
        tileSize,tileSize,0,0,tileSize,tileSize);
      return tile;
    }
    const tile=cache.get(key);
    cache.delete(key);cache.set(key,tile);
    return tile;
  }
  function show(grid,kind,items){
    const tiles=items.map(({config})=>({kind,config,key:imageKey(kind,config)}));
    active={grid,tiles};
    if(!publish())grid.setAttribute('aria-busy','true');
  }
  function publish(){
    const {grid,tiles}=active;
    if(!tiles.every(t=>has(t.key)))return false;
    // A single DOM update for the complete tab, including offscreen rows.
    for(const [i,tile] of tiles.entries())grid.children[i].append(getTile(tile.key));
    grid.removeAttribute('aria-busy');
    active=null;
    return true;
  }
  function warm(config){
    queue=[];
    if(!atlas)return;
    for(const kind of Object.keys(categories)){
      for(const item of choices(kind,config)){
        const key=imageKey(kind,item.config);
        if(!has(key))queue.push({kind,config:item.config,key});
      }
    }
    idleAfter=performance.now()+160;
  }
  function draw(canWarm){
    if(!ready)return;
    if(active&&!active.grid.isConnected)active=null;
    if(active){
      const start=performance.now();
      for(const tile of active.tiles){
        if(!has(tile.key))paint(tile);
        if(performance.now()-start>5)break;
      }
      publish();
    }else if(canWarm&&performance.now()>idleAfter){
      while(queue.length&&has(queue[0].key))queue.shift();
      if(queue.length)paint(queue.shift());
    }
  }
  return {show,warm,draw,dispose(){active=null;queue=[];cache.clear()}};
}
