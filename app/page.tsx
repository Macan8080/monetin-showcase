import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {catalog,getCreator} from '@/lib/catalog.mjs';
import {HomeDiscovery} from '@/components/discovery';
import {WorkGrid,CreatorCard} from '@/components/cards';
import {SectionHeading} from '@/components/site';
import {VideoDemo} from '@/components/actions';
export default function Home(){return <><HomeDiscovery/><section className="container section"><SectionHeading title="Baru Dirilis" subtitle="Yang baru hadir dari meja para kreator." href="/kategori/semua" label="Jelajahi yang baru"/><WorkGrid works={catalog.works.filter(w=>w.isNew).slice(0,3)}/></section><section className="container section"><SectionHeading title="Video Demo" subtitle="Lihat bagaimana karya ini bekerja."/><div className="demo-grid">{catalog.demos.map(d=>{const w=catalog.works.find(w=>w.slug===d.work)!;return <VideoDemo key={d.work} demo={d} creator={getCreator(w.creator)!.name} art={w.gallery[0]}/>})}</div></section><section className="container section creators-section"><SectionHeading title="Kenalan dengan Kreator" subtitle="Orang-orang di balik karya yang kamu temukan." href="/kreator" label="Semua kreator"/><div className="creator-grid">{catalog.creators.map(c=><CreatorCard key={c.slug} creator={c}/>)}</div></section></>}
