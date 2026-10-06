# Booki-ni Vercel-də deploy etmək

Layihə bir Vercel layihəsi kimi deploy edilir:

- `frontend/` Vite tətbiqi olaraq `frontend/dist` qovluğuna build olunur.
- `backend/src/server.js` Vercel Node.js Serverless Function kimi işləyir.
- Frontend-in `/api/*` sorğuları backend-ə yönləndirilir.

## Fayl strukturu

```text
Booki-project/
├── vercel.json
├── backend/
│   ├── package.json
│   └── src/
│       ├── app.js
│       └── server.js
└── frontend/
    ├── package.json
    └── src/
```

## 1. GitHub-a göndərmək

`backend/.env` və digər real credentials GitHub-a göndərilməməlidir. Əvvəlcə:

```bash
git add vercel.json VERCEL_DEPLOYMENT.md backend/src/app.js backend/src/server.js frontend/.env.example
git commit -m "Configure Vercel deployment"
git push
```

## 2. Vercel-də layihə yaratmaq

1. Vercel-də **Add New Project** seçin.
2. GitHub-dan `Booki-project` repository-sini seçin.
3. **Root Directory** olaraq repository root-unu (`./`) saxlayın.
4. `vercel.json` avtomatik olaraq frontend build və `/api` routing konfiqurasiyasını tətbiq edəcək.
5. **Deploy** düyməsinə klikləyin.

## 3. Environment Variables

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

Frontend və backend eyni Vercel domenində işlədiyi üçün:

```text
VITE_API_URL=/api
```

Vite dəyişənləri build zamanı oxunduğuna görə bu dəyişəni əlavə etdikdən sonra yeni deployment başladın.

Əgər backend ayrıca Vercel domeninə deploy edilərsə, frontend-də bunun əvəzinə tam API ünvanını yazın:

```text
VITE_API_URL=https://SIZIN-BACKEND-DOMENINIZ.vercel.app/api
```

Bu halda backend-də `CLIENT_URL` frontend-in tam domeni olmalıdır.

## 4. Deploy-dan sonra yoxlama

Vercel domeninizdə bu ünvanı açın:

```text
https://SIZIN-DOMENINIZ.vercel.app/
https://SIZIN-DOMENINIZ.vercel.app/api
```

İkinci ünvan `BookStore API is running` mesajını qaytarmalıdır.

Əgər `500` alırsınızsa, Vercel-də **Deployments → Functions → Logs** bölməsinə baxın. Ən çox rast gəlinən səbəblər `MONGO_URI`, `JWT_SECRET`, MongoDB Atlas Network Access və SMTP dəyişənlərinin düzgün əlavə edilməməsidir.

## Lokal işlətmək

Vercel dəyişiklikləri lokal inkişafı pozmur:

```bash
cd backend
npm run dev

cd frontend
npm run dev
```
