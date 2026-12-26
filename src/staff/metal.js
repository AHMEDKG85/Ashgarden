import { Color } from 'three';

export const metals = {
  gold: '#f4a127', silver: '#b7d9ff', copper: '#ed6448',
  champagne: '#ffb6a9', blacksteel: '#464755', verdigris: '#45ab98',
  cloisonne: '#0aa878', bone: '#f1d69f', nacre: '#a1e5f1',
  damascus: '#596685', cobalt: '#2045a1', garnet: '#be1338',
};

// Both the fitting and the worn staff select an inlay using this same key.
// Switching a finish never recompiles a program or fetches a texture.
const patterns = {
  blacksteel: 1, verdigris: 2, cloisonne: 3, bone: 4, nacre: 5,
  damascus: 6, cobalt: 7, garnet: 8,
};
export const patternFor = id => patterns[id] ?? 0;

export function metalUniforms(group, config) {
  const alloyTint = { value: new Color() }, reflection = { value: -3 }, weathering = { value: 0 };
  let current;
  group.userData.polish = (metal, y = -3) => {
    if (metal !== current) {
      alloyTint.value.set(metals[metal] || metals.gold);
      weathering.value = patternFor(metal);
      current = metal;
    }
    reflection.value = y;
  };
  group.userData.polish(config.finish || 'gold');
  // Follow the latitude of the raised rim on the raked head socket.
  const socketRake = { value: !config.head || config.head === 'crescent' ? .025 : .005 };
  return { alloyTint, reflection, weathering, socketRake };
}

export const metalShader = `
  uniform vec3 alloyTint;
  uniform float reflection, weathering;
  varying vec3 inlayPoint;
  vec3 polish(float height) {
    inlayPoint = position;
    float line = max(0., 1. - abs(height - reflection)*9.);
    // The worked finishes apply their colours over the interpolated light.
    vec3 tint = weathering > 2.5 ? vec3(1.) : alloyTint;
    if (weathering > .5 && weathering < 2.5) {
      vec3 p = position * 147.;
      float grain = sin(p.x + sin(p.y*2.1)) * cos(p.y + 2.*sin(p.z)) + .32*sin(4.*p.z+5.*p.y);
      if (weathering < 1.5) tint *= .86 + .43*grain;
      else tint = mix(tint*(.82+.35*grain), vec3(.54,.245,.067), smoothstep(.40,.90,grain));
    }
    return tint * (1. + line*line*2.) + vec3(1.,.9,.7)*pow(line, 7.);
  }
`;

// A unit of u is one quarter turn of a collar. v runs from foot to lip.
// Use the same artwork on the fitting, the socket and the ferrules. Keep
// patterns in object space except for the changing sheen of shell layers.
export const metalInlay = `
  float engraved(float d, float halfWidth, float pixel) {
    return 1.-smoothstep(max(0.,halfWidth-pixel),halfWidth+pixel,abs(d));
  }
  vec3 workedMetal(float code, vec3 base, vec2 uv, float raised, float face, float pixel) {
    float u=uv.x, v=uv.y;
    float detail=1.-smoothstep(.035,.13,pixel);
    vec3 golden=vec3(1.,.53,.105), bright=vec3(.67,.83,1.);
    vec3 wire=golden;
    if(code>3.5 && code<4.5) wire=vec3(.46,.189,.044);
    else if(code>4.5 && code<5.5) wire=vec3(.95,.72,.59);
    else if(code>5.5 && code<6.5) wire=vec3(.94,.51,.14);
    else if(code>6.5 && code<7.5) wire=bright;
    else if(code>7.5) wire=vec3(1.,.44,.071);
    // Far away, preserve the broad band colours without sampling fine cuts.
    if(detail<=0.) return mix(base,wire,raised);
    vec3 body=base;
    if (code < 3.5) {
      // Cloisonne. Fine gold cells separate translucent peacock enamels.
      float arch=cos(12.56637*u);
      float sine=cos(12.56637*v);
      float lattice=arch+sine;
      body=mix(vec3(.001,.125,.13),vec3(.007,.61,.31),.46+.25*lattice);
      body=mix(body,vec3(.014,.58,.69),smoothstep(.5,1.7,lattice));
      raised=max(raised,engraved(lattice,.21,pixel*11.)*detail);
    } else if (code < 4.5) {
      // A double carved herringbone with dark pigment rubbed into the cuts.
      float angle=abs(fract(2.*u+.5)-.5);
      float barb=fract((v-.5)*6.+angle*1.84+.5)-.5;
      float cuts=max(engraved(barb,.08,pixel*6.),engraved(angle,.019,pixel*2.));
      float pore=sin(89.*u+3.*sin(v*10.));
      body*=1.22+.06*pore*detail;
      body=mix(body,vec3(.125,.031,.009),cuts*detail*.88);
    } else if (code < 5.5) {
      // Mother of pearl. Cool lilac and warm coral at grazing angles, with
      // a displaced ridge along the edge of each overlapping shell layer.
      float rib=sin(6.283185*u+1.9*sin(12.56637*v));
      float wave=8.*v+.49*rib+.13*sin(25.13274*u);
      float film=3.9*face+wave*1.25;
      body=vec3(.59,.72,.85)+vec3(.37,.23,.13)*cos(film+vec3(.0,2.1,3.8));
      body*=1.+detail*(.21*sin(6.283185*wave)-.28*engraved(fract(wave)-.5,.038,pixel*8.));
    } else if (code < 6.5) {
      // Etched pattern welding. Folds return around small eyes in the steel.
      float curl=sin(6.283185*u+2.4*v)+.47*sin(12.56637*u-5.*v);
      float layer=31.*v+2.75*curl+1.7*sin(14.*v+2.2*curl);
      float lamina=sin(2.65*layer);
      body*=.84+detail*(.52*sin(layer)+.31*lamina);
      body+=bright*(smoothstep(.69,.99,lamina)*.45*detail);
    } else if (code < 7.5) {
      // Four-point silver stars and tiny satellites in midnight enamel.
      vec2 q=fract(uv*vec2(2.,1.58)+vec2(.16,.68))-.5;
      vec2 a=abs(q)*vec2(1.27,.92);
      float star=a.x+a.y+6.*a.x*a.y;
      float dotD=length(abs(q)-vec2(.37,.335));
      float silver=max(engraved(star,.302,pixel*3.),engraved(dotD,.047,pixel*2.));
      raised=max(raised,silver*detail);
      body*=.41+.86*(1.-smoothstep(0.,.63,length(q)));
    } else {
      // Gold lattice over ruby lozenges. Unequal faces catch the light.
      vec2 q=fract(uv*vec2(2.,1.55)+vec2(.5,.72))-.5;
      float cut=abs(q.x)+abs(q.y)-.5;
      float facets=smoothstep(-.06,.06,q.x*q.y);
      float value=.83+.46*sin(8.*cut)+.73*facets;
      body*=value;
      body+=vec3(.21,.04,.055)*smoothstep(.1,.46,q.y-q.x);
      raised=max(raised,engraved(cut,.029,pixel*2.2)*detail);
    }
    return mix(mix(base,body,detail),wire,raised);
  }
`;

export const metalSurface = `
  ${metalInlay}
  uniform vec3 alloyTint;
  uniform float weathering, socketRake;
  varying vec3 inlayPoint;
  vec3 finishSurface(vec3 light, vec3 n, vec3 viewDirection) {
    if (weathering < 2.5) return light;
    vec3 p=inlayPoint;
    float pixel=length(fwidth(p))*13.;
    float face=clamp(dot(n,viewDirection),0.,1.);
    // Planar inlay follows the full height of the crown. On the two
    // cylindrical sockets it wraps around the shaft and picks out the lips.
    vec2 uv=vec2(p.x+.37*p.z,p.y)*11.;
    float raised=0.;
    if(p.y < -.035) {
      vec2 ring=vec2(-.061,.75);
      if(p.y < -.79) ring=vec2(-1.194,.93);
      else if(p.y < -.625) ring=vec2(-.719,.28);
      else if(p.y < -.21) ring=vec2(-.383,.84);
      float v=(p.y-ring.x)/(.068*ring.y)+.5;
      if(v>-.01 && v<1.01) {
        float off=smoothstep(-1.18,-.724,p.y)*(1.-smoothstep(-.398,-.061,p.y));
        vec2 r=p.xz-vec2(.010,-.004)*off;
        uv=vec2(atan(r.x,r.y+.000001)*.63661977,v);
        raised=max(smoothstep(.30,.327,abs(v-.5)),smoothstep(.02918,.02992,length(r)));
      }
    } else if(p.y < .027+socketRake && length(p.xz)<.048) {
      // Approximate the elliptical section before unwrapping its raked lip.
      float t=clamp((p.y+.043)/.062,0.,1.);
      float axis=.028+t*t*(.005+.009*t);
      float run=clamp(p.x/axis,-1.,1.);
      float v=clamp((p.y+.043)/(.062+socketRake*run),0.,1.);
      float radius=.028+.005*v*v;
      vec2 section=vec2(p.x*radius/(radius+.009*v*v*v),p.z);
      uv=vec2(atan(section.x,section.y+.000001)*.63661977,v);
      raised=max(smoothstep(.38,.44,abs(v-.5)),smoothstep(.00052,.00146,length(section)-radius));
    } else {
      // The tips and raised edges read as the metal underneath the enamel.
      raised=.73*smoothstep(.927,.992,abs(sin(p.y*30.+1.57)));
    }
    return light*workedMetal(weathering,alloyTint,uv,raised,face,pixel);
  }
`;
