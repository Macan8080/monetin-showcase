import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,scryptSync} from 'node:crypto';
import {signSession,verifySession,verifyPassword,sameOrigin,nextWindow} from '../lib/security.mjs';
import {validateCatalog,publicCatalog,submissionSchema} from '../lib/validation.mjs';
import {catalog} from '../lib/catalog.mjs';

test('sessions expire, reject tampering and require the right secret',async()=>{
 const secret=randomBytes(32).toString('hex');
 const token=await signSession('admin',secret,60);
 assert.equal((await verifySession(token,secret))?.sub,'admin');
 assert.equal(await verifySession(token+'x',secret),null);
 assert.equal(await verifySession(token,randomBytes(32).toString('hex')),null);
 assert.equal(await verifySession(await signSession('admin',secret,-1),secret),null);
});
test('passwords verify salted hashes only',()=>{
 const salt=randomBytes(16).toString('hex');const pass=randomBytes(18).toString('hex');
 const hash=`scrypt$${salt}$${scryptSync(pass,salt,64).toString('hex')}`;
 assert.ok(verifyPassword(pass,hash));assert.equal(verifyPassword('wrong',hash),false);
 assert.equal(verifyPassword(pass,''),false);assert.equal(verifyPassword(pass,'scrypt$bad$bad'),false);
});
test('mutations reject absent or foreign origins',()=>{
 assert.ok(sameOrigin('https://showcase.example','https://showcase.example/api/admin/catalog'));
 assert.equal(sameOrigin('https://evil.example','https://showcase.example/api/admin/catalog'),false);
 assert.equal(sameOrigin(null,'https://showcase.example/api/admin/catalog'),false);
 assert.ok(sameOrigin('http://127.0.0.1:3300','http://localhost:3300/api/admin/catalog','127.0.0.1:3300'));
 assert.equal(sameOrigin('https://evil.example','http://localhost/api','showcase.example',true),false);
});
test('rate windows block after the limit and reset after expiry',()=>{
 let bucket;for(let i=0;i<5;i++){const next=nextWindow(bucket,5,1000,100);assert.ok(next.allowed);bucket=next.bucket;}
 assert.equal(nextWindow(bucket,5,1000,110).allowed,false);
 assert.ok(nextWindow(bucket,5,1000,1101).allowed);
});
test('catalog validates references, safe URLs and unique slugs',()=>{
 assert.ok(validateCatalog(catalog));
 const broken=structuredClone(catalog);broken.works[0].creator='missing';assert.throws(()=>validateCatalog(broken));
 const unsafe=structuredClone(catalog);unsafe.works[0].actionUrl='javascript:alert(1)';assert.throws(()=>validateCatalog(unsafe));
 const duplicate=structuredClone(catalog);duplicate.works.push(duplicate.works[0]);assert.throws(()=>validateCatalog(duplicate));
 const reserved=structuredClone(catalog);reserved.categories.push({slug:'semua',name:'Tidak valid',description:'Slug ini sudah digunakan.'});assert.throws(()=>validateCatalog(reserved));
});
test('public catalog hides archives and contains no submissions or credentials',()=>{
 const edited=structuredClone(catalog);edited.works[0].archived=true;edited.submissions=[{email:'private@example.com'}];
 const result=publicCatalog(edited);assert.ok(!result.works.some(w=>w.slug===edited.works[0].slug));
 assert.equal(result.submissions,undefined);assert.equal(result.password,undefined);
});
test('submissions require email and HTTPS URLs, reject overlong data and honeypot',()=>{
 const valid={creator:'Nama Kreator',email:'user@example.com',work:'Karya Baru',url:'https://example.com',description:'Membantu orang mengatur pekerjaan.',website:''};
 assert.ok(submissionSchema.safeParse(valid).success);
 for(const update of [{url:'javascript:alert(1)'},{email:'invalid'},{work:'a'.repeat(121)},{website:'spam'}])assert.equal(submissionSchema.safeParse({...valid,...update}).success,false);
});
