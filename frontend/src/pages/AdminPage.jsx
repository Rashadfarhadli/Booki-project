import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Pencil, Plus, RefreshCw, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import api from '../api/axios';
import { translateMessage } from '../utils/messages';

const tabs = [
  ['dashboard', 'İcmal'], ['books', 'Kitablar'], ['categories', 'Kateqoriyalar'],
  ['users', 'İstifadəçilər'], ['orders', 'Sifarişlər']
];
const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const statusLabels = { pending: 'Gözləyir', confirmed: 'Təsdiqlənib', shipped: 'Göndərilib', delivered: 'Çatdırılıb', cancelled: 'Ləğv edilib' };
const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-black dark:border-[#3a3a3a] dark:bg-[#1f1f1f]';
const emptyBook = { title: '', author: '', description: '', price: '', discountPrice: '', stock: '', category: '', image: '', isbn: '', publisher: '', language: '', pages: '', year: '' };
const emptyCategory = { name: '', slug: '', description: '', image: '' };
const emptyAdmin = { firstName: '', lastName: '', email: '', password: '', phone: '' };

function Field({ label, ...props }) {
  return <label className="grid gap-1.5 text-sm font-semibold">{label}<input className={inputClass} {...props} /></label>;
}
function Panel({ title, children, action }) {
  return <section className="admin-panel rounded-2xl bg-white p-5 shadow-sm dark:bg-[#1f1f1f] md:p-7"><div className="mb-6 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold">{title}</h2>{action}</div>{children}</section>;
}
function ConfirmButton({ onClick, children = 'Sil', disabled = false }) {
  const confirm = async () => {
    const result = await Swal.fire({
      title: 'Əminsiniz?',
      text: 'Bu əməliyyat geri qaytarıla bilməz.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Bəli, sil',
      cancelButtonText: 'Ləğv et',
      reverseButtons: true,
      buttonsStyling: false,
      customClass: { confirmButton: 'button', cancelButton: 'button-outline' }
    });
    if (result.isConfirmed) onClick();
  };
  return <button type="button" disabled={disabled} onClick={confirm} className="icon-button !text-[#808080] hover:!text-black disabled:opacity-40" title={children}><Trash2 size={17} /></button>;
}

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bookForm, setBookForm] = useState(null);
  const [categoryForm, setCategoryForm] = useState(null);
  const [adminForm, setAdminForm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [bookResponse, categoryResponse, userResponse, orderResponse] = await Promise.all([
        api.get('/books', { params: { limit: 100 } }), api.get('/categories'), api.get('/users'), api.get('/orders')
      ]);
      setBooks(bookResponse.data.books || []);
      setCategories(categoryResponse.data.data || []);
      setUsers(userResponse.data.data || []);
      setOrders(orderResponse.data.data || []);
    } catch (error) { toast.error(error.response?.data?.message || 'Məlumatları yükləmək mümkün olmadı.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => ({
    books: books.length, categories: categories.length, users: users.length, orders: orders.length,
    revenue: orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + (order.totalPrice || 0), 0)
  }), [books, categories, users, orders]);
  const updateBookForm = (key, value) => setBookForm((form) => ({ ...form, [key]: value }));
  const updateCategoryForm = (key, value) => setCategoryForm((form) => ({ ...form, [key]: value }));
  const updateAdminForm = (key, value) => setAdminForm((form) => ({ ...form, [key]: value }));
  const categorySlug = (name) => name.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ə/g, 'e').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const saveBook = async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(Object.entries(bookForm).filter(([key, value]) => value !== '' && value !== null && !['_id', 'createdAt', 'updatedAt', 'rating', 'reviews'].includes(key)));
    if (bookForm._id && bookForm.discountPrice === '') payload.discountPrice = null;
    ['price', 'discountPrice', 'stock', 'pages', 'year'].forEach((key) => { if (payload[key] !== undefined) payload[key] = Number(payload[key]); });
    try {
      if (bookForm._id) await api.patch(`/books/${bookForm._id}`, payload);
      else await api.post('/books', payload);
      toast.success(bookForm._id ? 'Kitab yeniləndi.' : 'Kitab əlavə edildi.'); setBookForm(null); await load();
    } catch (error) { toast.error(translateMessage(error.response?.data?.message, 'Kitabı saxlamaq mümkün olmadı.')); }
  };
  const saveCategory = async (event) => {
    event.preventDefault();
    try {
      const payload = Object.fromEntries(Object.entries(categoryForm).filter(([key, value]) => value !== '' && value !== null && !['_id', 'createdAt', 'updatedAt'].includes(key)));
      if (!payload.slug) payload.slug = categorySlug(payload.name);
      if (categoryForm._id) await api.patch(`/categories/${categoryForm._id}`, payload);
      else await api.post('/categories', payload);
      toast.success(categoryForm._id ? 'Kateqoriya yeniləndi.' : 'Kateqoriya əlavə edildi.'); setCategoryForm(null); await load();
    } catch (error) { toast.error(translateMessage(error.response?.data?.message, 'Kateqoriyanı saxlamaq mümkün olmadı.')); }
  };
  const saveAdmin = async (event) => {
    event.preventDefault();
    try {
      await api.post('/users/admins', adminForm);
      toast.success('Yeni admin yaradıldı.');
      setAdminForm(null);
      await load();
    } catch (error) { toast.error(error.response?.data?.message || 'Admin yaratmaq mümkün olmadı.'); }
  };
  const remove = async (path, success, refresh = load) => {
    try { await api.delete(path); toast.success(success); await refresh(); } catch (error) { toast.error(error.response?.data?.message || 'Əməliyyat baş tutmadı.'); }
  };
  const updateOrder = async (id, status) => {
    try { await api.patch(`/orders/${id}/status`, { status }); setOrders((current) => current.map((order) => order._id === id ? { ...order, status } : order)); toast.success('Sifariş statusu yeniləndi.'); }
    catch (error) { toast.error(error.response?.data?.message || 'Status yenilənmədi.'); }
  };

  return <main className="admin-page container py-12">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Booki idarəetməsi</p><h1 className="page-title">Admin paneli</h1></div><button className="button-outline" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Yenilə</button></div>
    <div className="admin-tabs mb-8 flex gap-2 overflow-x-auto border-b border-slate-200 dark:border-[#3a3a3a]">{tabs.map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-bold ${tab === key ? 'border-black' : 'border-transparent text-[#808080]'}`}>{label}</button>)}</div>
    {tab === 'dashboard' && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Kitablar" value={stats.books} /><Stat label="Kateqoriyalar" value={stats.categories} /><Stat label="İstifadəçilər" value={stats.users} /><Stat label="Sifarişlər" value={stats.orders} /><Panel title="Ümumi gəlir"><p className="font-display text-4xl font-bold">{stats.revenue.toFixed(2)} ₼</p><p className="mt-2 text-sm text-[#808080]">Ləğv edilmiş sifarişlər hesablanmır.</p></Panel></div>}
    {tab === 'books' && <Books books={books} categories={categories} onAdd={() => setBookForm({ ...emptyBook })} onEdit={(book) => setBookForm({ ...emptyBook, ...book, category: book.category?._id || book.category || '' })} onDelete={(id) => remove(`/books/${id}`, 'Kitab silindi.')} />}
    {tab === 'categories' && <Categories categories={categories} onAdd={() => setCategoryForm({ ...emptyCategory })} onEdit={setCategoryForm} onDelete={(id) => remove(`/categories/${id}`, 'Kateqoriya silindi.')} />}
    {tab === 'users' && <Users users={users} onAdd={() => setAdminForm({ ...emptyAdmin })} onDelete={(id) => remove(`/users/${id}`, 'İstifadəçi silindi.')} />}
    {tab === 'orders' && <Orders orders={orders} onStatus={updateOrder} onDelete={(id) => remove(`/orders/${id}`, 'Sifariş silindi.')} />}
    {bookForm && <Modal title={bookForm._id ? 'Kitabı redaktə et' : 'Yeni kitab'} onClose={() => setBookForm(null)}><form onSubmit={saveBook} className="grid gap-4 sm:grid-cols-2">{[['title','Başlıq'],['author','Müəllif'],['price','Qiymət'],['discountPrice','Endirimli qiymət'],['stock','Stok'],['image','Şəkil URL'],['isbn','ISBN'],['publisher','Nəşriyyat'],['language','Dil'],['pages','Səhifə sayı'],['year','Nəşr ili']].map(([key,label]) => <Field key={key} label={label} value={bookForm[key] ?? ''} onChange={(e) => updateBookForm(key,e.target.value)} type={['price','discountPrice','stock','pages','year'].includes(key) ? 'number' : 'text'} required={['title','author','price','stock'].includes(key)} />)}<label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Kateqoriya<select className={inputClass} value={bookForm.category?._id || bookForm.category || ''} onChange={(e) => updateBookForm('category',e.target.value)} required><option value="">Seçin</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></label><label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">Təsvir<textarea className={inputClass} rows="4" value={bookForm.description ?? ''} onChange={(e) => updateBookForm('description',e.target.value)} required /></label><button className="button sm:col-span-2"><Check size={17} /> Yadda saxla</button></form></Modal>}
    {categoryForm && <Modal title={categoryForm._id ? 'Kateqoriyanı redaktə et' : 'Yeni kateqoriya'} onClose={() => setCategoryForm(null)}><form onSubmit={saveCategory} className="grid gap-4"><Field label="Ad" value={categoryForm.name} onChange={(e) => updateCategoryForm('name',e.target.value)} required /><Field label="Slug (ixtiyari)" value={categoryForm.slug} onChange={(e) => updateCategoryForm('slug',e.target.value)} /><Field label="Şəkil URL" value={categoryForm.image} onChange={(e) => updateCategoryForm('image',e.target.value)} /><label className="grid gap-1.5 text-sm font-semibold">Təsvir<textarea className={inputClass} rows="4" value={categoryForm.description} onChange={(e) => updateCategoryForm('description',e.target.value)} /></label><button className="button"><Check size={17} /> Yadda saxla</button></form></Modal>}
    {adminForm && <Modal title="Yeni admin yarat" onClose={() => setAdminForm(null)}><form onSubmit={saveAdmin} className="grid gap-4 sm:grid-cols-2"><Field label="Ad" value={adminForm.firstName} onChange={(e) => updateAdminForm('firstName', e.target.value)} required /><Field label="Soyad" value={adminForm.lastName} onChange={(e) => updateAdminForm('lastName', e.target.value)} required /><Field label="E-poçt" type="email" value={adminForm.email} onChange={(e) => updateAdminForm('email', e.target.value)} required /><Field label="Telefon" value={adminForm.phone} onChange={(e) => updateAdminForm('phone', e.target.value)} required /><Field label="Şifrə" type="password" minLength="8" value={adminForm.password} onChange={(e) => updateAdminForm('password', e.target.value)} required /><button className="button sm:col-span-2"><Check size={17} /> Admin yarat</button></form></Modal>}
  </main>;
}

function Stat({ label, value }) { return <div className="admin-stat rounded-2xl bg-white p-6 shadow-sm dark:bg-[#1f1f1f]"><p className="text-sm text-[#808080]">{label}</p><p className="mt-2 font-display text-4xl font-bold">{value}</p></div>; }
function Books({ books, categories, onAdd, onEdit, onDelete }) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLocaleLowerCase('az-AZ');
  const filteredBooks = books.filter((book) => [book.title, book.author, book.category?.name].some((value) => value?.toLocaleLowerCase('az-AZ').includes(normalizedQuery)));
  return <Panel title="Kitablar" action={<button className="button" onClick={onAdd}><Plus size={16} /> Əlavə et</button>}><label className="mb-5 flex items-center gap-2 border-b border-slate-300 px-1 py-2 text-[#808080] focus-within:border-black dark:border-[#3a3a3a] dark:focus-within:border-white"><Search size={17} /><input className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm outline-none focus:ring-0" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kitab və ya müəllif axtar..." aria-label="Kitab axtarışı" /></label><div className="overflow-x-auto"><table className="w-full min-w-[750px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-[#808080] dark:border-[#3a3a3a]"><th className="p-3">Kitab</th><th className="p-3">Kateqoriya</th><th className="p-3">Qiymət</th><th className="p-3">Endirimli qiymət</th><th className="p-3">Stok</th><th className="p-3 text-right">Əməliyyat</th></tr></thead><tbody>{filteredBooks.map((book) => <tr key={book._id} className="border-b border-slate-100 dark:border-[#3a3a3a]"><td className="p-3 font-semibold">{book.title}<span className="block text-xs font-normal text-[#808080]">{book.author}</span></td><td className="p-3">{book.category?.name || '—'}</td><td className="p-3">{book.price} ₼</td><td className="p-3">{book.discountPrice ?? '—'}{book.discountPrice !== undefined && book.discountPrice !== null ? ' ₼' : ''}</td><td className="p-3">{book.stock}</td><td className="p-3"><div className="flex justify-end"><button className="icon-button" onClick={() => onEdit({ ...book, category: book.category?._id || book.category })}><Pencil size={16} /></button><ConfirmButton onClick={() => onDelete(book._id)} /></div></td></tr>)}</tbody></table>{!filteredBooks.length && <Empty text={query ? 'Axtarışa uyğun kitab tapılmadı.' : 'Kitab yoxdur.'} />}</div></Panel>;
}
function Categories({ categories, onAdd, onEdit, onDelete }) { return <Panel title="Kateqoriyalar" action={<button className="button" onClick={onAdd}><Plus size={16} /> Əlavə et</button>}><div className="grid gap-3 md:grid-cols-2">{categories.map((category) => <div key={category._id} className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-[#3a3a3a]"><div><p className="font-semibold">{category.name}</p><p className="text-xs text-[#808080]">{category.slug}</p></div><div className="flex"><button className="icon-button" onClick={() => onEdit(category)}><Pencil size={16} /></button><ConfirmButton onClick={() => onDelete(category._id)} /></div></div>)}</div>{!categories.length && <Empty text="Kateqoriya yoxdur." />}</Panel>; }
function Users({ users, onAdd, onDelete }) { return <Panel title="İstifadəçilər" action={<button className="button" onClick={onAdd}><Plus size={16} /> Yeni admin</button>}><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-[#808080] dark:border-[#3a3a3a]"><th className="p-3">Ad</th><th className="p-3">E-poçt</th><th className="p-3">Rol</th><th className="p-3">Təsdiq</th><th className="p-3 text-right">Əməliyyat</th></tr></thead><tbody>{users.map((user) => <tr key={user._id} className="border-b border-slate-100 dark:border-[#3a3a3a]"><td className="p-3 font-semibold">{user.firstName} {user.lastName}</td><td className="p-3">{user.email}</td><td className="p-3">{user.role === 'admin' ? 'Admin' : 'İstifadəçi'}</td><td className="p-3">{user.isVerify ? 'Bəli' : 'Xeyr'}</td><td className="p-3 text-right"><ConfirmButton onClick={() => onDelete(user._id)} /></td></tr>)}</tbody></table>{!users.length && <Empty text="İstifadəçi yoxdur." />}</div></Panel>; }
function Orders({ orders, onStatus, onDelete }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState({});
  const normalizedQuery = query.trim().toLocaleLowerCase('az-AZ');
  const filteredOrders = orders.filter((order) => {
    const products = order.items?.map((item) => item.book?.title).filter(Boolean).join(' ') || '';
    const searchable = [
      order._id,
      order.user?.firstName,
      order.user?.lastName,
      `${order.user?.firstName || ''} ${order.user?.lastName || ''}`,
      products
    ].join(' ').toLocaleLowerCase('az-AZ');
    return searchable.includes(normalizedQuery);
  });
  return <Panel title="Sifarişlər"><label className="mb-5 flex items-center gap-2 border-b border-slate-300 px-1 py-2 text-[#808080] focus-within:border-black dark:border-[#3a3a3a] dark:focus-within:border-white"><Search size={17} /><input className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm outline-none focus:ring-0" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ID, məhsul və ya müştəri adı ilə axtar..." aria-label="Sifariş axtarışı" /></label><div className="grid gap-4">{filteredOrders.map((order) => { const items = order.items || []; const hasMultipleItems = items.length > 1; const isExpanded = expanded[order._id]; return <div key={order._id} className="rounded-xl border border-slate-200 p-4 dark:border-[#3a3a3a]"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold">#{order._id.slice(-8).toUpperCase()} · {order.user?.firstName} {order.user?.lastName}</p><p className="mt-1 text-sm text-[#808080]">{order.user?.email} · {order.phone || order.user?.phone || 'Telefon qeyd edilməyib'} · {new Date(order.createdAt).toLocaleDateString('az-AZ')}</p></div><div className="flex items-center gap-2"><select className={inputClass} value={order.status} onChange={(e) => onStatus(order._id, e.target.value)}>{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select><ConfirmButton onClick={() => onDelete(order._id)} /></div></div><div className="mt-3 flex flex-wrap items-center gap-3 text-sm"><span>{items.length} məhsul</span>{items[0]?.book?.title && <span className="font-semibold">{items[0].book.title}{hasMultipleItems && !isExpanded ? ` və ${items.length - 1} məhsul`   : ''}</span>}{items[0]?.quantity && <span className="font-semibold">× {items[0].quantity}</span>}{hasMultipleItems && <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4" onClick={() => setExpanded((current) => ({ ...current, [order._id]: !isExpanded }))}>{isExpanded ? 'Gizlət' : 'Hamısını göstər'}<ChevronDown size={15} className={`transition ${isExpanded ? 'rotate-180' : ''}`} /></button>}<span className="text-[#808080]">•</span><strong>{order.totalPrice?.toFixed(2)} ₼</strong><span className="text-[#808080]">•</span><span className="truncate">{order.shippingAddress}</span></div>{hasMultipleItems && isExpanded && <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3 text-sm dark:border-[#3a3a3a]">{items.map((item) => <div key={item._id || item.book?._id} className="flex items-center justify-between gap-3"><span>{item.book?.title || 'Məhsul silinib'} × {item.quantity}</span><span className="whitespace-nowrap text-[#808080]">{item.quantity} × {item.price?.toFixed(2)} ₼</span></div>)}</div>}</div>; })}{!filteredOrders.length && <Empty text={query ? 'Axtarışa uyğun sifariş tapılmadı.' : 'Sifariş yoxdur.'} />}</div></Panel>;
}
function Empty({ text }) { return <p className="p-8 text-center text-sm text-[#808080]">{text}</p>; }
function Modal({ title, children, onClose }) { return <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"><div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 dark:bg-[#1f1f1f]"><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-bold">{title}</h2><button className="icon-button" onClick={onClose}><X size={20} /></button></div>{children}</div></div>; }
