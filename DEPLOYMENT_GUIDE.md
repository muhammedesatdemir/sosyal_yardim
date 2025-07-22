# 🚀 Sosyal Yardım Sistemi - Deployment Rehberi

## 📋 Gereksinimler
- GitHub hesabı
- Railway hesabı (backend için)
- Vercel hesabı (frontend için)

## 🎯 Deployment Süreci

### 1️⃣ GitHub'a Yükleme
```bash
git add .
git commit -m "Production ready"
git push origin main
```

### 2️⃣ Backend Deployment (Railway)

#### Railway Kurulumu:
1. [railway.app](https://railway.app) → Sign up with GitHub
2. "New Project" → "Deploy from GitHub repo"
3. Repository'nizi seçin
4. **Service Settings:**
   - Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt && python manage.py collectstatic --noinput`
   - Start Command: `python manage.py migrate && gunicorn sosyal_yardim_api.wsgi`

#### Environment Variables:
```env
SECRET_KEY=your-super-secret-django-key-32-chars-minimum
DEBUG=False
ALLOWED_HOSTS=your-backend-name.railway.app
FRONTEND_URL=https://your-frontend.vercel.app
```

#### PostgreSQL Database:
1. Railway dashboard → "Add Service" → "Database" → "PostgreSQL"
2. DATABASE_URL otomatik olarak environment variables'a eklenecek

### 3️⃣ Frontend Deployment (Vercel)

#### Vercel Kurulumu:
1. [vercel.com](https://vercel.com) → Sign up with GitHub
2. "New Project" → GitHub repository seçin
3. **Settings:**
   - Framework Preset: Create React App
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Install Command: `npm install`

#### Environment Variables:
```env
REACT_APP_API_URL=https://your-backend-name.railway.app
```

### 4️⃣ Domain Bağlama (İsteğe Bağlı)

#### Custom Domain için:
1. **Vercel'de:** Settings → Domains → Add domain
2. **Railway'de:** Settings → Domains → Add domain
3. DNS ayarlarınızı güncelleyin

## 🔧 Production Ayarları

### Backend Production Checklist:
- ✅ SECRET_KEY güvenli ve uzun
- ✅ DEBUG=False
- ✅ ALLOWED_HOSTS doğru domain
- ✅ PostgreSQL database
- ✅ Static files (WhiteNoise)
- ✅ CORS frontend domain'i

### Frontend Production Checklist:
- ✅ API URL environment variable
- ✅ Build optimization
- ✅ Error boundaries
- ✅ Loading states

## 🌍 Alternatif Deployment Seçenekleri

### Heroku (Backend):
```bash
# Heroku CLI kurulumu sonrası
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
git subtree push --prefix=backend heroku main
```

### Netlify (Frontend):
1. [netlify.com](https://netlify.com) → New site from Git
2. Build command: `npm run build`
3. Publish directory: `build`
4. Environment: `REACT_APP_API_URL`

## 🔍 Test Etme

Deployment sonrası test edin:
1. Frontend URL'yi açın
2. Kayıt olma/giriş yapma test edin
3. API endpoints'leri test edin
4. CORS hatası olmadığını kontrol edin

## 🐛 Yaygın Hatalar ve Çözümleri

### CORS Hatası:
- Backend ALLOWED_HOSTS kontrol edin
- Frontend URL environment variable kontrol edin

### Database Hatası:
- DATABASE_URL doğru mu?
- Migration yapıldı mı?

### Static Files Hatası:
- `python manage.py collectstatic` çalıştırıldı mı?
- WhiteNoise middleware eklendi mi?

## 📞 İletişim ve Destek

Deployment sırasında sorun yaşarsanız:
1. Railway/Vercel logs'larını kontrol edin
2. Browser developer tools console'u kontrol edin
3. GitHub Issues açabilirsiniz

---

🎉 **Tebrikler!** Projeniz artık internette yayında!

**Frontend URL:** https://your-frontend.vercel.app
**Backend API:** https://your-backend.railway.app/api
**Admin Panel:** https://your-backend.railway.app/admin 