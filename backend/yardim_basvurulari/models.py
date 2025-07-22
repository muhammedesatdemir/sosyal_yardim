from django.db import models  # type: ignore
from django.contrib.auth import get_user_model  # type: ignore
from django.core.exceptions import ValidationError  # type: ignore

User = get_user_model()


class YardimTuru(models.Model):
    """
    Sosyal yardım türlerini tanımlayan model
    """
    ad = models.CharField(
        'Yardım Türü Adı',
        max_length=100,
        unique=True,
        help_text='Yardım türünün adı (örn: Gıda Yardımı, Nakdi Yardım)'
    )
    
    aciklama = models.TextField(
        'Açıklama',
        blank=True,
        null=True,
        help_text='Yardım türü hakkında detaylı açıklama'
    )
    
    aktif = models.BooleanField(
        'Aktif',
        default=True,
        help_text='Bu yardım türü aktif mi?'
    )
    
    created_at = models.DateTimeField(
        'Oluşturulma Tarihi',
        auto_now_add=True
    )
    
    updated_at = models.DateTimeField(
        'Güncellenme Tarihi',
        auto_now=True
    )
    
    class Meta:
        verbose_name = 'Yardım Türü'
        verbose_name_plural = 'Yardım Türleri'
        db_table = 'yardim_turleri'
        ordering = ['ad']
    
    def __str__(self):
        return self.ad


class SosyalYardimBasvurusu(models.Model):
    """
    Sosyal yardım başvurularını yöneten model
    """
    
    class BasvuruDurumu(models.TextChoices):
        BEKLEMEDE = 'beklemede', 'Beklemede'
        INCELEMEDE = 'incelemede', 'İncelemede'
        ONAYLANDI = 'onaylandi', 'Onaylandı'
        REDDEDILDI = 'reddedildi', 'Reddedildi'
    
    basvuru_sahibi = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='basvurularim',
        verbose_name='Başvuru Sahibi',
        help_text='Başvuruyu yapan kullanıcı'
    )
    
    yardim_turu = models.ForeignKey(
        YardimTuru,
        on_delete=models.CASCADE,
        related_name='basvurular',
        verbose_name='Yardım Türü',
        help_text='Talep edilen yardım türü'
    )
    
    basvuru_tarihi = models.DateTimeField(
        'Başvuru Tarihi',
        auto_now_add=True,
        help_text='Başvurunun yapıldığı tarih'
    )
    
    durum = models.CharField(
        'Başvuru Durumu',
        max_length=20,
        choices=BasvuruDurumu.choices,
        default=BasvuruDurumu.BEKLEMEDE,
        help_text='Başvurunun mevcut durumu'
    )
    
    aciklama = models.TextField(
        'Başvuru Açıklaması',
        help_text='Başvuru detayları ve gerekçesi'
    )
    
    atanan_personel = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='atanan_basvurular',
        verbose_name='Atanan Personel',
        help_text='Başvuruyu inceleyen personel',
        limit_choices_to={'role__in': ['admin', 'social_worker']}
    )
    
    reddetme_gerekcesi = models.TextField(
        'Reddetme Gerekçesi',
        blank=True,
        null=True,
        help_text='Başvuru reddedildiyse gerekçesi'
    )
    
    karar_tarihi = models.DateTimeField(
        'Karar Tarihi',
        null=True,
        blank=True,
        help_text='Başvurunun onaylandığı/reddedildiği tarih'
    )
    
    created_at = models.DateTimeField(
        'Oluşturulma Tarihi',
        auto_now_add=True
    )
    
    updated_at = models.DateTimeField(
        'Güncellenme Tarihi',
        auto_now=True
    )
    
    class Meta:
        verbose_name = 'Sosyal Yardım Başvurusu'
        verbose_name_plural = 'Sosyal Yardım Başvuruları'
        db_table = 'sosyal_yardim_basvurulari'
        ordering = ['-basvuru_tarihi']
        indexes = [
            models.Index(fields=['durum']),
            models.Index(fields=['basvuru_tarihi']),
            models.Index(fields=['basvuru_sahibi']),
        ]
    
    def __str__(self):
        return f"{self.basvuru_sahibi.full_name} - {self.yardim_turu.ad} ({self.get_durum_display()})"
    
    def clean(self):
        """Model validasyonu"""
        if self.durum == self.BasvuruDurumu.REDDEDILDI and not self.reddetme_gerekcesi:
            raise ValidationError('Başvuru reddedilirken gerekçe belirtilmelidir.')
    
    def save(self, *args, **kwargs):
        self.clean()
        
        # Durum değişikliği durumunda karar tarihini güncelle
        if self.pk:
            old_instance = SosyalYardimBasvurusu.objects.get(pk=self.pk)
            if old_instance.durum != self.durum and self.durum in [
                self.BasvuruDurumu.ONAYLANDI, 
                self.BasvuruDurumu.REDDEDILDI
            ]:
                from django.utils import timezone  # type: ignore
                self.karar_tarihi = timezone.now()
        
        super().save(*args, **kwargs)
    
    @property
    def is_karar_verilmis(self):
        """Başvuru için karar verilmiş mi?"""
        return self.durum in [self.BasvuruDurumu.ONAYLANDI, self.BasvuruDurumu.REDDEDILDI] 