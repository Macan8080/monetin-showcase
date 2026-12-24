export function signSession(username:string,secret:string,seconds?:number):Promise<string>;
export function verifySession(token:string|undefined,secret:string|undefined):Promise<{sub?:string}|null>;
export function verifyPassword(password:unknown,encoded:string|undefined):boolean;
export function sameOrigin(origin:string|null,url:string,host?:string|null,secure?:boolean):boolean;
export function nextWindow(current:{count:number;reset:number}|undefined,limit:number,windowMs:number,now?:number):{allowed:boolean;bucket:{count:number;reset:number}};
