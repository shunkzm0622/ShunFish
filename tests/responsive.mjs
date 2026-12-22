import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { gunzipSync } from 'node:zlib';
import PAGE from '../web/page.mjs';
import DEMO from '../web/demo.mjs';
import assert from 'node:assert/strict';
const server=createServer((req,res)=>{if(req.url==='/api/session'){res.setHeader('Content-Type','application/json');res.end('{"connected":false}')}else if(req.url==='/assets/demo-fish.webp'){res.setHeader('Content-Type','image/webp');res.end(Buffer.from(DEMO,'base64'))}else{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(gunzipSync(Buffer.from(PAGE,'base64')))}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
try{for(const width of [320,375,390,430,768,1363]){const page=await browser.newPage({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.getByText('Mochi',{exact:true}).waitFor();assert.equal(await page.locator('#nav').isVisible(),true);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('.openfish').click();assert.equal(await page.locator('#nav').isVisible(),false);await page.getByRole('heading',{name:'Fish Passport',exact:true}).waitFor();await page.getByRole('button',{name:/Growth Studio/}).click();await page.getByRole('heading',{name:'Growth Studio',exact:true}).waitFor();assert.equal(await page.locator('#nav').isVisible(),false);assert.ok(await page.evaluate(()=>scrollY<5));await page.getByRole('button',{name:/Smart Measure/}).click();await page.getByRole('heading',{name:'Smart Measure',exact:true}).waitFor();await page.getByRole('button',{name:'Quay lại'}).click();await page.getByRole('heading',{name:'Growth Studio',exact:true}).waitFor();assert.deepEqual(errors,[]);console.log('PASS viewport',width);await page.close()}}finally{await browser.close();server.close()}

await import('./endlers.mjs');
