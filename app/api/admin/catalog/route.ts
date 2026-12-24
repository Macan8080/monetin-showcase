import {isAdmin,requireAdmin,readBody,apiError} from '@/lib/auth';
import {readStore,updateStore,StoreError,storageReady} from '@/lib/store';
import {validateCatalog} from '@/lib/validation.mjs';
export async function GET(){if(!await isAdmin())return Response.json({error:'Silakan login.'},{status:401});try{return Response.json({...await readStore(),storageReady:storageReady()},{headers:{'Cache-Control':'no-store'}})}catch(e){return apiError(e)}}
export async function PUT(request:Request){try{await requireAdmin(request);const input=await readBody(request);if(typeof input.revision!=='string')throw new StoreError('Versi data tidak valid.',400);let catalog;try{catalog=validateCatalog(input.catalog)}catch(e){throw new StoreError(e instanceof Error&&e.name!=='ZodError'?e.message:'Periksa data dan tautan pada formulir.',400)}const result=await updateStore(s=>({...s,catalog}),input.revision);return Response.json(result,{headers:{'Cache-Control':'no-store'}})}catch(e){return apiError(e)}}
