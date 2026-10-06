import React, { useState } from 'react';
import { BookOpen, Instagram, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function Footer() {
  const [email, setEmail] = useState('');
  const subscribe = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/subscriptions', { email });
      toast.success(data.message);
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Abunəlik yaratmaq mümkün olmadı.');
    }
  };
  return <footer className="mt-20 bg-ink py-12 text-white"><div className="container"><div className="grid gap-10 md:grid-cols-3"><div><Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold"><BookOpen className="text-white" />Booki</Link><p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">Sizi yeni dünyalara aparan hekayələri bir araya gətiririk.</p></div><div><h3 className="font-bold">Kəşf et</h3><div className="mt-4 grid gap-3 text-sm text-slate-400"><Link to="/products">Bütün kitablar</Link><Link to="/about">Haqqımızda</Link><Link to="/contact">Əlaqə</Link></div></div><div><h3 className="font-bold">Booki klubu</h3><p className="mt-3 text-sm leading-6 text-slate-400">Yeni kitablar və oxu tövsiyələri haqqında xəbərdar olun.</p><form onSubmit={subscribe} className="mt-4 flex max-w-sm gap-2"><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="E-poçt ünvanınız" className="min-w-0 flex-1 rounded-xl bg-white/10 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400" /><button className="subscription-button"><span>Abunə ol</span></button></form><div className="mt-4 flex gap-3 text-slate-400"><Instagram /><Twitter /></div></div></div><div className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-500">© 2026 Booki. Bütün hüquqlar qorunur.</div></div></footer>;
}
