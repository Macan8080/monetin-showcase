import {test,expect} from '@playwright/test';
test('admin authentication, publication, conflicts, private submissions and logout',async({page,baseURL},testInfo)=>{
 test.skip(testInfo.project.name!=='desktop','One serial mutation workflow avoids cross-project catalog conflicts.');
 test.skip(!process.env.E2E_ADMIN_PASSWORD,'Supply a password in the test environment, never in source.');
 test.setTimeout(120000);
 const origin=new URL(baseURL!).origin;
 const request=page.request;const headers={Origin:origin};
 expect((await request.get('/api/admin/catalog')).status()).toBe(401);
 expect((await request.put('/api/admin/catalog',{headers,data:{}})).status()).toBe(401);
 expect((await request.post('/api/admin/login',{headers:{Origin:'https://other.example'},data:{}})).status()).toBe(403);
 if(!process.env.E2E_SKIP_LOGIN_FAILURE)expect((await request.post('/api/admin/login',{headers,data:{username:'wrong',password:'invalid'}})).status()).toBe(401);
 await page.goto('/admin');await page.getByLabel('Username',{exact:true}).fill('admin');await page.getByLabel('Kata sandi',{exact:true}).fill(process.env.E2E_ADMIN_PASSWORD!);await page.getByRole('button',{name:'Masuk ke panel'}).click();await expect(page.getByRole('heading',{name:'Karya',exact:true})).toBeVisible();
 const cookies=await page.context().cookies();expect(cookies.find(c=>c.name==='monetin_admin')?.httpOnly).toBeTruthy();
 let state=await (await request.get('/api/admin/catalog')).json();
 const id=`uji-${Date.now()}`;let submissionId='';
 try{
  const catalog=structuredClone(state.catalog);catalog.categories.push({slug:id,name:'Kategori Pengujian',description:'Kategori sementara untuk memeriksa publikasi.'});
  catalog.creators.push({...catalog.creators[0],slug:id,name:'Kreator Pengujian'});
  catalog.works.push({...catalog.works[0],slug:id,name:'Karya Pengujian',category:id,creator:id,featured:false,archived:true});
  const saved=await request.put('/api/admin/catalog',{headers,data:{catalog,revision:state.revision}});expect(saved.status()).toBe(200);const prior=state.revision;state=await saved.json();
  expect((await request.get(`/karya/${id}`)).status()).toBe(404);
  expect((await request.put('/api/admin/catalog',{headers,data:{catalog,revision:prior}})).status()).toBe(409);
  const unsafe=structuredClone(catalog);unsafe.works[0].actionUrl='javascript:alert(1)';expect((await request.put('/api/admin/catalog',{headers,data:{catalog:unsafe,revision:state.revision}})).status()).toBe(400);
  await page.reload();await page.getByRole('searchbox',{name:'Cari konten'}).fill(id);await page.getByRole('button',{name:'Edit Karya Pengujian'}).click();
  await page.getByLabel('Deskripsi singkat',{exact:true}).fill('Karya sementara untuk menguji penerbitan melalui panel.');
  await page.getByLabel('Arsipkan karya',{exact:true}).uncheck();await page.getByRole('button',{name:'Pratinjau',exact:true}).click();await expect(page.locator('.admin-preview')).toContainText('Karya Pengujian');
  await page.getByRole('button',{name:'Simpan draft',exact:true}).click();await page.getByRole('button',{name:'Terbitkan perubahan',exact:true}).click();await expect(page.getByRole('status')).toContainText('sudah terbit');
  expect((await request.get(`/karya/${id}`)).status()).toBe(200);expect((await request.get(`/kreator/${id}`)).status()).toBe(200);expect((await request.get(`/kategori/${id}`)).status()).toBe(200);
  await page.goto('/pajang');await page.getByLabel('Nama kreator',{exact:true}).fill('Penguji E2E');await page.getByLabel('Email untuk dihubungi').fill('pengujian@example.com');await page.getByLabel('Nama karya',{exact:true}).fill(id);await page.getByLabel('Tautan karya',{exact:true}).fill('https://example.com/karya');await page.getByLabel('Ceritakan karyamu').fill('Pengajuan sementara untuk pengujian penyimpanan privat.');await page.getByRole('button',{name:'Kirim pengajuan',exact:true}).click();await expect(page.getByRole('status')).toContainText('Pengajuan sudah kami terima');
  state=await (await request.get('/api/admin/catalog')).json();const submission=state.submissions.find((s:{work:string})=>s.work===id);expect(submission.email).toBe('pengujian@example.com');submissionId=submission.id;
  const publicHome=await (await request.get('/')).text();expect(publicHome).not.toContain('pengujian@example.com');
  const hidden=structuredClone(state.catalog);hidden.creators.find((c:{slug:string})=>c.slug===id).archived=true;let changed=await request.put('/api/admin/catalog',{headers,data:{catalog:hidden,revision:state.revision}});expect(changed.status()).toBe(200);state=await changed.json();
  expect((await request.patch('/api/admin/submissions',{headers,data:{id:submissionId,status:'approved',workSlug:id,revision:state.revision}})).status()).toBe(400);
  hidden.creators.find((c:{slug:string})=>c.slug===id).archived=false;changed=await request.put('/api/admin/catalog',{headers,data:{catalog:hidden,revision:state.revision}});expect(changed.status()).toBe(200);state=await changed.json();
  const approved=await request.patch('/api/admin/submissions',{headers,data:{id:submissionId,status:'approved',workSlug:id,revision:state.revision}});expect(approved.status()).toBe(200);state=await approved.json();expect(state.submissions.find((s:{id:string})=>s.id===submissionId).status).toBe('approved');
 }finally{
  state=await (await request.get('/api/admin/catalog')).json();
  if(submissionId){const removed=await request.delete('/api/admin/submissions',{headers,data:{id:submissionId,revision:state.revision}});expect(removed.status()).toBe(200);state=await removed.json();}
  const cleanupIds=[id,...(process.env.E2E_CLEANUP_SLUGS||'').split(',').filter(Boolean)];const catalog=state.catalog;catalog.works=catalog.works.filter((v:{slug:string})=>!cleanupIds.includes(v.slug));catalog.creators=catalog.creators.filter((v:{slug:string})=>!cleanupIds.includes(v.slug));catalog.categories=catalog.categories.filter((v:{slug:string})=>!cleanupIds.includes(v.slug));
  expect((await request.put('/api/admin/catalog',{headers,data:{catalog,revision:state.revision}})).status()).toBe(200);
 }
 await page.goto('/admin');await page.screenshot({path:'../monetin-v2-admin-panel-desktop.png',fullPage:true});await page.getByRole('button',{name:'Keluar',exact:true}).click();await expect(page.getByRole('button',{name:'Masuk ke panel'})).toBeVisible();expect((await request.get('/api/admin/catalog')).status()).toBe(401);
});

test('admin panel fits a phone and its navigation remains usable',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='mobile'||!process.env.E2E_ADMIN_PASSWORD);
 await page.goto('/admin');await page.getByLabel('Username',{exact:true}).fill('admin');await page.getByLabel('Kata sandi',{exact:true}).fill(process.env.E2E_ADMIN_PASSWORD!);await page.getByRole('button',{name:'Masuk ke panel'}).click();await expect(page.getByRole('heading',{name:'Karya',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.getByRole('navigation',{name:'Navigasi panel admin'}).getByRole('button',{name:'Pengaturan',exact:true}).click();await expect(page.getByLabel('Nama website')).toBeVisible();
 await page.screenshot({path:'../monetin-v2-admin-panel-mobile.png',fullPage:true});await page.getByRole('button',{name:'Keluar',exact:true}).click();await expect(page.getByRole('button',{name:'Masuk ke panel'})).toBeVisible();
});
