// The luminous parts have no environment or lamp dependencies. All sizes are in
// staff space. The apparent horizon of a singularity follows the eye, while
// its accretion disc precesses as the staff turns in the hand.
import * as THREE from 'three';
import { butterfly, eye, pearl, snowflake, dial } from './core-charms.js';
import { brilliant } from './core-emerald.js';
import { metals } from './metal.js';

const common = /* glsl */`
  uniform float time, power;
  uniform vec3 spell;
  varying vec2 p;
  varying float turn;
  float hash(vec2 v) {
    vec3 h=fract(v.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 v) {
    vec2 f=fract(v), i=floor(v);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float band(float d,float w) {
    float aa=max(.0002,.6*fwidth(d));
    return (1.-smoothstep(max(0.,w-aa),w+aa,abs(d)))*min(1.,1.5*w/aa);
  }
  float halo(float d,float k) { return exp(-k*abs(d)); }
  mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
`;

const singularity = /* glsl */`
  vec4 emitCore() {
    // Disc coordinates. The lower half sweeps across the foreground. On
    // the far side, the same streaks are deflected around the black sky.
    vec2 q = rot(-.284-.044*sin(time*.47)-.12*turn)*p;
    float r=length(q), a=atan(q.y,q.x), edge=r-1.;
    float bend=.166+.026*sin(time*.54)+.034*turn;
    vec2 d=vec2(q.x,(q.y+.069*exp(-1.2*r*r))/bend);
    float l=length(d), phi=atan(d.y,d.x);
    float front=1.-smoothstep(-.06,.09,q.y);
    float hide=smoothstep(.99,1.08,r);
    float visible=mix(hide,1.,front);
    float x=l+.042*sin(3.*phi+time*.58+5.*l)+.019*sin(7.*phi-time*.76);
    float flow=phi+1.24*time-l*3.;
    float swirl=noise(vec2(x*16.,2.*sin(flow)));
    // Dampen frequencies finer than a pixel as the wizard recedes.
    float px=fwidth(x);
    float streak=.5+.5*sin(25.*x+1.6*swirl+sin(flow));
    float fine=.5+.5*sin(58.*x+.76*sin(2.*flow)+3.*swirl);
    streak=mix(pow(streak,4.),.27,smoothstep(.044,.14,px));
    fine=mix(pow(fine,6.),.225,smoothstep(.021,.055,px));
    float density=smoothstep(.57,1.23,l)*(1.-smoothstep(1.37,3.12,l))*visible;
    float plume=halo(l-1.55,1.54)*visible;
    float stream=density*(.49+.32*swirl+.49*streak+.28*fine);
    vec3 gas=mix(vec3(1.,.79,.32),vec3(1.,.34,.25),smoothstep(1.28,1.98,x));
    gas=mix(gas,vec3(.72,.14,1.2),smoothstep(1.89,2.48,x));
    gas+=vec3(.46,.51,.41)*halo(x-1.26,8.);
    float hot=.85+.15*sin(a*3.+.9*time);
    float ring=band(edge,.024)+.65*halo(edge,28.);
    float corona=halo(edge,7.)+.29*halo(edge,2.6);
    float arc=band(edge-.103-.033*cos(3.*a+time),.009)*(.5+.5*sin(a*4.-time));
    float outer=band(edge-.68,.009)*pow(max(0.,sin(a+time*.38)),9.);
    float grav=halo(edge-.09,5.)*hide*noise(vec2(6.*sin(a)+time,r*29.));
    vec3 light=vec3(.003,.001,.012)+vec3(1.1,.36,.103)*corona*hot*.82;
    light+=vec3(1.35,1.03,.62)*ring+vec3(1.,.63,.36)*(arc*.6+outer*.84+grav*.22);
    light+=vec3(.21,.044,.31)*plume;
    light+=gas*stream*(1.+power*.47);
    float alpha=max(1.-smoothstep(.98,1.07,r),max(stream,ring));
    alpha+=.42*corona+.18*plume+.32*outer;
    light+=spell*power*(.36*corona+.44*plume);
    return vec4(light,alpha);
  }
`;

const solar = /* glsl */`
  vec4 emitCore() {
    float r=length(p), a=atan(p.y,p.x);
    vec2 v=rot(.21*time)*p;
    float granules=noise(v*16.+time*.45)+.42*noise(v*42.-time*.65);
    float f=noise(v*4.+.27*time+granules*.32);
    float ember=halo(f-.48,14.)+.24*granules;
    float arc=a+.076*sin(a*7.+time*1.56)+.38*r+.077*sin(8.*r-time*1.5);
    float flare=pow(.5+.5*sin(14.*arc+time*.41),3.)*(.32+.115*sin(8.*a+time));
    float loop=band(r-1.-flare,.018)*smoothstep(.94,1.16,r);
    float skin=band(r-1.,.026)+.65*halo(r-1.,8.);
    float edge=1.-smoothstep(.97,1.005,r);
    vec3 col=vec3(1.,.084+.26*f,.015)*edge+
      vec3(.72,.62,.14)*(ember*edge+skin+.9*loop);
    float sun=halo(r-1.,2.7);
    col+=vec3(1.,.32,.03)*(sun+.61*halo(r-1.-flare,10.));
    col+=power*(spell+.32)*sun;
    return vec4(col,edge+.78*sun+.67*loop);
  }
`;

// The glass occupies the same projected circle at any staff angle. Its
// curved surface picks up the workshop window and the warm light below.
const globe = /* glsl */`
  float clouds(vec2 v){
    float f=.54*noise(v);
    mat2 stepUp=mat2(1.65,1.37,-1.37,1.65);
    v=stepUp*v+34.; f+=.27*noise(v);
    v=stepUp*v+23.; f+=.13*noise(v);
    #ifndef COMPACT
    v=stepUp*v+4.; f+=.06*noise(v);
    #endif
    return f;
  }
  vec3 glass(vec3 n) {
    vec2 q=rot(-.73)*n.xy;
    vec2 w=(q-vec2(.02,.765-.29*q.x*q.x))*vec2(3.7,12.);
    float sheen=exp(-dot(w,w));
    vec2 k=(q-vec2(.24,.714))*vec2(25.,31.);
    float pin=exp(-dot(k,k));
    float side=exp(-33.*abs(n.z-.26))*(.4+.6*pow(abs(q.x),3.));
    float low=exp(-19.*abs(n.z-.42))*pow(max(0.,-n.y),7.);
    return vec3(.67,.82,1.)*(.88*sheen+pin+.66*side)+vec3(1.,.65,.39)*low;
  }
  float glint(vec2 v) {
    vec2 d=abs(v);
    return (exp(-23.*min(d.x,d.y))+1.8*exp(-5.*length(d)))*(1.-smoothstep(.0,1.,length(d)));
  }
`;

const storm = globe + /* glsl */`
  vec4 emitCore(){
    float r=length(p), z=sqrt(max(0.,1.-r*r));
    vec2 q=p*(1.27-.43*z);
    float phase=time*.57;
    float flare=pow(.5+.5*cos(6.28318*phase),16.);
    vec2 wind=vec2(.29*time,.044*time);
    vec2 v=rot(.19*sin(.45*time)+.22*turn)*q;
    vec2 flow=vec2(noise(2.8*v-wind),noise(3.1*v+wind+42.));
    float cloud=clouds(v*vec2(2.45,4.04)+flow*1.65-wind);
    float ridge=abs(v.y)+.47*cloud+.15*flow.x;
    float lit=exp(-7.*abs(ridge-.76));
    float veil=clouds(v*vec2(4.3,6.5)+1.2*flow+1.4*wind);
    float mist=smoothstep(.3,.83,cloud+.29*veil);
    vec3 night=mix(vec3(.014,.019,.099),vec3(.14,.12,.36),mist);
    vec3 silver=mix(vec3(.19,.23,.57),vec3(.4,.73,1.),veil);
    night+=silver*(.68+.31*flare)*lit*(.1+.8*mist);
    float channel=halo(q.x-.51*q.y+.084*sin(7.*q.y),3.8);
    night+=vec3(.058,.28,.67)*channel*(.62+.33*veil+.4*flare);
    night+=vec3(.056,.09,.19)*pow(1.-z,2.);
    night+=glass(vec3(p,z));
    float edge=band(r-.988,.012);
    float skin=1.-smoothstep(.974,1.,r);
    vec3 c=night*skin;
    c+=mix(vec3(1.,.61,.48),vec3(.63,.89,1.),smoothstep(-.99,-.33,p.y))*edge;
    c+=vec3(.09,.16,.4)*halo(r-1.,8.)*(.77+.31*flare);
    c+=vec3(.54,.79,1.)*glint((p-vec2(-.66,.72))*4.6);
    c+=spell*power*(.55*halo(r-1.,4.)+.15*channel*skin);
    return vec4(c,skin+.82*edge+.22*halo(r-1.,7.));
  }
`;

const moon = globe + /* glsl */`
  vec4 emitCore(){
    // Pearl suspended inside the open tips of a moving silver crescent.
    vec2 q=rot(-.45-.18*sin(.93*time)-.26*turn)*p;
    vec2 pearl=(q-vec2(.21,.034))/.773;
    float r=length(pearl), z=sqrt(max(0.,1.-r*r));
    vec3 n=vec3(pearl,z);
    vec2 v=pearl*(1.61-.8*z);
    vec2 drift=vec2(.16*time,.03*time);
    float a=clouds(v*2.+drift);
    float b=clouds(v*4.+1.75*a-drift);
    float k=dot(n,vec3(-.47,.71,.52));
    vec3 opal=mix(vec3(.12,.15,.38),vec3(.72,.79,.92),smoothstep(-.54,.87,k+.27*(a-.5)));
    vec3 colour=.5+.5*cos(vec3(.45,4.27,2.97)+5.*z+9.1*a+3.9*b);
    opal+=vec3(.29,.34,.35)*colour*(.74-.32*k);
    opal+=vec3(.29,.32,.45)*pow(1.-z,2.);
    opal+=.74*glass(n)+vec3(.093,.14,.16)*halo(a+.26*b-.58,13.);
    float shell=band(r-.98,.018);
    float skin=1.-smoothstep(.975,1.,r);
    vec3 c=opal*skin+vec3(.67,.94,1.)*shell;
    c+=vec3(.066,.15,.3)*halo(r-1.,5.);
    // Two eccentric arcs meet at knife edges. The bevel runs between them.
    float outer=length(q)-1.25;
    float inner=length(q-vec2(.398,.0))-1.132;
    float cut=max(outer,-inner);
    float h=clamp(inner/max(.001,inner-outer),0.,1.);
    float cover=1.-smoothstep(-.009,.009,cut);
    float metal=.5+.5*cos(11.*h+q.y*2.75);
    float mirror=exp(-6.*abs(q.y+.2*h+.31))+.88*exp(-8.*abs(q.y-.6));
    vec3 silver=mix(vec3(.25,.28,.55),vec3(.93,.92,1.),.57*metal+.71*mirror);
    silver+=vec3(.3,.42,.4)*halo(h-.65,10.);
    silver+=vec3(.75,.73,.51)*halo(q.y-.84,9.);
    c=mix(c,silver,cover)+vec3(.67,.83,1.)*band(cut,.013);
    c+=vec3(.12,.17,.4)*halo(cut,11.);
    c+=vec3(.74,.9,1.)*(glint((q-vec2(.56,1.13))*3.03)+.84*glint((q-vec2(.47,-1.14))*4.6));
    c+=spell*power*(.46*halo(r-1.,2.)+.21*cover);
    return vec4(c,skin+cover+shell+.32*halo(cut,7.));
  }
`;

const rose = globe + /* glsl */`
  vec4 emitCore() {
    float h=halo(length(p),1.52);
    return vec4((vec3(.89,.034,.26)+power*spell*.5)*h,.61*h);
  }
`;

// The screen and the game's linear render target both receive the same
// radiance. Alpha is coverage, so faint coloured fringes can also add light.
const output = /* glsl */`
  gl_FragColor=vec4(pow(max(col.rgb,vec3(0.)),vec3(2.2)),clamp(col.a,0.,1.));
  #include <colorspace_fragment>
`;

const facing = /* glsl */`
  uniform float radius;
  varying vec2 p;
  varying float turn;
  void main(){
    vec4 eye=modelViewMatrix[3];
    vec3 up=modelViewMatrix[1].xyz;
    turn=normalize(up).z;
    p=position.xy/radius;
    eye.xy+=p*radius*length(up);
    gl_Position=projectionMatrix*eye;
  }
`;

// Small, camera-facing pinpricks on inclined orbits in three dimensions.
// One batch, even for close inspection. Independent of screen resolution.
function motes(uniforms, colour, type) {
  const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(.02,.02));
  g.instanceCount=34;
  const seeds=new Float32Array(g.instanceCount);
  for(let i=0;i<seeds.length;i++) seeds[i]=i+.5;
  g.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,1));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.165);
  const mat=new THREE.ShaderMaterial({
    defines:type==='rose'?{ ROSE:1 }:{},
    uniforms:{...uniforms,tint:{value:new THREE.Color(colour)},inner:{value:type==='singularity' ? .057 : .036}},
    transparent:true,premultipliedAlpha:true,depthWrite:false,toneMapped:false,
    vertexShader: /* glsl */`
      uniform float time,power,inner;
      attribute float seed;
      varying vec2 coord;
      varying float shine;
      void main(){
        float k=fract(seed*.7548777), a=seed*2.39996+time*(.16+.24*k);
        float l=inner+.076*fract(seed*.4142);
        vec3 pos=vec3(cos(a),sin(a),.46*cos(3.*a+seed))*l;
        vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
        float scale=length(modelViewMatrix[0].xyz);
        eye.xyz+=pos*scale;
        shine=.5+.5*sin(seed*33.1+time*(1.52+1.45*k));
        float size=(.0024+.008*pow(k,4.))*(.35+.84*shine+.36*power);
        #ifdef ROSE
        if(seed<3.){
          vec2 anchor=seed<1.?vec2(-.68,.74):(seed<2.?vec2(.83,-.17):vec2(.19,.67));
          float yaw=.21*sin(.87*time)+.29*normalize(modelViewMatrix[0].xyz).z;
          float roll=.071*sin(1.1*time)-.087;
          anchor.x*=cos(yaw);
          anchor=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*anchor;
          eye.xyz=modelViewMatrix[3].xyz+scale*vec3(anchor*.068,.029);
          shine=.34+.78*pow(.5+.5*cos(time*2.6+seed*2.1),3.);
          size=.019*shine;
        }
        #endif
        coord=uv*2.-1.;
        eye.xy+=scale*size*coord;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 tint;
      varying vec2 coord;
      varying float shine;
      void main() {
        vec2 v=abs(coord);
        float d=length(v);
        float ray=exp(-34.*min(v.x,v.y))*(1.-smoothstep(0.,.93,d));
        float k=(ray+1.45*exp(-7.*d))*shine;
        vec4 col=vec4((sqrt(tint)*1.18+.23)*k,k);
        ${output}
      }
    `
  });
  const mesh=new THREE.Mesh(g,mat);
  mesh.renderOrder=21;
  return mesh;
}

function amethyst(root, uniforms, finish, compact) {
  // Seven asymmetric prism faces meet two staggered crowns. Barycentrics
  // give subpixel polished edges without a wireframe or a second draw.
  const n=7, points=[], edges=[];
  const cut=(i,y,r,twist)=>{
    const a=(i+twist)*Math.PI*2/n;
    return [r*Math.cos(a),y,r*Math.sin(a)];
  };
  function facet(a,b,c,diagonal=false) {
    points.push(...a,...b,...c);
    const seam = diagonal ? 1 : 0;
    edges.push(1,0,seam,0,1,seam,0,0,1);
  }
  const hi=i=>cut(i,.024+.003*Math.sin(2*i*Math.PI/n),.031,0);
  const lo=i=>cut(i,-.022+.003*Math.sin(4*i*Math.PI/n),.03,.12);
  for(let i=0;i<n;i++) {
    const j=i+1;
    facet(hi(i),hi(j),[0,.077,0]);
    facet(lo(j),lo(i),[0,-.077,0]);
    facet(hi(i),lo(j),hi(j),true);
    facet(lo(j),hi(i),lo(i),true);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geom.setAttribute('bary',new THREE.Float32BufferAttribute(edges,3));
  geom.computeVertexNormals();
  const gem=new THREE.Mesh(geom,new THREE.ShaderMaterial({
    uniforms, side:THREE.DoubleSide,toneMapped:false,
    vertexShader: /* glsl */`
      attribute vec3 bary;
      varying vec3 side, facets, axis;
      void main(){
        side=normalMatrix*normal;
        facets=bary;
        axis=position/.077;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: /* glsl */`
      varying vec3 side,facets,axis;
      uniform float power,time;
      uniform vec3 spell;
      void main() {
        vec3 N=normalize(side)*(gl_FrontFacing?1.:-1.);
        vec3 dist=abs(facets)/max(vec3(.00001),fwidth(facets));
        float d=min(min(dist.x,dist.y),dist.z);
        float line=1.-smoothstep(.07,1.05,d);
        float h=axis.y;
        float back=pow(1.-abs(N.z),2.);
        float k=.5+.5*dot(N,vec3(-.72,.54,.43));
        float flash=pow(.5+.5*cos(N.x*6.+N.z*4.+h*1.8),6.);
        vec3 c=mix(vec3(.17,.025,.32),vec3(.75,.23,.95),k*k);
        c+=vec3(.39,.11,.22)*(.16-h)+vec3(.23,.14,.28)*flash;
        c+=vec3(.22,.19,.31)*abs(h)+vec3(.45,.27,.51)*back;
        c+=vec3(.4,.3,.5)*pow(abs(h),6.);
        c+=vec3(.18,.11,.15)*exp(-7.*abs(h+.33-.41*sin(time*1.1)));
        c+=vec3(.35,.42,.29)*line+vec3(.18,.075,.26)*exp(-d*.33);
        c+=power*(.14+spell*.39);
        vec4 col=vec4(c,1.);
        ${output}
      }
    `
  }));
  const hoop=new THREE.Mesh(new THREE.TorusGeometry(.064,.00195,compact?5:10,compact?30:80),
    new THREE.ShaderMaterial({
      uniforms:{...uniforms, alloy:{value:new THREE.Color(metals[finish]||metals.gold)}},
      toneMapped:false,
      vertexShader: /* glsl */`
        varying vec3 norm;
        void main() {
          norm=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }
      `,
      fragmentShader: /* glsl */`
        varying vec3 norm;
        uniform vec3 alloy;
        void main() {
          vec3 N=normalize(norm);
          float s=dot(N,normalize(vec3(.31,.72,.56)));
          float shine=pow(max(0.,s),7.)+pow(1.-abs(N.z),4.);
          vec4 col=vec4(sqrt(alloy)*(.72+.31*s+.26*sin(N.y*7.))+.68*shine,1.);
          ${output}
        }
      `
    }));
  root.add(gem,hoop);
  return t=>{
    gem.rotation.set(.13*Math.sin(t*.5),t*.67,.18,'ZXY');
    hoop.rotation.set(1.37+.065*Math.sin(t*.49),.07,.76+.13*Math.cos(.72*t),'ZYX');
  };
}


// Branches grow out of actual points along the discharge. Midpoint displacement
// preserves those junctions as each arc is divided into finer forks. All three
// paths are made once, then cross-faded in one instanced draw on the GPU.
function lightning(uniforms, compact) {
  const paths=[], samples=[];
  let state=72334;
  function random() {
    state=(1664525*state+1013904223)>>>0;
    return state/4294967296;
  }
  function arc(a,b,depth,brightness,cycle) {
    const dx=b[0]-a[0], dy=b[1]-a[1];
    if (!depth) {
      paths.push(...a,...b);
      samples.push(brightness,cycle);
      return;
    }
    const m=(random()-.5)*.48;
    const mid=[a[0]+.5*dx-m*dy,a[1]+.5*dy+m*dx];
    arc(a,mid,depth-1,brightness,cycle);
    arc(mid,b,depth-1,brightness*.97,cycle);
  }
  for(let i=0;i<3;i++) {
    const main=[
      [.46+random()*.12,.786],[.21+.14*random(),.51],
      [.35*random()-.22,.29],[.14*random()-.012,.068],
      [-.21-.17*random(),-.19],[-.11-.07*random(),-.34],
      [-.4-.11*random(),-.62],[-.33,-.91]
    ];
    const depth=compact?2:3;
    for(let j=1;j<main.length;j++) arc(main[j-1],main[j],depth,1,i);
    const branches=[
      [2,[-.43,.19],[-.78,.36]], [3,[.46,-.17],[.68,-.49]],
      [4,[-.62,-.33],[-.87,-.17]], [1,[.67,.39],[.86,.03]],
      [5,[.09,-.51],[.26,-.89]]
    ];
    for(const [j,v,w] of branches) {
      v[1]+=(random()-.5)*.27;
      arc(main[j],v,depth,.59,i);
      arc(v,w,depth,.38,i);
      if (!compact) {
        arc(v,[v[0]-.11,v[1]-.23],depth-1,.25,i);
        arc(v,[v[0]-.08,v[1]+.13],depth-1,.19,i);
      }
    }
  }
  const geom=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(.02,.02));
  geom.instanceCount=paths.length/4;
  geom.setAttribute('ends',new THREE.InstancedBufferAttribute(new Float32Array(paths),4));
  geom.setAttribute('current',new THREE.InstancedBufferAttribute(new Float32Array(samples),2));
  geom.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.072);
  const mat=new THREE.ShaderMaterial({
    uniforms,transparent:true,premultipliedAlpha:true,blending:THREE.AdditiveBlending,
    depthWrite:false,toneMapped:false,
    vertexShader: /* glsl */`
      uniform float time, radius;
      attribute vec4 ends;
      attribute vec2 current;
      varying vec2 lane, at;
      varying float intensity, span;
      void main() {
        float phase=mod(time*.57-current.y+1.5,3.)-1.5;
        float activeArc=1.-smoothstep(.41,.59,abs(phase));
        if(activeArc<.002){ gl_Position=vec4(2.,2.,2.,1.); return; }
        intensity=current.x*activeArc;
        vec2 d=ends.zw-ends.xy;
        span=length(d)*.5;
        d=normalize(d);
        lane=(uv*2.-1.)*vec2(span+.043,.087);
        at=(ends.zw+ends.xy)*.5+mat2(d,vec2(-d.y,d.x))*lane;
        vec4 eye=modelViewMatrix[3];
        eye.xy+=at*radius*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float power,time;
      varying vec2 lane, at;
      varying float intensity, span;
      void main() {
        float cap=max(0.,abs(lane.x)-span);
        float d=length(vec2(cap,lane.y));
        float px=max(.004,.64*fwidth(lane.y));
        float w=.011*intensity+.002;
        float line=1.-smoothstep(max(0.,w-px),w+px,d);
        float pulse=.85+.1*sin(time*9.8)+.05*sin(time*18.);
        float fade=1.-smoothstep(.82,.985,length(at));
        float core=line*min(1.,1.4*w/px);
        vec3 light=vec3(.82,1.,1.1)*core+vec3(.085,.29,.51)*exp(-46.*d);
        vec4 col=vec4(light*fade*intensity*(pulse+.27*power),0.);
        ${output}
      }
    `
  });
  const bolt=new THREE.Mesh(geom,mat);
  bolt.renderOrder=21;
  return bolt;
}

// A heart brilliant with a cleft, two lobes and a pointed pavilion. Real
// triangular facets wrap around the table. Opposing rose gold shoulders
// and the tiny setting at the tip share the same draw as the stone.
function heart(uniforms) {
  const profile=[
    [0,.45],[.19,.67],[.42,.765],[.68,.74],[.9,.58],[1,.32],
    [.975,.075],[.83,-.17],[.59,-.39],[.3,-.635],[0,-.96]
  ];
  const outline=[...profile,...profile.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const count=outline.length, vertices=[], bary=[], metal=[];
  const ring=(i,s,z)=>{
    const [x,y]=outline[(i+count)%count];
    return [s*x,s*y+.028*(1-s),z];
  };
  function facet(a,b,c,alloy=0) {
    vertices.push(...a,...b,...c);
    bary.push(1,0,0,0,1,0,0,0,1);
    metal.push(alloy,alloy,alloy);
  }
  for(let i=0;i<count;i++) {
    const j=i+1, a=ring(i,1,0), b=ring(j,1,0);
    const u=ring(i,.725,.236), v=ring(j,.725,.236);
    const p=ring(i,.49,.344), q=ring(j,.49,.344);
    const mid=u.map((x,k)=>(x+v[k])*.5);
    mid[2]+=.034;
    facet(a,b,mid); facet(a,mid,u); facet(b,v,mid);
    if(i%2) { facet(u,v,p); facet(p,v,q); }
    else { facet(u,v,q); facet(u,p,q); }
    facet(p,q,[0,.02,.405]);
    const tip=i===9||i===10;
    const trim=tip || (i>=5&&i<=8) || (i>=11&&i<=14) || i===0 || i===19;
    if(trim) {
      const low=ring(i,1.039,.025), high=ring(j,1.039,.025);
      const ridge=ring(i,1.006,.071), ridgeB=ring(j,1.006,.071);
      const left=ring(i,i===10 ? .81 : .965,.045), right=ring(j,j===10 ? .81 : .965,.045);
      facet(low,high,ridge,1); facet(high,ridge,ridgeB,1);
      facet(ridge,ridgeB,left,1); facet(left,ridgeB,right,1);
    }
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geom.setAttribute('bary',new THREE.Float32BufferAttribute(bary,3));
  geom.setAttribute('gold',new THREE.Float32BufferAttribute(metal,1));
  geom.computeVertexNormals();
  geom.scale(.068,.068,.068);
  const mat=new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,toneMapped:false,
    vertexShader: /* glsl */`
      uniform float time;
      attribute vec3 bary;
      attribute float gold;
      varying vec3 facets, face, local;
      varying float gilding;
      void main() {
        // Let the heart rock in its mounting, always keeping the cut
        // legible even when the whole staff is held almost horizontal.
        float a=.21*sin(.87*time)+.29*normalize(modelViewMatrix[0].xyz).z;
        float b=.071*sin(1.1*time)-.087;
        mat3 roll=mat3(cos(b),sin(b),0.,-sin(b),cos(b),0.,0.,0.,1.);
        mat3 yaw=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a));
        mat3 pose=roll*yaw;
        face=pose*normal;
        local=position/.068;
        facets=bary; gilding=gold;
        vec4 eye=modelViewMatrix[3];
        eye.xyz+=pose*position*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float time,power;
      uniform vec3 spell;
      varying vec3 facets, face, local;
      varying float gilding;
      void main() {
        vec3 n=normalize(face)*sign(face.z);
        vec3 edge=facets/max(vec3(.0001),fwidth(facets));
        float nearEdge=min(edge.x,min(edge.y,edge.z));
        float line=1.-smoothstep(.02,.69,nearEdge);
        float k=dot(n,normalize(vec3(-.62,.58,.61)));
        vec3 ray=reflect(vec3(0.,0.,-1.),n);
        float fire=.5+.5*cos(ray.x*4.1+ray.y*4.8+local.y*3.);
        float flash=pow(max(0.,dot(ray,normalize(vec3(-.52,.26,.81)))),9.);
        float shard=.5+.5*cos(9.1*ray.x-7.6*ray.y+2.1*local.x+1.6*local.y);
        float depth=clamp(.33+.47*k+.41*shard-.61*local.z,0.,1.);
        vec3 c=mix(vec3(.32,.004,.091),vec3(1.12,.14,.49),depth);
        c+=vec3(.3,.41,.46)*(pow(fire,5.)*.47+flash+.76*pow(abs(k),8.));
        c+=vec3(.42,.19,.27)*(1.-smoothstep(-.93,-.11,local.y));
        c+=vec3(.32,.42,.23)*pow(shard,10.)*max(0.,k);
        c+=vec3(.16,.12,.18)*exp(-7.*abs(local.x+.77*local.y+.8*sin(time*.92)));
        c+=vec3(.15,.115,.125)*line;
        if(gilding>.5){
          float beam=.5+.5*cos(8.*ray.y+4.*ray.x+1.95*local.y);
          c=mix(vec3(.63,.21,.09),vec3(1.57,1.11,.69),beam)+.25*line;
        }
        c+=power*(.11+.25*spell);
        vec4 col=vec4(c,1.);
        ${output}
      }
    `
  });
  return new THREE.Mesh(geom,mat);
}

const types={
  butterfly:[butterfly,.071,'#ffbf46'],
  eye:[eye,.062,'#ff492c'],
  pearl:[pearl,.063,'#46f0ee'],
  snowflake:[snowflake,.066,'#95e6ff'],
  dial:[dial,.070,'#ffc464'],
  emerald:[/* glsl */`
    vec4 emitCore(){
      float h=halo(length(p),1.83);
      return vec4((vec3(.009,.72,.38)+power*spell*.41)*h,.58*h);
    }
  `,.067,'#37f495'],
  singularity:[singularity,.038,'#ec95ff'],
  solar:[solar,.052,'#ffb64b'],
  storm:[storm,.062,'#7ebfff'],
  moon:[moon,.058,'#a2dfff'],
  rose:[rose,.067,'#ff8baf'],
  amethyst:[/* glsl */`
    vec4 emitCore() {
      float h=halo(length(p),1.72);
      return vec4((vec3(.53,.046,.89)+power*spell*.5)*h,.58*h);
    }
  `,.055,'#f583ff'],
};

export function makeCore(config, compact=false) {
  const root=new THREE.Group(), body=new THREE.Group();
  root.add(body);
  const type=Object.hasOwn(types,config.core)?config.core:'amethyst';
  const [effect,radius,colour]=types[type];
  const uniforms={
    radius:{value:radius},time:{value:0},power:{value:0},
    spell:{value:new THREE.Color(colour)}
  };
  const turnGem=type==='amethyst'?amethyst(body,uniforms,config.finish,compact):null;
  // The optical charms have a compact silhouette. Keep their expensive
  // fragment work around the socket, especially in first person.
  const width=type==='singularity'?3.67:
    (type==='butterfly'||type==='eye'||type==='pearl'||type==='snowflake'||type==='dial')?1.89:2.42;
  const material=new THREE.ShaderMaterial({
    defines:compact?{ COMPACT:1 }:{},
    uniforms,transparent:true,premultipliedAlpha:true,depthWrite:false,toneMapped:false,
    vertexShader:facing,
    fragmentShader: /* glsl */`
      ${common}
      ${effect}
      void main() {
        vec4 col=emitCore();
        col*=1.-smoothstep(${width-.56},${width},length(p));
        ${output}
      }
    `
  });
  const disk=new THREE.Mesh(new THREE.PlaneGeometry(2*radius*width,2*radius*width),material);
  disk.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),radius*width);
  disk.renderOrder=20;
  if(type==='storm') body.add(lightning(uniforms,compact));
  if(type==='rose') body.add(heart(uniforms));
  if(type==='emerald') body.add(brilliant(uniforms,output));
  body.add(disk);
  // In the hand, the original staff rig already supplies its seven orbiting
  // motes and a spell halo. Keep these extra pinpricks in the workshop.
  if(!compact)body.add(motes(uniforms,colour,type));
  root.userData.tick=(t,power=0,spell)=>{
    uniforms.time.value=t;
    uniforms.power.value=power;
    if(spell) uniforms.spell.value.copy(spell);
    body.position.y=.004*Math.sin(2.08*t);
    body.scale.setScalar(1+.013*Math.sin(2.37*t)+.07*power);
    turnGem?.(t);
  };
  root.userData.tick(0);
  return root;
}
