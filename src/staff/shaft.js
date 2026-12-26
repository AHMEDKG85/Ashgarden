// The flutes, wire, enamel and turned metalwork share one indexed mesh.
// Dimensions within the lathe are millimetres. Angle zero is the display face.
import * as THREE from 'three';
import { makeDye } from './dye.js';
import { carveStock, timbers } from './shaft-stock.js';
import { metalUniforms, metalShader, metalSurface } from './metal.js';

const TAU = 2 * Math.PI;
const { sin, cos, pow, abs } = Math;
const { smoothstep, lerp } = THREE.MathUtils;

const WOOD = 0, HIDE = 1, METAL = 2, LIGHT = 3, BIRCH = 4, STONE = 5, LEAF = 6;
const PETAL = 7, WROUGHT = 8, JADE = 9, CHAR = 10;

export function makeShaft(config = {}, compact = false) {
  const group = new THREE.Group();
  group.name = 'Staff shaft';
  const metal = new THREE.Color();
  const rock = config.shaft === 'obsidian', birch = config.shaft === 'birch';
  const pos = [], paint = [], coords = [], index = [];
  const dye = makeDye(config,compact);
  const around = compact ? 10 : 36;
  const offset = y => smoothstep(y, -1180, -724) * (1 - smoothstep(y, -398, -61));
  const point = (y, a, r) => {
    const k = offset(y);
    return new THREE.Vector3(10*k + r*sin(a), y, -4*k + r*cos(a));
  };
  function vertex(p, tint, kind, u = 0, gain = 1) {
    pos.push(.001*p.x, .001*p.y, .001*p.z);
    dye.mark?.(paint.length,tint,gain);
    paint.push(tint.r*gain, tint.g*gain, tint.b*gain, kind);
    if(Array.isArray(u))coords.push(u[0],u[1]);
    else coords.push(sin(u), cos(u));
    return pos.length / 3 - 1;
  }
  function strip(n, rows, draw, closed = true) {
    const start = pos.length / 3;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < n; i++) {
        draw(i / (closed ? n : n-1), j / rows, i, j);
        if (!j || (!closed && i === n-1)) continue;
        const a = start + (j-1)*n + i, b = i === n-1 ? a+1-n : a+1;
        index.push(a,b,a+n, a+n,b,b+n);
      }
    }
  }
  // The shadow groove beside a bright thread is part of its cross-section.
  function ribbon(path, steps, width, tint, kind, relief = .85) {
    const k = compact ? 3 : 7;
    strip(k, steps, (u,t) => {
      const [y, a, r, w = 1] = path(t);
      const x = 2*u-1, dome = 1-x*x;
      vertex(point(y,a+x*width*w/r,r+relief*dome), tint, kind, a,
        compact ? .53+.8*dome : .24+1.13*dome);
    },false);
  }
  const phase = y => -y*.019 -.32*sin(y*.033) + .75;
  const radius = (y,a) => {
    if (rock) return 23.8;
    if (birch) return 22.3+.38*sin(3*a+y*.046)+.55*sin(y*.03);
    const u = a - phase(y);
    const rib = pow(.5+.5*cos(2*u), 3.2);
    const cuts = pow(.5+.5*cos(6*u+.8*sin(2*u)), 4);
    return 21.1 + 6.4*rib + 1.4*cuts + .68*sin(y*.034+2*a);
  };
  const stock = Object.hasOwn(timbers, config.shaft) ? timbers[config.shaft] : null;
  const [base,dark,lace] = dye.paints;
  const ivory = new THREE.Color('#ffcd65');
  // The turns extend inside the ferrules. Pull the high ridges under
  // the lips there, including between the coarser rings of the held mesh.
  const neck = y => y < -600 ? Math.min(y+1162,-729-y) : Math.min(y+355,-86-y);
  const weight = y => smoothstep(neck(y), 1, 18);
  function timber(lo, hi) {
    if (rock) {
      // Alternately twist each ring of glass, then gild selected fracture lines.
      const count = Math.round((hi-lo)/62), n = 7;
      const grid = (j,i) => point(lerp(lo,hi,j/count),TAU*(i + .38*(j%2))/n,
        j===count || j===0 ? 22.8 : 24.8+2.1*sin(i*TAU*3/n+j*7));
      for(let j=0;j<count;j++) for(let i=0;i<n;i++) {
        const a=grid(j,i), b=grid(j,i+1), c=grid(j+1,i), d=grid(j+1,i+1);
        for (const tri of j%2 ? [[a,b,d],[a,d,c]] : [[a,b,c],[b,d,c]]) {
          const gain = .94+.47*cos(i*9+j);
          index.push(...tri.map(p=>vertex(p,base,STONE,0,gain)));
        }
        if (i===0 || i===3) {
          const line=(p,q,w)=>{
            const across = new THREE.Vector3().subVectors(q,p)
              .cross(new THREE.Vector3(p.x-10*offset(p.y),0,p.z+4*offset(p.y))).normalize();
            strip(3,1,(u,t)=>{
              const v=p.clone().lerp(q,t).addScaledVector(across,w*(u*2-1));
              v.y = Math.max(lo, Math.min(hi, v.y));
              const s=u===.5?1.047:1.018;
              v.x+=(v.x-10*offset(v.y))*(s-1);
              v.z+=(v.z+4*offset(v.y))*(s-1);
              vertex(v,metal,METAL,0,u===.5?2.7:1);
            },false);
          };
          line(a,c,1.54);
          if (j%3===0) line(j%2?a:b,j%2?d:c,.97);
        }
      }
      return;
    }
    strip(compact?14:52, Math.ceil((hi-lo)/(compact?19:5)), (s,t)=>{
      const y=lerp(lo,hi,t), a=TAU*s, u=a-phase(y);
      const gain = birch ? .84 : .46+.64*pow(.5+.5*cos(2*u),2)+.15*cos(6*u);
      const shade=.60+.40*smoothstep(Math.min(y-lo,hi-y),1,18);
      vertex(point(y,a,lerp(23.2,radius(y,a),weight(y))),base,birch?BIRCH:WOOD,birch?a:u,gain*shade);
    });
    if (!birch) {
      // A second, paler layer of cambium climbs in and out of the flutes.
      // The narrower pinched edges cast a dark crease on the stock beneath.
      strip(compact?7:23,Math.ceil((hi-lo)/(compact?12:3.4)),(s,t)=>{
        const x = 2*s - 1, y=lerp(lo,hi,t);
        const a = phase(y) + x*(.62+.13*sin(y*.038));
        const f = Math.sqrt(Math.max(0,1-x*x));
        const r = lerp(22.9,21.9 + 8.9*f - .86*pow(cos(7*x),8), weight(y));
        const b = (.18+1.27*f+.15*x) * (.32+.68*smoothstep(Math.min(y-lo,hi-y),0,18));
        vertex(point(y,a,r),base,WOOD,x*.48,b);
      },false);
    } else {
      const turn = t=> t*(hi-lo)*.0207+.9;
      for (const edge of compact?[0]:[0,-.24,.24]) {
        ribbon(t=>{
          const y=lerp(lo,hi,t), a=turn(t)+edge;
          return [y,a,radius(y,a)+(edge?1.3:.55)];
        }, compact?25:100, edge?1.1:5.8, metal,METAL,edge?1.7:1);
      }
    }
  }
  if (stock) {
    carveStock(config.shaft, {
      compact, point, vertex, strip, base, metal,
      kinds: {WOOD, METAL, LEAF, PETAL, WROUGHT, JADE, CHAR},
    });
  } else {
    timber(-1172,-710);
    timber(-402,-35);
  }

  // Hand-bound leather under an alternating pair of waxed laces.
  strip(around,compact?9:80,(s,t)=>{
    const a=s*TAU,y=lerp(-722,-395,t);
    vertex(point(y,a,27+.38*sin((y+550)*.094+a)),dark,HIDE,a);
  });
  for(const sign of [-1,1]) {
    ribbon(t=>{
      const a=(t*2.7-.25)*TAU*sign+.16, y=lerp(-720,-398,t);
      return [y,a,27.18+(sign===1?.88:0)];
    },compact?42:165,3.38,lace,HIDE,1.40);
  }

  function turn(y, profile, scale = 1) {
    strip(around,profile.length-1,(s,t,i,j)=>{
      const [dy,r,b]=profile[j];
      vertex(point(y+dy*scale,s*TAU,r),metal,METAL,s*TAU,b);
    });
  }
  function collar(y,scale=1) {
    const profile = compact ?
      [[-34,22,.21],[-33,32,1.5],[-27,32,1.2],[-26,29,.42],[-22,29,.95],[22,29,.95],[26,29,.42],[27,32,1.2],[33,32,1.5],[34,22,.21]] :
      [[-34,21,.2],[-34,29,.55],[-33,31,1.75],[-31,32,1.25],[-27,32,.9],[-26,31,1.6],[-25,29,.24],[-24,29,.28],[-23,30.1,1.75],[-22,30,.75],[-21,29,.45],[-16,29,.95],[16,29,.95],[21,29,.45],[22,30,.75],[23,30.1,1.75],[24,29,.28],[25,29,.24],[26,31,1.6],[27,32,.9],[31,32,1.25],[33,31,1.75],[34,29,.55],[34,21,.2]];
    turn(y,profile,scale);
    if (compact || scale < .5) return;
    // Coiled scrolls chased around all four faces of the brass.
    for(let q=0;q<4;q++) {
      const angle=q*TAU/4;
      const scroll=(f,w)=>{
        const curve=new THREE.CatmullRomCurve3(f.map(([a,b])=>new THREE.Vector3(a,b,0)));
        let p, dir;
        strip(6,f.length*4,(u,t,i)=>{
          if (!i) {
            p=curve.getPoint(t);
            dir=curve.getTangent(t);
          }
          const x=2*u-1, edge=(.23+.77*sin(t*Math.PI)**.55)*w;
          const a=angle+(p.x+x*dir.y*edge)/29;
          const h=y+scale*(p.y-x*dir.x*edge);
          vertex(point(h,a,29.07+edge*(1-x*x)*.71),metal,METAL,a,.21+1.53*(1-x*x));
        },false);
      };
      scroll([[-20,-20],[-8,-14],[6,-8],[12,0],[9,10],[0,14],[-9,10],[-11,1],[-5,-5],[2,-4],[4,1],[1,5],[-3,4]],2.55);
      scroll([[-19,19],[-9,17],[6,16],[16,9],[21,-6],[22,-19]],1.82);
      scroll([[-12,-19],[3,-14],[12,-13],[17,-17]],1.7);
    }
  }
  collar(-1194,.93);
  collar(-383,.84);
  collar(-719,.28);
  collar(-61,.75);
  turn(-35,[[0,24,.9],[0,20,.58],[-2,19,.15],[-4,19,.09],[-4,0,.06]]);
  turn(-1250,[[0,0,.53],[0,20,.75],[2,25,1.5],[7,28,1.2],[18,28,.86],[21,26,.25],[25,25,.42]]);
  // A wire follows the actual ridges so it stays flush on the reverse view.
  const stars = [7.8,10,8.1,9];
  function setting(y,a) {
    let r = rock ? 25.9 : radius(y,a);
    if (!rock && !birch) {
      const x = Math.atan2(sin(a-phase(y)),cos(a-phase(y)))/(.62+.13*sin(y*.038));
      if(abs(x)<1) r=Math.max(r,21.9+8.9*Math.sqrt(1-x*x));
      r=lerp(23.2,r,weight(y));
    }
    if (birch) {
      const theta=a-((y+402)*.0207+.9);
      r += 2.73*smoothstep(cos(theta),.88,.95);
    }
    return r;
  }
  function wire(t) {
    const y = lerp(-339,-92,t), a=.34*sin(t*TAU*1.45-.67);
    return [y,a,setting(y,a)+1.12, .24+.76*smoothstep(Math.min(t,1-t),0,.04)];
  }
  if (!stock) {
    ribbon(wire,compact?22:125,.93,ivory,LIGHT,.41);
    stars.forEach((size,j)=>{
      const [y,a,r] = wire(.082+.27*j);
      const p=point(y,a,r+2.3);
      const c=vertex(p.clone().add(new THREE.Vector3(0,0,2.5)),ivory,LIGHT,0,2.1);
      for(let i=0;i<8;i++) {
        const h=i*TAU/8, d=i%2 ? .29*size : size;
        const height=y+d*sin(h)*1.19;
        const angle=a+d*cos(h)/r;
        const corner=point(height,angle,setting(height,angle)+1.92);
        const next=vertex(corner,ivory,LIGHT,0,i%2?1.37:.79);
        index.push(c,next,c+1+(i+1)%8);
      }
    });
  }

  // A young shoot grows out of the dark flute under the neck.
  if (!stock && !birch && !rock) {
    const green = new THREE.Color('#99b42b');
    strip(5,6,(s,t)=>{
      const p=point(-152+14*t,-1.43,20+22*t);
      p.y+=1.06*cos(s*TAU);
      p.z+=1.06*sin(s*TAU);
      vertex(p,green,LEAF);
    });
    for(const side of [-1,1]) {
      const from=new THREE.Vector3(-35,-143,5);
      const to=new THREE.Vector3(side===1?-65:-56,side===1?-125:-165,side===1?1:13);
      const normal=to.clone().sub(from).normalize();
      strip(compact?5:11,compact?5:15,(s,t)=>{
        const cross=2*s-1, width=sin(Math.PI*t)**.83 * 9.2;
        const p=from.clone().lerp(to,t);
        p.x+=cross*width*normal.y;
        p.y-=cross*width*normal.x;
        p.z+=width*(.76-.54*abs(cross))+.8*cos(t*9);
        vertex(p,green,LEAF,t,abs(cross)<.06?2.4:.91+.36*cross+.27*t);
      },false);
    }
  }

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('paint',new THREE.Float32BufferAttribute(paint,4));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  dye.attach(group,geo.getAttribute('paint'));
  const material=new THREE.ShaderMaterial({
    uniforms: { ...metalUniforms(group, config), pulse: { value: 0 } },
    defines: compact ? { FIELD: 1 } : {},
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${metalShader}
      attribute vec4 paint;
      varying vec4 dye;
      varying vec2 grain;
      varying vec3 n, eye;
      varying float y;
      void main(){
        n = normalMatrix * normal;
        vec4 at = modelViewMatrix * vec4(position,1.);
        eye = -at.xyz;
        gl_Position = projectionMatrix * at;
        grain = uv;
        dye = paint;
        if (paint.a == 2.) dye.rgb *= polish(position.y);
        y = position.y;
      }`,
    fragmentShader: /* glsl */ `
      ${metalSurface}
      varying vec4 dye;
      varying vec2 grain;
      varying vec3 n, eye;
      varying float y;
      uniform float pulse;

      float hash(vec2 p) {
        vec3 v = fract(p.xyx*vec3(.1031,.103,.0973));
        v += dot(v, v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float noise2(vec2 p) {
        vec2 f=fract(p), i=floor(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
          mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float gleam(float x, float expn) { return pow(clamp(x,0.,1.), expn); }
      void main(){
        vec3 N = normalize(n);
        vec3 V = normalize(eye);
        if (dot(N,V)<0.) N=-N;
        float edge = 1.-max(dot(N,V),0.);
        vec3 R = reflect(-V,N);
        float up = dot(N,vec3(.23,.9,.34));
        float key = clamp(.4+.8*up,0.,1.);
        float spec = gleam(dot(R,vec3(-.15,.76,.63)),18.);
        vec3 tint=dye.rgb, colour;
        float type=dye.a;
        float a=atan(grain.x,grain.y+.000001);
        vec3 rim=vec3(1.,.45,.12)*gleam(edge,2.35);
        vec3 sky=mix(vec3(.29,.215,.35),vec3(1.54,1.28,1.04),key);
        if(type<.5){
          // The broad ridges are modelled. Fine strokes run along them,
          // diverting around little whorls and fading under minification.
          float w = a + .042*sin(y*57.+sin(a*5.))+.06*sin(a*4.+y*14.);
          float line=sin(13.*w+.58*sin(y*61.+a*7.));
          float scar=smoothstep(.62,.95,line);
          float band=smoothstep(.14,.55,line);
          float value=1.+.23*band-.72*scar;
          value*=1.-.67*smoothstep(.74,.97,cos(6.*a+1.86));
          value*=1.-.66*smoothstep(.78,1.,cos(3.*a-2.18));
          #ifndef FIELD
            float fibre=sin(46.*w+sin(y*136.+a*2.));
            value+=.10*fibre+.13*(noise2(vec2(w*37.,y*66.))-.5);
          #endif
          colour=sky*tint*max(.1,value)+rim*.39+vec3(1.,.58,.35)*spec*.24;
        } else if(type<1.5){
          float tooth=noise2(vec2(a*85.,y*1700.));
          float seam=abs(fract(15.*y+a/6.283185)-.5);
          colour=tint*sky*(.43+.46*tooth+.35*smoothstep(.015,.19,seam));
          colour+=vec3(.21,.14,.16)*spec*(.21+tooth*.69)+rim*.31;
          colour*=.62+.38*smoothstep(.008,.055,seam);
        } else if(type<2.5 || type>15.5){
          // Wide reflections from the study windows, with a narrow candle
          // glint along the turned rim. Works equally in the unlit game pass.
          float skyBand=smoothstep(-.03,.64,R.y);
          float window=gleam(dot(R,vec3(.15,.68,.71)),7.);
          float shine=gleam(1.-abs(R.y-.47),9.);
          float foot=gleam(1.-abs(R.y+.92),10.);
          if(type<2.5)tint = finishSurface(tint, N, V);
          colour=tint*(.18+.89*skyBand+.72*foot+.56*window);
          colour+=(.8*shine+1.16*spec+.27*foot)*mix(tint,vec3(1.),.32);
          colour+=gleam(edge,2.)*tint*1.55;
        } else if(type<3.5){
          colour=tint*(.94+.42*pulse)+vec3(.25,.05,.001);
        } else if(type<4.5){
          float layer=noise2(vec2(a*2.6,y*232.));
          float knot=noise2(vec2(a*1.05,y*96.))+.13*layer+.18*noise2(vec2(a*2.,y*23.));
          float peel=smoothstep(.88,.93,knot);
          float scratch=noise2(vec2(a*2.7,y*700.));
          colour=tint*sky*(.68+.32*layer-.77*peel+.17*scratch)+rim*.68;
        } else if(type<5.5){
          colour=tint*sky*(.87+.48*R.y)+vec3(.32,.22,.58)*spec;
          colour+=gleam(edge,2.5)*vec3(.32,.39,.95)+gleam(1.-abs(R.y+.45),11.)*vec3(.08,.05,.18);
        } else if(type<6.5){
          colour=tint*(sky+.28)+rim*.28;
        } else if(type<7.5){
          // Backlit edges over the shaded, cupped bases of the petals.
          colour=tint*(.48+.7*sky)+rim*vec3(.34,.45,.94)+vec3(.24,.16,.13)*spec;
        } else if(type<8.5){
          float pits=noise2(vec2(a*15.,y*313.));
          float hammered=gleam(1.-abs(R.y-.44+.09*pits),8.);
          colour=tint*sky*(.56+.69*pits)+vec3(.58,.61,.68)*(spec+.46*hammered);
          colour+=rim*.48;
        } else if(type<9.5){
          colour=tint*(sky+.24)+vec3(.07,.78,.61)*gleam(edge,2.);
          colour+=vec3(.66,.91,.82)*spec+vec3(.014,.19,.095)*(.74+pulse);
        } else if(type<10.5){
          float scab=noise2(vec2(16.*a,42.*y));
          float crack=smoothstep(.31,.85,scab);
          float chop=abs(fract(11.*y+.36*sin(a)+.045*scab)-.5);
          float scar=(1.-smoothstep(.0,.042,chop))*smoothstep(.3,.78,scab);
          float fleck=noise2(vec2(a*29.,y*158.));
          colour=tint*sky*(.09+1.1*crack+.26*fleck)+rim*.19;
          colour+=vec3(.58,.22,.071)*scar+vec3(.18,.15,.14)*spec*fleck;
        } else if(type<11.5){
          // Sun-bleached antler, with longitudinal scratches.
          float furrow=noise2(vec2(18.*a,34.*y));
          colour=tint*sky*(.65+.44*furrow)+rim*.46+spec*.23;
        } else if(type<12.5){
          float pores=noise2(vec2(11.*a,y*326.));
          colour=tint*(.62*sky+.47)*(1.08-.4*smoothstep(.61,.78,pores));
          colour+=rim*.52+vec3(.23,.10,.08)*spec;
        } else if(type<13.5){
          vec3 facet=normalize(cross(dFdx(eye),dFdy(eye)));
          vec3 reflected=reflect(-V,facet);
          float flash=gleam(1.-abs(reflected.y+.22),9.);
          float depth=1.-abs(dot(facet,V));
          vec3 blue=mix(vec3(.07,.12,.58),vec3(.94,1.15,1.33),.5+.5*reflected.x);
          colour=tint*blue*(.95+.45*reflected.y)+vec3(.2,.77,1.)*(flash+.6*depth*depth);
          colour+=gleam(dot(reflected,vec3(.18,.69,.7)),12.)*.86;
        } else if(type<14.5){
          vec2 uv=grain;
          uv.y+=.27*abs(fract(uv.x)-.5);
          vec2 g=fract(uv);
          float outline=smoothstep(.0,.22,min(1.-g.y,2.*min(g.x,1.-g.x)));
          float detail=1.-smoothstep(.35,.92,max(fwidth(uv.x),fwidth(uv.y)));
          float glint=detail*gleam(1.-abs(g.y-.73),8.);
          colour=tint*(sky+.12)*mix(.9,.46+.71*outline,detail);
          colour+=rim*.52+vec3(.51,.91,1.)*(.72*spec+.21*glint);
        } else {
          // Pearls and cabochons.
          colour=tint*(sky+.22)+vec3(.37,.19,.31)*gleam(edge,2.);
          colour+=vec3(.11,.28,.35)*gleam(1.-abs(R.y+.3),5.)+spec*.97;
        }
        gl_FragColor=vec4(colour,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const shaft=new THREE.Mesh(geo,material);
  shaft.name = config.shaft || 'elderwood';
  group.add(shaft);
  group.userData.tick=(t,power=0)=>{
    material.uniforms.pulse.value=.24*sin(t*2.5)+power;
  };
  return group;
}
