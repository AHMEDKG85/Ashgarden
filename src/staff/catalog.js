export const categories={designs:'Designs',shaft:'Shaft',head:'Head',core:'Core',finish:'Metal'};

// The rack and the workshop share this list so every part we offer can be
// equipped and reloaded. A choice is always a model or finish identifier.
export const options = {
  shaft:['birch','rosewood','elderwood','willow','ironwood','obsidian',
    'bamboo','ivory','coral','clockwork','crystal','serpent'],
  head:['wings','bloom','crescent','orrery','spire','thorn',
    'lotus','antlers','tide','escapement','glacier','cobra'],
  core:['moon','rose','amethyst','solar','storm','singularity',
    'butterfly','eye','pearl','dial','snowflake','emerald'],
  finish:['silver','champagne','gold','copper','verdigris','blacksteel',
    'cloisonne','bone','nacre','damascus','cobalt','garnet'],
};
export const names = {
  elderwood:'Elderwood', birch:'Silver Birch', obsidian:'Obsidian',
  rosewood:'Rosewood', ironwood:'Ironwood', willow:'Willow',
  bamboo:'Jade Bamboo', ivory:'Staghorn', coral:'Coral',
  clockwork:'Clockwork', crystal:'Frostglass', serpent:'Coiled Ebony',
  crescent:'Crescent', wings:'Seraph', orrery:'Orrery',
  bloom:'Wild Rose', thorn:'Briar', spire:'Cathedral',
  lotus:'Water Lily', antlers:'Antlers', tide:'High Tide',
  escapement:'Escapement', glacier:'Glacier', cobra:'King Cobra',
  amethyst:'Amethyst', solar:'Solar Heart', singularity:'Singularity',
  storm:'Stormglass', rose:'Heartstone', moon:'Moonstone',
  butterfly:'Monarch', eye:"Dragon’s Eye", pearl:'Dewdrop',
  dial:'Astral Dial', snowflake:'Snowflake', emerald:'Emerald',
  gold:'Sunlit Gold', silver:'Moon Silver', copper:'Burnished Copper',
  champagne:'Rose Gold', blacksteel:'Blackened Steel', verdigris:'Verdigris',
  cloisonne:'Cloisonné', bone:'Scrimshaw', nacre:'Mother of Pearl',
  damascus:'Damascus', cobalt:'Star Enamel', garnet:'Garnet Gilt',
};

// Starting points use ordinary interchangeable parts. Browsing one never
// touches the current design or the player's saved rack.
export const designs = [
  {name:'Rosewater',shaft:'rosewood',head:'bloom',core:'rose',finish:'champagne',dye:'blush'},
  {name:'Ash & Iron',shaft:'ironwood',head:'thorn',core:'storm',finish:'blacksteel',dye:'night'},
  {name:'The Lost Abbey',shaft:'willow',head:'spire',core:'moon',finish:'verdigris',dye:'natural'},
  {name:'High Noon',shaft:'elderwood',head:'orrery',core:'solar',finish:'gold',dye:'natural'},
  {name:'Swan Song',shaft:'birch',head:'wings',core:'amethyst',finish:'silver',dye:'lilac'},
  {name:'The Red Eclipse',shaft:'obsidian',head:'crescent',core:'singularity',finish:'copper',dye:'wine'},
  {name:'Silk Garden',shaft:'bamboo',head:'lotus',core:'butterfly',finish:'cloisonne',dye:'natural'},
  {name:'The Wild Hunt',shaft:'ivory',head:'antlers',core:'eye',finish:'bone',dye:'natural'},
  {name:'Tidecaller',shaft:'coral',head:'tide',core:'pearl',finish:'nacre',dye:'natural'},
  {name:'The Last Hour',shaft:'clockwork',head:'escapement',core:'dial',finish:'damascus',dye:'natural'},
  {name:'Winter Star',shaft:'crystal',head:'glacier',core:'snowflake',finish:'cobalt',dye:'natural'},
  {name:'Viper Queen',shaft:'serpent',head:'cobra',core:'emerald',finish:'garnet',dye:'natural'},
];
export const sameDesign=(a,b)=>Object.keys(options).every(kind=>a[kind]===b[kind])&&
  (a.dye??'natural')===(b.dye??'natural');

export function choices(category,staff) {
  if(category==='designs')return designs.map((d,i)=>({
    id:'design-'+i, label:d.name, config:{...d,name:staff.name}
  }));
  return options[category].map(id=>{
    const config={...staff,[category]:id};
    // Keep an existing finish (including old rack dyes) on its original wood.
    if(category==='shaft'&&id!==staff.shaft)config.dye='natural';
    return {id,label:names[id],config};
  });
}
