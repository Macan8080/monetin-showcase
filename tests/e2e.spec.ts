import {test,expect} from '@playwright/test';
import {catalog} from '../lib/catalog.mjs';
test('home sections, creator search, no-results and reset work',async({page})=>{
 await page.goto('/');await expect(page.getByRole('heading',{level:1})).toContainText('Temukan karya');
 for(const title of ['Karya Unggulan','Baru Dirilis','Video Demo','Kenalan dengan Kreator']){const heading=page.getByRole('heading',{name:title,exact:true});await heading.scrollIntoViewIfNeeded();await expect(heading).toBeVisible();} await page.getByRole('searchbox').scrollIntoViewIfNeeded();
 const search=page.getByRole('searchbox');await search.fill(' NADIA ');await expect(page.locator('#karya .work-card')).toHaveCount(3);
 await search.fill('zzzz-no-result');await expect(page.getByText('Belum ketemu yang pas?')).toBeVisible();await page.getByRole('button',{name:'Reset pencarian'}).click();await expect(page.locator('#karya .work-card')).toHaveCount(3);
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
test('submission validates the form before sending',async({page})=>{
 await page.goto('/pajang');await page.getByRole('button',{name:'Kirim pengajuan',exact:true}).scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Kirim pengajuan',exact:true}).click();
 await expect(page.getByLabel('Nama kreator')).toBeFocused();
});

test('dock navigates sections and tracks the current section',async({page})=>{
 await page.goto('/');const dock=page.getByRole('navigation',{name:'Dock navigasi'});
 await dock.getByRole('link',{name:'Demo',exact:true}).click();
 await expect(dock.getByRole('link',{name:'Demo',exact:true})).toHaveAttribute('aria-current','location');
 await expect(page.getByRole('heading',{name:'Video Demo',exact:true})).toBeInViewport();
 await dock.getByRole('link',{name:'Beranda',exact:true}).click();await expect(page.getByRole('heading',{level:1})).toBeInViewport();
});

test('returning from a work restores directory position',async({page})=>{
 await page.goto('/kategori/semua');const card=page.locator('.work-card').nth(9);await card.scrollIntoViewIfNeeded();await card.locator('a.work-card-main').click();await expect(page).toHaveURL(/karya/);await expect(page.locator('.detail-title')).toBeVisible();await page.goBack();await expect(page).toHaveURL(/kategori\/semua/);await expect(page.locator('.work-card').nth(9)).toBeInViewport();
});
