import {getPublicCatalog} from '@/lib/store';
import {CreatorCard} from '@/components/cards';
import {Breadcrumb} from '@/components/site';
export const metadata={title:'Para kreator'};
export default async function Creators(){const catalog=await getPublicCatalog();return <div className="container interior creators-directory"><Breadcrumb items={[{label:'Kreator'}]}/><div className="category-hero"><span className="eyebrow">ORANG DI BALIK KARYA</span><h1>Kenalan dengan <em>kreator.</em></h1><p>Beragam keahlian. Satu semangat untuk membuat sesuatu yang berguna.</p></div><div className="creator-grid">{catalog.creators.map(c=><CreatorCard key={c.slug} creator={c}/>)}</div></div>}
