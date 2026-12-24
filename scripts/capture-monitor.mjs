import {chromium} from '@playwright/test';
const browser=await chromium.launch();
for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 for(const [slug,url] of [['home','/'],['detail','/karya/studio-kit'],['admin','/admin']]){await page.goto((process.env.BASE_URL||'http://127.0.0.1:3300')+url);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`../monetin-v2-${slug}-${name}.png`,fullPage:name==='mobile'});}
 await page.close();
}
await browser.close();
