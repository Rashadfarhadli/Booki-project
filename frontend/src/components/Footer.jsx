import React, { useEffect, useState } from 'react';
import { BookOpen, Instagram, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBooks } from '../services/book.service';

export default function Footer() {
  const [affordableBooks, setAffordableBooks] = useState([]);
  useEffect(() => {
    getBooks({ limit: 12, sort: 'price_asc' }).then((data) => setAffordableBooks(data.books || [])).catch(() => {});
  }, []);
  return <footer className="mt-20 bg-ink py-12 text-white"><div className="container"><div className="mb-12"><p className="text-xs font-bold uppercase tracking-[.22em] text-[#f2363d]">Sənə münasib</p><h2 className="mt-2 font-display text-3xl font-bold">Büdcənə uyğun kitablar</h2><div className="footer-book-scroll mt-6 flex gap-4">{affordableBooks.map((book) => <Link to={`/products/${book._id}`} key={book._id} className="footer-book-card flex min-w-[210px] gap-3 bg-white/5 p-3 transition hover:bg-white/10"><img src={book.image} alt={book.title} className="h-24 w-16 object-cover" /><span className="min-w-0 self-center"><strong className="line-clamp-2 text-sm font-medium text-white">{book.title}</strong><small className="mt-2 block text-[#f2363d]">{(book.discountPrice ?? book.price).toFixed(2)} AZN</small></span></Link>)}</div></div><div className="grid gap-10 border-t border-white/10 pt-10 md:grid-cols-3"><div><Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold"><BookOpen className="text-white" />Booki</Link><p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">Sizi yeni dünyalara aparan hekayələri bir araya gətiririk.</p></div><div><h3 className="font-bold">Kəşf et</h3><div className="mt-4 grid gap-3 text-sm text-slate-400"><Link to="/products">Bütün kitablar</Link><Link to="/about">Haqqımızda</Link><Link to="/contact">Əlaqə</Link></div></div><div><h3 className="font-bold">Bizi izləyin</h3><div className="mt-4 flex gap-3 text-slate-400"><Instagram /><Twitter /></div></div></div><div className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-500">© 2026 Booki. Bütün hüquqlar qorunur.</div></div></footer>;
}
