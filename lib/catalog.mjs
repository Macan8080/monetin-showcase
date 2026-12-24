import data from '../data/catalog.json' with { type: 'json' };
export const catalog = data;
export const getCreator = (slug) => catalog.creators.find(c=>c.slug===slug);
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('id').trim();
export function filterWorks(query='',category='') {
 const words=normalize(query).split(/\s+/).filter(Boolean);
 return catalog.works.filter(w=>(!category||w.category===category)&&words.every(word=>normalize([w.name,w.description,getCreator(w.creator)?.name,...w.tags].join(' ')).includes(word)));
}
export function formatPrice(work){return work.price===0?'Gratis':`${work.startingPrice?'Mulai ':''}Rp${new Intl.NumberFormat('id-ID').format(work.price)}`;}
