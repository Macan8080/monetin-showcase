import {cookies} from 'next/headers';
import {cookieName,checkOrigin,readBody,apiError,clientIP} from '@/lib/auth';
import {signSession,verifyPassword} from '@/lib/security.mjs';
import {consumeRate,storageReady,StoreError} from '@/lib/store';
export async function POST(request:Request){try{
 checkOrigin(request);if(!process.env.ADMIN_USERNAME||!process.env.ADMIN_PASSWORD_HASH||!process.env.ADMIN_SESSION_SECRET||!storageReady())throw new StoreError('Panel admin belum dikonfigurasi.');
 const input=await readBody(request,2048);
 if(!await consumeRate(`login:${clientIP(request)}`,5,15*60*1000))throw new StoreError('Terlalu banyak percobaan. Coba lagi dalam 15 menit.',429);
 const valid=verifyPassword(input.password,process.env.ADMIN_PASSWORD_HASH);
 if(input.username!==process.env.ADMIN_USERNAME||!valid)throw new StoreError('Username atau kata sandi tidak cocok.',401);
 const token=await signSession(process.env.ADMIN_USERNAME,process.env.ADMIN_SESSION_SECRET);
 (await cookies()).set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:28800,path:'/'});
 return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});
 }catch(error){return apiError(error)}}
