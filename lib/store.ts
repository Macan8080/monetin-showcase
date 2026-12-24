import 'server-only';
import {get,head,put,BlobNotFoundError} from '@vercel/blob';
import {randomUUID,createHash} from 'node:crypto';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import path from 'node:path';
import {cache} from 'react';
import {catalog as seed,type Catalog} from './catalog.mjs';
import {publicCatalog,type SubmissionInput} from './validation.mjs';
import {nextWindow} from './security.mjs';

export interface Submission extends SubmissionInput {id:string;date:string;status:'pending'|'approved'|'rejected';workSlug?:string}
export interface Store {revision:string;catalog:Catalog;submissions:Submission[]}
export class StoreError extends Error {constructor(message:string,public status=503){super(message)}}
export const storageReady=()=>Boolean(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID||!process.env.VERCEL&&process.env.MONETIN_LOCAL_STORE);
const initial=():Store=>({revision:'seed',catalog:structuredClone(seed),submissions:[]});
const localRoot=()=>!process.env.VERCEL?process.env.MONETIN_LOCAL_STORE:undefined;
type ReadResult<T>={data:T;etag?:string};

async function readJSON<T>(name:string,forWrite=false):Promise<ReadResult<T>|null>{
 const root=localRoot();if(root){try{const data=JSON.parse(await readFile(path.join(root,name),'utf8'));return {data,etag:createHash('sha256').update(JSON.stringify(data)).digest('hex')}}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return null;throw e}}
 if(!storageReady())return null;
 // Read the canonical storage ETag before the body. A concurrent update after
 // this metadata read makes the conditional write fail safely instead of losing data.
 let etag:string|undefined;if(forWrite){try{etag=(await head(`monetin/${name}`)).etag}catch(e){if(e instanceof BlobNotFoundError)return null;throw e}}
 const result=await get(`monetin/${name}`,{access:'private',useCache:false});
 if(!result)return null;if(result.statusCode!==200)throw new StoreError('Data belum dapat dibaca. Coba lagi.');
 return {data:await new Response(result.stream).json(),etag:etag||result.blob.etag};
}
async function writeJSON(name:string,data:unknown,etag?:string){
 const root=localRoot();if(root){const current=await readJSON(name);if(current?.etag!==etag)throw new StoreError('Data berubah. Muat ulang sebelum menyimpan.',409);const file=path.join(root,name);await mkdir(path.dirname(file),{recursive:true});const temp=file+'.'+randomUUID()+'.tmp';await writeFile(temp,JSON.stringify(data));await rename(temp,file);return}
 if(!storageReady())throw new StoreError('Penyimpanan belum terhubung.');
 try{await put(`monetin/${name}`,JSON.stringify(data),{access:'private',addRandomSuffix:false,allowOverwrite:Boolean(etag),...(etag?{ifMatch:etag}:{}),contentType:'application/json',cacheControlMaxAge:60,...(name.startsWith('limits/')?{ttlDays:1}:{})})}
 catch(e){if(/precondition|already exists/i.test((e as Error).message))throw new StoreError('Data berubah. Muat ulang sebelum menyimpan.',409);throw e}
}
// Serialize local test writes only. Vercel Blob uses ETag conditional writes across instances.
let localQueue=Promise.resolve();
async function serial<T>(operation:()=>Promise<T>):Promise<T>{if(!localRoot())return operation();const old=localQueue;let release!:()=>void;localQueue=new Promise(r=>{release=r});await old;try{return await operation()}finally{release()}}
export async function readStore():Promise<Store>{return (await readJSON<Store>('showcase.json'))?.data??initial()}
export const getPublicCatalog=cache(async()=>publicCatalog((await readStore()).catalog));
export async function updateStore(update:(state:Store)=>Store,expectedRevision?:string){return serial(async()=>{
 const saved=await readJSON<Store>('showcase.json',true);const state=saved?.data??initial();
 if(expectedRevision&&state.revision!==expectedRevision)throw new StoreError('Data berubah. Muat ulang sebelum menyimpan.',409);
 const next=update(structuredClone(state));next.revision=randomUUID();await writeJSON('showcase.json',next,saved?.etag);return next;
})}
export async function consumeRate(key:string,limit:number,windowMs:number){return serial(async()=>{
 const name=`limits/${createHash('sha256').update(key).digest('hex')}.json`;
 for(let attempt=0;attempt<4;attempt++){const saved=await readJSON<{count:number;reset:number}>(name,true);const result=nextWindow(saved?.data,limit,windowMs);if(!result.allowed)return false;try{await writeJSON(name,result.bucket,saved?.etag);return true}catch(e){if(!(e instanceof StoreError)||e.status!==409)throw e}}
 throw new StoreError('Sedang sibuk. Coba sebentar lagi.',429);
})}
