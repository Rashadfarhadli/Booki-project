# Booki frontend

Booki backend API ilə işləyən premium kitab mağazası frontend-i. React, Vite, Tailwind CSS, Axios, Formik/Yup, Framer Motion, Lucide və React Hot Toast istifadə edir.

## İşə salmaq

```bash
cd /Users/itmstore/Booki-project/frontend
cp .env.example .env
npm install
npm run dev
```

Frontend `http://localhost:5173` ünvanında açılır. `.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

Backend ayrıca işləməlidir:

```bash
cd /Users/itmstore/Booki-project/backend
npm run dev
```

## Səhifələr

- `/` — hero, yeni kitablar, kateqoriyalar və newsletter
- `/products` — real API-dən kitablar, axtarış, kateqoriya, qiymət və sıralama filterləri
- `/products/:id` — kitab detalları və səbətə əlavə
- `/login`, `/register` — Formik/Yup authentication
- `/verify-email?token=...` — email aktivasiya
- `/cart` — səbət və localStorage yaddaşı
- `/checkout` — qorunan sifariş forması
- `/orders` — istifadəçinin öz sifarişləri
- `/profile` — profil məlumatlarının yenilənməsi
- `/admin` — yalnız `role === "admin"` olan istifadəçilər üçün qorunan idarəetmə paneli (icmal, kitab və kateqoriya CRUD, istifadəçi silmə, sifariş statusu və silmə)
- `/favorites` — localStorage əsaslı seçilmiş kitablar
- `/about`, `/contact` — brend səhifələri

## Backend inteqrasiyası

Axios instance [src/api/axios.js](./src/api/axios.js) daxilindədir. JWT token avtomatik olaraq:

```http
Authorization: Bearer <token>
```

header-i ilə göndərilir. Token `localStorage`-da `booki_token` adı ilə saxlanılır və refresh zamanı authentication bərpa olunur.

İstifadə olunan backend endpoint-ləri:

```text
GET    /api/books
GET    /api/books/:id
GET    /api/categories
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
GET    /api/auth/verify-email
POST   /api/orders
GET    /api/orders/my-orders
PATCH  /api/users/me
POST   /api/books
PATCH  /api/books/:id
DELETE  /api/books/:id
POST   /api/categories
PATCH  /api/categories/:id
DELETE  /api/categories/:id
GET    /api/users
DELETE  /api/users/:id
GET    /api/orders
PATCH  /api/orders/:id/status
DELETE  /api/orders/:id
```

Qeydiyyat və sifariş real backend-ə request göndərir; mock data istifadə olunmur.

### Admin paneli

`/admin` səhifəsi əvvəlcə JWT ilə cari istifadəçini yoxlayır və yalnız backend-dən
qayıdan istifadəçinin `role` dəyəri `admin` olduqda məzmunu göstərir. Girişsiz
istifadəçi login səhifəsinə yönləndirilir, adi istifadəçiyə isə Azərbaycan dilində
icazəsiz giriş mesajı göstərilir. Bütün admin request-ləri eyni Axios instance
vasitəsilə JWT ilə göndərilir; backend də əlavə olaraq `protect` və `adminOnly`
middleware-ləri ilə əməliyyatları qoruyur.

Profil səhifəsində ad, soyad və telefon adi qaydada yenilənir. Email və ya şifrə dəyişdiriləndə hazırkı şifrə tələb olunur, hesab müvəqqəti təsdiqsiz edilir və yeni aktivasiya emaili göndərilir. Aktivasiya tamamlandıqdan sonra yenidən giriş edin.

## Test

Production build-i yoxlamaq üçün:

```bash
npm run build
```
