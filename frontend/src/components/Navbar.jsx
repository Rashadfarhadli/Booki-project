import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ClipboardList, Heart, LogOut, Menu, Search, ShoppingBag, UserRound, X, CircleHelp, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ onSearch }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = [['Ana səhifə', '/'], ['Haqqımızda', '/about'], ['Kitablar', '/products'], ['Əlaqə', '/contact']];
  const signOut = () => { logout(); navigate('/'); setOpen(false); };
  return (
    <header className="site-header sticky top-0 z-40 bg-white">
      <div className="announcement-bar">Booki-də seçilmiş kitablar və rahat alış-veriş</div>
      <div className="container relative flex h-[68px] items-center justify-between gap-4">
        <div className="hidden items-center gap-2 sm:flex"><button className="brand-icon" onClick={onSearch} aria-label="Axtarış"><Search size={21} /></button><Link to="/about" className="brand-icon" aria-label="Haqqımızda"><CircleHelp size={20} /></Link><Link to="/contact" className="brand-icon" aria-label="Əlaqə"><MapPin size={20} /></Link></div>
        <Link to="/" className="absolute left-1/2 -translate-x-1/2 font-display text-[27px] font-normal uppercase tracking-[.12em] text-black">Booki</Link>
        <div className="flex items-center gap-1">
          <button className="brand-icon sm:hidden" onClick={onSearch} aria-label="Axtarış"><Search size={19} /></button>
          <Link to="/favorites" className="icon-button hidden sm:grid" aria-label="Seçilmişlər"><Heart size={19} /></Link>
          <Link to="/cart" className="icon-button relative" aria-label="Səbət"><ShoppingBag size={19} />{count > 0 && <span className="badge">{count}</span>}</Link>
          {isAuthenticated ? <div className="hidden items-center gap-1 md:flex">{user?.role !== 'admin' && <Link to="/orders" className="icon-button" aria-label="Sifarişlərim" title="Sifarişlərim"><ClipboardList size={18} /></Link>}<Link to="/profile" className="icon-button" aria-label="Profil" title={user?.firstName || 'Profil'}><UserRound size={18} /></Link><button className="icon-button" onClick={signOut} aria-label="Çıxış" title="Çıxış"><LogOut size={18} /></button></div> : <div className="hidden gap-2 md:flex"><Link className="button-outline !px-4 !py-2 text-xs" to="/login">Giriş</Link><Link className="button !px-4 !py-2 text-xs" to="/register">Qeydiyyat</Link></div>}
          <button className="icon-button lg:hidden" onClick={() => setOpen(!open)} aria-label="Menyu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <div className="category-nav hidden border-y border-slate-100 lg:block"><div className="container flex h-11 items-center justify-center gap-9 text-[11px] font-medium uppercase tracking-[.08em]">{links.map(([label, path]) => <NavLink key={path} to={path} className={({ isActive }) => `transition ${isActive ? 'text-black' : 'text-slate-500 hover:text-black'}`}>{label}</NavLink>)}{user?.role === 'admin' && <NavLink to="/admin" className="text-slate-500 hover:text-black">Admin</NavLink>}</div></div>
      {open && <div className="container border-t border-slate-200 py-4 lg:hidden"><div className="grid gap-3">{links.map(([label, path]) => <Link key={path} onClick={() => setOpen(false)} to={path} className="py-2 font-semibold">{label}</Link>)}{user?.role === 'admin' && <Link onClick={() => setOpen(false)} to="/admin" className="py-2 font-semibold">Admin paneli</Link>}<Link onClick={() => setOpen(false)} to="/favorites" className="py-2 font-semibold">Seçilmişlər</Link>{isAuthenticated ? <><>{user?.role !== 'admin' && <Link onClick={() => setOpen(false)} to="/orders" className="py-2 font-semibold">Sifarişlərim</Link>}</><Link onClick={() => setOpen(false)} to="/profile" className="py-2 font-semibold">Profil</Link><button className="text-left py-2 font-semibold text-ink" onClick={signOut}>Çıxış</button></> : <><Link onClick={() => setOpen(false)} to="/login" className="py-2 font-semibold">Giriş</Link><Link onClick={() => setOpen(false)} to="/register" className="py-2 font-semibold">Qeydiyyat</Link></>}</div></div>}
    </header>
  );
}
