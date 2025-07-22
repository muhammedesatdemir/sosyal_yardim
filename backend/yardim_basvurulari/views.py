from rest_framework import viewsets, status, filters  # type: ignore
from rest_framework.decorators import action  # type: ignore
from rest_framework.response import Response  # type: ignore
# django-filter paket eksik olduğu için geçici olarak kaldırıldı
from django.db.models import Q  # type: ignore

from .models import YardimTuru, SosyalYardimBasvurusu
from .serializers import (
    YardimTuruSerializer,
    YardimTuruCreateUpdateSerializer,
    SosyalYardimBasvurusuListSerializer,
    SosyalYardimBasvurusuDetailSerializer,
    SosyalYardimBasvurusuCreateSerializer,
    SosyalYardimBasvurusuUpdateSerializer
)
from .permissions import (
    IsOwnerOrAdminOrSocialWorker,
    IsAdminOrSocialWorker,
    IsOwnerForCreate,
    CanUpdateBasvuru,
    IsAdmin
)


class YardimTuruViewSet(viewsets.ModelViewSet):
    """
    Yardım türleri CRUD işlemleri
    """
    queryset = YardimTuru.objects.all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['ad', 'aciklama']
    ordering_fields = ['ad', 'created_at']
    ordering = ['ad']
    
    def get_serializer_class(self):
        """
        Action'a göre serializer seçimi
        """
        if self.action in ['create', 'update', 'partial_update']:
            return YardimTuruCreateUpdateSerializer
        return YardimTuruSerializer
    
    def get_permissions(self):
        """
        Action'a göre permission seçimi
        """
        if self.action in ['list', 'retrieve']:
            # Listeleme ve detay görüntüleme herkes yapabilir
            permission_classes = [IsOwnerForCreate]
        else:
            # Oluşturma, güncelleme, silme sadece admin
            permission_classes = [IsAdmin]
        
        return [permission() for permission in permission_classes]
    
    def get_queryset(self):
        """
        Sadece aktif yardım türlerini döndür
        """
        if self.action in ['list', 'retrieve']:
            return self.queryset.filter(aktif=True)
        return self.queryset


class SosyalYardimBasvurusuViewSet(viewsets.ModelViewSet):
    """
    Sosyal yardım başvuruları CRUD işlemleri
    """
    queryset = SosyalYardimBasvurusu.objects.select_related(
        'basvuru_sahibi', 'yardim_turu', 'atanan_personel'
    ).all()
    
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = [
        'basvuru_sahibi__first_name', 
        'basvuru_sahibi__last_name',
        'basvuru_sahibi__email',
        'yardim_turu__ad',
        'aciklama'
    ]
    ordering_fields = ['basvuru_tarihi', 'karar_tarihi', 'updated_at']
    ordering = ['-basvuru_tarihi']
    
    def get_serializer_class(self):
        """
        Action'a göre serializer seçimi
        """
        if self.action == 'create':
            return SosyalYardimBasvurusuCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return SosyalYardimBasvurusuUpdateSerializer
        elif self.action in ['retrieve', 'durum_guncelle', 'atama_yap']:
            return SosyalYardimBasvurusuDetailSerializer
        else:  # list
            return SosyalYardimBasvurusuListSerializer
    
    def get_permissions(self):
        """
        Action'a göre permission seçimi
        """
        if self.action == 'create':
            permission_classes = [IsOwnerForCreate]
        elif self.action in ['update', 'partial_update']:
            permission_classes = [CanUpdateBasvuru]
        elif self.action == 'destroy':
            permission_classes = [IsAdmin]
        else:  # list, retrieve
            permission_classes = [IsOwnerOrAdminOrSocialWorker]
        
        return [permission() for permission in permission_classes]
    
    def get_queryset(self):
        """
        Kullanıcı rolüne göre başvuruları filtrele
        """
        user = self.request.user
        queryset = self.queryset
        
        # Kullanıcı rolüne göre filtreleme
        if user.role in ['admin', 'social_worker']:
            # Admin ve sosyal çalışanlar tüm başvuruları görebilir
            pass
        else:
            # Diğer kullanıcılar sadece kendi başvurularını görebilir
            queryset = queryset.filter(basvuru_sahibi=user)
        
        # Manuel filtreleme (django-filter yerine)
        durum = self.request.query_params.get('durum', None)
        yardim_turu = self.request.query_params.get('yardim_turu', None)
        atanan_personel = self.request.query_params.get('atanan_personel', None)
        
        if durum:
            queryset = queryset.filter(durum=durum)
        if yardim_turu:
            queryset = queryset.filter(yardim_turu=yardim_turu)
        if atanan_personel:
            queryset = queryset.filter(atanan_personel=atanan_personel)
            
        return queryset
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrSocialWorker])
    def atama_yap(self, request, pk=None):
        """
        Başvuruyu personele atama
        """
        basvuru = self.get_object()
        personel_id = request.data.get('personel_id')
        
        if not personel_id:
            return Response(
                {'error': 'Personel ID gereklidir.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            from django.contrib.auth import get_user_model  # type: ignore
            User = get_user_model()
            personel = User.objects.get(
                id=personel_id,
                role__in=['admin', 'social_worker']
            )
            
            basvuru.atanan_personel = personel
            basvuru.durum = SosyalYardimBasvurusu.BasvuruDurumu.INCELEMEDE
            basvuru.save()
            
            serializer = self.get_serializer(basvuru)
            return Response(serializer.data)
            
        except User.DoesNotExist:
            return Response(
                {'error': 'Geçersiz personel ID.'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrSocialWorker])
    def durum_guncelle(self, request, pk=None):
        """
        Başvuru durumunu güncelleme
        """
        basvuru = self.get_object()
        yeni_durum = request.data.get('durum')
        reddetme_gerekcesi = request.data.get('reddetme_gerekcesi')
        
        # Yetki Kontrolü: Sadece adminler onay/ret yapabilir
        if yeni_durum in [SosyalYardimBasvurusu.BasvuruDurumu.ONAYLANDI, SosyalYardimBasvurusu.BasvuruDurumu.REDDEDILDI]:
            if not request.user.is_admin:
                return Response(
                    {'error': 'Başvuruyu onaylama veya reddetme yetkiniz yok. Sadece yöneticiler bu işlemi yapabilir.'},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        if not yeni_durum:
            return Response(
                {'error': 'Durum bilgisi gereklidir.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Reddetme durumunda gerekçe kontrolü
        if (yeni_durum == SosyalYardimBasvurusu.BasvuruDurumu.REDDEDILDI and 
            not reddetme_gerekcesi):
            return Response(
                {'error': 'Başvuru reddedilirken gerekçe belirtilmelidir.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        basvuru.durum = yeni_durum
        if reddetme_gerekcesi:
            basvuru.reddetme_gerekcesi = reddetme_gerekcesi
        
        basvuru.save()
        
        serializer = self.get_serializer(basvuru)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsOwnerOrAdminOrSocialWorker])
    def istatistikler(self, request):
        """
        Başvuru istatistikleri
        """
        user = request.user
        queryset = self.get_queryset()
        
        # Durum bazında sayılar
        istatistikler = {
            'toplam': queryset.count(),
            'beklemede': queryset.filter(durum='beklemede').count(),
            'incelemede': queryset.filter(durum='incelemede').count(),
            'onaylandi': queryset.filter(durum='onaylandi').count(),
            'reddedildi': queryset.filter(durum='reddedildi').count(),
        }
        
        # Yardım türü bazında sayılar
        yardim_turu_stats = {}
        for yardim_turu in YardimTuru.objects.filter(aktif=True):
            yardim_turu_stats[yardim_turu.ad] = queryset.filter(
                yardim_turu=yardim_turu
            ).count()
        
        istatistikler['yardim_turu_dagilimi'] = yardim_turu_stats
        
        return Response(istatistikler)
    
    @action(detail=False, methods=['get'], permission_classes=[IsOwnerOrAdminOrSocialWorker])
    def dashboard_verileri(self, request):
        """
        Dashboard için kapsamlı veriler
        """
        from django.db.models import Count, Q  # type: ignore
        from django.utils import timezone  # type: ignore
        from datetime import timedelta
        
        user = request.user
        queryset = self.get_queryset()
        
        # Temel istatistikler
        stats = {
            'toplam_basvuru': queryset.count(),
            'beklemede': queryset.filter(durum='beklemede').count(),
            'incelemede': queryset.filter(durum='incelemede').count(),
            'onaylandi': queryset.filter(durum='onaylandi').count(),
            'reddedildi': queryset.filter(durum='reddedildi').count(),
        }
        
        # Bu ay ve geçen ay karşılaştırması
        now = timezone.now()
        this_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        last_month_start = (this_month_start - timedelta(days=1)).replace(day=1)
        
        this_month = queryset.filter(basvuru_tarihi__gte=this_month_start).count()
        last_month = queryset.filter(
            basvuru_tarihi__gte=last_month_start,
            basvuru_tarihi__lt=this_month_start
        ).count()
        
        stats['bu_ay'] = this_month
        stats['gecen_ay'] = last_month
        stats['aylik_degisim'] = ((this_month - last_month) / max(last_month, 1)) * 100 if last_month > 0 else 0
        
        # Son 7 günlük aktivite
        last_7_days = []
        for i in range(7):
            day = now - timedelta(days=i)
            day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_start + timedelta(days=1)
            
            count = queryset.filter(
                basvuru_tarihi__gte=day_start,
                basvuru_tarihi__lt=day_end
            ).count()
            
            last_7_days.append({
                'tarih': day.strftime('%Y-%m-%d'),
                'gun': day.strftime('%A'),
                'basvuru_sayisi': count
            })
        
        # Yardım türü dağılımı
        yardim_turleri = []
        for yardim_turu in YardimTuru.objects.filter(aktif=True):
            count = queryset.filter(yardim_turu=yardim_turu).count()
            yardim_turleri.append({
                'ad': yardim_turu.ad,
                'sayi': count,
                'oran': round((count / max(stats['toplam_basvuru'], 1)) * 100, 1)
            })
        
        # Son başvurular (5 adet)
        son_basvurular = []
        latest_applications = queryset.order_by('-basvuru_tarihi')[:5]
        
        for basvuru in latest_applications:
            son_basvurular.append({
                'id': basvuru.id,
                'basvuru_sahibi': basvuru.basvuru_sahibi.full_name,
                'yardim_turu': basvuru.yardim_turu.ad,
                'durum': basvuru.get_durum_display(),
                'durum_kodu': basvuru.durum,
                'basvuru_tarihi': basvuru.basvuru_tarihi.isoformat(),
                'aciklama': basvuru.aciklama[:100] + '...' if len(basvuru.aciklama) > 100 else basvuru.aciklama
            })
        
        # Kullanıcı özel verileri
        kullanici_verileri = {
            'rol': user.get_role_display(),
            'toplam_kendi_basvuru': 0
        }
        
        if user.role in ['beneficiary', 'volunteer']:
            kullanici_verileri['toplam_kendi_basvuru'] = SosyalYardimBasvurusu.objects.filter(
                basvuru_sahibi=user
            ).count()
        elif user.role in ['admin', 'social_worker']:
            kullanici_verileri['atanan_basvuru'] = SosyalYardimBasvurusu.objects.filter(
                atanan_personel=user
            ).count()
        
        return Response({
            'temel_istatistikler': stats,
            'son_7_gun': list(reversed(last_7_days)),
            'yardim_turu_dagilimi': yardim_turleri,
            'son_basvurular': son_basvurular,
            'kullanici_verileri': kullanici_verileri
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAdminOrSocialWorker])
    def personel_atamalari(self, request):
        """
        Personel atama listesi (admin ve sosyal çalışanlar için)
        """
        from django.contrib.auth import get_user_model  # type: ignore
        User = get_user_model()
        
        personeller = User.objects.filter(
            role__in=['admin', 'social_worker']
        ).values('id', 'first_name', 'last_name', 'email')
        
        # Her personelin kaç başvurusu olduğunu ekle
        for personel in personeller:
            personel['atanan_basvuru_sayisi'] = self.queryset.filter(
                atanan_personel_id=personel['id']
            ).count()
            personel['full_name'] = f"{personel['first_name']} {personel['last_name']}"
        
        return Response(list(personeller)) 