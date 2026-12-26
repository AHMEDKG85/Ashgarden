// Run from the game root with node tools/staff-gallery.mjs. Render the
// default workshop tiles once with the actual game shaders and alpha.
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { guard } from './no-pointer-lock.mjs';
guard(chromium);

const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,open:false},logLevel:'error'});
let browser;
try{
  await server.listen();
  const url=server.resolvedUrls.local[0];
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.goto(url);
  const sheet=await page.evaluate(async()=>{
    const {photographer,stockTiles,columns,tileSize}=await import('./src/staff/gallery.js');
    const {WebGLRenderer}=await import('./node_modules/three/build/three.module.js');
    const renderer=new WebGLRenderer({alpha:true,antialias:true});
    renderer.setSize(tileSize,tileSize,false);
    const shoot=photographer(renderer);
    const sheet=document.createElement('canvas');
    sheet.width=columns*tileSize;sheet.height=Math.ceil(stockTiles.length/columns)*tileSize;
    const ctx=sheet.getContext('2d');
    for(const [i,{kind,config}] of stockTiles.entries()){
      const x=i%columns*tileSize,y=Math.floor(i/columns)*tileSize;
      shoot(kind,config,ctx,x,y);
      if(!ctx.getImageData(x,y,tileSize,tileSize).data.some(b=>b))
        throw Error('Empty workshop tile '+i);
    }
    renderer.dispose();
    return {data:sheet.toDataURL('image/webp',.91),count:stockTiles.length};
  });
  if(errors.length)throw Error(errors.join('\n'));
  if(!sheet.data.startsWith('data:image/webp;base64,'))throw Error('WebP unavailable');
  const bytes=Buffer.from(sheet.data.split(',')[1],'base64');
  await writeFile(new URL('../src/staff/gallery.webp',import.meta.url),bytes);
  console.log('Rendered '+sheet.count+' staff tiles, '+bytes.length+' bytes.');
}finally{
  await browser?.close();
  await server.close();
}
