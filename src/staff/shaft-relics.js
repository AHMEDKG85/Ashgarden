// A stock is built in two lengths. The antlers, knots, pinions and set stones
// all share the shaft's indexed buffer, so a carved piece costs one draw too.
import * as THREE from 'three';

const {sin, cos, abs, PI, sqrt} = Math;
const {smoothstep, lerp} = THREE.MathUtils;
const tau=2*PI;
const V=(...a)=>new THREE.Vector3(...a);
const tint=c=>new THREE.Color(c);
const BONE=11, REEF=12, ICE=13, SCALE=14, PEARL=15, BRASS=16;

export const relicTimbers={
  bamboo:    ['#6cbd4e','#224d3d','#eda148'],
  ivory:     ['#fff0ce','#452824','#bb7e56'],
  coral:     ['#fc5466','#5f2d51','#ffb9ad'],
  clockwork: ['#33283a','#462622','#ce8053'],
  crystal:   ['#2588e2','#262f6a','#52cde0'],
  serpent:   ['#28152a','#182526','#997044'],
};

export function carveRelic(name,tools){
  const {compact,D,point,vertex,strip,base,metal,kinds,sweep,leaf,radial}=tools;
  const {WOOD,METAL,LEAF,PETAL,WROUGHT}=kinds;
  const gold=tint('#ffb937'), brass=tint('#d97526'), dusk=tint('#392d3b');
  const pearl=tint('#fff8e5');

  function bead(center,r,tone,kind,n=D(12,5),rows=D(7,3)){
    const [w,h,d]=Array.isArray(r)?r:[r,r,r];
    strip(n,rows,(u,v)=>{
      const a=tau*u, s=sin(PI*v);
      vertex(center.clone().add(V(w*s*sin(a),-h*cos(PI*v),d*s*cos(a))),tone,kind,a,.69+.44*v);
    });
  }
  function section(lo,hi,upper){
    const length=hi-lo;
    const mid=t=>point(lerp(lo,hi,t),0,0);
    const ease=t=>smoothstep(Math.min(t,1-t),0,.11);
    const axis=(t,a,r)=>mid(t).addScaledVector(radial(a),r);
    function hoop(t,r,thick,c=metal,k=METAL){
      const p=mid(t);
      strip(D(28,10),D(6,3),(s,v)=>{
        const b=v*tau, a=s*tau;
        const pos=p.clone().addScaledVector(radial(a),r+thick*cos(b));
        pos.y+=thick*sin(b);
        vertex(pos,c,k,a,.88+.18*cos(b));
      });
    }

    if(name==='bamboo'){
      const nodes=upper?[.28,.71]:[.19,.52,.79];
      const olive=tint('#446b25'),lime=tint('#a7d941'), silk=tint('#d13327');
      // Taper slightly between the swollen nodes. Only one side sprouts
      // from each knee. The small silk drop hangs off the opposite knee.
      let bump,shade;
      strip(D(28,10),D(100,27),(s,t,i)=>{
        if(!i){
          const distance=Math.min(...nodes.map(j=>abs(j-t)))*length;
          bump=1-smoothstep(distance,2,17);
          shade=base.clone();
        }
        const a=s*tau;
        const r=lerp(23,18.5+4*bump+1.7*cos(4*a+.2*t),ease(t));
        const tone=shade.copy(base).lerp(olive,.18+.18*cos(t*13+a)).lerp(lime,.39*bump);
        vertex(axis(t,a,r),tone,WOOD,a,.68+.25*cos(3*a)+.11*cos(9*a)-.22*bump);
      });
      nodes.forEach((t,j)=>{
        const side=(j%2?1:-1)*(upper?1:-1);
        hoop(t,23,3.7,olive,LEAF);
        hoop(t+3/length,23.4,2,lime,LEAF);
        if(!compact)hoop(t-3/length,22.5,1.1);
        if(!upper&&j!==1){
          if(j===0)hoop(t+.029,20,1.8);
          return;
        }
        const size=upper?(j ? .95:.88):.75;
        const branch=u=>mid(t).add(V(side*(15+47*u)*size,(43*u+7*sin(PI*u))*size,6+(upper?11:-11)*u));
        sweep(branch,u=>4.5-3.4*u,olive,LEAF,D(11,4),D(6,4));
        for(let i=0;i<D(5,4);i++){
          const start=branch(.18+.19*i);
          const dir=V(side*(23+i*7),i%2?-55+i*3:58-i*9,22*cos(i*2.3)).multiplyScalar(size);
          leaf(start,dir,i===1?12:8,i%2?olive:lime);
        }
      });
      if(upper){
        const t=nodes[1];
        const loop=u=>axis(t-.086*(1-u),-.12+tau*u,24-2*sin(u*PI));
        sweep(loop,3,silk,PETAL,D(44,15),D(7,4));
        if(!compact)bead(loop(0),4.6,metal,METAL);
        const cord=u=>mid(t).add(V(-59*sin(1.73*u),-48*u,23+8*u));
        sweep(cord,2.2,silk,PETAL,D(18,5),D(7,4));
        const knot=cord(1);
        bead(knot,9,gold,BRASS);
        const tail=(t,a,r)=>knot.clone().add(V(-14*t+sin(a)*r,-6-56*t,cos(a)*r+9*t));
        strip(D(34,10),D(9,4),(s,t)=>{
          const a=tau*s;
          const p=tail(t,a,5.8+7*t+1.6*cos(8*a));
          p.y+=t*t*(5*cos(6*a)+2*cos(11*a));
          vertex(p,silk,PETAL,a,.71+.39*cos(8*a)-.28*t);
        });
        if(!compact)bead(tail(.12,0,0),[9,4,9],metal,METAL);
      }
      return;
    }

    if(name==='ivory'){
      const stain=tint('#734331');
      const curve=t=>mid(t).add(V((upper?14*sin(7*t):8*cos(6*t))*ease(t),0,6*cos(9*t)*ease(t)));
      strip(D(33,12),D(66,22),(u,t)=>{
        const a=u*tau, flute=.5+.5*cos(7*a+.8*sin(9*t));
        const r=lerp(23,19+5*flute+2.3*cos(t*16),ease(t));
        vertex(curve(t).addScaledVector(radial(a),r),base,BONE,a+.15*sin(9*t),(.59+.48*flute)*(.4+.6*ease(t)));
      });
      // A pair of asymmetric tines growing from the stock, split again
      // midway. Dark bases and smooth bleached tips make them read as horn.
      function tine(path,width,tip){
        strip(D(17,7),D(26,7),(u,t)=>{
          const a=tau*u, center=path(t);
          const dir=path(t+.001).sub(center).normalize();
          const side=V(dir.y,-dir.x,0).normalize();
          const depth=V().crossVectors(side,dir);
          const r=width*(1-t)**.66*(1+.060*cos(6*a+t))*(.69+.31*smoothstep(t,0,.11));
          const p=center.addScaledVector(side,r*sin(a)).addScaledVector(depth,r*cos(a));
          vertex(p,stain.clone().lerp(base,Math.min(1,tip+.88*t)),BONE,a,.78+.17*cos(6*a));
        });
      }
      if(!upper){
        // The foot keeps the quieter, worn burr of the antler.
        for(const [start,a,len,reach] of [[.32,1.58,56,39],[.58,-1.3,85,51],[.62,-2.13,50,47],[.71,.37,62,38]]){
          tine(u=>curve(start).addScaledVector(radial(a+.19*u),reach*sin(1.55*u))
            .add(V(0,len*u,0)),13,.19);
        }
        for(const hand of [-1,1]){
          const line=t=>curve(.055+t*.79).addScaledVector(radial(hand*(15*t+.71)),26+hand*1.3);
          sweep(line,hand<0?1.75:2.2,hand<0?metal:stain,hand<0?METAL:WOOD,D(58,21),D(6,3));
        }
        return;
      }
      for(const side of [-1,1]){
        const t=side<0 ? .155:.33;
        const root=curve(t);
        const antler=u=>root.clone().add(V(side*(69*sin(u*1.94)+7*sin(7*u)),
          u*length*.56,12*sin(3*u)*side));
        tine(antler,18,.10);
        for(const j of [0,1]){
          const fork=antler(.34+j*.19);
          tine(u=>fork.clone().add(V(side*(j?-35:33)*sin(1.74*u),
            length*(j ? .19:.22)*u,16*u*(j?1:-1))),9,.46);
        }
        if(!compact)tine(u=>antler(.17).add(V(side*14*u,38*u,-32*sin(u*1.42))),8,.32);
      }
      // The ferrule follows the wandering centreline, with a garnet cabochon.
      const band=.52,p=curve(band);
      for(const side of [-1,1]){
        const ring=u=>curve(band+side*.061*sin(tau*u+.4)).addScaledVector(radial(u*tau),23.3);
        sweep(ring,3.2,metal,METAL,D(52,19),D(6,4));
      }
      const stone=p.clone().add(V(0,0,23));
      bead(stone,[17,25,8],brass,BRASS);
      bead(stone.add(V(0,0,5)),[14,20,9],tint('#a71123'),PEARL);
      return;
    }

    if(name==='coral'){
      const pink=tint('#ff8882'),tip=tint('#ffceb3'),teal=tint('#36dcd7');
      // Segmented reef fans with rounded, pale growth ends.
      function fan(path,r,kind=base){
        let center,side,depth;
        strip(D(12,6),D(16,6),(u,t,i)=>{
          const a=u*tau;
          if(i===0){
            center=path(t);
            const dir=path(t+.001).sub(center).normalize();
            side=V(dir.y,-dir.x,0).normalize();
            depth=V().crossVectors(side,dir);
          }
          const w=r*(1.02-.49*t+.09*sin(9*t)+.065*cos(a*5+t))*sqrt(1-smoothstep(t,.82,1));
          const p=center.clone().addScaledVector(side,w*sin(a)).addScaledVector(depth,w*cos(a));
          vertex(p,kind.clone().lerp(tip,t**4),REEF,a,.65+.4*t+.12*cos(a*5+t));
        });
      }
      strip(D(32,9),D(64,21),(u,t)=>{
        const a=u*tau, groove=.5+.5*cos(6*a+13*t);
        const radius=lerp(23,17+9*groove+4*sin(19*t),ease(t));
        vertex(axis(t,a,radius),base,REEF,a,.48+.62*groove);
      });
      const fronds=upper?[[.12,1,8,70,41],[.21,-1,-11,115,58],[.47,1,-9,116,72],[.55,-1,4,84,49]]:
        [[.3,-1,9,81,48],[.46,1,-4,95,34],[.66,-1,-4,79,42]];
      for(const [t,side,depth,k,reach] of fronds){
        const twig=u=>mid(t).add(V(side*(8+reach*sin(u*1.75)+4*sin(8*u)),k*u,depth+9*sin(4*u)));
        fan(twig,14);
        for(const i of [0,1]){
          const c=twig(.31+.23*i);
          const child=u=>c.clone().add(V(side*(i?-18:34)*sin(1.57*u),k*(i ? .52:.38)*u*u,11*u));
          fan(child,9,pink);
          if(!compact){
            const bud=child(.54);
            fan(u=>bud.clone().add(V(side*17*u,24*u*u,9*u)),5);
          }
        }
        bead(twig(.28).add(V(0,5,11)),6.2,pearl,PEARL,D(10,5),D(6,3));
      }
      if(!upper){
        // The last pearls dwindle into a fine cable winding down the stem.
        const line=t=>axis(.083+.78*t,12*t+.3,30);
        sweep(line,2.1,metal,METAL,D(58,19),D(6,4));
        for(let j=0;j<10;j++)bead(line(.08+.09*j),4+j*.39,j%4?pearl:teal,PEARL);
        return;
      }
      // A pearl on a scalloped half shell. Tangent grooves spread from its hinge.
      const hinge=axis(.36,-.23,16);
      strip(D(43,15),D(12,5),(u,t)=>{
        const a=(u-.5)*2.56,r=(48+4*cos(17*a))*t;
        const p=hinge.clone().add(V(r*sin(a),r*cos(a),24*t*t-6*sin(t*PI)+5*cos(17*a)*t));
        vertex(p,teal.clone().lerp(pearl,t**6*.67),PEARL,a,.51+.39*cos(17*a));
      },false);
      bead(hinge.clone().add(V(0,27,17)),16,pearl,PEARL,D(16,8),D(10,6));
      if(!compact)for(let i=0;i<16;i++){
        const a=tau*i/9;
        bead(axis(.19+.65*(i/16),a,23),3+1.8*sin(i*5),i%3?teal:pearl,PEARL,8,5);
      }
      return;
    }

    if(name==='clockwork'){
      // A recessed spring runs inside four bright rails. The two escapement
      // wheels stand clear of them on blued steel axles.
      strip(D(16,8),D(12,5),(u,t)=>{
        const a=tau*u;
        vertex(axis(t,a,lerp(23,13,ease(t))),base,WROUGHT,a,.42);
      });
      const turns=upper?6:10;
      sweep(t=>axis(.04+.92*t,tau*turns*t,17),4.2,brass,BRASS,turns*D(21,7),D(6,3));
      for(const a of [-1.14,1.14,2.43,-2.43]){
        sweep(t=>axis(t,a,18+9*ease(t)),4.2,metal,METAL,D(15,5),D(9,4));
      }
      for(const t of [.113,.879]){
        hoop(t,25,6);
        if(!compact){
          hoop(t-8/length,24,2,brass,BRASS);
          hoop(t+8/length,24,2,brass,BRASS);
        }
      }
      function gear(t,x,r,teeth,turn,c){
        const center=mid(t).add(V(x,0,42));
        const radialPoint=(a,d,z)=>center.clone().add(V(cos(a)*d,sin(a)*d,z));
        const profile=compact?[[.61,-5],[1,-5],[1,5],[.61,5],[.61,-5]]:
          [[.61,-5],[.96,-5],[1,-3],[1,4],[.96,5],[.76,5],[.72,7],[.61,7],[.61,-5]];
        strip(teeth*4,profile.length-1,(s,u,i,j)=>{
          const [d,z]=profile[j], a=turn+s*tau;
          const tooth=(i%4===1||i%4===2)&&d>.88;
          vertex(radialPoint(a,r*d+(tooth?7:0),z),c,BRASS,a,tooth?1.46:.88);
        });
        for(let i=0;i<5;i++){
          const a=i*tau/5+turn;
          sweep(t=>radialPoint(a,t*r*.67,0),.082*r,c,BRASS,D(2,1),D(7,4));
        }
        // The axle runs from deep inside the spine to a domed retaining pin.
        sweep(u=>center.clone().add(V(-x*(1-u),0,-41+49*u)),t=>r*(t>.8 ? .26:.18),
          dusk,WROUGHT,D(6,3),D(12,6));
        bead(center.clone().add(V(0,0,7)),[.18*r,.18*r,5],metal,METAL,D(14,6),D(6,3));
      }
      if(upper){
        gear(.39,-17,49,16,.16,gold);
        gear(.39+75/length,25,30,10,.08,brass);
      }else{
        // A piston sleeve around the lower spring, with blued lobes and
        // paired stops rather than a second set of wheels.
        const rings=[[.33,25],[.34,31],[.36,31],[.37,28],[.63,28],[.64,31],[.66,31],[.67,25]];
        strip(D(48,12),rings.length-1,(s,t,i,j)=>{
          const [u,r]=rings[j],a=s*tau;
          vertex(axis(u,a,r+1.3*cos(6*a)),dusk,WROUGHT,a,.53+.26*cos(6*a));
        });
        for(const t of [.35,.65])hoop(t,31,3.6,gold,BRASS);
        for(let j=0;j<4;j++){
          const angle=j*PI/2;
          sweep(u=>axis(.36+.28*u,angle,30),3.4,metal,METAL,D(5,2),D(6,4));
        }
      }
      return;
    }

    if(name==='crystal'){
      const azure=tint('#62e7ff'), frost=tint('#dcffff'), cobalt=tint('#3245c9');
      // Each oblique shard has a short pointed crown. The ICE shader uses
      // each triangle's plane normal so the light breaks sharply at the cuts.
      function shard(at,dir,r,c,spin){
        const side=V(dir.y,-dir.x,0).normalize();
        const depth=V().crossVectors(side,dir).normalize();
        const profile=[[0,.34],[.31,1],[.77,.85],[1,0]];
        strip(6,3,(s,t,i,j)=>{
          const [h,w]=profile[j], a=tau*s+spin+.08*j;
          const p=at.clone().addScaledVector(dir,h+(j===2 ? .074*sin(a):0))
            .addScaledVector(side,sin(a)*w*r).addScaledVector(depth,cos(a)*w*r);
          const shade=j===0?cobalt:j===1?c:j===2?azure:frost;
          vertex(p,shade,ICE,a,.83+.33*cos(a*3.+j));
        });
      }
      strip(8,upper?7:10,(s,t,i,j)=>{
        const a=s*tau+.25*(j%2);
        const r=lerp(23,25+3.6*cos(3*a+19*t),ease(t));
        vertex(axis(t,a,r),base,ICE,a,.78+.34*cos(3*a+17*t));
      });
      const fans=upper?[[.21,-1,1],[.78,1,-1]]:[[.56,1,1]];
      for(const [t,side,sign] of fans){
        const start=mid(t).add(V(8*side,0,0));
        const blades=[[32,126,-21,20],[71,93,1,18],[53,137,17,14],[95,48,-4,13],
          [18,85,34,16],[41,58,-44,13],[5,71,-32,17]];
        blades.forEach(([x,y,z,w],j)=>{
          if(upper||j%2===0)shard(start,V(side*x*(upper?1:.58),sign*y,z),w,j%2?base:cobalt,j*1.84);
        });
        for(const k of compact?[0]:[-1,1]){
          sweep(u=>axis(t-sign*(.03+k*.012)+.03*sign*sin(tau*u),tau*u,28),
            compact?3.2:1.85,metal,METAL,D(36,12),D(6,3));
        }
      }
      if(!upper){
        for(const side of [-1,1])sweep(t=>axis(.08+.46*t,side*(11.7*t+.47),27+side*1.6),1.9,metal,METAL,D(52,16),D(6,3));
      }
      if(!compact)for(let i=0;i<9;i++){
        const a=i*.81, t=.35+.32*i/9;
        shard(axis(t,a,21),V(sin(a)*7,20+9*cos(i),cos(a)*7),5,azure,a);
      }
      return;
    }

    // Carved ebony beneath a coiled emerald serpent. A transported frame
    // keeps the scales, pale belly and gold stripes in register round bends.
    strip(D(28,9),D(29,9),(u,t)=>{
      const a=tau*u;
      vertex(axis(t,a,lerp(23,18+1.7*cos(6*a-8*t),ease(t))),base,WOOD,a-t);
    });
    const jade=tint('#19a985'), dark=tint('#143646'), belly=tint('#f0bb5b');
    const coils=upper?1.82:2.55;
    const snake=t=>{
      const a=tau*((t-1)*coils)-.6;
      const axisT=upper ? .03+.722*t:.13+.827*t;
      const radius=upper?14+19*smoothstep(t,.015,.12):17+13*smoothstep(t,0,.35)-18*smoothstep(t,.89,1);
      const p=axis(axisT,a,radius);
      if(upper)p.add(V(4,8,11).multiplyScalar(smoothstep(t,.86,1)));
      return p;
    };
    const around=D(28,8), segments=D(upper?104:145,upper?37:54);
    let p,across,up,r;
    strip(around+1,segments,(u,t,i)=>{
      if(!i){
        p=snake(t);
        const tangent=snake(t+.0001).sub(snake(t-.0001)).normalize();
        const out=radial(tau*((t-1)*coils)-.6);
        across=V().crossVectors(out,tangent).normalize();
        up=V().crossVectors(tangent,across);
        r=upper?10+6*t:1+12*sqrt(t);
      }
      const a=(u-.5)*tau;
      const ridge=compact?0:.84*cos(16*a+sin(108*t));
      const pos=p.clone().addScaledVector(up,(r+ridge)*cos(a)).addScaledVector(across,r*sin(a));
      const c=abs(u-.5)>.33?belly:abs(u-.5)>.22?dark:jade;
      vertex(pos,c,SCALE,[u*14,t*coils*18],.77+.24*cos(4*a));
    },false);
    if(!upper)return;
    const root=snake(1);
    bead(root,16.5,jade,PETAL);
    // An elongated viper skull with a sharp brow and paired fire-opal eyes.
    const head=(x,y,z)=>root.clone().add(V(x,.34*x+y,z));
    const sections=[[-6,12,11],[3,16,13],[18,21,20],[36,16,16],[53,12,11],[61,9,8],[63,0,0]];
    strip(D(26,10),sections.length-1,(s,t,i,j)=>{
      const a=s*tau,[x,y,z]=sections[j];
      const shade=sin(a)<-.44?belly:jade;
      vertex(head(x,y*sin(a),z*cos(a)),shade,PETAL,a,.82+.28*sin(a));
    });
    // A bright throat band closes the joint between coil and brow.
    sweep(u=>head(2,sin(tau*u)*15,cos(tau*u)*14),2.7,gold,BRASS,D(22,10),D(6,4));
    for(const sign of [-1,1]){
      const eye=head(29,6,sign*17);
      bead(head(53,5,sign*10),[2.9,2,2],dusk,WOOD);
      sweep(u=>head(4+19*u,9+5*sin(PI*u),sign*(12+3*u)),u=>2.4-u,gold,BRASS,D(11,4),D(6,3));
      bead(eye,[9,9,4],dark,WOOD);
      bead(eye.add(V(0,0,sign*2)),[6,6,4],gold,BRASS);
      bead(eye.add(V(0,0,sign*3)),[1.9,5,2],dusk,WOOD);
      sweep(u=>head(14+31*u,11+5*sin(PI*u)-6*u,sign*(18-5*u)),u=>3.8-1.9*u,metal,METAL,D(14,4),D(7,4));
      sweep(u=>head(9+53*u,-4.5+1.3*sin(4*u),sign*(19-10*u*u)),1.45,dark,WOOD,D(19,5),D(5,3));
      sweep(u=>head(45+5*u,-6-19*u,sign*9),u=>3.7*(1-u),pearl,BONE,D(7,3),D(7,4));
      sweep(u=>head(59+31*u,-1-13*u*u,sign*10*u*u),u=>2.1*(1-u),tint('#ff3866'),PETAL,D(9,3),D(5,3));
    }
  }
  section(-1165,-724,false);
  section(-362,-77,true);
}
