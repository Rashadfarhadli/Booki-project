# Booki-ni Vercel-də deploy etmək

Frontend və backend iki ayrı Vercel layihəsi kimi deploy edilməlidir. Bu yanaşma
React Router route-larında yaranan 404 problemini aradan qaldırır və deploy
ayarlarını sadələşdirir.

Əgər frontend artıq açılır, amma səhifədə `Məlumatları yükləmək mümkün olmadı`
bildirişi görünürsə, frontend-in `VITE_API_URL` dəyişəni hələ `/api` və ya
lokal `http://localhost:5001/api` ünvanını göstərir. Backend ayrıca deploy
edilməli, sonra onun real Vercel URL-i frontend-in Environment Variables
bölməsinə yazılmalıdır.

Hazırkı layihə domenləri:

```text
Backend:  https://booki-project-oftz.vercel.app
Frontend: https://booki-project-ib87.vercel.app
```

Bu domenlər üçün istifadə ediləcək frontend API ünvanı:

```text
VITE_API_URL=https://booki-project-oftz.vercel.app/api
```

Backend artıq `*.vercel.app` preview domenlərini avtomatik qəbul edir. Buna
görə frontend üçün yeni Vercel preview domeni yarandıqda backend kodunda
yenidən CORS domeni əlavə etməyə ehtiyac yoxdur.

Frontend production build-i artıq avtomatik olaraq `/api` istifadə edir.
`frontend/vercel.json` həmin yolu backend domeninə proxy edir. Buna görə
browser backend domeninə birbaşa sorğu göndərmir və frontend-backend arasında
CORS problemi yaranmır.

Əgər artıq yaratdığınız `booki-project` Vercel layihəsində Root Directory
repository root (`./`) olaraq qalırsa, root `vercel.json` da işləyəcək. Bu
halda aşağıdakı dəyişiklikləri GitHub-a göndərdikdən sonra həmin deployment-i
**Redeploy** edin. Tövsiyə olunan variant isə aşağıdakı iki ayrı layihə
quruluşudur.

## Fayl strukturu

```text
Booki-project/
├── backend/
│   ├── vercel.json
│   ├── package.json
│   └── src/
│       ├── app.js
│       └── server.js
└── frontend/
    ├── vercel.json
    ├── package.json
    └── src/
```

## 1. Backend layihəsini deploy etmək

Vercel-də repository-ni import edin və **Root Directory** olaraq `backend`
qovluğunu seçin. `backend/vercel.json` avtomatik olaraq
`src/server.js` faylını Node.js Serverless Function kimi işlədəcək.

Backend layihəsinin Environment Variables bölməsinə bunları əlavə edin:

```text
MONGO_URI=...
JWT_SECRET=...
JWT_EXPIRES_IN=7d
EMAIL_USER=...
EMAIL_PASS=...
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
CLIENT_URL=https://booki-project-ib87.vercel.app
NODE_ENV=production
```

Backend deploy-dan sonra bu ünvan işləməlidir:

```text
https://BACKEND-DOMENINIZ.vercel.app/
```

`BookStore API is running` cavabını görməlisiniz.

Bu URL-də 404 görürsünüzsə, Vercel backend layihəsinin **Root Directory**
dəyərini `backend` edin və `backend/vercel.json` faylının GitHub-a push
edildiyini yoxlayın. Backend layihəsində **Redeploy** edin.

## 2. Frontend layihəsini deploy etmək

Eyni GitHub repository-sini Vercel-də ikinci dəfə import edin. Bu dəfə
**Root Directory** olaraq `frontend` qovluğunu seçin. **Framework Preset**
`Vite`, **Build Command** `npm run build`, **Output Directory** isə `dist`
olmalıdır.

Frontend layihəsinin Environment Variables bölməsinə əlavə edin:

```text
VITE_API_URL=https://booki-project-oftz.vercel.app/api
```

`/api` və `http://localhost:5001/api` dəyərlərini burada istifadə etməyin,
çünki frontend və backend ayrı
Vercel layihələridir. `/api` yalnız eyni domen altında reverse proxy
qurulduqda işləyir.

`frontend/vercel.json` React Router route-larını `index.html`-ə yönləndirir.
Buna görə `/products`, `/login`, `/favorites` kimi səhifələr refresh ediləndə
404 qaytarmamalıdır.

Frontend deploy-dan sonra `CLIENT_URL` dəyişənində yazılan domenlə eyni olmalıdır.

## 3. GitHub-a göndərmək

`backend/.env` və digər real credentials GitHub-a göndərilməməlidir. Əvvəlcə:

```bash
git add backend/vercel.json frontend/vercel.json VERCEL_DEPLOYMENT.md backend/src/app.js backend/src/server.js frontend/.env.example
git commit -m "Configure Vercel deployment"
git push
```

## 4. Environment Variables

Vercel layihəsində **Settings → Environment Variables** bölməsinə aşağıdakı dəyişənləri əlavə edin. `Production`, `Preview` və `Development` mühitlərindən lazım olanları seçin.

### Backend dəyişənləri

```text
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/bookstore?retryWrites=true&w=majority
JWT_SECRET=uzun-ve-rastgele-gizli-acar
JWT_EXPIRES_IN=7d
EMAIL_USER=your-email@example.com
EMAIL_PASS=gmail-app-password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
CLIENT_URL=https://SIZIN-FRONTEND-DOMENINIZ.vercel.app
NODE_ENV=production
```

`MONGO_URI` daxilində parolda `@`, `#`, `%`, `/` kimi simvollar varsa, onları URL-encode edin. MongoDB Atlas-da Vercel bağlantısı üçün Network Access bölməsində uyğun IP girişini də aktivləşdirin.

### Frontend dəyişəni

```text
VITE_API_URL=https://SIZIN-BACKEND-DOMENINIZ.vercel.app/api
```

Vite dəyişənləri build zamanı oxunduğuna görə dəyişən əlavə edildikdən sonra
frontend layihəsində **Redeploy** edin.

## 5. Deploy-dan sonra yoxlama

Vercel domeninizdə bu ünvanı açın:

```text
https://FRONTEND-DOMENINIZ.vercel.app/
https://FRONTEND-DOMENINIZ.vercel.app/products
https://BACKEND-DOMENINIZ.vercel.app/
```

Üçüncü ünvan `BookStore API is running` mesajını qaytarmalıdır.

Əgər `500` alırsınızsa, Vercel-də **Deployments → Functions → Logs** bölməsinə baxın. Ən çox rast gəlinən səbəblər `MONGO_URI`, `JWT_SECRET`, MongoDB Atlas Network Access və SMTP dəyişənlərinin düzgün əlavə edilməməsidir.

## Lokal işlətmək

Vercel dəyişiklikləri lokal inkişafı pozmur:

```bash
cd backend
npm run dev

cd frontend
npm run dev
```
