// The charms share the staff's camera-facing lens, spell light and clock.
// Each draws in a single pass. Edge widths follow pixels at gameplay scale.
const optics = /* glsl */`
  float cover(float d) {
    float w=max(.0003,.64*fwidth(d));
    return 1.-smoothstep(-w,w,d);
  }
  float ellipse(vec2 z,vec2 radii) {
    return (length(z/radii)-1.)*min(radii.x,radii.y);
  }
  float gleam(vec2 q) {
    float l=length(q);
    return (1.3*exp(-4.8*l)+exp(-26.*min(abs(q.x),abs(q.y))))*(1.-smoothstep(.25,1.,l));
  }
`;

export const butterfly = optics + /* glsl */`
  // Stretched cell windows, a dark velvet hem and two rows of flecks.
  // The hindwings slip under the forewings when the wings close.
  vec3 filaments(vec2 pos,float reach,float h,float edge,float rear){
    float rib=h*(6.+rear)-.39*sin(4.5*pos.x-rear)-.37*rear;
    float vane=length(vec2(pos.x,pos.y*1.4))+.19*h;
    float fork=abs(fract(rib+.5)-.5);
    float silk=band(fork,.068)+band(vane-.62-.1*fork,.009);
    float shield=band(vane-.82+.12*fork,.011);
    float line=clamp(silk+.46*shield,0.,1.);
    float k=smoothstep(.06,.8,reach);
    vec3 c=mix(vec3(1.,.93,.55),vec3(1.08,.46,.042),k);
    c=mix(c,vec3(.97,.28,.07),.49*rear);
    c+=vec3(.05,.29,.08)*(.5+.5*sin(5.*vane+time*2.9+rear));
    #ifndef COMPACT
      c+=vec3(.16,.087,.022)*noise(pos*145.);
    #endif
    vec3 dark=vec3(.24,.071,.041)+vec3(.33,.16,.046)*exp(-2.1*reach);
    float hem=smoothstep(-.115,-.063,edge);
    c=mix(c,dark,max(.94*hem,line*.99*sqrt(k)));
    vec2 spot=vec2((edge+.059)*40.,(fork-.48)*5.);
    float fleck=cover(length(spot)-.84);
    fleck+=.72*cover(length(vec2((edge+.029)*68.,fork*6.))-.65);
    c+=vec3(1.1,.94,.59)*fleck*hem*smoothstep(.35,.63,reach);
    c+=vec3(.49,.39,.13)*band(edge+.009,.009);
    return c;
  }
  vec4 emitCore(){
    float breath=.5+.5*sin(3.43*time+.45*sin(1.8*time));
    float fold=.985-.26*breath*breath;
    vec2 q=rot(-.12+.045*cos(time*1.5))*p;
    float side=sign(q.x);
    q.x=abs(q.x)/max(.64,fold+.095*side*turn);
    q.y-=q.x*.18*breath;
    q.y+=.05;
    float x=q.x,y=q.y;
    float top=.05+1.48*x-.79*x*x;
    float low=-.12+.23*x-.07*sin(4.2*x);
    float end=x-.643-.68*y+.215*y*y;
    float wing=max(low-y,max(y-top,end));
    wing=max(wing,.5*(y-top+end)+.038);
    float lower=ellipse(rot(-.69)*(q-vec2(.332,-.31)),vec2(.375,.259));
    lower+=.014*cos(17.*atan(y+.32,x-.34)) * smoothstep(.18,.49,-y);
    float z=clamp((y-low)/(top-low),0.,1.);
    vec3 fore=filaments(q,x,z,wing,0.);
    vec3 hind=filaments(q,x+.18,1.+atan(y,max(x,.001))*.66,lower,1.);
    float d=min(wing,lower);
    float thread=abs(x-.052-.49*(y-.18)*(y-.18)-.32*(y-.18));
    float antenna=max(thread-.009,max(.13-y,y-.53));
    float feeler=min(antenna,length(q-vec2(.224,.52))-.022);
    float thorax=ellipse(q-vec2(0.,-.033),vec2(.053,.206));
    float tail=ellipse(q+vec2(0.,.255),vec2(.029,.224));
    float body=min(min(thorax,tail),length(q-vec2(0.,.184))-.054);
    vec3 wood=vec3(.24,.072,.02)+vec3(.47,.25,.05)*(exp(-68.*x)+.55*band(body,.009));
    vec3 c=mix(hind,fore,cover(wing))*cover(d);
    c=mix(c,wood,cover(body));
    c+=vec3(1.,.78,.37)*cover(feeler);
    float shine=.63*halo(d,17.)+.45*halo(body,17.)*(1.-smoothstep(.43,.72,abs(y)));
    c+=vec3(.53,.26,.035)*shine+.4*power*spell*shine;
    c+=vec3(1.,.83,.54)*gleam((q-vec2(.924,.72))*4.5)*(.48+.42*breath);
    return vec4(c,cover(min(min(d,body),feeler))+.23*shine);
  }
`;

export const eye = optics + /* glsl */`
  vec4 emitCore(){
    float r=length(p), z=sqrt(max(0.,1.-r*r));
    vec2 q=p*(1.35-.42*z)-vec2(.115*sin(time*.76)+.12*turn,.03*cos(time*.87))*z;
    float a=atan(q.y,q.x), v=length(q);
    // The pupil opens a little wider when a spell gathers.
    float x=abs(q.x), y=abs(q.y);
    float slit=x-(.15+.044*sin(time*1.5)+.062*power)*(1.-pow(y/.765,1.48));
    float aperture=max(slit,y-.765);
    vec2 dir=vec2(cos(a),sin(a));
    float pulse=.5+.5*cos(time*2.4+v*6.);
    float fibers=noise(dir*17.+v*2.3);
    #ifndef COMPACT
      fibers+=.55*noise(dir*49.-v*4.6);
    #endif
    float arc=.78-v-.127*fibers;
    float ring=smoothstep(-.12,.114,arc);
    vec3 c=mix(vec3(.075,.003,.039),vec3(.85,.026,.012),ring);
    c+=vec3(.51,.16,.03)*fibers*(.19+.65*ring);
    c+=vec3(.91,.72,.11)*halo(aperture,5.6)*(.62+.47*fibers);
    c+=vec3(.48,.086,.02)*halo(arc,11.)*(.74+.26*pulse);
    c=mix(c,vec3(.026,.005,.033),cover(aperture));
    c+=vec3(1.,.61,.13)*band(aperture,.013);
    c*=.54+.58*z-.18*p.y;
    float glaze=.46+.36*sin(3.*a+z*4.);
    c+=vec3(.53,.053,.077)*halo(v-.885-.054*fibers,18.)*glaze;
    vec2 s=rot(-.46)*p;
    float light=ellipse(s-vec2(-.16,.692-.51*s.x*s.x),vec2(.312,.067));
    c+=vec3(1.,.85,.71)*(.62*halo(light,23.)+.53*cover(light));
    c+=vec3(1.,.92,.87)*gleam((s-vec2(.197,.69))*5.);
    c+=vec3(.89,.38,.16)*halo(z-.435,19.)*pow(max(0.,-p.y),5.);
    float bevel=(band(r-.984,.011)+.32*halo(r-.985,15.))*(.38+.81*glaze);
    c=c*cover(r-1.)+mix(vec3(1.,.066,.011),vec3(1.32,.69,.3),glaze)*bevel+vec3(.26,.021,.014)*halo(r-1.,5.);
    c+=spell*power*(.71*bevel+.29*halo(aperture,5.));
    return vec4(c,cover(r-1.)+.64*bevel);
  }
`;

export const pearl = optics + /* glsl */`
  // A droplet suspended by its own surface tension. The orbit is tilted
  // so the beads actually pass behind and in front of the water.
  vec4 bubble(vec2 q,float scale) {
    q/=scale;
    float d=length(q)-1.;
    float sheen=halo(d+.113,8.);
    float white=exp(-14.*length(q-vec2(-.42,.54)));
    float opal=.5+.5*cos(q.y*4.+time*.69+q.x);
    vec3 tint=mix(vec3(.13,.76,1.),vec3(.94,.69,.99),opal);
    vec3 c=tint*(.21*cover(d)+.72*sheen)+white*2.;
    return vec4(c,.48*cover(d)+.42*sheen);
  }
  vec4 emitCore(){
    vec2 q=rot(.09*sin(.76*time)+.12*turn)*p;
    q.x-=.054*sin(time*1.3)*smoothstep(.13,1.16,q.y);
    float bend=smoothstep(-.39,.124,q.y);
    float sphere=length(q+vec2(0.,.31))-.665;
    float cone=abs(q.x)-.355*pow(max(1.114-q.y,0.),1.56);
    float d=mix(sphere,max(cone,q.y-1.114),bend);
    float z=sqrt(max(0.,-d*(1.45+d)));
    float k=sin(q.x*3.+time+z*6.);
    vec2 ripple=q+vec2(k*.14,.37*z+.15*sin(4.*q.x+time*1.62));
    float a=noise(ripple*3.7+time*.21);
    float ray=halo(ripple.y+.43+.24*a,11.)+.55*halo(ripple.y+.15+.16*a,14.);
    float shore=halo(d+.069,18.)*(.27+.73*max(0.,-q.y));
    vec3 c=mix(vec3(.008,.115,.34),vec3(.021,.67,.89),clamp(.3+.65*z-.21*q.y+.12*k,0.,1.));
    c+=vec3(.085,.51,.41)*ray+vec3(.91,.95,.84)*shore;
    c+=vec3(.23,.85,.9)*halo(d+.22,9.)*smoothstep(.34,.96,-q.y);
    c+=vec3(.86,.98,1.)*halo(d+.123,51.)*smoothstep(.06,.37,-q.x)*smoothstep(-.44,.18,q.y);
    c+=vec3(.55,.79,1.)*gleam((q-vec2(-.417,.021))*4.);
    float taper=1.-smoothstep(1.,1.117,q.y);
    float rim=(band(d,.018)+.41*halo(d,16.))*taper;
    c+=vec3(.4,.81,.83)*halo(d+.19,38.)*smoothstep(.24,.48,q.x);
    c+=vec3(.11,.36,.37)*halo(ripple.y-.21*a+.214,28.)*smoothstep(.16,.59,q.x);
    c+=vec3(.095,.43,.47)*halo(d+.18,15.)*smoothstep(.02,.56,q.y);
    vec4 base=vec4(c*cover(d)*taper+(vec3(.31,.96,1.)+power*.47*spell)*rim,cover(d)*taper*.91+.72*rim);
    #ifdef COMPACT
      const int count=3;
    #else
      const int count=6;
    #endif
    for(int i=0;i<count;i++){
      float f=float(i);
      float phase=time*(.59+.078*f)+2.39*f;
      vec2 pos=rot(.38)*vec2(.93*cos(phase),.304*sin(phase)-.11+.12*cos(f*43.));
      vec4 bead=bubble(q-pos,.063+.104*fract(.337+.619*f));
      base+=bead*(1.-min(1.,base.a)*step(sin(phase),0.));
    }
    return base;
  }
`;

export const snowflake = optics + /* glsl */`
  float branch(vec2 q,float lengthY,float width){
    // Limit glow to the ends rather than extrapolating along the axis.
    vec2 offset=abs(q)-vec2(width,0.);
    vec2 edge=vec2(-width,lengthY);
    float t=clamp(dot(offset,edge)/dot(edge,edge),0.,1.);
    return length(offset-t*edge)*sign(dot(offset,vec2(lengthY,width)));
  }
  vec4 emitCore(){
    // Fold the lens into twelve wedges. Carved facets meet at the centre
    // but draw only once along each reflected branch.
    vec2 v=rot(time*.147+turn*.34)*p;
    float r=length(v);
    float theta=abs(mod(atan(v.x,v.y)+.52359878,1.04719755)-.52359878);
    vec2 q=vec2(sin(theta),cos(theta))*r;
    float tip=branch(q-vec2(0.,.947),.207,.107);
    float shank=branch(q-vec2(0.,.587),.481,.081);
    vec2 fork=rot(.952)*(q-vec2(0.,.58));
    float barb=branch(fork-vec2(0.,.16),.18,.064);
    float split=branch(fork-vec2(-.139,.236),.158,.048);
    float star=branch(q-vec2(0.,.22),.31,.153);
    float spoke=branch(rot(.5236)*q-vec2(0.,.272),.187,.054);
    float relief=min(min(star,spoke),min(tip,min(shank,min(barb,split))));
    float web=abs(q.y-.292)-.013;
    float cut=min(relief,web);
    vec2 n=relief==barb||relief==split?fork:q;
    float light=sin(13.*n.y+23.*n.x+time*.79);
    vec3 frost=mix(vec3(.097,.32,.73),vec3(.42,.8,1.),.5+.5*light);
    frost+=vec3(.29,.38,.45)*halo(relief+.023,78.);
    frost+=vec3(.21,.29,.34)*halo(n.x,61.);
    float rim=band(cut,.011);
    float glimmer=(halo(cut,20.)+.42*halo(cut,9.))*(1.-smoothstep(1.12,1.49,r));
    vec3 c=frost*cover(cut)+vec3(.48,.87,1.)*rim;
    c+=vec3(.041,.17,.37)*glimmer+spell*power*.23*glimmer;
    c+=vec3(.42,.83,1.)*(gleam(p*2.7)+gleam((q-vec2(0.,1.08))*6.)*(.6+.41*sin(time*2.1)));
    return vec4(c,cover(cut)+.72*rim+.24*glimmer);
  }
`;

export const dial = optics + /* glsl */`
  // The engraved sky turns slowly under a fixed compass star. The planets
  // run on two inclined brass rails, occluded on the far side of the dial.
  const vec3 gilt=vec3(1.,.685,.235);
  const vec3 ice=vec3(.53,.89,1.);

  vec4 orbit(vec2 v,float tilt,float flatten,float angle,float radius,vec3 tint){
    vec2 q=rot(tilt)*v;
    vec2 e=q/vec2(1.,flatten);
    float s=length(e)-1.;
    float d=s*mix(flatten,1.,abs(q.x));
    float shine=.5+.5*cos(5.*e.x-3.*e.y+time*.55);
    float front=1.-smoothstep(-.04,.04,q.y);
    float exposed=max(front,smoothstep(.57,.65,length(v)));
    float rail=band(d,.022);
    vec3 brass=mix(vec3(.5,.23,.052),vec3(1.16,1.,.66),shine);
    vec3 c=brass*rail+gilt*.29*halo(d,29.);
    float alpha=.95*rail+.23*halo(d,23.);
    vec2 pos=vec2(cos(angle),flatten*sin(angle));
    vec2 w=rot(-tilt)*(q-pos)/radius;
    float r=length(w);
    float depth=sqrt(max(0.,1.-r*r));
    float light=clamp(.44*depth-.57*w.x+.45*w.y,0.,1.);
    vec3 stone=tint*(.36+.94*light)+vec3(1.,.8,.48)*.5*halo(r-.91,15.);
    stone+=vec3(.98,.92,.8)*gleam((w-vec2(-.38,.46))*1.95);
    float ball=cover(r-1.);
    c=mix(c,stone,ball)+tint*.34*halo(r-1.,1.95);
    return vec4(c,max(ball,alpha))*exposed;
  }

  vec4 emitCore(){
    float r=length(p);
    vec2 q=rot(.15+.06*time)*p;
    float a=atan(q.y,q.x);
    float dialEdge=r-.619;
    float face=cover(dialEdge);
    float z=sqrt(max(0.,1.-r*r*2.61));
    vec3 sky=mix(vec3(.018,.032,.12),vec3(.07,.29,.56),.55+.39*sin(a*2.-5.*z+time*.35));
    sky*=.7+.3*z;
    #ifndef COMPACT
      sky+=.165*vec3(.31,.62,1.)*noise(q*24.+time*.14);
      vec2 dust=q*13.;
      sky+=ice*step(.79,hash(floor(dust)))*exp(-16.*length(fract(dust)-.5));
    #endif
    // A moving index, tiny five-minute divisions and a double bevel.
    float tick=abs(fract(1.9098593*a+.5)-.5);
    float major=cover(tick-.051)*cover(abs(r-.496)-.062);
    float fine=band(sin(30.*a),.32)*cover(abs(r-.526)-.022);
    float spec=.5+.5*cos(a*4.-time*.52);
    vec3 brass=mix(vec3(.65,.29,.08),vec3(1.18,.96,.56),spec);
    float marks=max(major,.61*fine)+band(r-.436,.009);
    float edge=band(r-.601,.036)+.85*band(r-.553,.009);
    vec3 c=sky*face+brass*marks+brass*edge+gilt*.3*halo(dialEdge,14.);
    c+=vec3(.97,.86,.47)*band(r-.623,.009);
    vec2 arm=abs(rot(.15+turn*.12)*p);
    float ray=max(arm.x,arm.y)+4.2*min(arm.x,arm.y);
    vec2 smaller=abs(rot(.785398)*arm);
    float flare=min(ray-.429,max(smaller.x,smaller.y)+3.9*min(smaller.x,smaller.y)-.27);
    float star=cover(flare);
    float glow=exp(-r*5.6)*(.93+.19*sin(time*2.6));
    c=mix(c,mix(gilt,vec3(1.23,1.11,.87),step(arm.y,arm.x)),star);
    c+=vec3(.75,.85,1.)*(glow*1.26+.84*halo(flare,36.));
    c+=vec3(.74,.91,1.)*gleam((p-vec2(-.376,.456))*3.95);
    c+=spell*power*(glow+.52*halo(dialEdge,9.));
    float alpha=max(face,edge)+.28*halo(dialEdge,12.);
    vec4 cold=orbit(p,.84+.17*cos(.33*time),.495,-.98*time-.7,.104,ice);
    vec4 warm=orbit(p,-.49+.095*sin(time*.7)+.08*turn,.36,.74*time-1.57,.148,gilt);
    vec4 disk=vec4(c,alpha);
    disk=disk*(1.-min(cold.a,1.))+cold;
    return disk*(1.-min(warm.a,1.))+warm;
  }
`;
