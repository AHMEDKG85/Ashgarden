import * as THREE from 'three';
import { createAtmosphere } from './atmosphere.js';
import { gallery, lighting, parts, release } from './gallery.js';

const shades={amethyst:'#e190ff',singularity:'#f794ff',storm:'#71bcff',rose:'#ff739d',moon:'#92d9ff',solar:'#ffae35',
  butterfly:'#ffbf46',eye:'#ff492c',pearl:'#46f0ee',dial:'#ffc464',snowflake:'#95e6ff',emerald:'#37f495'};
const mix=(a,b,k)=>a+(b-a)*k;

export function createStage(el,state){
  const renderer=new THREE.WebGLRenderer({canvas:el.querySelector('.models'),antialias:true,alpha:true});
  const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,.5,-.5,.01,20);
  camera.position.z=6;
  lighting(scene);
  const thumbs=gallery(renderer);
  const air=createAtmosphere(el.querySelector('.air'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rigs=new Map(), tint=new THREE.Color();
  let w=0,h=0,aspect=1,spin=0,time=0,last=0,id;

  // One pivot for the assembled staff. Keep the parts joined throughout
  // a camera move, and don't rebuild geometry to change the metalwork.
  function releaseRig(rig){
    release(rig.frame);
    for(const model of Object.values(rig.selected))release(model.body);
  }
  function staff(key,config,x,y,scale,z,turn,pivot=-.45){
    let rig=rigs.get(key);
    if(!rig){
      const frame=new THREE.Group();
      scene.add(frame);
      rig={frame,models:{},selected:{},x,y,scale,z,turn,pivot};
      rigs.set(key,rig);
    }
    for(const [part,make] of Object.entries(parts)){
      const code=part==='head'?config.head+'-'+config.shaft:
        part==='core'&&config.core==='amethyst'?config.core+'-'+config.finish:config[part];
      const old=rig.models[part], selected=rig.selected[part];
      // While browsing, park only the original part (never the whole list).
      // Leaving the grid restores it without re-carving or uploading it again.
      if(selected&&(!state.preview||selected.code===code)){
        delete rig.selected[part];
        if(selected.code===code){
          release(old.body);
          rig.frame.add(selected.body);
          rig.models[part]=selected;
          continue;
        }
        release(selected.body);
      }
      if(old?.code===code)continue;
      if(old&&state.preview&&!selected){
        rig.selected[part]=old;
        old.body.removeFromParent();
      }else if(old)release(old.body);
      const body=make(config);
      rig.frame.add(body);
      rig.models[part]={body,code};
    }
    rig.target={config,x,y,scale,z,turn,pivot};
  }

  function layout(design,mode){
    const sway=Math.sin(time*1.4)*.006;
    const turn=spin+Math.sin(time*.8)*.105;
    if(mode==='rack'){
      const tall=aspect<=1;
      state.slots.forEach((cfg,i)=>{
        if(!cfg)return;
        const spacing=tall?.232:Math.min(.157,.111*Math.max(1,1.778/aspect));
        const s=Math.min(.378,aspect*spacing*2.53);
        staff('slot'+i,cfg,(tall?.517:.508)+(i-1.5)*spacing,.727-.8*s,s,0,i===state.selected?turn:.18);
      });
    }else if(mode==='bind'){
      staff('main',design,.5,.431,.465,0,turn);
    }else if(mode==='name'||mode==='discard'){
      const tall=aspect<=1;
      staff('main',design,.5,mode==='name'?.335:.43,tall?Math.min(.30,.6*aspect):Math.min(.34*aspect,.63),tall?-.45:-1.29,turn);
    }else{
      const kind=state.category;
      const close=kind==='head'||kind==='core'||kind==='finish';
      if(close!==state.alternate){
        const metal=kind==='finish';
        // Aim the lower shaft through the bottom of the frame, even
        // on narrow screens, leaving the label and the grid clear.
        const tilt=-Math.atan(aspect*(metal?.72:.59));
        staff('main',design,metal?.518:.532,(metal?.376:.351)+sway,
          Math.min(metal?1.2:1.5,aspect*1.72),Math.max(-.73,tilt),turn,metal?.062:.155);
      }else{
        const z=-Math.atan(aspect*1.27);
        const s=Math.min(.86*aspect/-Math.sin(z),.57/Math.cos(z))/1.61;
        staff('main',design,.501,.365+sway,s,z,turn);
      }
    }
  }
  function draw(now){
    id=requestAnimationFrame(draw);
    const width=el.clientWidth,height=el.clientHeight;
    if(!width||!height||document.hidden)return;
    const resized=width!==w||height!==h;
    if(resized){
      w=width;h=height;aspect=w/h;
      const ratio=Math.min(2,Math.max(devicePixelRatio,Math.min(1.5,Math.sqrt(1350000/(w*h)))));
      renderer.setPixelRatio(Math.min(ratio,Math.sqrt(3200000/(w*h))));
      renderer.setSize(w,h,false);
      camera.left=-aspect*.5;camera.right=aspect*.5;camera.updateProjectionMatrix();
    }
    const dt=Math.min(.05,(now-last)*.001);
    last=now;
    const soft=reduced.matches;
    if(!soft)time+=dt;
    const k=soft||resized?1:1-Math.exp(-dt*12);
    spin=mix(spin,state.spin,k);
    const {mode,category}=state,design=state.preview??state.config;
    const age=(now-state.since)*.001, change=(now-state.changedAt)*.001;
    const bind=mode==='bind'?Math.min(1,age*3):0;
    const energy=mode==='edit'&&!soft?Math.max(0,1-(now-state.fit)/640):0;
    const color=shades[design.core];
    for(const rig of rigs.values())rig.target=null;
    layout(design,mode);
    for(const [key,rig] of rigs){
      const t=rig.target;
      if(!t){releaseRig(rig);rigs.delete(key);continue}
      for(const f of ['x','y','scale','turn','pivot','z'])rig[f]=mix(rig[f],t[f],k);
      rig.frame.position.set((rig.x-.5)*aspect,.5-rig.y,0);
      rig.frame.rotation.set(0,rig.turn,rig.z,'ZYX');
      rig.frame.scale.setScalar(rig.scale);
      tint.set(shades[t.config.core]);
      const light=mode==='edit'&&category==='finish'&&!soft?mix(-1.05,.54,Math.min(1,change*1.58)):-3;
      for(const [kind,{body}] of Object.entries(rig.models)){
        const core=kind==='core';
        const pull=core&&category==='core'&&energy?Math.max(0,energy*2-1)**2:0;
        body.position.y=(core?.198+.14*pull:0)-rig.pivot;
        body.userData.recolour?.(t.config.dye);
        body.userData.polish?.(t.config.finish,light);
        body.userData.tick?.(time,Math.max(energy,bind*.76),tint);
      }
    }
    air.draw(time,{mode,bind,charge:energy,x:.5,y:.84,scale:bind?(aspect<=1?1.5:.9):0,color});
    thumbs.draw(mode==='edit'&&!state.preview);
    renderer.render(scene,camera);
  }
  id=requestAnimationFrame(draw);
  return {showTiles:thumbs.show,warmTiles:thumbs.warm,dispose(){
    cancelAnimationFrame(id);
    for(const rig of rigs.values())releaseRig(rig);
    thumbs.dispose();air.dispose();renderer.dispose();renderer.forceContextLoss();
  }};
}
