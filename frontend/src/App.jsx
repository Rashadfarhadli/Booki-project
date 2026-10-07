import React, { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, ArrowRight, Check, Filter, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { Formik, FormikConsumer } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import api from './api/axios';
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';
import { getBook, getBooks, getCategories } from './services/book.service';
import { createOrder, getMyOrders } from './services/order.service';
import { updateProfile } from './services/user.service';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AdminPage from './pages/AdminPage';
import ProductCard from './components/ProductCard';
import HeroIllustration from './components/HeroIllustration';
import { orderStatusLabels, translateMessage } from './utils/messages';
import ReadingBanner from './components/ReadingBanner';

const fallbackImage = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=900';
const fieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-ink focus:ring-4 focus:ring-slate-300/10';
const errorMessage = (error, fallback) => translateMessage(error.response?.data?.message, fallback);

function useFavorites() {
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('booki_favorites') || '[]'));
  const toggleFavorite = (book) => setFavorites((current) => {
    const next = current.some((item) => item._id === book._id) ? current.filter((item) => item._id !== book._id) : [...current, book];
    localStorage.setItem('booki_favorites', JSON.stringify(next)); return next;
  });
  return { favorites, toggleFavorite };
}

function SectionHeading({ eyebrow, title, link }) { return <div className="mb-8 flex items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.22em] text-ink">{eyebrow}</p><h2 className="font-display text-3xl font-bold md:text-4xl">{title}</h2></div>{link && <Link to={link} className="hidden items-center gap-2 text-sm font-bold text-ink sm:flex">Hamısına bax <ArrowRight size={16} /></Link>}</div>; }
function ProductGrid({ books, favorites, toggleFavorite }) { 
  if (!books.length) return (
    <div className="rounded-2xl bg-white p-8 text-center text-slate-500 sm:p-12">
      Bu meyarlara uyğun kitab tapılmadı.
    </div>
  ); 

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {books.map((book) => (
        <ProductCard 
          key={book._id} 
          book={book} 
          favorites={favorites} 
          toggleFavorite={toggleFavorite} 
        />
      ))}
    </div>
  ); 
}function Spinner() { return <div className="grid min-h-[35vh] place-items-center"><div className="loader" /></div>; }
function FormField({ name, label, type = 'text', placeholder, formik }) { return <label className="grid gap-2 text-sm font-semibold">{label}<input className={fieldClass} name={name} type={type} placeholder={placeholder} value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur} />{formik.touched[name] && formik.errors[name] && <span className="text-xs text-slate-700">{formik.errors[name]}</span>}</label>; }
function AffordableBooks({ books }) { const affordableBooks = [...books].sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price)).slice(0, 12); return <section className="container mt-16 pb-20 pt-4"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="eyebrow text-[#f2363d]">Sənə münasib</p><h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Büdcənə uyğun kitablar</h2></div><Link to="/products?sort=price_asc" className="hidden text-sm font-bold text-ink sm:block">Hamısına bax <ArrowRight size={16} className="ml-1 inline" /></Link></div><div className="affordable-book-scroll flex gap-4">{affordableBooks.map((book) => <Link to={`/products/${book._id}`} key={book._id} className="homepage-book-card flex min-w-[230px] gap-3 border border-[#e5e5e5] bg-white p-3 transition hover:border-black hover:shadow-md"><img src={book.image || fallbackImage} alt={book.title} className="h-28 w-20 object-cover" /><span className="min-w-0 self-center"><strong className="line-clamp-2 text-sm font-medium text-black">{book.title}</strong><small className="mt-2 block text-[#f2363d]">{(book.discountPrice ?? book.price).toFixed(2)} AZN</small></span></Link>)}</div></section>; }

const activityOptions = [
  ['music', 'Musiqi dinləmək'],
  ['travel', 'Səyahət etmək'],
  ['sport', 'İdman etmək'],
  ['art', 'Yaradıcılıq və incəsənət'],
  ['cooking', 'Yemək bişirmək'],
  ['games', 'Oyun oynamaq']
];

const activityKeywords = {
  music: ['musiqi', 'music', 'song', 'şeir', 'poeziya'],
  travel: ['səyahət', 'macəra', 'travel', 'journey', 'dünya'],
  sport: ['idman', 'sport', 'sağlam', 'fitness'],
  art: ['sənət', 'incəsənət', 'art', 'yaradıc', 'dizayn'],
  cooking: ['mətbəx', 'yemək', 'aşpaz', 'cooking', 'resept'],
  games: ['oyun', 'game', 'fantaziya', 'macəra']
};

function RecommendationSection({ books, categories }) {
  const [answers, setAnswers] = useState({ age: '', zodiac: '', activity: '' });
  const [recommendation, setRecommendation] = useState(null);
  const chooseBook = (event) => {
    event.preventDefault();
    const activityTerms = activityKeywords[answers.activity] || [];
    const ranked = books.map((book) => {
      const searchable = `${book.title || ''} ${book.author || ''} ${book.description || ''} ${book.category?.name || ''}`.toLocaleLowerCase('az-AZ');
      let score = 0;
      if (activityTerms.some((term) => searchable.includes(term))) score += 4;
      if (answers.zodiac === 'fire' && /macəra|fantaziya|detektiv|action|qəhrəman/.test(searchable)) score += 2;
      if (answers.zodiac === 'water' && /romantik|dram|poeziya|psixolog/.test(searchable)) score += 2;
      if (answers.zodiac === 'air' && /fəlsəfə|elm|tarix|mədəniyyət/.test(searchable)) score += 2;
      if (answers.zodiac === 'earth' && /biznes|inkişaf|praktik|sağlam/.test(searchable)) score += 2;
      if (answers.age === 'teen' && /gənc|fantaziya|macəra|young/.test(searchable)) score += 1;
      if (answers.age === 'adult' && /roman|biznes|psixolog|tarix/.test(searchable)) score += 1;
      return { book, score };
    }).sort((left, right) => right.score - left.score);
    setRecommendation(ranked[0]?.book || null);
  };
  return <section className="container py-20"><div className="recommendation-section grid gap-10 overflow-hidden rounded-3xl bg-[#f3f3f3] p-7 md:grid-cols-[.8fr_1.2fr] md:p-12"><div><p className="eyebrow text-[#f2363d]">Sənə özəl seçim</p><h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">Növbəti kitabını birlikdə tapaq.</h2><p className="mt-4 max-w-md text-slate-600">Bir neçə sualı cavabla, zövqünə ən uyğun kitabı sənə tövsiyə edək.</p>{recommendation && <Link to={`/products/${recommendation._id}`} className="button mt-7 inline-flex">Kitaba bax <ArrowRight size={17} /></Link>}</div><div className="rounded-2xl bg-white p-5 md:p-7"><form onSubmit={chooseBook} className="grid gap-4"><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-semibold">Yaşın<select required value={answers.age} onChange={(event) => setAnswers({ ...answers, age: event.target.value })} className="recommendation-field"><option value="">Seçin</option><option value="teen">18 yaşdan aşağı</option><option value="adult">18–35 yaş</option><option value="mature">36 yaşdan yuxarı</option></select></label><label className="grid gap-2 text-sm font-semibold">Bürcün<select required value={answers.zodiac} onChange={(event) => setAnswers({ ...answers, zodiac: event.target.value })} className="recommendation-field"><option value="">Seçin</option><option value="fire">Qoç, Şir, Oxatan</option><option value="water">Xərçəng, Əqrəb, Balıqlar</option><option value="air">Əkizlər, Tərəzi, Dolça</option><option value="earth">Buğa, Qız, Oğlaq</option></select></label></div><label className="grid gap-2 text-sm font-semibold">Sevdiyin məşğuliyyət<select required value={answers.activity} onChange={(event) => setAnswers({ ...answers, activity: event.target.value })} className="recommendation-field"><option value="">Seçin</option>{activityOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button type="submit" className="button mt-2 justify-center">Mənə kitab tövsiyə et <ArrowRight size={17} /></button></form>{recommendation && <div className="recommendation-result mt-6 flex gap-4 border-t border-slate-200 pt-5"><img src={recommendation.image || fallbackImage} alt={recommendation.title} className="h-28 w-20 object-cover" /><div><p className="eyebrow">Sənin üçün seçdik</p><h3 className="mt-1 font-display text-xl font-bold">{recommendation.title}</h3><p className="mt-1 text-sm text-slate-500">{recommendation.author}</p></div></div>}</div></div></section>;
}

function Home() {
  const [books, setBooks] = useState([]); 
  const [categories, setCategories] = useState([]); 
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => { 
    Promise.all([getBooks({ limit: 24, sort: 'newest' }), getCategories()])
      .then(([bookData, cats]) => { 
        setBooks(bookData.books || []); 
        setCategories(cats || []); 
      })
      .catch(() => toast.error('Məlumatları yükləmək mümkün olmadı.')); 
  }, []);

  return (
    <>
      <section className="hero-pattern overflow-hidden">
        <div className="container grid min-h-[380px] items-center gap-8 py-10 lg:grid-cols-[1.1fr_.9fr]">
          <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[.22em] text-[#f2363d]">Booki seçimi</p>
            <h1 className="max-w-2xl font-display text-5xl font-normal leading-[.98] tracking-tight md:text-7xl">
              Sizinlə qalan <span className="text-[#f2363d]">hekayələr.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
              Növbəti böyük macəranızı, yeni fikrinizi və ya sakit axşamınızı Booki-də tapın.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/products" className="button">Kitabları kəşf et <ArrowRight size={17} /></Link>
              <Link to="/about" className="button-outline">Booki haqqında</Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .15 }} className="hero-avatar relative mx-auto w-full max-w-md">
            <div className="hero-avatar-circle" />
            <HeroIllustration />
            <span className="hero-avatar-label">Kitab sevənlər üçün</span>
          </motion.div>
        </div>
      </section>

      {/* YENİ ƏLAVƏ EDİLƏN BANNER COMPONENTİ */}

      <section className="container py-20">
        <SectionHeading eyebrow="Redaktorun seçimi" title="İlk səhifədən maraqlı" link="/products" />
        <ProductGrid books={books.slice(0, 4)} favorites={favorites} toggleFavorite={toggleFavorite} />
      </section>
      <ReadingBanner />

      <AffordableBooks books={books} />
      <RecommendationSection books={books} categories={categories} />
    </>
  );
}

function Products() {
  const [params, setParams] = useSearchParams(); const [books, setBooks] = useState([]); const [pagination, setPagination] = useState({}); const [categories, setCategories] = useState([]); const [loading, setLoading] = useState(true); const [filtersOpen, setFiltersOpen] = useState(false); const { favorites, toggleFavorite } = useFavorites();
  const query = Object.fromEntries(params.entries()); const page = Number(query.page || 1);
  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => { setLoading(true); getBooks({ ...query, limit: 12 }).then((data) => { setBooks(data.books || []); setPagination(data.pagination || {}); }).catch(() => toast.error('Kitablar yüklənmədi.')).finally(() => setLoading(false)); }, [params.toString()]);
  const set = (key, value) => { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); next.set('page', '1'); setParams(next); };
  return <div className="container py-16"><div className="mb-12"><p className="eyebrow">Kitabxana</p><h1 className="page-title">Növbəti kitabınızı seçin.</h1></div><div className="mb-8 flex justify-end"><button type="button" className="filter-toggle" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-controls="catalog-filters"><Filter size={17} /><span>Filter və sırala</span><span className="filter-toggle-chevron">{filtersOpen ? '−' : '+'}</span></button></div>{filtersOpen && <div id="catalog-filters" className="catalog-menu mb-10 ml-auto w-full max-w-xl rounded-2xl p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><p className="text-sm font-bold">Kitabları süz və sırala</p><button type="button" className="text-sm text-slate-500 hover:text-black" onClick={() => setFiltersOpen(false)}>Bağla</button></div><div className="grid gap-3"><label className="search-field"><Search size={18} aria-hidden="true" /><input placeholder="Kitab və ya müəllif axtar..." value={query.search || ''} onChange={(e) => set('search', e.target.value)} aria-label="Kitab və ya müəllif axtarışı" />{query.search && <button type="button" onClick={() => set('search', '')} aria-label="Axtarışı təmizlə"><X size={17} /></button>}</label><div className="grid gap-3 sm:grid-cols-2"><label className="select-field"><span>Janr</span><select value={query.category || ''} onChange={(e) => set('category', e.target.value)} aria-label="Kateqoriya seçin"><option value="">Bütün kateqoriyalar</option>{categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}</select></label><label className="select-field"><span><ArrowDownUp size={14} /> Sıralama</span><select value={query.sort || 'newest'} onChange={(e) => set('sort', e.target.value)} aria-label="Kitabları sırala"><option value="newest">Ən yenilər</option><option value="price_asc">Ucuzdan bahaya</option><option value="price_desc">Bahadan ucuza</option></select></label></div></div></div>}{loading ? <Spinner /> : <><ProductGrid books={books} favorites={favorites} toggleFavorite={toggleFavorite} /><div className="mt-10 flex justify-center gap-2">{Array.from({ length: pagination.totalPages || 0 }, (_, i) => <button key={i} onClick={() => setParams(new URLSearchParams({ ...query, page: String(i + 1) }))} className={`grid h-10 w-10 place-items-center rounded-lg ${page === i + 1 ? 'bg-ink text-white' : 'bg-white'}`}>{i + 1}</button>)}</div></>}</div>;
}

function ProductDetail() {
  const { id } = useParams(); const [book, setBook] = useState(null); const [relatedBooks, setRelatedBooks] = useState([]); const [quantity, setQuantity] = useState(1); const { favorites, toggleFavorite } = useFavorites(); const { addItem } = useCart(); const { isAuthenticated } = useAuth(); const navigate = useNavigate();
  useEffect(() => { getBook(id).then(setBook).catch(() => toast.error('Kitab tapılmadı.')); }, [id]);
  useEffect(() => {
    if (!book?.category?._id) return;
    getBooks({ category: book.category._id, limit: 20 })
      .then((data) => setRelatedBooks((data.books || []).filter((item) => item._id !== book._id)))
      .catch(() => setRelatedBooks([]));
  }, [book]);
  if (!book) return <Spinner />; const price = Number(book.discountPrice ?? book.price); const add = (buy = false) => { if (!isAuthenticated) return navigate('/login'); addItem(book, quantity); toast.success('Kitab səbətə əlavə edildi.'); if (buy) navigate('/checkout'); };
  return <div className="container py-16"><div className="grid gap-12 lg:grid-cols-2"><div className="overflow-hidden rounded-3xl bg-white"><img className="aspect-[4/5] h-full w-full object-cover" src={book.image || fallbackImage} alt={book.title} /></div><div className="py-4"><p className="eyebrow">{book.category?.name || 'Kitab'}</p><h1 className="page-title">{book.title}</h1><p className="mt-3 text-lg text-slate-500">{book.author}</p><div className="mt-8 flex items-center gap-3"><strong className="text-3xl">{Number.isFinite(price) ? `${price.toFixed(2)} AZN` : '—'}</strong>{book.discountPrice !== undefined && book.discountPrice !== null && Number.isFinite(Number(book.price)) && <del className="text-slate-400">{Number(book.price).toFixed(2)} AZN</del>}</div><p className="mt-8 leading-8 text-slate-600">{book.description}</p><div className="mt-8 grid grid-cols-2 gap-4 border-y border-slate-200 py-6 text-sm"><span>ISBN <b>{book.isbn || '—'}</b></span><span>Səhifə <b>{book.pages || '—'}</b></span><span>Nəşr ili <b>{book.year || '—'}</b></span><span>Stok <b>{book.stock > 0 ? `${book.stock} ədəd` : 'Bitib'}</b></span></div><div className="mt-8 flex flex-wrap gap-3"><div className="flex items-center rounded-xl border border-slate-200"><button className="p-3" onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={16} /></button><span className="w-8 text-center">{quantity}</span><button className="p-3" onClick={() => setQuantity(Math.min(book.stock, quantity + 1))}><Plus size={16} /></button></div><button disabled={!book.stock} className="button flex-1" onClick={() => add()}>Səbətə əlavə et</button><button disabled={!book.stock} className="button-outline" onClick={() => add(true)}>İndi al</button></div></div></div>{relatedBooks.length > 0 && <section className="mt-20"><SectionHeading eyebrow="Sizə uyğun" title="Oxşar məhsullar" /><div className="horizontal-scroll flex gap-5 overflow-x-auto pb-5">{relatedBooks.map((relatedBook) => <div key={relatedBook._id} className="w-[260px] shrink-0 sm:w-[290px]"><ProductCard book={relatedBook} favorites={favorites} toggleFavorite={toggleFavorite} /></div>)}</div></section>}</div>;
}

function AuthPage({ register = false }) { const { login, register: signup } = useAuth(); const navigate = useNavigate(); const schema = register ? Yup.object({ firstName: Yup.string().required('Ad tələb olunur'), lastName: Yup.string().required('Soyad tələb olunur'), email: Yup.string().email('E-poçt düzgün deyil').required('E-poçt tələb olunur'), phone: Yup.string().required('Telefon tələb olunur'), password: Yup.string().min(8, 'Minimum 8 simvol').required('Şifrə tələb olunur'), confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Şifrələr eyni deyil').required('Təkrar şifrə tələb olunur') }) : Yup.object({ email: Yup.string().email('E-poçt düzgün deyil').required('E-poçt tələb olunur'), password: Yup.string().required('Şifrə tələb olunur') }); return <div className="container grid min-h-[75vh] items-center py-16 lg:grid-cols-2"><div className="hidden rounded-3xl bg-ink p-12 text-white lg:block"><p className="eyebrow !text-slate-300">Booki-yə qoşul</p><h1 className="mt-5 font-display text-6xl font-bold">Hekayələr sizi gözləyir.</h1><p className="mt-6 max-w-sm leading-7 text-slate-300">Sevdiyiniz kitabları yadda saxlayın və sifarişlərinizi asanlıqla idarə edin.</p></div><div className="mx-auto w-full max-w-md lg:px-10"><p className="eyebrow">{register ? 'Yeni hesab' : 'Xoş gəldiniz'}</p><h1 className="mt-2 font-display text-4xl font-bold">{register ? 'Qeydiyyat' : 'Hesabınıza daxil olun'}</h1><Formik initialValues={register ? { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' } : { email: '', password: '' }} validationSchema={schema} onSubmit={async (values, { setSubmitting }) => { try { if (register) { await signup(values); toast.success('Qeydiyyat uğurludur. e-poçtunuzu təsdiqləyin.'); navigate('/login'); } else { await login(values); toast.success('Uğurlu giriş.'); navigate('/'); } } catch (error) { toast.error(error.message); } finally { setSubmitting(false); } }}>{(formik) => <form onSubmit={formik.handleSubmit} className="mt-8 grid gap-4">{register && <div className="grid gap-4 sm:grid-cols-2"><FormField name="firstName" label="Ad" formik={formik} /><FormField name="lastName" label="Soyad" formik={formik} /></div>}<FormField name="email" label="E-poçt" type="email" formik={formik} />{register && <FormField name="phone" label="Telefon" formik={formik} />}{!register && <FormField name="password" label="Şifrə" type="password" formik={formik} />}{register && <><FormField name="password" label="Şifrə" type="password" formik={formik} /><FormField name="confirmPassword" label="Şifrəni təkrarla" type="password" formik={formik} /></>}<button disabled={formik.isSubmitting} className="button mt-3 justify-center">{formik.isSubmitting ? 'Gözləyin...' : register ? 'Hesab yarat' : 'Daxil ol'}</button><p className="text-center text-sm text-slate-500">{register ? 'Artıq hesabınız var?' : 'Hesabınız yoxdur?'} <Link className="font-bold text-ink" to={register ? '/login' : '/register'}>{register ? 'Daxil olun' : 'Qeydiyyatdan keçin'}</Link></p></form>}</Formik></div></div>; }

function VerifyEmail() { const [params] = useSearchParams(); const [state, setState] = useState('loading'); useEffect(() => { const token = params.get('token'); if (!token) return setState('error'); api.get(`/auth/verify-email?token=${encodeURIComponent(token)}`).then(() => { setState('success'); toast.success('E-poçt təsdiqləndi.'); }).catch(() => setState('error')); }, [params]); return <div className="grid min-h-[70vh] place-items-center px-5"><div className="max-w-md text-center">{state === 'loading' ? <Spinner /> : <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${state === 'success' ? 'bg-slate-100 text-slate-800' : 'bg-slate-100 text-slate-800'}`}>{state === 'success' ? <Check size={35} /> : '!'}</div>}<h1 className="mt-6 font-display text-4xl font-bold">{state === 'loading' ? 'E-poçt yoxlanılır...' : state === 'success' ? 'E-poçt təsdiqləndi!' : 'Təsdiq alınmadı'}</h1><p className="mt-3 text-slate-500">{state === 'error' ? 'Link səhvdir və ya vaxtı keçib.' : 'Hesabınızı aktivləşdirmək üçün status yoxlanılır.'}</p>{state !== 'loading' && <Link className="button mt-7" to="/login">Giriş səhifəsinə keç</Link>}</div></div>; }

function Cart() { const { items, total, updateQuantity, removeItem } = useCart(); return <div className="container py-16"><h1 className="page-title">Səbətim</h1>{!items.length ? <div className="mt-10 rounded-2xl bg-white p-12 text-center"><p className="text-slate-500">Səbətiniz boşdur.</p><Link className="button mt-6" to="/products">Kitabları kəşf et</Link></div> : <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]"><div className="grid gap-3">{items.map((item) => <div key={item._id} className="flex gap-4 rounded-2xl bg-white p-4"><img className="h-28 w-20 rounded-lg object-cover" src={item.image || fallbackImage} alt={item.title} /><div className="flex flex-1 flex-wrap items-center justify-between gap-4"><div><h3 className="font-bold">{item.title}</h3><p className="text-sm text-slate-500">{(item.discountPrice ?? item.price).toFixed(2)} AZN</p></div><div className="flex items-center gap-3"><button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="rounded-lg bg-cream p-2"><Minus size={14} /></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="rounded-lg bg-cream p-2"><Plus size={14} /></button><button onClick={() => removeItem(item._id)} className="ml-3 text-slate-600"><Trash2 size={17} /></button></div></div></div>)}</div><div className="h-fit rounded-2xl bg-white p-7"><h2 className="font-display text-2xl font-bold">Sifariş xülasəsi</h2><div className="my-6 flex justify-between border-b border-slate-200 pb-5"><span>Ümumi</span><strong>{total.toFixed(2)} AZN</strong></div><Link className="button w-full justify-center" to="/checkout">Sifarişi tamamla</Link></div></div>}</div>; }

function Checkout() { const { items, total, clear } = useCart(); const { user } = useAuth(); const navigate = useNavigate(); if (!items.length) return <Navigate to="/cart" />; return <div className="container py-16"><h1 className="page-title">Sifarişi tamamla</h1><div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]"><Formik initialValues={{ shippingAddress: '', phone: user?.phone || '', paymentMethod: 'cash_on_delivery' }} validationSchema={Yup.object({ shippingAddress: Yup.string().required('Ünvan tələb olunur'), phone: Yup.string().required('Telefon tələb olunur') })} onSubmit={async (values, { setSubmitting }) => { try { await createOrder({ ...values, items: items.map((item) => ({ book: item._id, quantity: item.quantity })) }); clear(); toast.success('Sifariş uğurla yaradıldı.'); navigate('/orders'); } catch (error) { toast.error(errorMessage(error, 'Sifariş yaratmaq mümkün olmadı.')); } finally { setSubmitting(false); } }}>{(formik) => <form onSubmit={formik.handleSubmit} className="grid gap-5 rounded-2xl bg-white p-7"><FormField name="phone" label="Telefon" formik={formik} /><label className="grid gap-2 text-sm font-semibold">Çatdırılma ünvanı<textarea className={fieldClass} rows="4" name="shippingAddress" value={formik.values.shippingAddress} onChange={formik.handleChange} onBlur={formik.handleBlur} />{formik.touched.shippingAddress && formik.errors.shippingAddress && <span className="text-xs text-slate-700">{formik.errors.shippingAddress}</span>}</label><label className="grid gap-2 text-sm font-semibold">Ödəniş üsulu<select className={fieldClass} name="paymentMethod" value={formik.values.paymentMethod} onChange={formik.handleChange}><option value="cash_on_delivery">Qapıda ödəniş</option><option value="card">Kart</option></select></label><button className="button justify-center" disabled={formik.isSubmitting}>Sifarişi yerləşdir</button></form>}</Formik><div className="h-fit rounded-2xl bg-ink p-7 text-white"><h2 className="font-display text-2xl font-bold">Yekun</h2><p className="mt-8 flex justify-between border-t border-white/20 pt-5"><span>Ümumi</span><strong>{total.toFixed(2)} AZN</strong></p></div></div></div>; }

function Orders() { const { user } = useAuth(); const [orders, setOrders] = useState(null); useEffect(() => { if (user?.role !== 'admin') getMyOrders().then(setOrders).catch(() => toast.error('Sifarişlər yüklənmədi.')); }, [user]); if (user?.role === 'admin') return <Navigate to="/admin" replace />; if (!orders) return <Spinner />; return <div className="container py-16"><h1 className="page-title">Sifarişlərim</h1><div className="mt-10 grid gap-4">{orders.map((order) => <div key={order._id} className="rounded-2xl bg-white p-6"><div className="flex flex-wrap justify-between gap-3"><b>#{order._id.slice(-8)}</b><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-ink">{orderStatusLabels[order.status] || order.status}</span></div><p className="mt-4 text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString('az-AZ')} · {order.items.length} məhsul</p><div className="mt-4 grid gap-2 border-t border-slate-200 pt-4">{order.items.map((item) => <div key={item._id || item.book?._id} className="flex justify-between gap-4 text-sm"><span className="font-semibold">{item.book?.title || 'Məhsul silinib'}</span><span className="whitespace-nowrap text-slate-500">{item.quantity} ədəd</span></div>)}</div><strong className="mt-4 block text-xl">{order.totalPrice.toFixed(2)} AZN</strong></div>)}</div></div>; }

function Profile() {
  const { user, logout } = useAuth();
  const [saved, setSaved] = useState(false);
  return <div className="container max-w-4xl py-16">
    <p className="eyebrow">Hesab mərkəzi</p>
    <h1 className="page-title">Profilim</h1>
    <div className="mt-10 grid gap-6 lg:grid-cols-[.75fr_1.25fr]">
      <aside className="rounded-3xl bg-ink p-7 text-white">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-2xl font-bold text-ink">{user.firstName?.[0]}{user.lastName?.[0]}</div>
        <h2 className="mt-6 font-display text-2xl font-bold">{user.firstName} {user.lastName}</h2>
        <p className="mt-2 break-all text-sm text-slate-400">{user.email}</p>
        <div className="mt-8 border-t border-white/10 pt-5 text-sm text-slate-300"><p>Hesab statusu</p><strong className="mt-2 block text-slate-300">{user.isVerify ? 'E-poçt təsdiqlənib' : 'E-poçt təsdiqi gözlənilir'}</strong></div>
      </aside>
      <div className="rounded-3xl bg-white p-7 shadow-sm">
        <h2 className="font-display text-2xl font-bold">Məlumatları redaktə et</h2>
        <p className="mt-2 text-sm text-slate-500">E-poçt və ya şifrəni dəyişsəniz, yeni aktivasiya emaili göndəriləcək.</p>
        <Formik initialValues={{ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '', email: user.email || '', currentPassword: '', password: '' }} validationSchema={Yup.object({ firstName: Yup.string().min(2, 'Minimum 2 simvol').required('Ad tələb olunur'), lastName: Yup.string().min(2, 'Minimum 2 simvol').required('Soyad tələb olunur'), email: Yup.string().email('E-poçt düzgün deyil').required('E-poçt tələb olunur'), currentPassword: Yup.string(), password: Yup.string().test('password', 'Yeni şifrə minimum 8 simvol olmalıdır', (value) => !value || value.length >= 8) })} onSubmit={async (values, { setSubmitting }) => {
          try {
            const payload = { firstName: values.firstName, lastName: values.lastName, phone: values.phone };
            if (values.email !== user.email) payload.email = values.email;
            if (values.password) { payload.password = values.password; payload.currentPassword = values.currentPassword; }
            if (payload.email) payload.currentPassword = values.currentPassword;
            const result = await updateProfile(payload);
            setSaved(true);
            if (result.requiresVerification) {
              logout();
              toast.success('Dəyişiklik edildi. Yeni emaili təsdiqləyin.');
            } else toast.success('Profil yeniləndi.');
          } catch (error) { toast.error(errorMessage(error, 'Profil yenilənmədi.')); } finally { setSubmitting(false); }
        }}><FormikForm saved={saved} /></Formik>
      </div>
    </div>
  </div>;
}
function FormikForm({ saved }) { return <FormikConsumer>{(formik) => <form onSubmit={formik.handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2"><FormField name="firstName" label="Ad" formik={formik} /><FormField name="lastName" label="Soyad" formik={formik} /><FormField name="phone" label="Telefon" formik={formik} /><FormField name="email" label="E-poçt" type="email" formik={formik} /><div className="sm:col-span-2 border-t border-slate-200 pt-5"><p className="mb-4 text-sm font-bold">Təhlükəsizlik</p><FormField name="currentPassword" label="Hazırkı şifrə (dəyişiklik üçün)" type="password" formik={formik} /></div><FormField name="password" label="Yeni şifrə (istəyə görə)" type="password" formik={formik} /><button disabled={formik.isSubmitting} className="button self-end sm:w-fit">{formik.isSubmitting ? 'Yadda saxlanılır...' : 'Yadda saxla'}</button>{saved && <p className="text-sm text-slate-700 sm:col-span-2">Dəyişikliklər yadda saxlanıldı.</p>}</form>}</FormikConsumer>; }

function SimplePage({ title, children }) { return <div className="container py-20"><p className="eyebrow">Booki</p><h1 className="page-title">{title}</h1><div className="mt-8 max-w-3xl text-lg leading-8 text-slate-600">{children}</div></div>; }
function About() { return <SimplePage title="Hekayələrin evidir."><p>Booki oxucularla kitablar arasında daha şəxsi bir əlaqə yaratmaq üçün qurulub. Biz inanırıq ki, yaxşı kitab yalnız oxunmur — insanın düşüncəsinə, seçimlərinə və xatirələrinə çevrilir.</p><div className="mt-12 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-white p-6"><b className="text-3xl text-ink">10K+</b><p className="mt-2 text-sm">Kitab</p></div><div className="rounded-2xl bg-white p-6"><b className="text-3xl text-ink">5K+</b><p className="mt-2 text-sm">Oxucu</p></div><div className="rounded-2xl bg-white p-6"><b className="text-3xl text-ink">20+</b><p className="mt-2 text-sm">Kateqoriya</p></div></div></SimplePage>; }
function Contact() { return <div className="container grid gap-10 py-20 lg:grid-cols-2"><div><p className="eyebrow">Əlaqə</p><h1 className="page-title">Sizinləyik.</h1><p className="mt-7 text-lg leading-8 text-slate-600">Sualınız, tövsiyəniz və ya əməkdaşlıq fikriniz varsa, bizə yazın. Komandamız ən qısa zamanda cavab verəcək.</p><div className="mt-10 grid gap-4 text-sm text-slate-600"><p><b className="text-ink">E-poçt:</b> hello@booki.az</p><p><b className="text-ink">Telefon:</b> +994 50 123 45 67</p><p><b className="text-ink">Ünvan:</b> Bakı, Azərbaycan</p><p><b className="text-ink">İş saatları:</b> B.e. - Şənbə, 09:00 - 18:00</p></div></div><Formik initialValues={{ name: '', email: '', subject: '', message: '' }} validationSchema={Yup.object({ name: Yup.string().required('Ad tələb olunur'), email: Yup.string().email('E-poçt düzgün deyil').required('E-poçt tələb olunur'), subject: Yup.string().required('Mövzu tələb olunur'), message: Yup.string().min(10, 'Mesaj ən azı 10 simvol olmalıdır').required('Mesaj tələb olunur') })} onSubmit={(values, { resetForm }) => { toast.success('Mesajınız qəbul edildi. Tezliklə sizinlə əlaqə saxlayacağıq.'); resetForm(); }}><FormikFormContact /></Formik></div>; }
function FormikFormContact() { return <FormikConsumer>{(formik) => <form onSubmit={formik.handleSubmit} className="grid gap-4 rounded-2xl bg-white p-7 shadow-sm"><FormField name="name" label="Ad" formik={formik} /><FormField name="email" label="E-poçt" type="email" formik={formik} /><FormField name="subject" label="Mövzu" formik={formik} /><label className="grid gap-2 text-sm font-semibold">Mesaj<textarea className={fieldClass} rows="5" name="message" value={formik.values.message} onChange={formik.handleChange} onBlur={formik.handleBlur} />{formik.touched.message && formik.errors.message && <span className="text-xs text-slate-700">{formik.errors.message}</span>}</label><button className="button justify-center">Mesajı göndər</button></form>}</FormikConsumer>; }
function Favorites() { const { favorites, toggleFavorite } = useFavorites(); return <div className="container py-16"><h1 className="page-title">Seçilmişlər</h1><div className="mt-10"><ProductGrid books={favorites} favorites={favorites} toggleFavorite={toggleFavorite} /></div></div>; }

export default function App() { return <Routes><Route element={<MainLayout />}><Route index element={<Home />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/products" element={<Products />} /><Route path="/products/:id" element={<ProductDetail />} /><Route path="/login" element={<AuthPage />} /><Route path="/register" element={<AuthPage register />} /><Route path="/verify-email" element={<VerifyEmail />} /><Route path="/favorites" element={<Favorites />} /><Route element={<ProtectedRoute />}><Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<Checkout />} /><Route path="/orders" element={<Orders />} /><Route path="/profile" element={<Profile />} /></Route><Route element={<AdminRoute />}><Route path="/admin" element={<AdminPage />} /></Route></Route></Routes>; }
