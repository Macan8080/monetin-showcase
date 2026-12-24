import {cookies} from 'next/headers';
import {checkOrigin,cookieName,apiError} from '@/lib/auth';
export async function POST(request:Request){try{checkOrigin(request);(await cookies()).set(cookieName,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:0,path:'/'});return Response.json({ok:true})}catch(e){return apiError(e)}}
