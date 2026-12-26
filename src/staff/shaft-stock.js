// The garden and foundry shafts use the same millimetre coordinates,
// indexed geometry and metal polish as the turned parts in shaft.js.
import * as THREE from 'three';
import { carveRelic, relicTimbers } from './shaft-relics.js';

const {sin, cos, abs, PI, sqrt} = Math;
const {smoothstep, lerp} = THREE.MathUtils;
const tau = PI*2;
const V = (...a) => new THREE.Vector3(...a);
const colour = value => new THREE.Color(value);

export const timbers = {
  ...relicTimbers,
  rosewood: ['#9d3847','#502135','#dc8574'],
  ironwood: ['#533a30','#261e22','#8e6855'],
  willow: ['#9b713d','#203936','#879e61'],
};

export function carveStock(name, tools) {
  const {compact, point, vertex, strip, base, metal, kinds} = tools;
  const {WOOD, METAL, LEAF, PETAL, WROUGHT, JADE, CHAR} = kinds;
  const rose = name === 'rosewood', iron = name === 'ironwood';
  const steel = colour('#766764'), coal = colour('#382725'), jade = colour('#33c9a1');
  const green = colour(rose ? '#46713f' : '#268865');
  const lime = colour(rose ? '#a7aa48' : '#83c651');
  const vine = colour(rose ? '#5e642b' : '#62702f');
  const petals = ['#ffbac5','#fd8eae','#d04473'].map(colour);
  const D = (high, low) => compact ? low : high;
  const radial = a => V(sin(a),0,cos(a));

  // Parallel-transport frame, so fine grooves stay on one side of a curl.
  function sweep(path, width, tint, kind, segments, sides) {
    const normal = V(0,0,1), binormal = V();
    let center, next = path(0), radius;
    strip(sides,segments,(s,t,i,j)=>{
      if (!i) {
        const prev = center || next;
        center = next;
        next = j === segments ? center : path((j+1)/segments);
        const dir = next.clone().sub(prev).normalize();
        if (abs(dir.dot(normal))>.992) normal.copy(abs(dir.x)<.75 ? V(1,0,0) : V(0,1,0));
        binormal.crossVectors(dir,normal).normalize();
        normal.crossVectors(binormal,dir);
        radius = typeof width === 'number' ? width : width(t);
      }
      const a = tau*s;
      const p = center.clone().addScaledVector(normal,radius*cos(a)).addScaledVector(binormal,radius*sin(a));
      vertex(p,tint,kind,a,.8+.22*cos(3*a+3*t));
    });
  }

  function leaf(pos, dir, width, tint) {
    const side = V(dir.y,-dir.x,0).normalize();
    strip(D(9,3),D(10,4),(u,t)=>{
      const x=2*u-1, w=width*sin(PI*t)**.82;
      const p=pos.clone().addScaledVector(dir,t).addScaledVector(side,w*x+width*.3*sin(t*tau));
      p.z+=w*(.61-.53*abs(x))+4*sin(t*4);
      const vein=abs(x)<.08 ? D(.77,.19) : 0;
      vertex(p,tint,LEAF,t,.39+.57*t+.23*x+vein);
    },false);
  }

  function flower(anchor, a, size) {
    const N = radial(a).add(V(0,.12,cos(a)<0?-.52:.58)).normalize();
    const U = V().crossVectors(V(0,1,0),N).normalize(), B = V().crossVectors(N,U);
    // Overlapping cups. A pale rolled lip catches the light over a berry heart.
    for(let ring=0;ring<3;ring++){
      const petalsInRing = 6-ring;
      const radius = size*(1-ring*.29);
      for(let i=0;i<petalsInRing;i++){
        const at=tau*(i+.32*ring)/petalsInRing+size*.07;
        strip(D(10,4),D(7,2),(u,t)=>{
          const x=2*u-1;
          const angle=at+(.8*x+.31*t)*PI*2/petalsInRing;
          const edge=1-.37*x*x+.039*cos(x*5.8);
          const r=radius*(.06+.95*t*t)*edge;
          const h=size*((.77+.11*ring)*sin(t*1.98)+.125*t*x-.16*t*x*x+.043*cos(x*8)*t);
          const p=anchor.clone().addScaledVector(U,r*cos(angle)).addScaledVector(B,r*sin(angle)).addScaledVector(N,h);
          const tint=petals[ring].clone().lerp(petals[0],.56*t**4);
          vertex(p,tint,PETAL,t,(.08+1.07*t*t)*(.89+.1*cos(x*7)));
        },false);
      }
    }
    if(!compact) sweep(t=>anchor.clone().addScaledVector(N,size*(.5+.45*t)),t=>size*.15*sin(PI*t),metal,METAL,5,8);
  }

  // Stock and ornament meet the turned collars at their original centres.
  function section(lo,hi,upper) {
    const length=hi-lo, cy=t=>lerp(lo,hi,t);
    const envelope=t=>smoothstep(Math.min(t,1-t),0,.19);
    const center=t=>{
      const p=point(cy(t),0,0), e=envelope(t);
      const wobble=iron ? 10*sin(10*t)+6*sin(27*t) : rose ? 11*sin(7*t) : 23*sin(7*t+.15);
      p.x+=e*wobble;
      p.z+=e*(iron?6:9)*sin(11*t+.33);
      return p;
    };
    const on=(t,a,r)=>center(t).addScaledVector(radial(a),r);
    const bodyRadius=(t,a)=>{
      const ridges=cos(5*a+9*t)+.6*cos(9*a+14*t);
      const knot=iron ? 4*sin(29*t)+1.7*sin(11*a+39*t)+1.4*sin(19*a-21*t) : 2*sin(18*t);
      return lerp(23.2,(iron?25:rose?20:17.8)+2*ridges+knot,envelope(t));
    };
    strip(D(iron?28:38,10),Math.ceil(length/D(5,21)),(s,t)=>{
      const a=tau*s;
      const gain=(.74+.2*cos(5*a+9*t)+.12*cos(12*a+17*t))*(.47+.53*envelope(t));
      vertex(on(t,a,bodyRadius(t,a)),base,iron?CHAR:WOOD,a+1.8*t,gain);
    });

    if (rose) {
      const turn=t=>t*(upper?10:14)+.48*sin(12*t)+1;
      for (const k of [0,PI]) {
        sweep(t=>on(t,k+turn(t),14+9*envelope(t)),
          t=>k ? 4+sin(18*t) : 6+1.7*cos(12*t),k?vine:base,k?LEAF:WOOD,D(90,24),D(9,4));
      }
      const blooms=upper ? [[.28,1.02,25],[.72,-.97,32],[.53,2.75,20]]
        : [[.18,-1.17,23],[.49,.38,28],[.79,1.29,20],[.67,-2.53,22]];
      for(const [t,a,size] of blooms){
        const pos=on(t,a,25);
        sweep(s=>on(t-.07*(1-s),a-.22*(1-s),lerp(13,32,s)),s=>3.8+s*4,vine,LEAF,D(8,2),D(7,4));
        for(const sign of [-1,1]){
          const outward=sin(a)*16;
          leaf(pos,V(outward-12*sign,sign*size*1.58,10*Math.sign(cos(a))),size*.42,sign<0?green:lime);
          if(!compact) leaf(pos,V(outward+19*sign,sign*size*.94,-12),size*.35,green);
        }
        flower(pos,a,size);
      }
      if (!compact) for(let i=1;i<10;i++) {
        const t=i*.09,a=turn(t)+PI;
        sweep(u=>on(t+u*u*.025,a+.12*u,25+10*u),u=>4*(1-u),vine,LEAF,5,5);
      }
      return;
    }

    if (iron) {
      // Snapped-off boughs with exposed end grain.
      for(const [t,a,r] of [[.24,1.4,24],[.58,-1.1,38],[.79,1.94,27]]) {
        const start=on(t,a,11), end=on(t+.06,a+.28,r+20);
        const dir=end.clone().sub(start).normalize();
        const side=V().crossVectors(dir,radial(a+1.3)).normalize(), up=V().crossVectors(side,dir);
        strip(D(11,6),4,(s,u,i,j)=>{
          const h=s*tau, radius=[18,14,11,9,.1][j]*(.92+.13*cos(5*h));
          const p=start.clone().lerp(end,Math.min(1,u*1.36))
            .addScaledVector(side,radius*cos(h)).addScaledVector(up,radius*sin(h));
          p.addScaledVector(dir,3*sin(h*3)*u);
          vertex(p,j>2?coal:base,CHAR,h,[.54,.87,.71,2.8,1.14][j]);
        });
      }
      // Smoked steel plates cinched into the wood. Live finish on the rivets.
      for(const t of [.12,.86]) {
        const plate=(a,z,r)=>on(t,a,r).add(V(0,z,0));
        const layers=[[-14,19,.21],[-13,32,.38],[-10,34,1.5],[10,34,.74],[13,32,1.36],[14,19,.33]];
        strip(D(24,10),layers.length-1,(s,u,i,j)=>{
          const [z,r,g]=layers[j], a=s*tau;
          vertex(plate(a,z+1.35*sin(3*a),r+.94*cos(9*a)),steel,WROUGHT,a,g);
        });
        for(let i=0;i<D(8,4);i++){
          const a=i*tau/D(8,4);
          sweep(u=>plate(a,0,32+7*u),u=>6.4*sqrt(1-u*u),metal,METAL,D(5,2),D(8,5));
        }
      }
      const at=t=>t*(upper?13:16)+.39*sin(17*t)+.75;
      for(const side of compact?[1]:[-1,1]){
        sweep(u=>{
          const t=.12+.74*u;
          return on(t,at(t)+side*.068*sin(81*u),31+side*1.85*cos(81*u));
        },D(2.55,2.88),steel,WROUGHT,D(107,35),D(6,4));
      }
      for(let j=0;j<5;j++){
        const t=.21+j*.142, a=at(t);
        for(const sign of [-1,1]){
          sweep(u=>on(t+u*sign*.042,a+sign*.24*u,29+20*u*u),u=>4.9*(1-u),steel,WROUGHT,D(5,2),D(5,3));
        }
        if(!compact){
          sweep(u=>on(t+.024*cos(4*PI*u),a+.48*(u-.5),31+6*sin(4*PI*u)),2.1,steel,WROUGHT,22,5);
        }
      }
      return;
    }

    // A fork encloses a jade seed. Thin sprays carry long, folded willow leaves.
    const seed=.48;
    for(const side of [-1,1]) {
      const path=t=>{
        const p=center(t);
        const bow=sin(PI*t)**1.5;
        p.x+=side*(12+19*bow)*envelope(t);
        p.z+=15*envelope(t)*sin(PI*t)+9*sin(tau*t*1.75)*side;
        return p;
      };
      sweep(path,t=>6+3*sin(PI*t)+2*cos(16*t),base,WOOD,D(61,22),D(12,5));
      if(!compact) sweep(t=>path(t).add(V(3*sin(28*t),0,7)),1.55,metal,METAL,72,5);
    }
    const gem=center(seed).add(V(0,0,22));
    const layers=[[-39,0,0],[-21,15,12],[0,20,15],[19,15,13],[40,0,0]];
    strip(7,layers.length-1,(s,t,i,j)=>{
      const [dy,w,h]=layers[j], a=tau*s;
      vertex(gem.clone().add(V(w*sin(a),dy,h*cos(a))),jade,JADE,a,.54+.38*cos(a*3+j*.9));
    });
    for(let side of [-1,1]) {
      sweep(t=>gem.clone().add(V(side*21*sin(t*PI),84*t-42,5*sin(t*PI))),2.2,metal,METAL,D(19,8),D(6,3));
    }
    const sites=upper ? [[.22,1.1,1],[.76,-1.42,-1],[.46,2.53,1]]
      : [[.18,-1.1,1],[.62,1.3,1],[.81,-1.57,-1],[.52,-2.71,-1]];
    for (const [t,a,sign] of sites) {
      const stalk=u=>{
        const p=on(t,a,15+41*sin(u*1.98));
        p.y+=u*sign*66; p.z+=12*sin(3.4*u);
        return p;
      };
      sweep(stalk,u=>4.2-3*u,vine,LEAF,D(21,6),D(6,3));
      for(let i=0;i<D(6,4);i++){
        const u=.26+i*.132, side=(i%2?1:-1)*Math.sign(a);
        const len=52+14*cos(i*1.4);
        leaf(stalk(u),V(side*23,sign*len,18*cos(i*2.8)),8+2*cos(i),i%3?green:lime);
      }
    }
  }
  if (Object.hasOwn(relicTimbers,name)) {
    carveRelic(name,{...tools,D,sweep,leaf,radial});
    return;
  }
  section(-1165,-724,false);
  section(-362,-77,true);
}
