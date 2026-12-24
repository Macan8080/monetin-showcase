import {scryptSync,timingSafeEqual} from 'node:crypto';
import {SignJWT,jwtVerify} from 'jose';

const key=secret=>new TextEncoder().encode(secret);
export async function signSession(username,secret,seconds=28800){
 if(!secret||secret.length<32)throw new Error('Session is not configured');
 return new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(username).setIssuer('monetin-admin').setAudience('monetin-admin').setIssuedAt().setExpirationTime(Math.floor(Date.now()/1000)+seconds).sign(key(secret));
}
export async function verifySession(token,secret){
 if(!token||!secret||secret.length<32)return null;
 try{return (await jwtVerify(token,key(secret),{algorithms:['HS256'],issuer:'monetin-admin',audience:'monetin-admin',maxTokenAge:'8h'})).payload}catch{return null}
}
export function verifyPassword(password,encoded){
 if(typeof password!=='string'||password.length>256||typeof encoded!=='string')return false;
 const [scheme,salt,hash]=encoded.split('$');
 if(scheme!=='scrypt'||!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{128}$/.test(hash))return false;
 return timingSafeEqual(scryptSync(password,salt,64),Buffer.from(hash,'hex'));
}
export function sameOrigin(origin,url,host,secure=false){try{const expected=new URL(url);if(host){if(!/^[a-z0-9.:[\]-]+$/i.test(host))return false;expected.host=host}if(secure)expected.protocol='https:';return Boolean(origin)&&new URL(origin).origin===expected.origin}catch{return false}}
export function nextWindow(current,limit,windowMs,now=Date.now()){
 const bucket=!current||current.reset<=now?{count:1,reset:now+windowMs}:{count:current.count+1,reset:current.reset};
 return {allowed:bucket.count<=limit,bucket};
}
