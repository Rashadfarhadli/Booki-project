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
  return (
    <article
      role="link"
      tabIndex="0"
      onClick={openDetails}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDetails(event);
        }
      }}
      className="group cursor-pointer overflow-hidden border border-[#e5e5e5] bg-white transition duration-300 hover:shadow-lg"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f1f1f1]">
        <Link to={`/products/${book._id}`}>
          <img
            src={book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700'}
            alt={book.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[8px] sm:text-[9px] font-medium uppercase tracking-wide">
          Booki seçimi
        </span>
        {discountPercent > 0 && (
          <span className="discount-badge absolute bottom-2 left-2 text-[10px] sm:text-xs">
            -{discountPercent}%
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleFavorite(book)}
          className={`favorite-button absolute right-2 top-2 grid h-7 w-7 sm:h-9 sm:w-9 place-items-center bg-white ${
            isFavorite ? 'is-active' : ''
          }`}
          aria-label={isFavorite ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}
          title={isFavorite ? 'Seçilmişlərdən çıxar' : 'Seçilmişlərə əlavə et'}
        >
          <Heart className="w-3.5 h-3.5 sm:w-[17px] sm:h-[17px]" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="p-2.5 sm:p-4">
        <p className="mb-1 sm:mb-2 text-[9px] sm:text-[10px] uppercase tracking-[.16em] text-[#888]">
          {book.category?.name || 'Kitab'}
        </p>
        <Link to={`/products/${book._id}`}>
          <h3 className="line-clamp-1 font-display text-xs sm:text-lg font-normal hover:text-[#f2363d]">
            {book.title}
          </h3>
        </Link>
        <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-[#888]">{book.author}</p>
        <div className="mt-2.5 sm:mt-4 flex items-center justify-between border-t border-[#ededed] pt-2 sm:pt-3">
          <div className="flex items-baseline gap-1">
            <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
              {Number.isFinite(price) ? `${price.toFixed(2)} AZN` : '—'}
            </span>
            {discountPercent > 0 && (
              <span className="text-[10px] sm:text-xs text-[#aaa] line-through whitespace-nowrap">
                {Number(book.price).toFixed(2)} AZN
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={add}
            className="grid h-7 w-7 sm:h-9 sm:w-9 place-items-center bg-black text-white transition hover:bg-[#f2363d] shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}