import Link from 'next/link';
export default function NotFound(){return <div className="container not-found"><span className="eyebrow">404 · HALAMAN TIDAK DITEMUKAN</span><h1>Sepertinya kamu <em>tersesat.</em></h1><p>Karya yang kamu cari mungkin belum ada. Masih banyak ide lain untuk ditemukan.</p><Link className="button" href="/">Kembali ke beranda</Link></div>}
