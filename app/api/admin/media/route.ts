import {put} from '@vercel/blob';
import {randomUUID} from 'node:crypto';
import {requireAdmin,apiError} from '@/lib/auth';
import {StoreError} from '@/lib/store';
const types:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','video/webm':'webm','video/mp4':'mp4'};
export async function POST(request:Request){try{await requireAdmin(request);if(Number(request.headers.get('content-length'))>3500000)throw new StoreError('Berkas maksimal 3 MB.',413);const form=await request.formData();const file=form.get('file');if(!(file instanceof File)||!types[file.type]||file.size>3000000||file.size===0)throw new StoreError('Gunakan PNG, JPG, WebP, WebM atau MP4 maksimal 3 MB.',400);
 const bytes=Buffer.from(await file.arrayBuffer());const signature=file.type==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):file.type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.type==='image/webp'?bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP':file.type==='video/webm'?bytes.subarray(0,4).equals(Buffer.from([26,69,223,163])):bytes.toString('ascii',4,8)==='ftyp';
 if(!signature)throw new StoreError('Isi berkas tidak cocok dengan formatnya.',400);
 const name=`${randomUUID()}.${types[file.type]}`;await put(`monetin/media/${name}`,bytes,{access:'private',contentType:file.type,addRandomSuffix:false});return Response.json({url:`/api/media/${name}`},{status:201});
 }catch(e){return apiError(e)}}
