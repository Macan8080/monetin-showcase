import 'server-only';
import {cookies} from 'next/headers';
import {sameOrigin,verifySession} from './security.mjs';
import {StoreError} from './store';
export const cookieName='monetin_admin';
export async function isAdmin(){const token=(await cookies()).get(cookieName)?.value;const session=await verifySession(token,process.env.ADMIN_SESSION_SECRET);return Boolean(session?.sub&&session.sub===process.env.ADMIN_USERNAME)}
export function checkOrigin(request:Request){if(!sameOrigin(request.headers.get('origin'),request.url,request.headers.get('host'),Boolean(process.env.VERCEL)))throw new StoreError('Permintaan tidak diizinkan.',403)}
export async function requireAdmin(request:Request){checkOrigin(request);if(!await isAdmin())throw new StoreError('Silakan login kembali.',401)}
export async function readBody(request:Request,max=3000000){if(!request.headers.get('content-type')?.includes('application/json'))throw new StoreError('Format data harus JSON.',415);const length=Number(request.headers.get('content-length'));if(length>max)throw new StoreError('Data terlalu besar.',413);const body=await request.text();if(Buffer.byteLength(body)>max)throw new StoreError('Data terlalu besar.',413);try{return JSON.parse(body)}catch{throw new StoreError('Data tidak valid.',400)}}
export function apiError(error:unknown){if(error instanceof StoreError)return Response.json({error:error.message},{status:error.status});if(error instanceof Error&&error.name==='ZodError')return Response.json({error:'Periksa isian: ada data atau tautan yang tidak valid.'},{status:400});console.error('Monetin request failed:',error instanceof Error?error.name:'Unknown');return Response.json({error:'Belum berhasil disimpan. Coba lagi.'},{status:503})}
export const clientIP=(request:Request)=>request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||(!process.env.VERCEL?request.headers.get('x-forwarded-for')?.split(',')[0]?.trim():null)||'unknown';
