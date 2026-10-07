import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, ClipboardList, Heart, LogOut, Moon, Search, ShoppingBag, Sun, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onSearch }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const { darkMode, toggleTheme } = useTheme();
  const [pagesOpen, setPagesOpen] = useState(false);
  const navigate = useNavigate();
  const links = [['Ana səhifə', '/'], ['Haqqımızda', '/about'], ['Kitablar', '/products'], ['Əlaqə', '/contact']];
  const signOut = () => { logout(); navigate('/'); };

  return (
    <header className="site-header sticky top-0 z-40 bg-white">
      <div className="announcement-bar">Booki-də seçilmiş kitablar və rahat alış-veriş</div>
      <div className="container relative flex h-[68px] items-center justify-between gap-4">
        
        {/* Sol tərəf: Tema düyməsi və Mobildə Axtarış ikonu */}
        <div className="flex items-center gap-1">
          <button 
            className="brand-icon" 
            onClick={toggleTheme} 
            aria-label={darkMode ? 'Açıq rejim' : 'Qaranlıq rejim'} 
            title={darkMode ? 'Açıq rejim' : 'Qaranlıq rejim'}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Yalnız mobil ekranda solda görünən axtarış ikonu */}
          <button className="brand-icon md:hidden" onClick={onSearch} aria-label="Axtarış">
            <Search size={19} />
          </button>
        </div>

        {/* Mərkəz: Brend & Menyular */}
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <button 
            type="button" 
            className="flex items-center gap-1 font-display text-[27px] font-normal uppercase tracking-[.12em] text-black" 
            onClick={() => setPagesOpen((current) => !current)} 
            aria-expanded={pagesOpen} 
            aria-haspopup="menu"
          >
            Booki <ChevronDown size={15} strokeWidth={1.5} className={`mt-1 transition-transform ${pagesOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {pagesOpen && (
            <div className="nav-dropdown absolute left-1/2 top-full mt-3 flex w-max -translate-x-1/2 items-center gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]" role="menu">
              {links.map(([label, path]) => (
                <Link key={path} to={path} onClick={() => setPagesOpen(false)} className="whitespace-nowrap rounded-xl px-4 py-3 text-center text-xs uppercase tracking-[.08em] text-slate-600 transition hover:bg-slate-50 hover:text-black" role="menuitem">
                  {label}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={() => setPagesOpen(false)} className="whitespace-nowrap rounded-xl px-4 py-3 text-center text-xs uppercase tracking-[.08em] text-slate-600 transition hover:bg-slate-50 hover:text-black" role="menuitem">
                  Admin
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Sağ tərəf: İkonlar və İdarəetmə */}
        <div className="flex items-center gap-1">
          {/* Yalnız desktop-da (md və daha böyük) sağda görünən axtarış ikonu */}
          <button className="brand-icon hidden md:flex" onClick={onSearch} aria-label="Axtarış">
            <Search size={19} />
          </button>

          <Link to="/favorites" className="icon-button hidden sm:grid" aria-label="Seçilmişlər"><Heart size={19} /></Link>
          <Link to="/cart" className="icon-button relative" aria-label="Səbət">
            <ShoppingBag size={19} />
            {count > 0 && <span className="badge">{count}</span>}
          </Link>

          {/* Authentication hissəsi */}
          {isAuthenticated ? (
            <div className="flex items-center gap-1">
              {user?.role !== 'admin' && (
                <Link to="/orders" className="icon-button hidden md:grid" aria-label="Sifarişlərim" title="Sifarişlərim">
                  <ClipboardList size={18} />
                </Link>
              )}
              <Link to="/profile" className="icon-button" aria-label="Profil" title={user?.firstName || 'Profil'}>
                <UserRound size={18} />
              </Link>
              <button className="icon-button" onClick={signOut} aria-label="Çıxış" title="Çıxış">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <>
              {/* Böyük ekranlarda düymələr */}
              <div className="hidden gap-2 md:flex">
                <Link className="button-outline !px-4 !py-2 text-xs" to="/login">Giriş</Link>
                <Link className="button !px-4 !py-2 text-xs" to="/register">Qeydiyyat</Link>
              </div>
              {/* Mobil ekranlar üçün Login ikonu */}
              <Link to="/login" className="icon-button md:hidden" aria-label="Giriş" title="Giriş">
                <UserRound size={18} />
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}