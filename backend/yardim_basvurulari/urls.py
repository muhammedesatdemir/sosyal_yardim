from django.urls import path, include  # type: ignore
from rest_framework.routers import DefaultRouter  # type: ignore
from .views import YardimTuruViewSet, SosyalYardimBasvurusuViewSet

app_name = 'yardim_basvurulari'

# Router ile ViewSet'leri otomatik URL'lere bağla
router = DefaultRouter()
router.register(r'yardim-turleri', YardimTuruViewSet, basename='yardim-turu')
router.register(r'basvurular', SosyalYardimBasvurusuViewSet, basename='basvuru')

urlpatterns = [
    path('', include(router.urls)),
]

# Oluşturulan URL'ler:
# 
# Yardım Türleri:
# GET    /api/yardim-basvurulari/yardim-turleri/           - Tüm yardım türlerini listele
# POST   /api/yardim-basvurulari/yardim-turleri/           - Yeni yardım türü oluştur (admin)
# GET    /api/yardim-basvurulari/yardim-turleri/{id}/      - Yardım türü detayı
# PUT    /api/yardim-basvurulari/yardim-turleri/{id}/      - Yardım türü güncelle (admin)
# DELETE /api/yardim-basvurulari/yardim-turleri/{id}/      - Yardım türü sil (admin)
#
# Başvurular:
# GET    /api/yardim-basvurulari/basvurular/               - Başvuruları listele
# POST   /api/yardim-basvurulari/basvurular/               - Yeni başvuru oluştur
# GET    /api/yardim-basvurulari/basvurular/{id}/          - Başvuru detayı
# PUT    /api/yardim-basvurulari/basvurular/{id}/          - Başvuru güncelle
# DELETE /api/yardim-basvurulari/basvurular/{id}/          - Başvuru sil (admin)
#
# Özel Endpoint'ler:
# POST   /api/yardim-basvurulari/basvurular/{id}/atama-yap/        - Başvuruyu personele ata
# POST   /api/yardim-basvurulari/basvurular/{id}/durum-guncelle/   - Başvuru durumunu güncelle
# GET    /api/yardim-basvurulari/basvurular/istatistikler/         - Başvuru istatistikleri
# GET    /api/yardim-basvurulari/basvurular/personel-atamalari/    - Personel atama listesi 