import { Color } from 'three';
import { timbers } from './shaft-stock.js';
import { dyes } from './palette.js';

function colours(shaft, id) {
  const palette=dyes[id], stock=timbers[shaft];
  const rock=shaft==='obsidian', birch=shaft==='birch';
  const wood=new Color(palette?.wood ?? stock?.[0] ?? (birch?'#f9ce9d':rock?'#393456':'#a54f31'));
  const grip=new Color(palette?.leather ?? stock?.[1] ?? (rock?'#211d35':birch?'#594038':'#542d35'));
  const lace=palette?grip.clone().lerp(wood,.32).multiplyScalar(1.28)
    :new Color(stock?.[2] ?? (rock?'#635678':'#a95235'));
  return [wood,grip,lace];
}

// Record only the dyeable vertices while building the workshop mesh. Moving
// across the spools updates a colour buffer, never the topology or shaders.
// The game uses the final colours directly and retains no editing data.
export function makeDye({shaft,dye='natural'},compact){
  const paints=colours(shaft,dye);
  const offsets=[], weights=[];
  function mark(offset,paint,gain){
    const channel=paints.indexOf(paint);
    if(channel<0)return;
    offsets.push(offset*4+channel);
    weights.push(gain);
  }
  function attach(group,attribute){
    if(compact||!offsets.length)return;
    group.userData.recolour=editor(shaft,dye,attribute,new Uint32Array(offsets),new Float32Array(weights));
  }
  return {paints,mark:compact?null:mark,attach};
}

function editor(shaft,active,attribute,indices,weights){
  return (id='natural')=>{
    if(id===active)return;
    const palette=colours(shaft,id);
    for(let i=0;i<indices.length;i++){
      const code=indices[i], offset=code>>>2, color=palette[code&3], k=weights[i];
      attribute.array[offset]=color.r*k;
      attribute.array[offset+1]=color.g*k;
      attribute.array[offset+2]=color.b*k;
    }
    active=id;
    attribute.needsUpdate=true;
  };
}
