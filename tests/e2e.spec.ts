import {test,expect} from '@playwright/test';
import {catalog} from '../lib/catalog.mjs';
test('home sections, creator search, no-results and reset work',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('Potensi');
 for(const title of ['Karya Unggulan','Baru Dirilis','Video Demo','Kenalan dengan Kreator'])await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
 const search=page.getByRole('searchbox');await search.fill(' NADIA ');await expect(page.locator('#karya .work-card')).toHaveCount(3);
 await search.fill('zzzz-no-result');await expect(page.getByText('Belum ketemu yang pas?')).toBeVisible();await page.getByRole('button',{name:'Reset pencarian'}).click();await expect(page.locator('#karya .work-card')).toHaveCount(6);
});
test('categories combine search, show active state and sort by price',async({page})=>{
 await page.goto('/kategori/template');await expect(page.getByRole('navigation',{name:'Kategori karya'}).getByRole('link',{name:'Template',exact:true})).toHaveAttribute('aria-current','page');
 await page.getByRole('searchbox').fill('nadia');await expect(page.locator('.work-card')).toHaveCount(2);await page.getByRole('searchbox').fill('');
 await page.getByRole('combobox').selectOption('harga');await expect(page.locator('.work-card').first()).toContainText('Gratis');
});
test('work detail gallery, sample action and creator navigation',async({page})=>{
 await page.goto('/karya/studio-kit');await expect(page.getByRole('heading',{name:'Studio Kit',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Lihat gambar 2'}).click();await expect(page.getByRole('button',{name:'Lihat gambar 2'})).toHaveAttribute('aria-pressed','true');
 const buy=page.getByRole('button',{name:'Beli Studio Kit'});await buy.click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(buy).toBeFocused();
 await page.getByRole('link',{name:'Lihat profil',exact:true}).click();await expect(page).toHaveURL(/kreator\/nadia-putri/);await page.getByRole('button',{name:'Template',exact:true}).click();await expect(page.locator('.work-card')).toHaveCount(2);
 await page.getByRole('navigation',{name:'Breadcrumb'}).getByRole('link',{name:'Beranda'}).click();await expect(page).toHaveURL(/\/$/);
});
test('all catalog routes and assets load without runtime errors or overflow',async({page,request})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['/','/kategori/template','/karya/studio-kit','/kreator/nadia-putri','/kreator','/pajang']){
  await page.goto(route);await page.evaluate(()=>document.fonts.ready);await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route).toBeTruthy();
  await page.locator('img').evaluateAll(imgs=>imgs.forEach(i=>(i as HTMLImageElement).loading='eager'));
  await expect.poll(()=>page.locator('img').evaluateAll(imgs=>imgs.map(i=>i as HTMLImageElement).filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src)),{message:route}).toEqual([]);
 }
 for(const work of catalog.works)expect((await request.get(`/karya/${work.slug}`)).status()).toBe(200);
 for(const creator of catalog.creators)expect((await request.get(`/kreator/${creator.slug}`)).status()).toBe(200);
 for(const route of ['/karya/tidak-ada','/kategori/tidak-ada','/kreator/tidak-ada'])expect((await request.get(route)).status()).toBe(404);
 expect(errors).toEqual([]);
});
test('video demo plays and closes using keyboard',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:/Dari ide jadi draf pertama/}).click();await expect(page.getByRole('dialog')).toBeVisible();
 await expect.poll(()=>page.locator('video').first().evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(0);
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();await expect(page.locator('video').first()).toHaveJSProperty('paused',true);
});
test('submission saves a local draft and explains that nothing was sent',async({page})=>{
 await page.goto('/pajang');await page.getByLabel('Nama kreator').fill('Kreator Penguji');await page.getByLabel('Nama karya').fill('Karya Baru');await page.getByLabel('Tautan karya').fill('https://example.com/karya');await page.getByLabel('Ceritakan karyamu').fill('Template untuk membantu pekerjaan sehari-hari.');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Simpan draft pengajuan'}).click();expect((await download).suggestedFilename()).toBe('draft-pengajuan-monetin.txt');await expect(page.getByRole('status')).toContainText('Belum ada pengajuan yang dikirim');
});
