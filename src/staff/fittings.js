import * as THREE from 'three';
import { metals, metalInlay, patternFor } from './metal.js';

const { sin, cos, PI } = Math, turn = 2 * PI;

// The socket, wrapped relief, beading and inside wall form one indexed mesh.
// Each collar can be disposed of independently on leaving the bench.
export function makeFitting(id) {
  const group = new THREE.Group();
  group.name = 'Ferrule · ' + id;
  const positions = [], finish = [], index = [];
  function strip(rows, count, sample, closed = true) {
    const base = positions.length / 3;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j < count; j++) {
        const [angle,y,r,light,polish] = sample(i,j);
        positions.push(r*sin(angle), y, r*cos(angle));
        finish.push(light,polish);
        if (!i || (!closed && j === count-1)) continue;
        const a = base + (i-1)*count + j, b = j === count-1 ? a+1-count : a+1;
        index.push(a,b,a+count, b,b+count,a+count);
      }
    }
  }
  // Rolled lips, a recessed channel for the beads, two wire rims and a
  // narrower foot. The mouth stays dark even under a very bright key light.
  const radius = y => .338 + .057*y;
  const profile = [
    [0,.303,.2],[0,.388,.56],[.012,.406,1],[.028,.416,1.32],[.067,.416,1],
    [.08,.408,1.23],[.089,.381,.38],[.098,.379,.19],[.108,.386,1.2],[.121,.386,1],
    [.131,.365,.32],[.15,.354,.26],[.16,.354,.56],[.171,.366,1.23],[.185,.366,1],
    [.196,.349,.34],[.214,radius(.214),.32,0],[.26,radius(.26),.67,0],
    [.69,radius(.69),.81,0],[.758,radius(.758),.32,0],[.77,.382,.24],
    [.78,.402,1.13],[.796,.404,1.28],[.807,.392,.3],[.815,.393,.26],
    [.878,.396,.52],[.885,.414,1.13],[.9,.423,1.18],[.91,.415,.43],
    [.923,.423,.3],[.933,.45,1.16],[.946,.461,1.29],[.977,.461,1.04],
    [.992,.451,1.27],[1,.432,1.14],[1,.353,1],[.995,.34,.89],
    [.982,.333,.53],[.956,.333,.16],[.87,.329,.075],[.12,.293,.036],[.02,.293,.1],[0,.303,.2],
  ];
  strip(profile.length-1,48,(i,j) => {
    const [y,r,shade,polish=1] = profile[i];
    return [turn*j/48,y,r,shade,polish];
  });

  // A shallow rounded bezel and its burnished crown. Model the dark seating
  // under each stud so it remains legible against the window reflection.
  function stud(a,y,r,size) {
    const bands = [[1,0,.085],[.78,.27,.75],[.6,.65,1.36],[.25,.83,1.15],[0,.88,1.12]];
    const sides = size>.05 ? 14 : 8;
    strip(4,sides,(i,j)=>{
      const [width,lift,shade] = bands[i];
      const u = turn*j/sides, w = size*width;
      return [a+cos(u)*w/r,y+sin(u)*w,r+size*lift,shade,1];
    });
  }
  for (let i=0; i<32; ++i) stud(i*turn/32,.847,.396,.033);
  function chase(phase, path, width) {
    const curve = new THREE.CatmullRomCurve3(path.map(([x,y])=>new THREE.Vector3(x,y,0)));
    let p, d;
    const n = path.length*3;
    strip(n,6,(i,j) => {
      const t=i/n, u=2*j/5-1;
      if (!j) { p=curve.getPoint(t); d=curve.getTangent(t); }
      const w=width*(.16+.84*Math.sqrt(sin(PI*t)));
      const y=p.y-u*d.x*w;
      return [phase+(p.x+u*d.y*w)/.37,y,radius(y)+.001+w*(1-u*u)*.62,
        .11+1.27*(1-u*u),1];
    },false);
  }
  for (let face=0;face<4;face++) {
    const a=face*PI/2;
    // The spiral and its returning stems follow the shaft's chased collars.
    chase(a,[[-.288,.22],[-.164,.297],[.07,.397],[.128,.5],[.08,.614],
      [-.042,.642],[-.147,.564],[-.15,.451],[-.081,.392],[-.013,.421],[.011,.48]],.041);
    chase(a,[[-.288,.737],[-.123,.686],[.096,.681],[.206,.574],[.204,.392],[.25,.222]],.026);
    chase(a,[[-.141,.229],[.002,.313],[.106,.322],[.176,.239]],.024);
    stud(a,.493,radius(.493)+.008,.064);
    stud(a-.243/.37,.487,radius(.487)+.002,.046);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('finish',new THREE.Float32BufferAttribute(finish,2));
  g.setIndex(index);
  g.computeVertexNormals();
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      tint: {value:new THREE.Color(metals[id] || metals.gold)},
      wear: {value:patternFor(id)},
      gleam: {value:0}
    },
    vertexShader: `
      attribute vec2 finish;
      varying vec2 facing;
      varying vec3 N, P;
      void main() {
        P=position;
        N=normalMatrix*normal;
        facing=finish;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      ${metalInlay}
      uniform vec3 tint;
      uniform float wear, gleam;
      varying vec2 facing;
      varying vec3 N, P;
      float hash(vec2 p) {
        vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float grain(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float band(float d,float w) {
        return 1.-smoothstep(0.,w,abs(d));
      }
      void main() {
        vec3 n=normalize(N);
        if(n.z<0.) n=-n;
        vec3 r=reflect(vec3(0.,0.,-1.),n);
        vec2 uv=vec2(atan(P.x,P.z)*.38,P.y);
        float brush=grain(uv*vec2(6.,245.))-.5;
        float pits=grain(uv*73.)-.5;
        float relief=facing.y;
        float age=.71*grain(uv*12.)+.29*pits;
        vec3 metal=tint;
        float abrasion=1.;
        if(wear>2.5) {
          vec2 artwork=vec2(uv.x*1.675315,P.y);
          metal=workedMetal(wear,tint,artwork,relief,n.z,.84*length(fwidth(P)));
        } else if(wear>1.5) {
          float copper=smoothstep(.48,.72,age+.26*relief);
          metal=mix(tint*(.68+age),vec3(.59,.248,.046),copper);
          abrasion=.33+.67*copper;
        } else if(wear>.5) {
          metal*=.53+age+.44*brush+.37*pits;
          abrasion=.41+.35*relief;
        }
        // A high window broken by a mullion, a cool sky and a narrow
        // amber reflection from the lamp at the other end of the bench.
        float a=atan(r.x,r.z)+gleam+.12*P.y+.025*brush;
        float sky=smoothstep(-.45,.6,r.y);
        float window=band(a-.61,.62)+.75*band(a-1.13,.21);
        float lamp=band(a+1.65,.43)+.87*band(a+1.23,.16);
        float rim=band(abs(a)-2.65,.37);
        float edge=band(r.y-.72,.29)+.66*band(r.y+.93,.25);
        float core=pow(max(0.,dot(r,vec3(.59,.72,.36))),15.);
        vec3 light=mix(vec3(.25,.17,.22),vec3(1.13,1.11,1.25),sky);
        light+=vec3(1.5,1.32,1.08)*window+vec3(.94,.61,.31)*lamp+rim;
        vec3 c=metal*(light*(.69+.31*relief+.28*brush+.24*pits)+edge*.8);
        vec3 glint=mix(metal,vec3(1.),.58);
        c+=glint*abrasion*(.24*window*window+(.95*edge+1.6*core)*relief
             +.6*band(a-.44,.13)+.46*lamp*lamp+.48*rim);
        c*=facing.x;
        // Roll off bright reflections without washing the detail out of pale alloys.
        vec3 bright=max(c-.69,vec3(0.));
        c=min(c,vec3(.69))+.35*bright/(.35+bright);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  group.add(new THREE.Mesh(g,material));
  group.userData.tick=(time, selected=0)=>{
    material.uniforms.gleam.value=.31*sin(time*1.6)*selected;
  };
  return group;
}
