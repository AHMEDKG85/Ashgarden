import * as THREE from 'three'
import { bloom, thorn, spire } from './head-details.js'
import { makeDye } from './dye.js'
import { metalUniforms, metalShader, metalSurface } from './metal.js'
import { crowns } from './head-series.js'

const vec = (...v) => new THREE.Vector3(...v)
const { abs, sin, cos, PI, pow } = Math, tau = 2 * PI
const colour = hex => new THREE.Color(hex)
const Z = vec(0, 0, 1)

// A single indexed casting, including the fine inlay. Millimetres in the
// workshop drawings, metres at the mesh boundary. The same finish is visible
// in the unlit first-person pass and on the bench.
export function makeHead(config = {}, compact = false) {
  const root = new THREE.Group()
  root.name = 'Staff head'
  const gold = colour('#ffffff'), brass = colour('#d98837')
  const dye = makeDye(config,compact)
  const [bark] = dye.paints
  const petal = colour('#ff88ad'), nacre = colour('#ffe5d7')
  const iron = colour('#302c40'), ember = colour('#db1324')
  const stone = colour('#43446b'), glass = colour('#4993ff')
  const finishes = new Map([[brass,2],[iron,-2],[petal,-3],[nacre,-4],[ember,-5],[glass,-5]])
  const leaf = colour('#adca35'), feather = colour('#e4d7ed')
  const xyz = [], rgb = [], metal = [], uv = [], indices = []
  const detail = (n, low) => compact ? low : n

  // Hard, split normals on individual crystal facets.
  function face(points, colours, paint) {
    const first=xyz.length/3
    for (let i=0;i<3;i++) {
      const p=points[i], c=colours[i]
      xyz.push(.001*p.x,.001*p.y,.001*p.z)
      rgb.push(c.r,c.g,c.b)
      metal.push(finishes.get(paint) ?? +(paint===gold))
      uv.push(1,0)
    }
    indices.push(first,first+1,first+2)
  }
  // Sweep a closed, optionally carved section along a spine.
  function surface(n, m, sample, paint) {
    const finish = finishes.get(paint) ?? +(paint === gold)
    const base = xyz.length / 3
    for (let i = 0; i <= n; ++i) {
      for (let j = 0; j < m; ++j) {
        const [p, shade = 1, grain, tint = paint] = sample(i / n, j * tau / m)
        xyz.push(.001*p.x, .001*p.y, .001*p.z)
        dye.mark?.(rgb.length,tint,shade)
        rgb.push(tint.r * shade, tint.g * shade, tint.b * shade)
        metal.push(grain !== undefined && finish === 0 ? -1 : finish)
        uv.push(cos(grain || 0), sin(grain || 0))
        if (!i) continue
        const a = base + (i-1)*m + j, b = base + (i-1)*m + (j+1)%m
        indices.push(a, a+m, b, b, a+m, b+m)
      }
    }
  }
  function sweep(points, paint, radius, n, m, options = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : vec(...p)))
    let cached = -1, center, side, binormal
    surface(n, m, (t, a) => {
      const u = options.scallop ? t + (1-t)**3 * .137 * abs(sin(a * 2)) : t
      if (u !== cached) {
        const tangent = curve.getTangentAt(u)
        side = vec().crossVectors(tangent, abs(tangent.z) > .99 ? vec(0,1,0) : Z).normalize()
        binormal = vec().crossVectors(side, tangent).normalize()
        center = curve.getPointAt(u)
        cached = u
      }
      const [width, depth, shade, offset = 0, grain, tint] = typeof radius === 'number' ?
        [radius, radius, 1] : radius(u, a, t)
      return [center.clone().addScaledVector(side, width*cos(a))
        .addScaledVector(binormal, depth*sin(a)+offset), shade, grain, tint]
    }, paint)
  }
  const thread = (pts, r, paint = gold) =>
    sweep(pts, paint, r, detail(Math.max(10, pts.length * 2), 7), detail(7, 4))
  const sample = (n, fn) => Array.from({length:n+1}, (_,i) => fn(i/n))
  function bead(x, y, z, r, material = gold) {
    surface(detail(10,5), detail(18,7), (t,a) => {
      const w = r * sin(PI*t)
      return [vec(x+w*cos(a), y-r*cos(PI*t), z+w*sin(a))]
    }, material)
  }

  // Raked socket with rolled edges, chased spirals and a central stud.
  const rake = (!config.head || config.head === 'crescent') ? 25 : 5
  function socket(t,a,relief=0) {
    const r = 28 + 5*t*t + relief
    return vec((r+9*t**3)*cos(a), -43 + t*(62 + rake*cos(a)), r*sin(a))
  }
  surface(detail(16,4),detail(56,14),(t,a)=>[
    socket(t,a), .8 + .18*cos(a*6) - .4*pow(abs(t*2-1),6)
  ],gold)
  // Dark bore visible when inspecting the detached head.
  if (!compact) {
    surface(3,40,(t,a)=>[vec(25*cos(a),-44+30*t,25*sin(a)),.14+.12*(1-t)],gold)
    surface(2,40,(t,a)=>[vec(25*t*cos(a),-14,25*t*sin(a)),.035],gold)
    surface(3,40,(t,a)=>[vec(34*t*cos(a),13+rake*t*cos(a),32*t*sin(a)),.17],gold)
  }
  for (const [u,width] of [[.01,3.3],[.99,3.8],[.16,1.3]]) {
    if (compact && width < 2) continue
    surface(detail(10,5), detail(64,14), (t,a) => {
      const b = tau*t
      const p = socket(u,a,1+width*cos(b))
      p.y += width*sin(b)
      return [p,1.23]
    },gold)
  }
  for (const front of compact ? [] : [1,-1]) {
    for (const sign of [-1,1]) {
      const vine = sample(38, t => {
        const angle = -1.66 + t*7.67
        const w = 1-.91*t
        return socket(.535+.255*w*sin(angle), front*PI/2 + sign*(.90+.56*w*cos(angle)), 1.2)
      })
      thread(vine, 1.75)
    }
    const a = front*PI/2
    thread(sample(26,t=>socket(.55+.175*sin(t*tau),a+.31*cos(t*tau),.9)),1.75)
    const p = socket(.55,a,1)
    bead(p.x,p.y,p.z,5.7)
  }

  const crown = config.head === 'bloom' ? bloom : config.head === 'thorn' ? thorn : config.head === 'spire' ? spire :
    Object.hasOwn(crowns,config.head) ? crowns[config.head] : null
  if (crown) {
    crown({surface, face, sweep, thread, detail, compact, gold, brass, bark, stone,
      iron, ember, glass, petal, pearl:(x,y,z,r)=>bead(x,y,z,r,nacre)})
  } else if (!config.head || config.head === 'crescent') {
    for (const s of [-1,1]) {
      const dx = s < 0 ? -2 : 3
      const arm = pts => pts.map(([x,y,z=0])=>[x*s,y,z*s])
      // The flutes travel with the branch. Their dark valleys and narrow
      // secondary grain carry through the bend into the metal cap.
      const path = arm([[7,-24,0],[10,13,3],[29,58,7],[61,90,6],
        [102,116,1],[125,149,-4],[132,198,-8],[123,244,-6],[102,277,-4]])
      sweep(path,bark,(t,a)=>{
        const b = a + s*(4.3*t + .47*sin(10*t)) + .09*sin(t*22 + a*3)
        const f = 5*b + .35*sin(3*b + 10*t)
        const valley = ((1-cos(f))*.5)**5
        const stripe = .54+.46*sin(3*f + .77*cos(f*2 + 16*t))
        const r = (19+4*sin(t*PI*1.4)-3*t)*(1+.113*cos(f)-.1*valley+.02*stripe)
          * (1-.81*THREE.MathUtils.smoothstep(t,.88,1))
          * (.70+.30*THREE.MathUtils.smoothstep(t,.07,.23))
        return [r, r*1.08, (1.03+.27*sin(f)+.26*stripe-.53*valley)
          * (.75+.25*sin(PI*t))*(1-.44*t**10),0,b]
      },detail(90,19),detail(64,9))
      const horn = arm([[126,235+dx,-7],[116,258+dx,-5],[95,286+dx,-3],
        [66,312+2*dx,2],[34,330+3*dx,5]])
      sweep(horn,gold,(t,a,q)=>{
        const r = .8 + 17.2*(1-t**1.42)**.83
        const edge = 1 + .11*Math.exp(-q*27) - .92*Math.exp(-q*135) + .098*cos(4*a)
        return [r*edge,r*edge, (1-.79*Math.exp(-q*39))*(1.03+.29*cos(4*a))]
      },detail(62,15),detail(36,10),{scallop:true})
      // Smaller, upswept side spurs join the fork into overlapping plies.
      const spur = arm([[25,40,0],[55,80,1],[99,105,2],[132,136,0],[151,184,-2]])
      sweep(spur,bark,(t,a)=>{
        const r = 1+14*(1-t*t)*(1+.12*sin(a*4+t*6))
        return [r,r,.78+.29*cos(4*a+t*6),0,a+1.5*t]
      },detail(40,10),detail(22,7))
      if (s === 1) {
        sweep(arm([[117,117,1],[138,143,0],[153,190,-2]]), gold,(t,a)=>{
          const r = .36+12*(1-t**1.35)
          return [r,r,1.05]
        },detail(25,8),detail(20,8),{scallop:true})
      }
      if (!compact) {
        const bud = arm([[112,135,-10],[131,169,-15],[140,196,-15],[141,222,-16]])
        sweep(bud,bark,(t,a)=>{
          const r = .3+9*sin(PI*(t*.8+.2))
          return [r,r,.86+.35*cos(a*3+t*5),0,a+2*t]
        },22,18)
      }
    }
    thread([[-23,0,10],[-34,25,18],[-46,45,23],[-54,55,20]],1.8,leaf)
    const shoots = [
      [[-44,42,22],[-54,62,26],[-69,85,12]],
      [[-36,30,18],[-57,33,22],[-74,19,25]],
      [[-41,39,22],[-38,57,31],[-42,76,39]]
    ]
    for (const pts of shoots) {
      sweep(pts,leaf,(t,a)=>{
        const r = .12+9*sin(PI*t)**.83
        return [r, .23*r, .72+.38*t+.22*cos(a), -abs(cos(a))*r*.33]
      },detail(18,5),detail(12,5))
      if (!compact) thread(pts.map(([x,y,z],i)=>[x,y,z+(i===1?2:.3)]),.67,colour('#e4ef61'))
    }
  } else if (config.head === 'wings') {
    for (const s of [-1,1]) {
      const side = pts => pts.map(([x,y,z=0]) => [
        s*(x+28*THREE.MathUtils.smoothstep(y,65,153)*(1-THREE.MathUtils.smoothstep(x,74,132))),y,z])
      const branch = side([[8,1],[20,52],[54,84],[58,130],[68,175],[78,210],[82,232]])
      sweep(branch,feather,(t,a)=>{
        const r = 18*(1-t**3)+.5
        return [r,r,.69+.21*sin(a*5+t*5)]
      },detail(34,9),detail(24,8))
      const ends = [[22,347],[103,308],[147,267],[162,221],[161,177],[151,137],
        [139,102],[121,78],[98,61],[79,47]]
      function plume(pts, width, tone, quill) {
        sweep(side(pts),feather,(t,a)=>{
          const r = .22+width*sin(PI*(.14+t*.86))**.69*THREE.MathUtils.smoothstep(t,0,.22)
          return [r,r*.38,tone*(.47+.74*t+.17*cos(a)+.061*sin(82*t)), -abs(cos(a))*r*.28]
        },detail(30,7),detail(14,6))
        if (!compact && quill) {
          thread(side(pts.map(([x,y,z],i)=>[x,y,z + [4,6,1][i]])),1.16)
        }
      }
      ends.forEach(([x,y],i)=>{
        const h = 153-i*10, z = -17+i*2
        const shoulder = i===0 ? 82 : (i<7 ? 103+6*sin(.7*i) : x*.62+14)
        plume([[i<6 ? 57 : 43,h,z],[shoulder,h+(y-h)*.62-(i<7?16:5),z+3],[x,y,z-2]],i<6?21:12,.84,i<5)
      })
      for(let i=0;i<7;++i){
        const y = 201-i*23
        plume([[55,111-i*8,7],[67,108+(y-108)*.49-i*3,14],[i===0?76:108-i*4,y,18]],11,.98,false)
      }
      thread(side([[7,8,18],[20,50,20],[48,83,20],[54,126,19],[63,177,17],[79,216,2]]),2.6)
    }
  } else {
    const pivot = vec(0,191,0)
    thread([[0,10,0],[0,30,0],[0,54,0]],13)
    for(const y of [46,336])bead(0,y,0,15)
    function hoop(r, tilt, yaw, w, h = w) {
      surface(detail(16,6), detail(96,30), (t,a)=>{
        const radius = r+w*cos(tau*t)
        return [vec(radius*cos(a),radius*sin(a),-h*sin(tau*t))
          .applyAxisAngle(vec(0,1,0),yaw).applyAxisAngle(Z,tilt).add(pivot),1]
      },gold)
    }
    hoop(144,0,0,7.2)
    hoop(144,-.32,.91,4.9)
    hoop(139,.28,2.25,3.6)
    for (const angle of [.83,3.78]) {
      const p = vec(144*cos(angle),144*sin(angle),0)
        .applyAxisAngle(vec(0,1,0),.91).applyAxisAngle(Z,-.32).add(pivot)
      bead(p.x,p.y,p.z,angle < 1 ? 12 : 9)
    }
    // Inclined zodiac belt, edged with rolled brass and raised diamond studs.
    const belt=(r,h,a)=>vec(r*cos(a),h,r*sin(a))
      .applyAxisAngle(vec(1,0,0),compact ? .86 : .56).applyAxisAngle(Z,.31).add(pivot)
    surface(detail(12,6),detail(90,24),(t,a)=>[
      belt(154+4*cos(tau*t),15*sin(tau*t),a),.7
    ],gold)
    for (const sign of [-1,1]) {
      surface(detail(8,4),detail(88,24),(t,a)=>[
        belt(156+2.8*cos(tau*t),sign*14+2.8*sin(tau*t),a)
      ],gold)
    }
    for(let i=0; i<18; ++i) {
      const a=i*tau/18
      surface(2,8,(t,b)=>{
        const w = (1-abs(t*2-1))*(cos(b*4)>0?11:3)
        return [belt(156+t*7,w*sin(b),a+w*cos(b)/158),1.35]
      },gold)
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
  g.setAttribute('alloy',new THREE.Float32BufferAttribute(metal,1))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  dye.attach(root,g.getAttribute('color'))
  const material = new THREE.ShaderMaterial({
    uniforms:metalUniforms(root, config),
    vertexColors:true, side:THREE.DoubleSide,
    vertexShader:`
      ${metalShader}
      attribute float alloy;
      varying vec3 shade, N, eye;
      varying float gilt;
      varying vec2 grain;
      varying float height;
      void main() {
        vec4 p = modelViewMatrix * vec4(position,1.);
        N = normalMatrix * normal;
        eye = -p.xyz;
        shade = color;
        if (alloy > .5 && alloy < 1.5) shade *= polish(position.y);
        gilt = alloy;
        grain = uv;
        height = position.y;
        gl_Position = projectionMatrix * p;
      }
    `,
    fragmentShader:`
      ${metalSurface}
      varying vec3 shade, N, eye;
      varying float gilt;
      varying vec2 grain;
      varying float height;
      void main() {
        vec3 n = normalize(N), v = normalize(eye);
        if(dot(n,v)<0.)n=-n;
        vec3 r = reflect(-v,n);
        float front = clamp(dot(n,v),0.,1.);
        float sun = max(0.,dot(n,normalize(vec3(.68,.84,.63))));
        float edge = pow(1.-front,2.5);
        float left = max(0.,dot(n,normalize(vec3(-.83,.43,-.16))));
        float shine = max(0.,dot(r,normalize(vec3(.65,.73,.38))));
        vec3 light = vec3(.17,.13,.21)+sun*vec3(1.05,.91,.79)+left*vec3(1.67,.92,.54);
        vec3 c = shade*light;
        c += pow(shine,19.)*vec3(.18,.092,.068) + edge*vec3(.30,.13,.064);
        if(gilt< -4.5) {
          c = shade*(.68+sun+.86*edge)+pow(shine,7.)*vec3(1.,.78,.72);
        } else if(gilt< -3.5) {
          c = shade*(.53+.46*sun)+.19*vec3(.86+.7*sin(7.*r.y),.81,.9+.8*cos(8.*r.y));
          c += .8*pow(shine,17.)+.42*edge;
        } else if(gilt< -2.5) {
          c = shade*(light*.77+vec3(.28,.26,.34)) + .21*edge*vec3(1.,.61,.75);
          c += vec3(.29,.16,.26)*pow(shine,11.);
        } else if(gilt< -1.5) {
          float a = atan(grain.x,grain.y);
          vec2 grainCell = floor(vec2(45.*a,height*1300.+a*18.));
          float pit = fract(sin(dot(grainCell,vec2(8.451,37.3)))*1284.);
          float cut = pow(max(0.,sin(height*1024.+a*7.+sin(a*3.+height*56.))),22.);
          float abrasion = cut*smoothstep(.4,1.,sin(height*317.+a*10.));
          float steel = pow(max(0.,1.-abs(r.y+.25*r.x-.44)),7.);
          c = shade*(.42+.83*sun+.57*pit)+vec3(.53,.61,.79)*(.44*steel+.48*pow(shine,12.)+.56*edge+.35*abrasion);
          c += vec3(.28,.006,.017)*pow(left,4.);
        } else if(gilt<-.5) {
          float a = atan(grain.x,grain.y);
          float w = a + .048*sin(height*59.+sin(a*5.))+.04*sin(a*4.+height*14.);
          float line = sin(13.*w+.59*sin(height*61.+a*7.));
          float value = 1.+.27*smoothstep(.14,.55,line)-.79*smoothstep(.62,.95,line);
          value += .18*sin(46.*w+sin(height*136.+a*2.));
          c = shade*(light+.09)*value + pow(shine,15.)*vec3(.16,.08,.052) + edge*vec3(.4,.16,.07);
        }
        if(gilt>.5) {
          vec3 alloyShade = gilt > 1.5 ? shade : finishSurface(shade,n,v);
          float band = abs(r.y-.38*r.x-.21);
          float pane = pow(max(0.,1.-band*.96),4.);
          float sill = pow(max(0.,1.-abs(r.y+.92)),10.);
          c = alloyShade*(.13+light*.41+.24*pane+.64*smoothstep(-.26,.29,r.y)+.81*sill);
          c += mix(alloyShade,vec3(1.),.49)*(.84*pow(left,5.)+1.65*pow(shine,15.)
              +.85*edge+1.43*pow(pane,4.));
        }
        gl_FragColor=vec4(max(vec3(.004),c),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  root.add(new THREE.Mesh(g,material))
  return root
}
