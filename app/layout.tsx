import type { Metadata } from 'next';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import './globals.css';
import './desktop.css';
import './admin.css';
import {CatalogProvider} from '@/components/catalog-provider';
import {MonitorExperience} from '@/components/monitor';
import {getPublicCatalog} from '@/lib/store';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:{default:'Monetin Showcase — Temukan karya, temukan kemungkinan.',template:'%s | Monetin Showcase'},description:'Temukan produk digital, jasa, template, dan tools siap pakai dari kreator Monetin.',robots:{index:true,follow:true}};
export default async function RootLayout({children}:{children:React.ReactNode}){const data=await getPublicCatalog();return <html lang="id"><body><a className="skip-link" href="#main">Lewati ke konten</a><CatalogProvider data={data}><MonitorExperience>{children}</MonitorExperience></CatalogProvider></body></html>}
