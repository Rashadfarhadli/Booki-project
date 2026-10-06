import React, { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('booki_cart') || '[]'));
  const persist = (next) => {
    setItems(next);
    localStorage.setItem('booki_cart', JSON.stringify(next));
  };
  const value = useMemo(() => ({
    items,
    addItem(book, quantity = 1) {
      const existing = items.find((item) => item._id === book._id);
      persist(existing
        ? items.map((item) => item._id === book._id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...items, { ...book, quantity }]);
    },
    removeItem(id) { persist(items.filter((item) => item._id !== id)); },
    updateQuantity(id, quantity) {
      if (quantity < 1) return;
      persist(items.map((item) => item._id === id ? { ...item, quantity } : item));
    },
    clear() { persist([]); },
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + (item.discountPrice ?? item.price) * item.quantity, 0)
  }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
