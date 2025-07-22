from django.contrib import admin  # type: ignore
from .models import YardimTuru, SosyalYardimBasvurusu


@admin.register(YardimTuru)
class YardimTuruAdmin(admin.ModelAdmin):
    """
    Yardım Türü admin interface
    """
    list_display = ['ad', 'aktif', 'created_at', 'updated_at']
    list_filter = ['aktif', 'created_at']
    search_fields = ['ad', 'aciklama']
    list_editable = ['aktif']
    ordering = ['ad']
    
    fieldsets = (
        ('Temel Bilgiler', {
            'fields': ('ad', 'aciklama', 'aktif')
        }),
        ('Zaman Bilgileri', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']


@admin.register(SosyalYardimBasvurusu)
class SosyalYardimBasvurusuAdmin(admin.ModelAdmin):
    """
    Sosyal Yardım Başvurusu admin interface
    """
    list_display = [
        'id', 'basvuru_sahibi_name', 'yardim_turu', 'durum', 
        'basvuru_tarihi', 'atanan_personel', 'karar_tarihi'
    ]
    list_filter = ['durum', 'yardim_turu', 'basvuru_tarihi', 'atanan_personel']
    search_fields = [
        'basvuru_sahibi__first_name', 'basvuru_sahibi__last_name',
        'basvuru_sahibi__email', 'yardim_turu__ad', 'aciklama'
    ]
    list_editable = ['durum', 'atanan_personel']
    ordering = ['-basvuru_tarihi']
    date_hierarchy = 'basvuru_tarihi'
    
    fieldsets = (
        ('Başvuru Bilgileri', {
            'fields': ('basvuru_sahibi', 'yardim_turu', 'aciklama')
        }),
        ('Durum ve Atama', {
            'fields': ('durum', 'atanan_personel', 'reddetme_gerekcesi')
        }),
        ('Zaman Bilgileri', {
            'fields': ('basvuru_tarihi', 'karar_tarihi', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['basvuru_tarihi', 'karar_tarihi', 'created_at', 'updated_at']
    
    def basvuru_sahibi_name(self, obj):
        """Başvuru sahibinin tam adı"""
        return obj.basvuru_sahibi.full_name
    basvuru_sahibi_name.short_description = 'Başvuru Sahibi'
    basvuru_sahibi_name.admin_order_field = 'basvuru_sahibi__first_name'
    
    def atanan_personel_name(self, obj):
        """Atanan personelin tam adı"""
        return obj.atanan_personel.full_name if obj.atanan_personel else '-'
    atanan_personel_name.short_description = 'Atanan Personel'
    atanan_personel_name.admin_order_field = 'atanan_personel__first_name'
    
    def get_queryset(self, request):
        """
        Admin kullanıcısına göre queryset'i filtrele
        """
        qs = super().get_queryset(request)
        qs = qs.select_related('basvuru_sahibi', 'yardim_turu', 'atanan_personel')
        
        # Süper admin değilse sadece kendi atanmış başvurularını göster
        if not request.user.is_superuser and request.user.role == 'social_worker':
            qs = qs.filter(atanan_personel=request.user)
        
        return qs
    
    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        """
        ForeignKey alanları için özel filtreleme
        """
        if db_field.name == "atanan_personel":
            # Sadece admin ve sosyal çalışanları göster
            kwargs["queryset"] = db_field.related_model.objects.filter(
                role__in=['admin', 'social_worker']
            )
        return super().formfield_for_foreignkey(db_field, request, **kwargs) 