import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ book, favorites, toggleFavorite }) {
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const price = book.discountPrice ?? book.price;
  const add = () => {
    if (!isAuthenticated) {
      toast.error('Davam etmək üçün daxil olun.');
      navigate('/login');
      return;
    }
    addItem(book); toast.success('Kitab səbətə əlavə edildi.');
  };
  const isFavorite = favorites.some((item) => item._id === book._id);
  const openDetails = (event) => {
    if (event.target.closest('button, a')) return;
    navigate(`/products/${book._id}`);
  };
  return <article role="link" tabIndex="0" onClick={openDetails} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDetails(event); } }} className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"><div className="relative aspect-[4/5] overflow-hidden bg-slate-100"><Link to={`/products/${book._id}`}><img src={book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700'} alt={book.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></Link><button type="button" onClick={() => toggleFavorite(book)} className={`favorite-button absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full ${isFavorite ? 'is-active' : ''}`} aria-label={isFavorite ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'} title={isFavorite ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}><Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} /></button></div><div className="p-5"><p className="mb-2 text-xs font-bold uppercase tracking-widest text-ink">{book.category?.name || 'Kitab'}</p><Link to={`/products/${book._id}`}><h3 className="line-clamp-1 font-display text-xl font-bold hover:text-ink">{book.title}</h3></Link><p className="mt-1 text-sm text-slate-500">{book.author}</p><div className="mt-5 flex items-center justify-between"><div><span className="text-lg font-bold">{price.toFixed(2)} AZN</span>{book.discountPrice && <span className="ml-2 text-sm text-slate-400 line-through">{book.price.toFixed(2)} AZN</span>}</div><button type="button" onClick={add} className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-white transition hover:bg-ink"><ShoppingBag size={17} /></button></div></div></article>;
}
