import {notFound} from 'next/navigation';
import {catalog} from '@/lib/catalog.mjs';
import {Breadcrumb} from '@/components/site';
import {CategoryDiscovery} from '@/components/discovery';
export function generateStaticParams(){return ['semua',...catalog.categories.map(c=>c.slug)].map(slug=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:catalog.categories.find(c=>c.slug===slug)?.name||'Jelajahi karya'}}
export default async function CategoryPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const category=catalog.categories.find(c=>c.slug===slug);if(slug!=='semua'&&!category)notFound();return <div className="container interior"><Breadcrumb items={[{label:'Kategori',href:'/kategori/semua'},{label:category?.name||'Semua karya'}]}/><CategoryDiscovery category={slug}/></div>}
