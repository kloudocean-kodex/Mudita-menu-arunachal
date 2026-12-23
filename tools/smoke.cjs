const {chromium}=require('playwright'), assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const base=process.argv[2] || pathToFileURL(require('node:path').resolve(__dirname,'../dist/index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  page.setDefaultTimeout(4200);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(!r.ok())errors.push(r.url())});
  await page.goto(base);await page.evaluate(()=>document.fonts.ready);
  const geometry=await page.evaluate(()=>({w:document.documentElement.scrollWidth,b:[...document.querySelectorAll('.hero-tools button')].map(b=>[b.offsetWidth,b.scrollWidth,b.offsetHeight])}));
  assert.equal(width,geometry.w);assert(geometry.b.every(([w,s])=>s<=w+1),JSON.stringify(geometry));
  assert.equal(await page.locator('#results .row').count(),85);
  await page.click('#shareMenu');
  assert(await page.locator('.qr').evaluate(img=>img.decode().then(()=>img.naturalWidth===1248)));
  assert.equal(await page.locator('a.url').getAttribute('href'),'https://hotel-mudita.pages.dev/');
  if(width===390 && process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/dialog.png'});
  await page.click('#copyLink');await page.waitForFunction(()=>document.querySelector('.copy-status').textContent.length>0);
  await page.click('.close');
  if(width===390 && process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/mobile.png'});
  await page.click('#theme');assert(await page.locator('html.dark').count());
  await page.click('button.action[data-model]');assert.equal(await page.locator('#stage canvas').count(),1);await page.click('#turn');await page.click('.close');
  await page.click('#veg');assert.equal(await page.locator('#results .mark:not(.v)').count(),0);await page.click('#veg');
  await page.click('#openSearch');await page.fill('#query','thukpa');assert.equal(await page.locator('#results .row').count(),3);
  await page.click('[aria-label="Add Veg Thukpa"]');await page.fill('#query','Mango shake');await page.click('[aria-label="Add Mango Shake"]');
  await page.click('#summary');assert.equal(await page.locator('.total b').innerText(),'₹180');await page.click('[data-ticket]');assert.equal(await page.locator('.ticket').count(),2);
  assert.deepEqual(errors,[]);console.log('Pass',width);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
