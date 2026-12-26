// Pass a Vite port for development, or run after build.mjs to test dist.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { guard } from './no-pointer-lock.mjs';
import { categories, designs } from '../src/staff/catalog.js';
guard(chromium);
const port=Number(process.argv[2]||0);
assert(Number.isInteger(port)&&port>=0&&port<65536);
const server=port?null:await preview({preview:{host:'127.0.0.1',open:false,port:0},logLevel:'error'});
const url=server?.resolvedUrls.local[0]??'http://127.0.0.1:'+port+'/';
const sheet=/\/gallery(?:-[\w-]+)?\.webp(?:\?|$)/;
let browser;
try{
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  for(const scenario of ['cold','saved','missing']){
    const page=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/GL_INVALID|Shader Error/.test(m.text()))errors.push(m.text())});
    page.on('request',r=>{if(sheet.test(r.url()))requests.push(r.url())});
    await page.route('**/*',route=>{
      const path=route.request().url();
      if(scenario==='missing'&&sheet.test(path))return route.abort();
      return path.startsWith(url)||/^(blob|data):/.test(path)?route.continue():route.abort();
    });
    await page.routeWebSocket('**/*',ws=>ws.close());
    await page.addInitScript(({saved,count})=>{
      if(saved)localStorage.setItem('small-magic.staff.1',JSON.stringify({active:0,slots:[saved]}));
      window.stats={partial:[],busy:[],complete:[]};
      const sample=()=>{
        const g=document.querySelector('#study .gallery');
        if(g?.children.length){
          const kind=g.closest('#study').dataset.category;
          const n=g.querySelectorAll('canvas').length;
          const style=getComputedStyle(g.firstElementChild);
          const hidden=style.visibility==='hidden'||style.opacity==='0';
          if(hidden&&g.hasAttribute('aria-busy'))stats.busy.push(kind);
          else if(n!==count||hidden)stats.partial.push([kind,n]);
          else stats.complete.push(kind);
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    },{saved:scenario==='saved'?{...designs[9],core:'hourglass'}:null,count:designs.length});
    // Isolate simulated mouse and keyboard input from a controller in use on this PC.
    await page.goto(url+'?nopad');
    await page.waitForSelector('.title-vista.ready');
    assert.equal(requests.length,0,'gallery loaded before workshop intent');
    const entry=page.locator('[data-do=workshop]');
    if(scenario==='cold'){
      const response=page.waitForResponse(r=>sheet.test(r.url()));
      await entry.hover();
      assert.equal((await response).status(),200);
    }
    await entry.click();
    const act=id=>page.locator('#study [data-action="'+id+'"]').click();
    const ready=async kind=>{
      await page.waitForFunction(k=>window.stats.complete.includes(k),kind,{timeout:12000});
      const art=await page.locator('#study .choice canvas').evaluateAll(list=>list.map(c=>c.toDataURL()));
      assert.equal(new Set(art).size,designs.length,'distinct '+kind+' thumbnails');
    };
    await ready('designs');
    await act('shaft');await ready('shaft');
    const before=await page.locator('#study .choice canvas').first().evaluate(c=>c.toDataURL());
    await act('finish');await ready('finish');
    await act('copper');
    const entered=await page.evaluate(()=>{
      // Interrupt an in-flight custom render. Old tiles must never leak through.
      window.stats.complete=[];
      for(const id of ['head','core','shaft'])document.querySelector('#study [data-action='+id+']').click();
      const tab=document.querySelector('#study [data-action=shaft]');
      tab.focus();
      tab.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',bubbles:true,cancelable:true}));
      return document.activeElement.matches('.gallery .choice[aria-pressed=true]');
    });
    assert(entered,'arrow keys must still enter a pending grid');
    await ready('shaft');
    const after=await page.locator('#study .choice canvas').first().evaluate(c=>c.toDataURL());
    assert.notEqual(before,after,'shaft art must reflect the new finish');
    await act('core');await ready('core');
    if(scenario==='saved')assert.equal(await page.locator('#study [data-action=dial]').getAttribute('aria-pressed'),'true');
    await act('head');await ready('head');
    const report=await page.evaluate(()=>stats);
    assert.deepEqual(report.partial,[]);
    assert.deepEqual(errors,[]);
    assert.equal(requests.length,1);
    assert(!report.busy.includes('designs')||scenario==='missing');
    console.log(scenario+': '+Object.keys(categories).length+' complete tabs, '+report.partial.length+' partial frames. One sheet request.');
    await page.close();
  }
}finally{
  await browser?.close();
  await server?.httpServer.close();
}
