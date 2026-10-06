# Booki API - Postman yoxlama bələdçisi

## 1. Serveri başladın

Terminalda:

```bash
cd /Users/itmstore/Booki-project/backend
npm run dev
```

Server hazırda `5001` portunda işləyir:

```text
http://localhost:5001
```

Əgər `.env` daxilində `PORT` başqa dəyərdirsə, aşağıdakı URL-lərdə `5001` əvəzinə həmin portu yazın.

## 2. Postman mühiti yaradın

Postman-da **Environments → Create Environment** seçin və aşağıdakı dəyişənləri əlavə edin:

| Dəyişən | İlkin dəyər | Cari dəyər |
|---|---|---|
| `baseUrl` | `http://localhost:5001/api` | `http://localhost:5001/api` |
| `token` | boş | boş |
| `adminToken` | boş | boş |
| `categoryId` | boş | boş |
| `bookId` | boş | boş |
| `orderId` | boş | boş |

Postman mühitini aktiv edin. URL-lərdə dəyişənlərdən belə istifadə olunacaq:

```text
{{baseUrl}}/books
```

`baseUrl` dəyişəni mütləq `/api` ilə bitməlidir:

```text
http://localhost:5001/api
```

Qeydiyyat üçün tam düzgün URL:

```text
http://localhost:5001/api/auth/register
```

`http://localhost:5001/auth/register` səhvdir və `Route not found` cavabı qaytarır.

## 3. İlk yoxlama

### API işləmə yoxlaması

```http
GET http://localhost:5001/ isleyir
```

Gözlənilən cavab:

```json
{
  "success": true,
  "message": "BookStore API is running"
}
```

## 4. Qeydiyyat və email təsdiqi

### Qeydiyyat

```http
POST {{baseUrl}}/auth/register
Content-Type: application/json
```

Body → **raw → JSON**:

```json
{
  "firstName": "Rashad",
  "lastName": "Farhadli",
  "email": "rashad.test@example.com",
  "password": "Password123!",
  "phone": "+994501234567"
}
```

Gözlənilən cavab:

```json
{
  "success": true,
  "message": "Registration successful. Please verify your email."
}
```

Email göndərilməsi üçün `backend/.env` daxilində `EMAIL_USER` və `EMAIL_PASS` düzgün olmalıdır.

### Email təsdiqi

Email-dəki token-i kopyalayın və bu request-i göndərin:

```http
GET {{baseUrl}}/auth/verify-email?token=EMAIL_TOKEN
```

Gözlənilən cavab:

```json
{
  "success": true,
  "message": "Email verified successfully."
}
```

### Təsdiq email-ini yenidən göndərmək

```http
POST {{baseUrl}}/auth/resend-verification
Content-Type: application/json
```

```json
{
  "email": "rashad.test@example.com"
}
```

## 5. Login və token

### İstifadəçi girişi

```http
POST {{baseUrl}}/auth/login
Content-Type: application/json
```

```json
{
  "email": "rashad.test@example.com",
  "password": "Password123!"
}
```

Cavabdakı `token` dəyərini kopyalayın və Postman mühitində `token` dəyişəninə yazın.

Protected request-lərdə **Authorization → Bearer Token** seçin və token sahəsinə yazın:

```text
{{token}}
```

### Daxil olmuş istifadəçini yoxlamaq

```http
GET {{baseUrl}}/auth/me
Authorization: Bearer {{token}}
```

## 6. Admin hazırlamaq

Kitab, kateqoriya, sifariş və istifadəçi admin endpoint-lərini yoxlamaq üçün daxil olmuş istifadəçinin MongoDB-də `role` dəyərini dəyişin:

```text
role: "admin"
```

MongoDB Compass və ya Atlas-da user sənədini açın:

```json
{
  "email": "rashad.test@example.com",
  "role": "admin"
}
```

Sonra həmin istifadəçi ilə yenidən daxil olun. Cavabdakı token-i Postman mühitində `adminToken` dəyişəninə yazın.

Admin request-lərində:

```text
Authorization: Bearer {{adminToken}}
```

## 7. Kateqoriya testləri

### Kateqoriya yaratmaq - admin

```http
POST {{baseUrl}}/categories
Authorization: Bearer {{adminToken}}
Content-Type: application/json
```

```json
{
  "name": "Fiction",
  "slug": "fiction",
  "description": "Fiction books"
}
```

Cavabdakı kateqoriya `_id` dəyərini `categoryId` dəyişəninə yazın.

### Bütün kateqoriyalar

```http
GET {{baseUrl}}/categories
```

### Bir kateqoriya

```http
GET {{baseUrl}}/categories/{{categoryId}}
```

### Kateqoriyanı dəyişmək

```http
PATCH {{baseUrl}}/categories/{{categoryId}}
Authorization: Bearer {{adminToken}}
Content-Type: application/json
```

```json
{
  "description": "Updated fiction category"
}
```

### Kateqoriyanı silmək

```http
DELETE {{baseUrl}}/categories/{{categoryId}}
Authorization: Bearer {{adminToken}}
```

## 8. Kitab testləri

### Kitab yaratmaq - admin

```http
POST {{baseUrl}}/books
Authorization: Bearer {{adminToken}}
Content-Type: application/json
```

```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "description": "A classic American novel.",
  "price": 15,
  "discountPrice": 12,
  "category": "{{categoryId}}",
  "image": "https://example.com/gatsby.jpg",
  "stock": 20,
  "isbn": "9780743273565",
  "publisher": "Scribner",
  "language": "English",
  "pages": 180,
  "year": 1925
}
```

Cavabdakı kitab `_id` dəyərini `bookId` dəyişəninə yazın.

### Bütün kitablar

```http
GET {{baseUrl}}/books
```

### Search, filter, sort və pagination

```http
GET {{baseUrl}}/books?search=gatsby&category={{categoryId}}&author=fitzgerald&minPrice=10&maxPrice=50&sort=price_asc&page=1&limit=12
```

Dəstəklənən `sort` dəyərləri:

```text
price_asc
price_desc
newest
```

### Bir kitab

```http
GET {{baseUrl}}/books/{{bookId}}
```

### Kitabı dəyişmək - admin

```http
PATCH {{baseUrl}}/books/{{bookId}}
Authorization: Bearer {{adminToken}}
Content-Type: application/json
```

```json
{
  "price": 17,
  "stock": 25
}
```

### Kitabı silmək - admin

```http
DELETE {{baseUrl}}/books/{{bookId}}
Authorization: Bearer {{adminToken}}
```

## 9. İstifadəçi testləri

### Öz profilini görmək

```http
GET {{baseUrl}}/users/me
Authorization: Bearer {{token}}
```

### Öz profilini dəyişmək

```http
PATCH {{baseUrl}}/users/me
Authorization: Bearer {{token}}
Content-Type: application/json
```

```json
{
  "firstName": "Updated",
  "phone": "+994501111111"
}
```

### Bütün istifadəçilər - admin

```http
GET {{baseUrl}}/users
Authorization: Bearer {{adminToken}}
```

## 10. Sifariş testləri

Kitabın stokunda kifayət qədər məhsul olduğuna əmin olun.

### Sifariş yaratmaq

```http
POST {{baseUrl}}/orders
Authorization: Bearer {{token}}
Content-Type: application/json
```

```json
{
  "items": [
    {
      "book": "{{bookId}}",
      "quantity": 2
    }
  ],
  "shippingAddress": "Baku, Azerbaijan",
  "phone": "+994501234567",
  "paymentMethod": "cash_on_delivery"
}
```

Cavabdakı sifariş `_id` dəyərini `orderId` dəyişəninə yazın.

### Öz sifarişlərim

```http
GET {{baseUrl}}/orders/my-orders
Authorization: Bearer {{token}}
```

### Bir sifariş

```http
GET {{baseUrl}}/orders/{{orderId}}
Authorization: Bearer {{token}}
```

### Bütün sifarişlər - admin

```http
GET {{baseUrl}}/orders
Authorization: Bearer {{adminToken}}
```

### Sifariş statusunu dəyişmək - admin

```http
PATCH {{baseUrl}}/orders/{{orderId}}/status
Authorization: Bearer {{adminToken}}
Content-Type: application/json
```

```json
{
  "status": "confirmed"
}
```

Mümkün status-lar:

```text
pending
confirmed
shipped
delivered
cancelled
```

### Sifarişi silmək - admin

```http
DELETE {{baseUrl}}/orders/{{orderId}}
Authorization: Bearer {{adminToken}}
```

## 11. Xəta yoxlamaları

| Test | Gözlənilən status |
|---|---:|
| Səhv email ilə register | `400` |
| Eyni email ilə register | `409` |
| Verify edilməmiş user ilə login | `403` |
| Token olmadan protected endpoint | `401` |
| Səhv token ilə request | `401` |
| User token-i ilə admin endpoint | `403` |
| Səhv MongoDB ObjectId | `400` |
| Mövcud olmayan book/category/order | `404` |
| Səhv order quantity | `400` |

## 12. Tez-tez rast gəlinən problemlər

- `ECONNREFUSED`: backend işləməyib. `npm run dev` başladın.
- `EADDRINUSE`: `.env` daxilində başqa port yazın, məsələn `PORT=5002`.
- `MongoDB authentication failed`: Atlas **Database Access** user password-unu yoxlayın.
- `Please verify your email`: əvvəl email verification request-i göndərin.
- `Admin access required`: MongoDB-də user `role` dəyərini `admin` edin və yenidən login olun.
- `Email service is not configured`: `.env` daxilində `EMAIL_USER` və `EMAIL_PASS` doldurun.
