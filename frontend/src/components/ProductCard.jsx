import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { getDiscountPercent } from '../utils/pricing';

export default function ProductCard({ book, favorites, toggleFavorite }) {
  const { items, addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const price = Number(book.discountPrice ?? book.price);
  const discountPercent = getDiscountPercent(book.price, book.discountPrice);
  const add = () => {
    if (!isAuthenticated) {
      toast.error('Davam etmək üçün daxil olun.');
      navigate('/login');
      return;
    }
    if (items.some((item) => item._id === book._id)) {
      toast.error('Bu məhsul artıq səbətdədir.');
      return;
    }
    addItem(book);
    toast.success('Kitab səbətə əlavə edildi.');
  };
  const isFavorite = favorites.some((item) => item._id === book._id);
  const openDetails = (event) => {
    if (event.target.closest('button, a')) return;
    navigate(`/products/${book._id}`);
  };
  return <article role="link" tabIndex="0" onClick={openDetails} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDetails(event); } }} className="group cursor-pointer overflow-hidden border border-[#e5e5e5] bg-white transition duration-300 hover:shadow-lg"><div className="relative aspect-[4/5] overflow-hidden bg-[#f1f1f1]"><Link to={`/products/${book._id}`}><img src={book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700'} alt={book.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></Link><span className="absolute left-2 top-2 bg-white px-2 py-1 text-[9px] font-medium uppercase tracking-wide">Booki seçimi</span>{discountPercent > 0 && <span className="discount-badge absolute bottom-2 left-2">-{discountPercent}%</span>}<button type="button" onClick={() => toggleFavorite(book)} className={`favorite-button absolute right-2 top-2 grid h-9 w-9 place-items-center bg-white ${isFavorite ? 'is-active' : ''}`} aria-label={isFavorite ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'} title={isFavorite ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}><Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} /></button></div><div className="p-4"><p className="mb-2 text-[10px] uppercase tracking-[.16em] text-[#888]">{book.category?.name || 'Kitab'}</p><Link to={`/products/${book._id}`}><h3 className="line-clamp-1 font-display text-lg font-normal hover:text-[#f2363d]">{book.title}</h3></Link><p className="mt-1 text-xs text-[#888]">{book.author}</p><div className="mt-4 flex items-center justify-between border-t border-[#ededed] pt-3"><div><span className="text-sm font-medium">{Number.isFinite(price) ? `${price.toFixed(2)} AZN` : '—'}</span>{discountPercent > 0 && <span className="ml-2 text-xs text-[#aaa] line-through">{Number(book.price).toFixed(2)} AZN</span>}</div><button type="button" onClick={add} className="grid h-9 w-9 place-items-center bg-black text-white transition hover:bg-[#f2363d]"><ShoppingBag size={16} /></button></div></div></article>;
}
