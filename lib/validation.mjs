import {z} from 'zod';
const text=(max=300)=>z.string().trim().min(1).max(max);
const slug=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const https=z.string().url().max(2000).refine(v=>new URL(v).protocol==='https:','Gunakan tautan https://');
const external=https.nullable();
const media=z.string().max(2000).refine(v=>/^\/(?:art|avatars|demos)\/[a-zA-Z0-9_./-]+$/.test(v)&&!v.includes('..')||/^\/api\/media\/[a-f0-9-]+\.(png|jpe?g|webp|webm|mp4)$/.test(v)||https.safeParse(v).success,'Tautan media tidak valid');
const category=z.object({slug:slug.refine(v=>v!=='semua','Slug semua dipakai untuk seluruh katalog.'),name:text(80),description:text(300)}).strict();
const creator=z.object({slug,name:text(100),role:text(150),tagline:text(),skills:z.array(text(80)).min(1).max(12),bio:text(3000),bioMore:z.string().max(3000),avatar:media,contactUrl:external,portfolioUrl:external,archived:z.boolean().optional()}).strict();
const work=z.object({slug,name:text(120),category:slug,creator:slug,price:z.number().int().min(0).max(1000000000),description:text(240),art:z.string().max(100),featured:z.boolean(),isNew:z.boolean(),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),tags:z.array(text(60)).max(20),startingPrice:z.boolean(),actionUrl:external,actionLabel:text(100),problem:text(5000),audience:text(3000),includes:z.array(text(200)).min(1).max(20),gallery:z.array(media).min(1).max(8),archived:z.boolean().optional()}).strict();
const demo=z.object({work:slug,title:text(150),duration:z.string().regex(/^\d{1,2}:\d{2}$/),src:media}).strict();
export const catalogSchema=z.object({site:z.object({name:text(100),sampleData:z.boolean(),submissionUrl:external}).strict(),categories:z.array(category).min(1).max(30),creators:z.array(creator).min(1).max(300),works:z.array(work).max(1000),demos:z.array(demo).max(50)}).strict();
export function validateCatalog(input){
 const value=catalogSchema.parse(input);
 for(const list of [value.works,value.creators,value.categories])if(new Set(list.map(v=>v.slug)).size!==list.length)throw new Error('Slug harus unik.');
 const creators=new Set(value.creators.map(v=>v.slug));const categories=new Set(value.categories.map(v=>v.slug));const works=new Set(value.works.map(v=>v.slug));
 for(const w of value.works)if(!creators.has(w.creator)||!categories.has(w.category))throw new Error('Kreator atau kategori karya tidak ditemukan.');
 if(value.demos.some(v=>!works.has(v.work)))throw new Error('Karya untuk demo tidak ditemukan.');
 return value;
}
export function publicCatalog(input){
 const value=validateCatalog({site:input.site,categories:input.categories,creators:input.creators,works:input.works,demos:input.demos});
 value.creators=value.creators.filter(c=>!c.archived);
 value.works=value.works.filter(w=>!w.archived&&value.creators.some(c=>c.slug===w.creator));
 value.demos=value.demos.filter(d=>value.works.some(w=>w.slug===d.work));
 return value;
}
export const submissionSchema=z.object({creator:text(100),email:z.string().email().max(254),work:text(120),url:https,description:text(2000),website:z.literal('').default('')}).strict();
