// Run with node tools/staff-workshop-check.mjs <local game port>.
// Freeze idle animation to verify that the actual 3D pixels change on preview.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { guard } from './no-pointer-lock.mjs';
import { categories, choices, designs } from '../src/staff/catalog.js';
guard(chromium);
const port=Number(process.argv[2]??5795);
assert(Number.isInteger(port)&&port>1023&&port<65536);
const base='http://127.0.0.1:'+port+'/';
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try {
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/GL_INVALID|Shader Error/.test(m.text()))errors.push(m.text().slice(0,300))});
  await page.route('**/*',r=>r.request().url().startsWith(base)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
  await page.routeWebSocket('**/*',ws=>ws.close());
  // Isolate simulated mouse and keyboard input from a controller in use on this PC.
  await page.goto(base+'?nopad');
  await page.waitForSelector('.title-vista.ready');
  await page.click('[data-do=workshop]');
  const button=name=>page.locator('#study [data-action="'+name+'"]');
  const click=name=>button(name).click();
  const frames=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const staff=async()=>{
    await frames();
    return page.screenshot({clip:{x:684,y:96,width:514,height:312}});
  };
  // Browser compositing can round isolated colour channels by one level
  // on otherwise identical frames. Compare decoded artwork, not PNG bytes.
  const difference=(a,b)=>page.evaluate(async pair=>{
    const pixels=await Promise.all(pair.map(async data=>{
      const bytes=Uint8Array.from(atob(data),v=>v.charCodeAt(0));
      const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
      const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d');
      ctx.drawImage(img,0,0);img.close();
      return ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data;
    }));
    let total=0;
    for(let i=0;i<pixels[0].length;i++)total+=Math.abs(pixels[0][i]-pixels[1][i]);
    return total/pixels[0].length;
  },[a.toString('base64'),b.toString('base64')]);
  const label=()=>page.locator('#study .item-name').textContent();
  const settled=text=>page.waitForFunction(t=>document.querySelector('#study .item-name')?.textContent===t,text);
  const thumbnails=async()=>{
    const kind=await page.locator('#study[data-category]').getAttribute('data-category');
    assert.ok(Object.hasOwn(categories,kind));
    const count=choices(kind,designs[0]).length;
    await page.waitForFunction(n=>document.querySelectorAll('#study .choice canvas').length===n,count);
    const pixels=await page.locator('#study .choice canvas').evaluateAll(list=>list.map(c=>c.toDataURL()));
    assert.equal(new Set(pixels).size,count,'each choice has distinct rendered art');
  };
  await thumbnails();
  assert.equal(await label(),'The Lost Abbey');
  assert.equal(await button('dye').count(),0);
  assert.equal(await button('trail').count(),0);
  assert.equal(await page.locator('#study .sparks').count(),0);
  await click('design-1');
  assert.equal(await label(),'Ash & Iron');
  assert.match(await button('finish').getAttribute('aria-label'),/Blackened Steel/);
  await click('undo');
  assert.equal(await label(),'The Lost Abbey');
  await click('shaft');
  await thumbnails();
  const willow=await staff();
  // Cross both gaps and brush Rosewood on the way to the third tile.
  // Neither Rosewood nor the selected Willow should appear for a frame.
  await button('birch').hover();
  await settled('Silver Birch');
  await page.evaluate(()=>{
    const item=document.querySelector('#study .item-name');
    window.seenParts=[];
    window.watcher=new MutationObserver(()=>window.seenParts.push(item.textContent));
    watcher.observe(item,{childList:true});
    const mouse=(id,what)=>document.querySelector('#study [data-action='+id+']')
      .dispatchEvent(new PointerEvent(what,{pointerType:'mouse'}));
    mouse('birch','pointerleave');
    mouse('rosewood','pointermove');
    mouse('rosewood','pointerleave');
    mouse('elderwood','pointermove');
  });
  await settled('Elderwood');
  const seen=await page.evaluate(()=>{watcher.disconnect();return seenParts});
  assert.deepEqual(seen,['Elderwood']);
  await page.mouse.move(20,80);await settled('Willow');
  await button('bamboo').hover();
  await settled('Jade Bamboo');
  await page.mouse.move(20,80);await settled('Willow');
  assert(await difference(willow,await staff())<.01,'shaft should restore exactly on gallery exit');
  await click('rosewood');
  assert(await difference(willow,await staff())>.5,'shaft should change on select');
  await click('back');
  await click('keep');
  assert.equal(await label(),'Rosewood');
  await click('finish');
  await thumbnails();
  const patina=await staff();
  await button('silver').hover();
  await settled('Moon Silver');
  const silver=await staff();
  assert(await difference(silver,patina)>.5,'hover must recolour the model');
  await page.mouse.move(20,80);await settled('Verdigris');
  assert(await difference(patina,await staff())<.01,'hover must revert on leave');
  await click('silver');
  await page.mouse.move(20,80);
  assert(await difference(silver,await staff())<.01,'chosen finish should stay visible');
  const carry=async id=>{
    const {x,y,width,height}=await button(id).boundingBox();
    await page.mouse.move(x+width*.5,y+height*.5);
    await page.mouse.down();
    await page.mouse.move(810,223,{steps:6});
    await page.mouse.up();
    assert.equal(await button(id).getAttribute('aria-pressed'),'true','drag should apply '+id);
  };
  await carry('copper');
  await page.keyboard.press('ArrowRight');
  await settled('Verdigris');
  await page.keyboard.press('Enter');
  assert.match(await button('finish').getAttribute('aria-label'),/Verdigris/);
  await click('undo');
  assert.match(await button('finish').getAttribute('aria-label'),/Burnished Copper/);
  await click('cobalt');
  await click('head');
  await thumbnails();
  await click('tide');
  await click('core');
  await thumbnails();
  await click('snowflake');
  const front=await staff();
  await page.mouse.move(960,240);
  await page.mouse.down();
  await page.mouse.move(1050,240,{steps:5});
  await page.mouse.up();
  assert(await difference(front,await staff())>.5,'drag should rotate the staff');
  await click('bind');
  await page.fill('#study input','Moonrise');
  await click('save');
  await button('play').waitFor();
  const rack=await page.evaluate(()=>JSON.parse(localStorage.getItem('small-magic.staff.1')));
  assert.deepEqual(rack.slots[rack.active],{shaft:'rosewood',head:'tide',core:'snowflake',finish:'cobalt',name:'Moonrise'});
  await click('play');
  await page.waitForFunction(()=>window.lab?.ready&&lab.scene.getObjectByName('Workshop staff')!==undefined,null,{timeout:90000});
  await page.mouse.click(634,350);
  await page.keyboard.down('KeyD');
  await frames();
  const fx=await page.evaluate(()=>{
    const staff=lab.scene.getObjectByName('Workshop staff');
    const ambient=staff.parent.children.filter(o=>o.visible&&o.material?.uniforms?.uSize);
    return {ambient:ambient.length,trail:staff.children.some(o=>o.isPoints)};
  });
  await page.keyboard.up('KeyD');
  assert.deepEqual(fx,{ambient:8,trail:false});
  assert.deepEqual(errors,[]);
  console.log('Model gallery, hover transitions, metal preview, drag, cancel, undo, keyboard, rotation, save, equip and stock Sandbox glow without trails passed.');
} finally { await browser.close(); }
