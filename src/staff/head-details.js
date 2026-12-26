// Alternate crowns use the same socket, indexed geometry and metal finish as
// the original heads. All control points are in millimetres above the grip.
import * as THREE from 'three'

const vec = (...p) => new THREE.Vector3(...p)
const color = hex => new THREE.Color(hex)
const { sin, cos, PI, abs } = Math
const tau = 2*PI
const sides = [-1, 1]
const mirror = (s, pts) => pts.map(([x,y,z=0]) => [s*x,y,z])

export function bloom({ surface, sweep, thread, detail, compact, gold, bark, pearl, petal }) {
  const rose = color('#cc1653'), cream = color('#ffeddc')
  const jade = color('#297956'), mint = color('#c2eb93')
  // Soft, folded shells: the curled edges flare out at the shoulders
  // while the raised midrib and veins converge on the petal's point.
  function shell(pts, size, tone, green = false) {
    const start = green ? jade : rose, end = green ? mint : cream
    sweep(pts,green ? jade : petal,(t,a) => {
      const x = cos(a)
      const w = .19 + size*sin(PI*t)**(green ? .8 : .60) * (.74+.5*t)
      const fold = green ? .28*abs(x) : .39*x*x + .09*cos(3*PI*x+t*4)
      const vein = .08*cos(20*x+sin(t*5)) + .21*(1-abs(x))**8
      const highlight = .35*abs(x)**8+.68*t**4
      const tint = start.clone().lerp(tone, .34+.66*t).lerp(end, Math.min(1,highlight))
      return [w,.18*w,.74+.36*t+vein,fold*w,undefined,tint]
    }, detail(size>22 ? 31 : 23,8),detail(21,6))
  }
  for (const s of sides) {
    const side = pts => mirror(s,pts)
    sweep(side([[6,4],[20,40],[76,83,-6],[109,132,-8],[134,191,-12],[116,252,-17]]),bark,(t,a)=>{
      const r = .3+16*(1-t**2)*(1+.105*cos(a*4+t*7))
      return [r,r,.9+.22*cos(a*4+t*7),0,a+t]
    }, detail(37,10),detail(18,6))
    // Open corolla. High petals rise from the previous pair of petals.
    const petals = [
      [[[103,157,-14],[129,211,-21],[115,276,-13],[69,323,7]],26,'#ff6794'],
      [[[79,91,-12],[138,156,-18],[151,220,-10],[143,273,7]],27,'#eb5285'],
      [[[28,37,0],[103,92,1],[146,148,4],[171,187,21]],24,'#f74e85'],
      [[[17,31,6],[57,62,9],[119,89,18],[151,124,23]],25,'#ffa6b3'],
      [[[98,131,12],[127,175,12],[118,225,9],[94,259,24]],17,'#ff719a'],
      [[[25,38,8],[95,95,18],[114,145,19],[106,196,18]],18,'#ffafc4'],
    ]
    for (const [pts,w,tone] of petals) shell(side(pts),w,color(tone))
    shell(side([[10,10,11],[47,34,15],[86,46,16],[124,83,21]]),18,mint,true)
    shell(side([[5,13,-16],[72,55,-20],[132,71,-10],[166,103,2]]),16,mint,true)
    const cord = side([[8,23,16],[41,45,23],[89,77,33],[132,126,32],[141,182,21]])
    thread(cord,2.1)
    pearl(...cord[4],8)
    if (!compact) {
      thread(side([[91,100,-4],[128,157,31],[111,226,35],[78,283,20]]),1.8)
      pearl(78*s,283,20,6.4)
      pearl(110*s,227,35,4.4)
      for (const [x,y,z] of [[89,77,33],[132,126,32],[45,48,25]]) pearl(s*x,y,z,4.9)
      thread(side([[23,23,15],[58,40,20],[86,47,20],[123,82,22]]),1.05)
    }
  }
  // A miniature rose is built of shells which overlap in a spiral, each
  // successively smaller shell folding a little further over the pearl.
  for (let k=0; k<(compact ? 8 : 15); ++k) {
    const f = k/(compact ? 8 : 15), a = k*2.4
    const x = cos(a), y = sin(a), r = 46-33*f
    const pts = [[4,13],[r*.64,29+17*f],[r,39+20*f]]
      .map(([d,z])=>[d*x,58+d*y,z])
    shell(pts,23-14*f,color(k%2 ? '#fc4a80' : '#ff99ae'))
  }
  pearl(0,58,58,10)
}

export function thorn({surface,sweep,thread,detail,compact,bark,gold,iron,ember}) {
  // Diamond section, nicked along the edge, with an irregular temper line.
  const blade = (pts,width,barb=false) => {
    sweep(pts,iron,(t,a)=>{
      const x = abs(cos(a))
      const ridge = .92+.115*cos(4*a)
      const nick = .13*sin(t*107+sin(52*t))**8*x**6
      const r = .11+width*(1-t**(barb ? .87 : 2.42)) * (ridge-nick)
      return [r,r*.79,.6+.61*sin(3*a+t)+.31*cos(5*a-8*t)+1.3*x**12,0,a+.48*t]
    }, detail(barb ? 17 : 57,barb ? 4 : 15),detail(16,6))
  }
  for (const s of sides) {
    const side = pts => mirror(s,pts)
    const reach = s===1 ? 0 : -48
    const prong = side([[4,13],[54,72,-2],[116,114,4],[139,198,2],
      [119,267+reach*.47,1],[44,348+reach,s*22]])
    sweep(side([[5,4],[41,67,5],[94,124,18],[131,187,1]]),bark,(t,a)=>{
      const r = 17*(1-t**3)*(1+.13*cos(a*5+6*t))
      return [r,r,.42+.21*sin(a*5+6*t),0,a+t]
    },detail(30,8),detail(17,6))
    blade(prong,25)
    for (const [p,q,r,w] of [
      [[25,42,4],[71,51,4],[114,31,9],15],
      [[36,50,7],[73,69,28],[123,48,41],12],
      [[62,76,-6],[114,94,3],[170,76,-10],18],
      [[91,100,2],[131,129,10],[163,210,24],20],
      [[122,147,5],[120,183,8],[95,224,22],17],
      [[130,190,-8],[154,235,1],[159,292+reach,-7],17],
      [[132,219+reach*.38,2],[107,265+reach*.31,11],[68,275+reach*.38,27],13],
    ]) blade(side([p,q,r]),w,true)
    const cut = side([[12,26,13],[44,73,25],[96,108,31],[132,163,24],[134,208,21]])
    sweep(cut,ember,t=>[3.6*sin(t*PI),2.2,.86+sin(t*PI)],detail(30,9),detail(6,4))
    if (!compact) {
      thread(side([[70,100,27],[99,108,29],[122,136,26]]),1.45)
      thread(side([[17,23,21],[34,58,31],[60,83,28],[86,107,27]]),1.3,iron)
      blade(side([[107,119,6],[140,171,24],[157,237+reach*.46,13]]),11,true)
      for (const [x,y,z] of [[99,107,29],[129,158,25],[66,88,27]]) {
        surface(6,8,(t,a)=>[vec(s*x+4*cos(a)*sin(t*PI),y+4*sin(a)*sin(t*PI),z+7*t)],gold)
      }
    }
  }
  // Angular eye in a forged, ridged bezel.
  for (const [r,z,kind] of [[41,21,iron],[31,30,gold],[25,34,iron],[20,38,ember],[7,49,iron]]) {
    surface(detail(10,4),detail(24,8),(t,a)=>{
      const w = sin(PI*t)
      const lid = kind===iron && r===7 ? 2.1 : .86
      return [vec(r*w*cos(a),63+r*w*lid*sin(a)*(1-.46*abs(cos(a))),z-9*cos(PI*t)),1.2]
    },kind)
  }
}

export function spire({surface,sweep,thread,detail,compact,gold,bark,stone,glass}) {
  // A miniature pointed arcade held between two buttresses. Profiles trace
  // the capital, belfry and finial as a single turned section.
  function tower(x,y,z,k) {
    const profile = [[0,6],[19,14],[23,16],[28,13],[109,13],[114,16],
      [121,16],[125,12],[175,9],[180,13],[186,14],[191,12],[253,.8]]
    const pick = compact && k<1 ? [0,2,4,5,8,10,12] : profile.map((_,i)=>i)
    surface(pick.length-1,detail(12,6),(t,a)=>{
      const i = pick[Math.round(t*(pick.length-1))]
      const [h,r] = profile[i]
      const face = a+PI/12
      return [vec(x+k*r*cos(face),y+k*h,z+k*r*sin(face)), .78+.22*cos(a*6)]
    },stone)
    for(const h of (compact ? [115,184] : [23,115,184])) {
      const r = h===184 ? 13.6 : 16
      surface(detail(7,3),detail(12,5),(t,a)=>{
        const w = k*(r+2.1*cos(t*tau))
        return [vec(x+w*cos(a),y+k*(h+3.2*sin(t*tau)),z+w*sin(a))]
      },gold)
    }
    if (k>.9 || !compact) {
      const window = [[-6,131],[0,169],[6,131]]
      const face = window.map(([dx,h])=>[x+dx*k,y+h*k,z+11*k])
      thread(face,1.65*k)
      sweep([[x,y+130*k,z+11*k],[x,y+166*k,z+11*k]],glass,t=>[
        k*5*(1-t*t),k*1.7,.97],detail(10,3),detail(8,4))
    }
    if(!compact) {
      thread([[-5,46],[-5,90],[0,102],[5,90],[5,46]].map(([a,b])=>[x+a*k,y+b*k,z+13*k]),1.55*k)
      sweep([[x,y+44*k,z+13*k],[x,y+99*k,z+13*k]],glass,t=>[k*3.4*(1-t**5),k,.8],9,6)
    }
    if(!compact) for(const dx of sides) {
      thread([[x+9*dx*k,y+20*k,z+11*k],[x+9*dx*k,y+119*k,z+11*k]],k*1.7)
      thread([[x+7*dx*k,y+190*k,z+10*k],[x,y+253*k,z]],k*1.37)
    }
  }
  for(const s of sides) {
    const side = pts=>mirror(s,pts)
    tower(s*124,56,0,1)
    tower(s*148,97,-8,.56)
    const arch = side([[14,15],[42,55],[102,93],[110,160],[104,229],
      [79,268],[42,298],[0,324]])
    sweep(arch,stone,(t,a)=>[11,16,.78+.19*cos(a*6)],detail(56,14),detail(18,6))
    thread(arch.map(([x,y])=>[x,y,16]),3.3)
    thread(side([[26,37],[114,63],[140,106]]),6.2)
    thread(side([[108,220,-4],[124,192,-8],[147,177,-10]]),5.1)
    thread(side([[109,125,-6],[124,138,-9],[147,125,-11]]),3.1)
    // Intersecting cusps on the inside of the pointed arch.
    const cusp = side([[108,187,5],[101,239,9],[65,269,11],[42,271,9],[28,294,4],[0,310,6]])
    sweep(cusp,gold,3.2,detail(42,11),detail(8,4))
    if(!compact) {
      thread(side([[116,177],[100,257],[74,301],[0,325]]),3.3)
      thread(side([[31,39,10],[64,79,12],[104,111,8],[105,225,10]]),2.1)
      for (const [x,y] of [[97,250],[79,268],[60,283]]) {
        sweep(side([[x,y,0],[x+4,y+32,0]]),gold,t=>[6*(1-t),6*(1-t),1.06],7,7)
      }
    }
    sweep(side([[0,7],[35,43,-8],[87,74,-4],[123,104,0]]),bark,(t,a)=>{
      const r = 16*(1-.52*t)
      return [r,r,.64+.22*cos(a*5+t),0,a+t]
    },detail(28,7),detail(12,6))
  }
  const roundel = (y,r) => {
    surface(detail(6,4),detail(32,12),(t,a)=>{
      const w = r+3*cos(t*tau)
      return [vec(w*cos(a), y+w*sin(a),14+3*sin(t*tau))]
    },gold)
    for(let i=0;i<6;i++) {
      const a = i*tau/6
      surface(detail(6,3),detail(12,5),(t,b)=>{
        const d = r*(.1+.82*t), w = r*.21*sin(t*PI)
        return [vec(d*cos(a)+w*sin(a)*cos(b),y+d*sin(a)-w*cos(a)*cos(b),12+w*sin(b)),.82+.4*t]
      },glass)
      if(!compact)thread([[0,y,15],[r*cos(a+.52),y+r*sin(a+.52),15]],1.45)
    }
  }
  roundel(63,30)
  roundel(289,17)
  sweep([[0,314,0],[0,355,0]],gold,t=>[11*(1-t),11*(1-t),1],detail(8,4),detail(10,5))
}
