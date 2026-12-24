import type { Metadata } from 'next';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import './globals.css';
import {Header,Footer} from '@/components/site';
export const metadata:Metadata={title:{default:'Monetin Showcase — Karya pilihan. Potensi tanpa batas.',template:'%s | Monetin Showcase'},description:'Temukan produk digital, jasa, template, dan tools siap pakai dari kreator Monetin.',robots:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body><a className="skip-link" href="#main">Lewati ke konten</a><Header/><main id="main">{children}</main><Footer/></body></html>}
