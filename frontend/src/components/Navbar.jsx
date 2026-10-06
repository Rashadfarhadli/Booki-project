import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, ClipboardList, Heart, LogOut, Menu, Moon, Search, ShoppingBag, Sun, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onSearch }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const { darkMode, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = [['Ana səhifə', '/'], ['Haqqımızda', '/about'], ['Kitablar', '/products'], ['Əlaqə', '/contact']];
  const signOut = () => { logout(); navigate('/'); setOpen(false); };
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-cream/90 backdrop-blur-xl">
      <div className="container flex h-20 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold text-ink"><span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-white"><BookOpen size={21} /></span>Booki</Link>
        <nav className="hidden items-center gap-7 lg:flex">{links.map(([label, path]) => <NavLink key={path} to={path} className={({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-ink' : 'text-slate-600 hover:text-ink'}`}>{label}</NavLink>)}{user?.role === 'admin' && <NavLink to="/admin" className={({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-ink' : 'text-slate-600 hover:text-ink'}`}>Admin</NavLink>}</nav>
        <div className="flex items-center gap-1">
          <button className="icon-button" onClick={onSearch} aria-label="Axtarış"><Search size={19} /></button>
          <button className="icon-button" onClick={toggleTheme} aria-label={darkMode ? 'Açıq rejim' : 'Qaranlıq rejim'} title={darkMode ? 'Açıq rejim' : 'Qaranlıq rejim'}>{darkMode ? <Sun size={19} /> : <Moon size={19} />}</button>
          <Link to="/favorites" className="icon-button hidden sm:grid" aria-label="Seçilmişlər"><Heart size={19} /></Link>
          <Link to="/cart" className="icon-button relative" aria-label="Səbət"><ShoppingBag size={19} />{count > 0 && <span className="badge">{count}</span>}</Link>
          {isAuthenticated ? <div className="hidden items-center gap-1 md:flex">{user?.role !== 'admin' && <Link to="/orders" className="icon-button" aria-label="Sifarişlərim" title="Sifarişlərim"><ClipboardList size={18} /></Link>}<Link to="/profile" className="icon-button" aria-label="Profil" title={user?.firstName || 'Profil'}><UserRound size={18} /></Link><button className="icon-button" onClick={signOut} aria-label="Çıxış" title="Çıxış"><LogOut size={18} /></button></div> : <div className="hidden gap-2 md:flex"><Link className="button-outline !px-4 !py-2 text-xs" to="/login">Giriş</Link><Link className="button !px-4 !py-2 text-xs" to="/register">Qeydiyyat</Link></div>}
          <button className="icon-button lg:hidden" onClick={() => setOpen(!open)} aria-label="Menyu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && <div className="container border-t border-slate-200 py-4 lg:hidden"><div className="grid gap-3">{links.map(([label, path]) => <Link key={path} onClick={() => setOpen(false)} to={path} className="py-2 font-semibold">{label}</Link>)}{user?.role === 'admin' && <Link onClick={() => setOpen(false)} to="/admin" className="py-2 font-semibold">Admin paneli</Link>}<Link onClick={() => setOpen(false)} to="/favorites" className="py-2 font-semibold">Seçilmişlər</Link>{isAuthenticated ? <><>{user?.role !== 'admin' && <Link onClick={() => setOpen(false)} to="/orders" className="py-2 font-semibold">Sifarişlərim</Link>}</><Link onClick={() => setOpen(false)} to="/profile" className="py-2 font-semibold">Profil</Link><button className="text-left py-2 font-semibold text-ink" onClick={signOut}>Çıxış</button></> : <><Link onClick={() => setOpen(false)} to="/login" className="py-2 font-semibold">Giriş</Link><Link onClick={() => setOpen(false)} to="/register" className="py-2 font-semibold">Qeydiyyat</Link></>}</div></div>}
    </header>
  );
}
