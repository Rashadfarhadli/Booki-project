import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, ClipboardList, Heart, LogOut, Menu, Search, ShoppingBag, UserRound, X, CircleHelp, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ onSearch }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const navigate = useNavigate();
  const links = [['Ana səhifə', '/'], ['Haqqımızda', '/about'], ['Kitablar', '/products'], ['Əlaqə', '/contact']];
  const signOut = () => { logout(); navigate('/'); setOpen(false); };
  return (
    <header className="site-header sticky top-0 z-40 bg-white">
      <div className="announcement-bar">Booki-də seçilmiş kitablar və rahat alış-veriş</div>
      <div className="container relative flex h-[68px] items-center justify-between gap-4">
        <div className="hidden items-center gap-2 sm:flex"><button className="brand-icon" onClick={onSearch} aria-label="Axtarış"><Search size={21} /></button><Link to="/about" className="brand-icon" aria-label="Haqqımızda"><CircleHelp size={20} /></Link><Link to="/contact" className="brand-icon" aria-label="Əlaqə"><MapPin size={20} /></Link></div>
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <button type="button" className="flex items-center gap-1 font-display text-[27px] font-normal uppercase tracking-[.12em] text-black" onClick={() => setPagesOpen((current) => !current)} aria-expanded={pagesOpen} aria-haspopup="menu">
            Booki <ChevronDown size={15} strokeWidth={1.5} className={`mt-1 transition-transform ${pagesOpen ? 'rotate-180' : ''}`} />
          </button>
          {pagesOpen && <div className="absolute left-1/2 top-full mt-3 w-48 -translate-x-1/2 border border-slate-200 bg-white py-2 shadow-xl" role="menu">{links.map(([label, path]) => <Link key={path} to={path} onClick={() => setPagesOpen(false)} className="block px-5 py-3 text-center text-xs uppercase tracking-[.08em] text-slate-600 transition hover:bg-slate-50 hover:text-black" role="menuitem">{label}</Link>)}{user?.role === 'admin' && <Link to="/admin" onClick={() => setPagesOpen(false)} className="block px-5 py-3 text-center text-xs uppercase tracking-[.08em] text-slate-600 transition hover:bg-slate-50 hover:text-black" role="menuitem">Admin</Link>}</div>}
        </div>
        <div className="flex items-center gap-1">
          <button className="brand-icon sm:hidden" onClick={onSearch} aria-label="Axtarış"><Search size={19} /></button>
          <Link to="/favorites" className="icon-button hidden sm:grid" aria-label="Seçilmişlər"><Heart size={19} /></Link>
          <Link to="/cart" className="icon-button relative" aria-label="Səbət"><ShoppingBag size={19} />{count > 0 && <span className="badge">{count}</span>}</Link>
          {isAuthenticated ? <div className="hidden items-center gap-1 md:flex">{user?.role !== 'admin' && <Link to="/orders" className="icon-button" aria-label="Sifarişlərim" title="Sifarişlərim"><ClipboardList size={18} /></Link>}<Link to="/profile" className="icon-button" aria-label="Profil" title={user?.firstName || 'Profil'}><UserRound size={18} /></Link><button className="icon-button" onClick={signOut} aria-label="Çıxış" title="Çıxış"><LogOut size={18} /></button></div> : <div className="hidden gap-2 md:flex"><Link className="button-outline !px-4 !py-2 text-xs" to="/login">Giriş</Link><Link className="button !px-4 !py-2 text-xs" to="/register">Qeydiyyat</Link></div>}
          <button className="icon-button lg:hidden" onClick={() => setOpen(!open)} aria-label="Menyu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <div className="category-nav hidden border-y border-slate-100 lg:block"><div className="container flex h-11 items-center justify-center text-[11px] font-medium uppercase tracking-[.08em]"><button type="button" onClick={() => setPagesOpen((current) => !current)} className="flex items-center gap-2 text-slate-600 transition hover:text-black" aria-expanded={pagesOpen}>Səhifələr <ChevronDown size={14} className={`transition-transform ${pagesOpen ? 'rotate-180' : ''}`} /></button></div></div>
      {open && <div className="container border-t border-slate-200 py-4 lg:hidden"><div className="grid gap-3"><button type="button" onClick={() => setPagesOpen((current) => !current)} className="flex items-center justify-between py-2 text-left font-semibold">Səhifələr <ChevronDown size={17} className={`transition-transform ${pagesOpen ? 'rotate-180' : ''}`} /></button>{pagesOpen && <div className="grid gap-1 border-l border-slate-200 pl-4">{links.map(([label, path]) => <Link key={path} onClick={() => { setOpen(false); setPagesOpen(false); }} to={path} className="py-2 text-sm text-slate-600">{label}</Link>)}</div>}{user?.role === 'admin' && <Link onClick={() => setOpen(false)} to="/admin" className="py-2 font-semibold">Admin paneli</Link>}<Link onClick={() => setOpen(false)} to="/favorites" className="py-2 font-semibold">Seçilmişlər</Link>{isAuthenticated ? <><>{user?.role !== 'admin' && <Link onClick={() => setOpen(false)} to="/orders" className="py-2 font-semibold">Sifarişlərim</Link>}</><Link onClick={() => setOpen(false)} to="/profile" className="py-2 font-semibold">Profil</Link><button className="text-left py-2 font-semibold text-ink" onClick={signOut}>Çıxış</button></> : <><Link onClick={() => setOpen(false)} to="/login" className="py-2 font-semibold">Giriş</Link><Link onClick={() => setOpen(false)} to="/register" className="py-2 font-semibold">Qeydiyyat</Link></>}</div></div>}
    </header>
  );
}
