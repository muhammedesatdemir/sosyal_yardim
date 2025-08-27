# 🏥 Sosyal Yardım Takip Sistemi

Modern web teknolojileri ile geliştirilmiş, sosyal yardım başvurularını yönetmek için tasarlanmış kapsamlı bir web uygulaması.

## 📚 Proje Hakkında

Bu proje, **Türkiye Cumhuriyeti Cumhurbaşkanlığı İletişim Başkanlığı Bilgi İşlem Dairesi**'nde yapılan staj sürecinde geliştirilmiştir. Proje, sosyal yardım kurumlarının başvuru süreçlerini dijitalleştirmek ve yönetim süreçlerini optimize etmek amacıyla tasarlanmıştır.

### 🎯 Staj Hedefleri
- Modern web teknolojileri ile full-stack uygulama geliştirme
- Django REST API ve React frontend entegrasyonu
- Rol tabanlı kullanıcı yönetimi ve güvenlik sistemleri
- Veritabanı tasarımı ve API geliştirme
- Deployment ve CI/CD süreçleri

## 🌟 Özellikler

### 🔐 Kullanıcı Yönetimi
- **Çoklu Rol Sistemi:** Admin, Sosyal Çalışan, Yardım Alan, Gönüllü
- **Güvenli Kimlik Doğrulama:** JWT token tabanlı sistem
- **Profil Yönetimi:** Kullanıcı bilgileri ve tercihleri

### 📋 Başvuru Sistemi
- **Yeni Başvuru Oluşturma:** Detaylı form ile başvuru
- **Başvuru Takibi:** Gerçek zamanlı durum güncellemeleri
- **Durum Yönetimi:** Beklemede, İncelemede, Onaylandı, Reddedildi
- **Personel Atama:** Uzman personel atama sistemi

### 🎨 Modern Arayüz
- **Responsive Tasarım:** Tüm cihazlarda uyumlu
- **Material-UI:** Google Material Design prensipleri
- **Kullanıcı Dostu:** Sezgisel navigasyon ve işlemler

### 🔒 Güvenlik
- **Rol Tabanlı Erişim:** Yetki seviyesine göre içerik
- **API Güvenliği:** CORS ve JWT koruması
- **Veri Validasyonu:** Giriş verilerinin doğrulanması

## 🏗️ Teknoloji Stack

### Backend
- **Framework:** Django 5.2.4
- **API:** Django REST Framework
- **Veritabanı:** PostgreSQL (Production) / SQLite (Development)
- **Kimlik Doğrulama:** JWT (JSON Web Tokens)
- **Deployment:** Railway

### Frontend
- **Framework:** React 18.2.0
- **UI Kütüphanesi:** Material-UI (MUI) 5.14.1
- **Routing:** React Router DOM 6.14.1
- **HTTP Client:** Axios 1.4.0
- **Deployment:** Vercel

### 🛠️ Staj Sürecinde Öğrenilen Teknolojiler
- **Backend:** Django ORM, REST API tasarımı, JWT authentication
- **Frontend:** React hooks, Context API, Material-UI component sistemi
- **DevOps:** Git workflow, deployment süreçleri, environment management
- **Database:** Model tasarımı, migration yönetimi, PostgreSQL

## 🚀 Kurulum

### Gereksinimler
- Python 3.8+
- Node.js 16+
- npm veya yarn
- Git

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/muhammedesatdemir/sosyal-yardim.git
cd sosyal-yardim
```

### 2. Backend Kurulumu
```bash
cd backend

# Virtual environment oluşturun
python -m venv venv

# Virtual environment'ı aktifleştirin
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Bağımlılıkları yükleyin
pip install -r requirements.txt

# Veritabanı migration'larını çalıştırın
python manage.py migrate

# Superuser oluşturun
python manage.py createsuperuser

# Sunucuyu başlatın
python manage.py runserver
```

### 3. Frontend Kurulumu
```bash
cd frontend

# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm start
```

## 🌐 Kullanım

### Giriş Yapma
1. `http://localhost:3000` adresine gidin
2. Kayıt olun veya mevcut hesabınızla giriş yapın
3. Dashboard'a yönlendirileceksiniz

### Başvuru Oluşturma
1. "Yeni Başvuru" menüsüne tıklayın
2. Gerekli bilgileri doldurun
3. Başvurunuzu gönderin

### Başvuru Takibi
1. "Başvurularım" menüsüne gidin
2. Mevcut başvurularınızı görüntüleyin
3. Durum güncellemelerini takip edin

## 👥 Kullanıcı Rolleri

### 🎯 Admin
- Tüm başvuruları yönetme
- Kullanıcı hesaplarını yönetme
- Sistem ayarlarını yapma
- Yardım türlerini ekleme/düzenleme

### 👨‍💼 Sosyal Çalışan
- Başvuruları inceleme
- Durum güncellemeleri yapma
- Personel atama
- Raporlama

### 🆘 Yardım Alan
- Yeni başvuru oluşturma
- Kendi başvurularını takip etme
- Profil bilgilerini güncelleme

### 🤝 Gönüllü
- Başvuruları görüntüleme
- Yardım süreçlerine destek olma

## 📁 Proje Yapısı

```
sosyal-yardim/
├── backend/                 # Django API
│   ├── users/              # Kullanıcı yönetimi
│   ├── yardim_basvurulari/ # Başvuru sistemi
│   └── sosyal_yardim_api/  # Ana proje
├── frontend/               # React uygulaması
│   ├── src/components/     # React bileşenleri
│   ├── src/contexts/       # Context API
│   └── src/services/       # API servisleri
├── docs/                   # Dokümantasyon
└── deployment/             # Deployment dosyaları
```

### 📋 Staj Sürecinde Geliştirilen Modüller
- **Kullanıcı Yönetimi:** Rol tabanlı yetkilendirme sistemi
- **Başvuru Sistemi:** Sosyal yardım başvuru takip modülü
- **Admin Paneli:** Django admin entegrasyonu
- **API Güvenliği:** CORS ve JWT koruma sistemleri

## 🔧 Konfigürasyon

### Environment Variables

#### Backend (.env)
```env
SECRET_KEY=your-secret-key
DEBUG=True
DATABASE_URL=your-database-url
JWT_SECRET_KEY=your-jwt-secret
ALLOWED_HOSTS=localhost,127.0.0.1
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## 🧪 Test

### Backend Testleri
```bash
cd backend
python manage.py test
```

### Frontend Testleri
```bash
cd frontend
npm test
```

## 🚀 Deployment

Detaylı deployment rehberi için [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) dosyasını inceleyin.

### Hızlı Deployment
1. Backend'i Railway'e deploy edin
2. Frontend'i Vercel'e deploy edin
3. Environment variables'ları ayarlayın

### 🎓 Staj Sürecinde Deployment Öğrenimleri
- **Cloud Platformları:** Railway (backend), Vercel (frontend)
- **Environment Management:** Production ve development ortamları
- **Database Deployment:** PostgreSQL cloud deployment
- **CI/CD:** Otomatik deployment süreçleri

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📞 İletişim

- **Proje Linki:** [https://github.com/muhammedesatdemir/sosyal-yardim](https://github.com/muhammedesatdemir/sosyal-yardim)
- **Issues:** [GitHub Issues](https://github.com/muhammedesatdemir/sosyal-yardim/issues)
- **E-posta:** demirmuhammedesat@gmail.com

## 🎓 Staj Bilgileri

- **Kurum:** Türkiye Cumhuriyeti Cumhurbaşkanlığı İletişim Başkanlığı
- **Birim:** Bilgi İşlem Dairesi
- **Proje Türü:** Staj Projesi
- **Teknoloji Alanı:** Full-Stack Web Geliştirme
- **Süre:** Staj süresi boyunca geliştirilmiştir

## 🙏 Teşekkürler

### 🏛️ Kurum ve Mentorlar
- **Türkiye Cumhuriyeti Cumhurbaşkanlığı İletişim Başkanlığı** - Staj imkanı sağladığı için
- **Bilgi İşlem Dairesi** - Teknik destek ve rehberlik için
- **Staj Mentorları** - Proje geliştirme sürecinde yardımları için

### 🛠️ Teknoloji Kütüphaneleri
- [Django](https://www.djangoproject.com/) - Backend framework
- [React](https://reactjs.org/) - Frontend library
- [Material-UI](https://mui.com/) - UI component library
- [Railway](https://railway.app/) - Backend hosting
- [Vercel](https://vercel.com/) - Frontend hosting

---

## 📝 Not

Bu proje, **Türkiye Cumhuriyeti Cumhurbaşkanlığı İletişim Başkanlığı Bilgi İşlem Dairesi**'nde yapılan staj sürecinde eğitim amaçlı geliştirilmiştir. Proje, modern web teknolojileri öğrenimi ve pratik uygulama geliştirme deneyimi kazanmak amacıyla tasarlanmıştır.

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!

