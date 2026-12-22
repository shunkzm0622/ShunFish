import { chromium } from 'playwright';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import pageModule from '../web/page.mjs';
import demo from '../web/demo.mjs';

const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const html=gunzipSync(Buffer.from(pageModule,'base64'));
const origin='https://fish.test';
try {
  for(const width of [320,375,390,430,768,1363]) {
    const page=await browser.newPage({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});
    page.setDefaultTimeout(8000);
    const errors=[],external=[],records=[];
    let connected=false, writes=0;
    page.on('pageerror',e=>errors.push(e.message));
    await page.context().route('**/*',async route=>{
      const request=route.request(),url=new URL(request.url());
      if(url.origin!==origin){
        external.push([url.href,request.headers().referer]);
        return route.fulfill({body:'Reference'});
      }
      if(url.pathname==='/api/session')return route.fulfill({json:{connected}});
      if(url.pathname==='/assets/demo-fish.webp')return route.fulfill({contentType:'image/webp',body:Buffer.from(demo,'base64')});
      if(url.pathname==='/api/records'){
        assert(connected);
        if(request.method()==='GET')return route.fulfill({json:records});
        writes++;
        const {id,kind,payload}=request.postDataJSON();
        let row=records.find(x=>x.id===id);
        if(!row)records.push(row={id,kind});
        Object.assign(row,payload);
        return route.fulfill({json:{ok:true}});
      }
      return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
    });
    const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
    const act=(a,id)=>page.locator('[data-action="'+a+'"]'+(id?'[data-id="'+id+'"]':''));
    await page.goto(origin+'/?view=endlers');
    await page.locator('#endler-search').waitFor();
    assert.equal(await page.locator('.endler-item').count(),7);
    assert.equal(await page.locator('.endler-add').count(),0);
    assert.equal(await page.locator('#nav').isVisible(),false);
    const links=await page.locator('.endler-item a').evaluateAll(els=>els.map(el=>el.href));
    assert.equal(new Set(links).size,7);
    assert(links.every(h=>/^https:\/\/aquadiction\.world\/species-spotlight\/[a-z-]+\/$/.test(h)));
    await fit();
    await act('backview').click();
    await act('tab','more').click();
    await act('endlers').click();
    await page.locator('#endler-search').fill('zzz');
    assert.equal(await page.locator('.endler-item').count(),0);
    assert.equal(writes,0);
    connected=true;
    await page.goto(origin);
    await act('tab','fish').click();
    await act('endlers').click();
    await fit();
    await page.locator('#endler-search').fill('star BLUE');
    assert.equal(await page.locator('.endler-item').count(),1);
    await act('add-endler','blue-star-endlers').click();
    assert.equal(await page.locator('#f-breed').inputValue(),'Blue Star Endler');
    await page.locator('#f-name').fill('Lam & Mây');
    await page.locator('#f-note').fill('Ghi chú riêng');
    const save=async()=>{await page.locator('#form [type=submit]').click();await page.locator('#modal').waitFor({state:'hidden'})};
    await save();
    assert.equal(records[0].breed,'Blue Star Endler');
    await page.locator('.endler-mine button').click();
    assert.equal(await page.locator('.aqua-passport').getAttribute('href'),links[1]);
    await act('growth').click();
    assert.equal(await act('formanalysis').count(),0);
    await act('backview').click();
    await act('edit').click();
    await page.locator('.endler-picker summary').click();
    await page.locator('#endler-select').selectOption('yellow-tiger-endler');
    assert.equal(await page.locator('#f-breed').inputValue(),'Yellow Tiger Endler');
    assert.equal(await page.locator('#endler-source a').getAttribute('href'),links[6]);
    await save();
    assert.equal(records.length,1);
    assert.equal(records[0].note,'Ghi chú riêng');
    assert.equal(await page.locator('.aqua-passport').getAttribute('href'),links[6]);
    assert.deepEqual(external,[]);
    const popup=page.waitForEvent('popup');
    await page.locator('.aqua-passport').click();
    const reference=await popup;
    assert.equal(await reference.evaluate(()=>window.opener===null),true);
    assert.deepEqual(external,[[links[6],undefined]]);
    await reference.close();
    await act('edit').click();
    await page.locator('#f-breed').fill('Oranda Short Tail');
    await save();
    assert.equal(await page.locator('.aqua-passport').count(),0);
    await act('growth').click();
    assert.equal(await act('formanalysis').count(),1);
    assert.equal(writes,3);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS Endler',width);
  }
} finally {await browser.close()}
