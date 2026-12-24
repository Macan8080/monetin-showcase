import {chromium} from '@playwright/test';
const browser=await chromium.launch();
for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 for(const [slug,url] of [['home','/'],['detail','/karya/studio-kit']]){await page.goto((process.env.BASE_URL||'http://127.0.0.1:3000')+url);await page.evaluate(()=>document.fonts.ready);await page.locator('footer').scrollIntoViewIfNeeded();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`../monetin-${slug}-${name}.png`,fullPage:true});}
 await page.close();
}
await browser.close();
