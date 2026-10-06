# Booki backend

## Quraşdırma

1. `.env.example` faylını `.env` adı ilə kopyalayın. Faylın adı mütləq `.env` olmalıdır.
2. `.env` daxilində `MONGO_URI` və `JWT_SECRET` dəyərlərini yazın. Qeydiyyat email-ləri üçün `EMAIL_USER` və `EMAIL_PASS` dəyərlərini də doldurun.
3. Aşağıdakı əmrləri icra edin:

```bash
cd /Users/itmstore/Booki-project/backend
npm install
npm run dev
```

Postman ilə bütün endpoint-ləri yoxlamaq üçün [POSTMAN_GUIDE.md](./POSTMAN_GUIDE.md) faylına baxın. Email aktivasiya səhifəsi üçün ayrıca [frontend/](../frontend/) qovluğundakı React tətbiqini başladın.

## MongoDB bağlantısı

Server MongoDB-yə uğurla qoşulmadan HTTP server başlamır. `bad auth` xətası Atlas-da database user məlumatlarının səhv olduğunu bildirir. Atlas hesabına giriş məlumatları ilə **Database Access** istifadəçisinin məlumatları eyni deyil.

Atlas-da **Database Access** bölməsindən istifadəçinin password-unu yeniləyin və **Connect → Drivers** bölməsindən yeni connection string kopyalayın. Sonra `backend/.env` daxilində tam `MONGO_URI` sətrini yeniləyin.

Password daxilində `@`, `:`, `/`, `?`, `#`, `[`, `]` və ya `%` simvolları varsa, onları URL encode edin. Məsələn, `@` simvolu `%40` kimi yazılır. Həmçinin Atlas-da **Network Access** bölməsində cari IP ünvanınıza icazə verin.

## Server portu

Əsas port `5000`-dir. Bu port istifadə olunursa, `.env` daxilində başqa port yazın:

```env
PORT=5001
```

Bu halda API ünvanı belə olacaq:

```text
http://localhost:5001
```

## Authentication

Qeydiyyat üçün `POST /api/auth/register`, email təsdiqi üçün `GET /api/auth/verify-email?token=...`, giriş üçün isə `POST /api/auth/login` istifadə olunur.

Qorunan endpoint-lər üçün Postman-da **Authorization → Bearer Token** seçin və token hissəsinə JWT token-i yazın:

```http
Authorization: Bearer <JWT_TOKEN>
```

Profil emaili və ya şifrəsi dəyişdirildikdə hazırkı şifrə tələb olunur. Dəyişiklikdən sonra hesab yenidən təsdiqsiz edilir və aktivasiya emaili göndərilir; yeni link təsdiqlənənə qədər login mümkün deyil.

Ana səhifədəki **Abunə ol** forması `POST /api/subscriptions` endpoint-inə e-poçt göndərir. Abunəlik təsdiq məktubu həmin ünvana göndərilir. Admin yeni kitab əlavə etdikdə bütün abunəçilərə yeni məhsul barədə bildiriş emaili göndərilir.

İlk admin istifadəçi MongoDB-də birbaşa `role: "admin"` edilməlidir. Bundan sonra həmin istifadəçi admin endpoint-lərindən istifadə edə bilər.

## API endpoint-ləri

| Metod | Ünvan | Giriş |
| --- | --- | --- |
| GET | `/` | Açıq health check |
| POST | `/api/auth/register` | Açıq |
| POST | `/api/auth/login` | Açıq |
| GET | `/api/auth/verify-email?token=...` | Açıq |
| POST | `/api/auth/resend-verification` | Açıq |
| POST | `/api/subscriptions` | Açıq |
| GET | `/api/auth/me` | İstifadəçi |
| GET | `/api/books`, `/api/books/:id` | Açıq |
| POST/PUT/PATCH/DELETE | `/api/books[/:id]` | Admin |
| GET | `/api/categories`, `/api/categories/:id` | Açıq |
| POST/PUT/PATCH/DELETE | `/api/categories[/:id]` | Admin |
| GET/PUT/PATCH/DELETE | `/api/users/me` | İstifadəçi |
| GET | `/api/users`, `/api/users/:id` | Admin |
| POST | `/api/users/admins` | Admin |
| DELETE | `/api/users/:id` | Admin |
| POST | `/api/orders` | İstifadəçi |
| GET | `/api/orders/my-orders`, `/api/orders/:id` | İstifadəçi |
| GET | `/api/orders` | Admin |
| PUT/PATCH | `/api/orders/:id/status` | Admin |
| DELETE | `/api/orders/:id` | Admin |

Admin panelindən `/api/users/admins` endpoint-i ilə yeni admin hesabı yaratmaq mümkündür. Admin sifariş statusunu dəyişdikdə, status Azərbaycan dilində sifariş sahibinin e-poçtuna göndərilir.

## Kitab siyahısı, axtarış və filter

`GET /api/books` endpoint-i `search`, `category`, `author`, `minPrice`, `maxPrice`, `sort`, `page` və `limit` query parametrlərini dəstəkləyir.

```http
GET /api/books?search=harry&category=<categoryId>&minPrice=10&maxPrice=50&sort=price_asc&page=1&limit=12
```

`sort` dəyərləri:

```text
price_asc
price_desc
newest
```

## Error response formatı

Bütün xətalar mümkün qədər bu formatda qaytarılır:

```json
{
  "success": false,
  "message": "Xəta mesajı"
}
```

## Sifariş nümunəsi

```json
{
  "items": [{ "book": "<bookId>", "quantity": 2 }],
  "shippingAddress": "Bakı, Azərbaycan",
  "phone": "+994501234567",
  "paymentMethod": "cash_on_delivery"
}
```
