const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8080');
 await page.getByRole('button',{name:'الذكاء الاصطناعي',exact:true}).click();
 await page.locator('#aiRun').waitFor({state:'visible'});
 assert.equal(await page.locator('#aiDevice').inputValue(),'wasm');
 assert.equal(await page.locator('#aiRetry').isChecked(),false);
 assert.deepEqual(await page.locator('#aiModel option').evaluateAll(options=>options.map(o=>o.value)),['tiny','base','small','medium','turbo']);
 assert.equal(await page.locator('#aiModel').inputValue(),'base');
 await page.locator('#aiModel').selectOption('turbo');
 assert.equal(await page.locator('#aiHeavyWarning').isVisible(),true);
 await page.locator('#aiModel').selectOption('medium');
 assert.equal(await page.locator('#aiModel').inputValue(),'medium');
 await page.locator('#aiModel').selectOption('base');
 assert.equal(await page.locator('#aiHeavyWarning').isVisible(),false);
 await page.getByRole('button',{name:'حفظ التوقيت VTT',exact:true}).click();
 assert.match(await page.locator('#aiStatus').textContent(),/لا توجد توقيتات/);
 await page.locator('#aiRun').click();
 await page.waitForFunction(()=>document.getElementById('aiStatus').textContent.includes('اختر ملف'));
 await page.locator('#aiSource').selectOption('file');
 await page.locator('#aiLang').selectOption('arabic');
 await page.getByRole('button',{name:'الملفات',exact:true}).click();
 await page.locator('#media').waitFor({state:'visible'});
 await page.getByRole('button',{name:'الذكاء الاصطناعي',exact:true}).click();
 await page.locator('input[accept=".srt"]').setInputFiles({name:'test.srt',mimeType:'text/plain',buffer:Buffer.from('1\n00:00:00,000 --> 00:00:01,000\nمرحبا')});
 await page.waitForFunction(()=>document.getElementById('aiStatus').textContent.includes('اختر مقطع فيديو'));
 assert.deepEqual(errors,[]);
 console.log('Browser smoke checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
