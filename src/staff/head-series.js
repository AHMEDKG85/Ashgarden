// Crown patterns use the shared indexed casting and socket. All profiles are
// in mm. Keep an open well around (0,198,0) so even the widest gems can bob.
import { Vector3, Color } from 'three'

const { PI, sin, cos, abs, min } = Math
const tau = 2*PI
const vec = (...p)=>new Vector3(...p)
const tint = hex=>new Color(hex)
const signs = [-1,1]
const flank = s=>points=>points.map(([x,y,z=0])=>[x*s,y,z])
const blend = (from,to,f)=>from.clone().lerp(to,f)

function jeweller({surface, detail, gold}) {
  // The domed face, back and bezel are continuous when spun edge-on.
  function dome(x,y,z,rx,ry,rz,paint=gold,steps=16) {
    surface(detail(9,4),detail(steps,8),(t,a)=>{
      const w=sin(PI*t)
      return [vec(x+rx*w*cos(a),y+ry*w*sin(a),z-rz*cos(PI*t))]
    },paint)
  }
  function hoop(x,y,z,rx,ry,r,paint=gold,steps=32) {
    surface(detail(8,4),detail(steps,12),(t,a)=>{
      const w=r*cos(tau*t)
      return [vec(x+(rx+w)*cos(a),y+(ry+w)*sin(a),z+r*sin(tau*t))]
    },paint)
  }
  return { dome, hoop }
}

function lotus(ctx) {
  const { sweep, detail, compact, thread, petal, pearl, gold }=ctx
  const { dome, hoop }=jeweller(ctx)
  const enamel=tint('#074843'), celadon=tint('#37d5a3')
  const cream=tint('#fff9d2'), pistachio=tint('#c9ff94')
  // Open, blade-like outer leaves and opal inner petals. The raised spine
  // follows a curved section so there is a line of reflected light at the fold.
  function blade(pts,w,inner=false) {
    sweep(pts,petal,(t,a)=>{
      const x=abs(cos(a)), size=.25+w*sin(PI*t)**.71*(1.12-.34*t)
      const rib=.19*cos(PI*x)+.23*(1-x)**6
      const shade=.72+.29*t+.13*sin(24*x+t*3)+.38*x**9
      const colour=inner ? blend(celadon,cream,.28+.72*t**.58)
        : blend(enamel,celadon,.12+.72*t+.12*cos(8*x))
      colour.lerp(inner ? cream : pistachio,.83*t**5+.12*x**6)
      return [size,.28*size,shade,size*rib,undefined,colour]
    },detail(28,8),detail(20,6))
    if(!compact)thread(pts.map(([x,y,z=0])=>[x,y,z+1]),1.85)
  }
  for(const s of signs) {
    const side=flank(s)
    const stem=side([[3,8],[43,51,-5],[99,98,-4],[132,154,0],[141,219,1]])
    sweep(stem,enamel,t=>[17*(1-t*t),15*(1-t*t),.9+t],detail(22,9),detail(16,6))
    blade(side([[48,66,-13],[119,121,-16],[137,214,-22],[96,299,-5]]),31,true)
    blade(side([[28,44,-19],[95,85,-28],[152,156,-32],[189,214,-28]]),31)
    blade(side([[16,35,4],[68,68,3],[139,97,-3],[186,119,4]]),26,true)
    blade(side([[52,64,9],[105,108,17],[124,173,5],[146,245,14]]),24)
    blade(side([[22,28,16],[72,61,16],[111,96,22],[156,161,31]]),26,true)
    blade(side([[3,9,7],[53,28,21],[100,41,19],[159,74,31]]),20)
    const filament=side([[9,17,18],[70,45,38],[111,89,39],[117,132,33],[144,179,24]])
    thread(filament,2.7)
    pearl(s*144,179,24,8)
    if(!compact) {
      for (const [x,y,z,r] of [[70,45,38,4],[111,89,39,5],[117,132,33,4]]) pearl(s*x,y,z,r)
      const reed=side([[17,14,-11],[93,57,-33],[153,106,-25],[180,165,-17]])
      thread(reed,1.75)
      pearl(s*180,165,-17,6.5)
    }
  }
  // The calyx wraps all the way around the socket, like a little enamel cup.
  for(let i=0;i<8;i++){
    const a=tau*i/8
    const reach=(i%2===0 ? 58 : 48)
    const bladeAt=(r,h)=>[r*cos(a),h,r*sin(a)]
    sweep([bladeAt(20,11),bladeAt(39,42),bladeAt(reach,i%2===0?84:72)],petal,(t,a)=>{
      const r=.18+19*sin(PI*t)**.8
      return [r,.78*r,.8+.3*cos(4*a),0,undefined,blend(enamel,celadon,t)]
    },detail(14,5),detail(12,6))
    if(!compact)thread([bladeAt(23,12),bladeAt(53,42),bladeAt(reach,i%2===0?84:72)],1.55,gold)
  }
  dome(0,53,53,14,21,7)
  hoop(0,53,59,11,16,2)
  pearl(0,53,62,10.5)
}

function antlers(ctx){
  const { sweep, detail, compact, thread, gold }=ctx
  const { dome, hoop }=jeweller(ctx)
  const base=tint('#56311f'), oak=tint('#bc7646'), bone=tint('#fff1c5')
  const amber=tint('#f48313'), umber=tint('#3d1c18')
  // Each tine is ridged more strongly near its burr. Ivory only emerges
  // at the worn tips. Fore and rear tines branch at different depths.
  function tine(pts,w,beam=false){
    sweep(pts,base,(t,a)=>{
      const b=a+.32*sin(8*t+2*a)+.4*t
      const ridges=cos(7*b+.28*sin(21*t))
      const bark=(1-t)**.8
      const r=.16+w*(1-t**(beam?1.53:1.11))**.74*(1+bark*(.101*ridges+.062*sin(41*t)))
      const colour=blend(base,oak,min(1,(beam ? .18 : .4)+t)).lerp(bone,t**(beam?2.4:1.27))
      return [r,.92*r,1+.45*bark*ridges+.11*sin(b*19+24*t),0,undefined,colour]
    },detail(beam?52:24,beam?16:8),detail(beam?30:18,beam?9:6))
  }
  for(const s of signs) {
    const side=flank(s)
    const reach=s>0?20:0
    tine(side([[6,0],[30,47,-2],[85,81,-2],[129,114,-4],[155,181,2],[157,241,9],[173,287+reach,17]]),25,true)
    tine(side([[51,65,-7],[87,69,-21],[124,62,-32],[152,78,-30]]),13)
    tine(side([[105,95,5],[146,113,11],[182,155,35],[189,181,43]]),12)
    tine(side([[128,112,-8],[127,169,-20],[109,207,-14],[115,256+reach,-15]]),15)
    tine(side([[150,161,5],[169,208,24],[191,237+reach,25]]),10)
    tine(side([[157,209,4],[143,253,-3],[127,287+reach,1],[87,331+reach,18]]),13)
    tine(side([[143,251,1],[115,274,14],[92,285+reach,27],[66,300+reach,34]]),8)
    if(!compact)tine(side([[125,153,-15],[108,160,-36],[107,185,-45]]),7)
    // Rolled bands bind the two beams, with an amber cabochon set into each.
    sweep(side([[57,67,-2],[68,73,-2],[77,78,-3]]),gold,(t,a)=>{
      const r=23.5+1.7*cos(4*tau*t)+.65*cos(a*7)
      return [r,.94*r,.72+.24*cos(4*tau*t)]
    },detail(20,5),detail(24,9))
    dome(s*68,73,19,8,8,5,amber)
    if(!compact)hoop(s*68,73,22,8,8,1.8)
    if(s===1){
      thread(side([[149,78,-30],[154,64,-28],[153,31,-25]]),1.6)
      dome(153,24,-25,5,12,5,amber)
      if(!compact)hoop(153,24,-25,9,17,1.7)
    }
  }
  // The two cast plates enclose the root like an engraved hunting clasp.
  dome(0,52,0,41,33,24,umber)
  for(const s of signs){
    dome(0,51,s*20,21,31,11)
    dome(0,52,s*24,16,25,13,amber)
    if(!compact){
      hoop(0,52,s*29,17,26,2.4)
      thread([[0,72,s*32],[0,52,s*37.6],[0,34,s*32]],1.7)
      for(const x of signs) {
        thread([[0,60,s*36],[8*x,67,s*35],[11*x,70,s*33]],1.25)
        thread([[0,50,s*37.5],[10*x,56,s*36],[15*x,63,s*32]],1.25)
        thread([[0,43,s*36],[8*x,47,s*36.4],[13*x,53,s*33]],1.25)
      }
      for(const x of signs)thread([[x*41,46,s*17],[x*30,38,s*21],[x*21,19,s*17]],1.85)
    }
  }
}

function tide(ctx) {
  const { sweep, thread, detail, compact, glass, pearl, petal, gold }=ctx
  const { dome }=jeweller(ctx)
  const blue=tint('#102075'), aqua=tint('#1d9dda'), froth=tint('#b8fff8')
  function breaker(pts,width,highlight=false){
    sweep(pts,glass,(t,a)=>{
      const ripple=cos(4*a+.72*sin(10*t+a))
      const r=.3+width*(.69+.46*sin(PI*t))*(1-t**4)**.66*(1+.11*ripple)
      const c=blend(blue,aqua,min(1,.07+.51*t+.13*ripple))
      c.lerp(froth, (highlight ? .093 : .008)+.7*t**4)
      return [r,.79*r,.93+.23*ripple,0,undefined,c]
    },detail(56,17),detail(21,7))
    if(!compact||highlight) {
      const trim=pts.length===7 ? pts.slice(0,-2) : pts
      thread(trim.map(([x,y,z=0],i)=>{
        const t=i/(trim.length-1)
        return [x,y,z+width*(.55+.38*sin(PI*t))*(1-t**4)**.66]
      }),highlight?2.6:1.9,highlight?gold:froth)
    }
  }
  // A single tall curling breaker and its smaller reflection. The chisel
  // lines spiral with the water instead of forming a flat hoop around the core.
  breaker([[8,8],[-31,39],[-92,82],[-139,143],[-144,230],[-105,299],
    [-46,332],[17,340],[57,319],[68,288]],25)
  breaker([[-39,38,12],[-91,78,24],[-141,152,14],[-154,219,6],
    [-140,279,-1],[-96,311,-2],[-62,320,16],[-49,320,0]],13,true)
  breaker([[-54,63,-14],[-119,99,-26],[-162,153,-29],[-185,229,-16]],17)
  breaker([[-160,164,-20],[-171,197,-21],[-168,245,-19],[-146,267,-10]],10)
  breaker([[0,9],[64,48,7],[121,109,8],[154,174,3],[146,229,8],[111,258,12],[87,253,15]],24)
  breaker([[10,26,21],[88,51,17],[137,104,13],[172,140,5],[177,190,-6]],13,true)
  breaker([[132,118,-12],[159,176,-21],[173,234,-15],[155,272,-9]],13)
  if(!compact){
    const currents=[
      [[-14,50,12],[-87,85,17],[-134,132,26],[-154,192,26],[-135,266,15],[-79,319,11]],
      [[-56,57,14],[-109,99,34],[-149,161,29],[-152,219,24],[-126,279,9]],
      [[-93,85,5],[-151,116,4],[-168,169,-6],[-179,216,-11]],
      [[38,34,17],[91,64,25],[132,117,32],[151,186,24],[141,235,24],[109,255,7]],
      [[86,51,17],[130,86,22],[172,145,19],[175,174,5]]
    ]
    for (const [i,pts] of currents.entries()){
      sweep(pts,glass,t=>[3.6*sin(PI*t),2*sin(PI*t),.92,0,undefined,i%2?froth:aqua],28,7)
    }
  }
  // Each tier of porcelain foam curls over the blue glass.
  const foam=[
    [[-98,300,3],[-49,342,6],[6,357,6],[70,344,6],[102,306,7]],
    [[-61,323,13],[-13,338,20],[33,323,24],[49,290,23]],
    [[-91,302,-20],[-27,337,-30],[58,343,-36],[108,328,-11]],
    [[148,180,15],[165,213,18],[153,252,21],[122,278,18]],
    [[146,221,14],[135,243,30],[108,251,23],[85,245,17]],
  ]
  for (const pts of foam) {
    sweep(pts,petal,(t,a)=>{
      const r=13*sin(PI*t)**.77*(1+.19*cos(4*a+t*4))
      return [r,r*.72,1,0,undefined,blend(aqua,froth,.4+.6*t)]
    },detail(22,7),detail(14,5))
  }
  for(const [x,y,z,r] of [[72,287,7,8],[84,317,6,7],[105,296,-6,5],
    [50,289,19,6],[108,262,24,8],[86,246,16,6],[158,265,-5,7],[-174,257,-24,6]]){
    if(!compact||r>6)pearl(x,y,z,r)
  }
  // A second line of spray breaks the crest into individual droplets.
  if(!compact){
    for(const [x,y,z,r] of [[-151,283,13,4],[-145,297,9,2.7],[-130,305,11,3],[-123,296,7,5],
      [57,302,18,4],[92,291,4,2.5],[94,306,7,4],[116,278,12,4],[135,276,19,4],[154,273,16,2.6],
      [171,229,20,3.5],[164,253,18,4.5],[162,236,17,3.2]])pearl(x,y,z,r)
  }
  // Ribbed, fan-shaped scallop clasps the pearl above the socket.
  for(let i=-4;i<=4;i++){
    const a=i*.264, h=70-abs(i)*4
    const pts=[[0,22,19],[.5*sin(a)*h,22+.5*cos(a)*h,33],[sin(a)*h,22+cos(a)*h,35]]
    sweep(pts,petal,(t,k)=>{
      const r=(.16+t)*12*(1-t**10)**.66
      return [r,.59*r,.78+.28*cos(k*2),0,undefined,blend(aqua,froth,t)]
    },detail(16,5),detail(12,5))
    if(!compact && i%2===0) thread(pts.map(([x,y,z])=>[x,y,z+6]),1.5)
  }
  dome(0,41,34,22,21,12)
  pearl(0,45,43,16)
}

function escapement(ctx) {
  const { surface, sweep, detail, compact, gold, brass, iron, thread, glass }=ctx
  const { dome, hoop }=jeweller(ctx)
  const dial=tint('#101e41')
  const aged=tint('#67412a')
  // One continuous toothed rim. Square-cut teeth interlock with their
  // neighbours, with a bevel on both faces of the full-size casting.
  function gear(x,y,z,r,teeth,paint,hub=true,phase=0){
    const l=hub ? .61 : .83
    const profile=compact ? [[l,-1],[1,-1],[1,1],[l,1],[l,-1]] :
      [[l,-.7],[l+.03,-1],[.977,-1],[1,-.74],[1,.74],[.977,1],[l+.03,1],[l,.7],[l,-.7]]
    const h=hub?6.5:10.5
    if(compact) teeth=hub?10:22
    surface(profile.length-1,teeth*4,(t,a)=>{
      const [u,k]=profile[Math.round(t*(profile.length-1))]
      const step=Math.round(4*a*teeth/tau)%4
      const tooth=step<2 ? (hub?7:10) : 0
      const radius=r*u+(u>.90?tooth:0)
      const weather=paint===brass ? blend(aged,brass,.5+.24*sin(17*a+u*37)+.23*cos(25*a-4*u)) : paint
      const sheen=(u<.8 ? .73 : 1)*(u===.977?1.48:1)*(tooth?1.24:1)
      return [vec(x+radius*cos(a+phase),y+radius*sin(a+phase),z+h*k),sheen,undefined,weather]
    },paint)
    if(hub){
      for(let i=0;i<6;i++){
        const a=i*PI/3+phase
        const end=[x+r*.79*cos(a),y+r*.79*sin(a),z]
        sweep([[x,y,z],end],paint,t=>[5-2*t,3,.86],detail(4,2),detail(8,4))
      }
      dome(x,y,z,12,12,8)
      dome(x,y,z+6,6,6,5,glass)
      if(!compact){
        const rim=z+Math.sign(z)*h
        hoop(x,y,rim,r*.675,r*.675,1.4)
        hoop(x,y,rim,r*.921,r*.921,1.45,paint)
        for(let i=0;i<6;i++){
          const a=i*PI/3+phase
          dome(x+r*.8*cos(a),y+r*.8*sin(a),rim,1.92,1.92,1.9,gold,8)
        }
      }
    }
  }
  // Deep enamel chapter ring pierced all the way through at the centre.
  sweep([[0,4],[0,45],[0,87]],gold,t=>[25+9*sin(PI*t),18,1],detail(13,5),detail(16,8))
  gear(0,197,0,135,32,gold,false)
  const dialFace=[[103,-10],[108,-13],[129,-13],[131,-10],[131,10],[129,13],[108,13],[103,10],[103,-10]]
  surface(8,detail(80,32),(t,a)=>{
    const [r,z]=dialFace[Math.round(8*t)]
    return [vec(r*cos(a),197+r*sin(a),z)]
  },dial)
  for(const s of signs){
    hoop(0,197,s*12,105,105,3,gold,80)
    if(!compact)hoop(0,197,s*12,129,129,2,gold,80)
    for(let i=0;i<(compact?12:60);i++){
      const a=tau*i/(compact?12:60), major=compact||i%5===0
      const f=major?8:3
      const x=cos(a),y=sin(a)
      surface(2,detail(8,4),(t,k)=>{
        const d=(major?117:121)+(2*t-1)*f
        const w=sin(PI*t)*(major?4.6:1.5)
        return [vec(x*d-y*w*cos(k),197+y*d+x*w*cos(k),s*(13+w*sin(k)))]
      },gold)
    }
  }
  for(const s of signs) {
    const side=flank(s)
    const brace=side([[13,13],[54,38,-9],[107,52,-8],[144,93,-7],[149,156,-5],[125,179,0]])
    sweep(brace,iron,(t,a)=>[11,12,.93+.32*cos(4*a),0,a],detail(30,9),detail(12,6))
    thread(side([[106,55,11],[154,96,10],[153,153,10],[132,181,9]]),3)
    const x=112*s, y=90
    gear(x,y,14,39,12,brass,true,.08*s)
    if(!compact)gear(x,y,-16,34,11,brass,true,.08*s)
  }
  gear(0,55,23,36,13,gold)
  if(!compact)gear(0,55,-23,36,13,gold)
  // The north marker is a sapphire flanked by converging spear points.
  dome(0,333,0,16,22,15)
  dome(0,335,12,8,13,7,glass)
  for(const s of signs) {
    sweep(flank(s)([[13,326,0],[28,336,0],[51,352,0]]),gold,t=>[7*(1-t),9*(1-t),1],detail(12,5),detail(8,4))
  }
}

function glacier(ctx){
  const { face, thread, sweep, compact, detail, gold, glass } = ctx
  const { dome }=jeweller(ctx)
  const glint=tint('#cbfffe'), cyan=tint('#54cffd'), shadows=tint('#3f49c5')
  const deep=tint('#142963'), white=tint('#daffff')
  // Disjoint normals along the hexagonal prism give hard facets without
  // turning the peaks into cones. The sloping shoulder catches the light.
  function shard(start,end,w,phase) {
    const p=vec(...start), tip=vec(...end), d=tip.clone().sub(p)
    const u=vec(d.y,-d.x,0).normalize(), v=vec().crossVectors(u,d).normalize()
    function at(t,r,a) {
      return p.clone().addScaledVector(d,t).addScaledVector(u,r*w*cos(a)).addScaledVector(v,r*w*sin(a))
    }
    const base=[], shoulder=[]
    for(let j=0;j<6;j++){
      const a=phase+j*PI/3
      base.push(at(0,.86,a))
      shoulder.push(at(.71+.092*cos(a+.59),1,a))
    }
    for(let j=0;j<6;j++){
      const k=(j+1)%6
      const lit=.5+.5*cos(phase+4*j)
      const shade=blend(shadows,cyan,lit)
      face([base[j],base[k],shoulder[k]],[deep,shadows,shade],glass)
      face([base[j],shoulder[k],shoulder[j]],[deep,shade,blend(cyan,glint,lit)],glass)
      face([shoulder[j],shoulder[k],tip],[shade,blend(cyan,glint,lit),glint],glass)
      face([base[k],base[j],p],[deep,deep,deep],glass)
      if(!compact&&j%3===0) {
        thread([base[j],shoulder[j]],1.15,white)
        thread([shoulder[j],tip],.78,white)
      }
    }
  }
  for(const s of signs){
    const side=flank(s)
    const high=s>0?46:0
    // The spine is a continuous, deep blue forging behind the shards.
    sweep(side([[7,5],[56,57,-1],[117,99,-5],[131,173,-4]]),deep,(t,a)=>{
      const w=23-10*t
      return [w,w,.74+.31*cos(a*4)]
    },detail(28,8),detail(12,6))
    const cuts=[
      [[26,27,0],[152,108,-15],22],
      [[102,78,-8],[116,290+high,-12],19],
      [[111,92,-11],[163,228+high,-23],26],
      [[118,96,2],[188,150,19],19],
      [[87,63,7],[139,183+high*.43,13],16],
      [[70,51,21],[159,129,48],14],
      [[20,18,15],[83,92,33],22],
      [[11,35,-5],[108,25,-4],12]
    ]
    cuts.forEach(([a,b,w],i)=>shard(...side([a,b]),w,.55+i*1.76))
    thread(side([[4,14,20],[58,39,37],[114,82,35],[146,118,17]]),3)
    thread(side([[83,76,-4],[114,89,14],[149,128,28]]),5)
    if(!compact) {
      thread(side([[28,53,-24],[83,68,-32],[124,120,-31],[148,184,-22]]),2)
      // A twisted collar binds the inner shard to the outrider.
      const setting=side([[119,150,-30],[102,153,-21],[98,162,-7],[109,166,11],
        [138,172,28],[157,167,-2],[137,151,-27],[119,150,-30]])
      thread(setting,2.3)
    }
  }
  dome(0,48,11,29,31,28)
  shard([0,25,32],[0,94,34],19,.3)
  for(const s of signs)thread(flank(s)([[0,13,30],[29,57,44],[0,94,34]]),3,gold)
}

function cobra(ctx){
  const { detail, sweep, thread, compact, gold, brass, glass }=ctx
  const { dome, hoop }=jeweller(ctx)
  const ebony=tint('#070e1a'), turquoise=tint('#28d7c8')
  const lapis=tint('#143588'), green=tint('#005c66'), ruby=tint('#cf420e')
  for(const s of signs){
    const side=flank(s)
    // Lacquered backs, widening into flared hoods with raised cloisonné ribs.
    const body=side([[11,5],[55,39,4],[124,91,-3],[151,157,-2],[148,205,-7],[131,265,-10],[120,290,8]])
    sweep(body,ebony,(t,a)=>{
      const r=19+.8*sin(23*t)+.7*sin(127*t+cos(12*a))
      const enamel=blend(ebony,green,.35+.35*cos(4*a+sin(12*t)))
      return [r,r,.75+.16*sin(t*221+cos(10*a)),0,undefined,enamel]
    },detail(87,16),detail(24,8))
    const hood=side([[131,114,-4],[139,170,-10],[144,241,-13],[130,285,-14],[116,300,-7]])
    sweep(hood,lapis,(t,a)=>{
      const w=16+31*sin(PI*t**1.56)**.81
      const stripe=sin(t*39+.86*cos(a*2))
      return [w,18,.92,7*cos(2*a),0,blend(lapis,turquoise,.48+.46*stripe)]
    },detail(54,16),detail(22,7))
    const edge=side([[138,109,1],[176,162,2],[190,226,2],[179,267,0],[153,296,-4],[112,308,-1]])
    thread(edge,4.3)
    const middle=side([[8,10,11],[63,48,19],[112,92,12],[135,162,19],[128,232,14],[120,267,18],[112,281,25]])
    sweep(middle,gold,(t,a)=>[10+4*t,7,.81+.25*cos(t*115)],detail(78,16),detail(10,6))
    thread(side([[128,104,14],[154,158,16],[151,216,7],[140,268,12],[120,295,8]]),2,brass)
    if(!compact) {
      // Small enamel lozenges between the transverse ribs of the hood.
      for(let i=0;i<6;i++) {
        const y=162+19*i, reach=40+15*sin(i*.64)
        const x=135-.154*(y-162), z=18-.032*(y-162)
        thread(side([[x-9,y+1,z-4],[x,y,z+8],[x+11,y+1,z-4]]),1.65,brass)
        thread(side([[145,y,12],[132+reach*.52,y+7,13],[132+reach,y+11,1]]),2)
        const d=143+reach*.33
        thread(side([[d-7,y+8,11],[d,y+13,8],[d+7,y+8,7],[d,y+3,9],[d-7,y+8,11]]),1.55,brass)
      }
      thread(side([[8,18,-19],[88,68,-16],[134,113,-25],[151,209,-40],[130,253,-34],[110,296,-20]]),3.4)
    }
    // Swept, narrow jaw with the dark seam inlaid between cast lips.
    const muzzle=side([[142,287,0],[126,290,13],[99,287,22],[78,278,27],[69,274,29]])
    sweep(muzzle,green,(t,a)=>{
      const w=.3+sin(PI*t)**.4*(27-15*t)
      const enamel=blend(ebony,green,.54+.25*cos(6*a))
      return [w,1.14*w,.84+.21*cos(a*8+t*7),0,undefined,enamel]
    },detail(41,12),detail(18,8))
    const lip=side([[127,274,20],[102,276,38],[83,273,37],[69,274,29]])
    thread(lip,2.15,brass)
    thread(side([[124,304,6],[108,305,20],[88,293,30],[69,274,29]]),2.55,gold)
    // A slit in an amber teardrop under a tapering metal brow.
    const eye=side([[95,285,42],[105,290,43],[119,295,39]])
    sweep(eye,glass,t=>[3.9*sin(PI*t),3.4*sin(PI*t),.89,0,undefined,ruby],detail(12,6),detail(10,5))
    sweep(side([[91,286,44],[108,296,43],[126,302,33],[147,307,18]]),brass,
      t=>[3.3*sin(PI*t),3.4*sin(PI*t),1.1],detail(18,6),detail(10,5))
    thread(side([[79,270,29],[99,267,26],[124,272,12]]),3.5,brass)
    if(!compact){
      dome(105*s,290,46,1.2,3.7,1.4,ebony)
      dome(81*s,279,40,2.7,1.25,1.4,ebony)
      thread(side([[94,285,43],[108,286,43],[121,293,39]]),1.25,brass)
      for (let i=0;i<3;i++) {
        const y=281+i*5
        thread(side([[119,y,38],[130,y+4,34],[140,y+8,23]]),1.1,brass)
      }
      thread(side([[76,279,4],[88,294,-7],[113,312,-13],[150,298,-12]]),2)
    }
    for(const z of (compact?[32]:[22,33])) {
      sweep(side([[83,271,z],[83,260,z],[89,249,z]]),brass,
        t=>[4.5*(1-t),4.5*(1-t),1.3],detail(10,5),detail(6,4))
    }
  }
  // Wings of the scarab are enamelled on both sides of the knot.
  for(const s of signs){
    for(let i=0;i<4;i++){
      const y=23+13*i
      sweep(flank(s)([[14,29+10*i,11],[51,y+3,26],[91-5*i,y+26,4]]),i%2===0?gold:lapis,
        t=>[11*sin(PI*t)**.63,7*sin(PI*t),.93],detail(13,5),detail(8,5))
    }
  }
  dome(0,51,10,30,40,24)
  dome(0,51,25,21,31,17,turquoise)
  thread([[0,19,25],[0,54,42],[0,83,25]],2.6,brass)
  if(!compact)hoop(0,51,31,23,33,2.5)
  dome(0,76,33,11,10,8,lapis)
}

export const crowns={ lotus, antlers, tide, escapement, glacier, cobra }
