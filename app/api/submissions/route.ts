import {randomUUID} from 'node:crypto';
import {checkOrigin,readBody,apiError,clientIP} from '@/lib/auth';
import {submissionSchema} from '@/lib/validation.mjs';
import {consumeRate,updateStore,StoreError} from '@/lib/store';
export async function POST(request:Request){try{
 checkOrigin(request);const input=submissionSchema.parse(await readBody(request,8192));
 if(!await consumeRate(`submit:${clientIP(request)}`,3,60*60*1000))throw new StoreError('Batas pengajuan tercapai. Coba lagi dalam satu jam.',429);
 const id=randomUUID();await updateStore(s=>{if(s.submissions.length>=2000)throw new StoreError('Pengajuan sedang ditutup sementara.');return {...s,submissions:[{...input,id,date:new Date().toISOString(),status:'pending'},...s.submissions]}});
 return Response.json({ok:true,receipt:id.slice(0,8).toUpperCase()},{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(e){return apiError(e)}}
