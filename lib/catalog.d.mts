export interface Creator {slug:string;name:string;role:string;tagline:string;skills:string[];bio:string;bioMore:string;avatar:string;contactUrl:string|null;portfolioUrl:string|null}
export interface Work {slug:string;name:string;category:string;creator:string;price:number;description:string;art:string;featured:boolean;isNew:boolean;date:string;tags:string[];startingPrice:boolean;actionUrl:string|null;actionLabel:string;problem:string;audience:string;includes:string[];gallery:string[]}
export interface Category {slug:string;name:string;description:string}
export interface Demo {work:string;title:string;duration:string;src:string}
export const catalog:{site:{name:string;sampleData:boolean;submissionUrl:string|null};categories:Category[];creators:Creator[];works:Work[];demos:Demo[]};
export function getCreator(slug:string):Creator|undefined;
export function filterWorks(query?:string,category?:string):Work[];
export function formatPrice(work:Pick<Work,'price'> & Partial<Pick<Work,'startingPrice'>>):string;
