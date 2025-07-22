from rest_framework import serializers  # type: ignore
from django.contrib.auth import get_user_model  # type: ignore
from .models import YardimTuru, SosyalYardimBasvurusu

User = get_user_model()


class YardimTuruSerializer(serializers.ModelSerializer):
    """
    Yardım türü serializer'ı
    """
    class Meta:
        model = YardimTuru
        fields = [
            'id', 'ad', 'aciklama', 'aktif', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class BasvuruSahibiSerializer(serializers.ModelSerializer):
    """
    Başvuru sahibi bilgileri için serializer
    """
    full_name = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'full_name', 'phone_number']
        read_only_fields = ['id', 'email', 'first_name', 'last_name', 'full_name', 'phone_number']


class PersonelSerializer(serializers.ModelSerializer):
    """
    Atanan personel bilgileri için serializer
    """
    full_name = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = ['id', 'full_name', 'email', 'role']
        read_only_fields = ['id', 'full_name', 'email', 'role']


class SosyalYardimBasvurusuListSerializer(serializers.ModelSerializer):
    """
    Başvuru listesi için serializer (özet bilgiler)
    """
    basvuru_sahibi = BasvuruSahibiSerializer(read_only=True)
    yardim_turu = YardimTuruSerializer(read_only=True)
    atanan_personel = PersonelSerializer(read_only=True)
    durum_display = serializers.CharField(source='get_durum_display', read_only=True)
    is_karar_verilmis = serializers.ReadOnlyField()
    
    class Meta:
        model = SosyalYardimBasvurusu
        fields = [
            'id', 'basvuru_sahibi', 'yardim_turu', 'basvuru_tarihi',
            'durum', 'durum_display', 'atanan_personel', 'is_karar_verilmis',
            'karar_tarihi', 'updated_at'
        ]


class SosyalYardimBasvurusuDetailSerializer(serializers.ModelSerializer):
    """
    Başvuru detayı için serializer (tüm bilgiler)
    """
    basvuru_sahibi = BasvuruSahibiSerializer(read_only=True)
    yardim_turu = YardimTuruSerializer(read_only=True)
    atanan_personel = PersonelSerializer(read_only=True)
    durum_display = serializers.CharField(source='get_durum_display', read_only=True)
    is_karar_verilmis = serializers.ReadOnlyField()
    
    class Meta:
        model = SosyalYardimBasvurusu
        fields = [
            'id', 'basvuru_sahibi', 'yardim_turu', 'basvuru_tarihi',
            'durum', 'durum_display', 'aciklama', 'atanan_personel',
            'reddetme_gerekcesi', 'karar_tarihi', 'is_karar_verilmis',
            'created_at', 'updated_at'
        ]


class SosyalYardimBasvurusuCreateSerializer(serializers.ModelSerializer):
    """
    Yeni başvuru oluşturma için serializer
    """
    class Meta:
        model = SosyalYardimBasvurusu
        fields = ['yardim_turu', 'aciklama']
    
    def create(self, validated_data):
        """
        Başvuruyu oluştururken otomatik olarak kullanıcıyı ekle
        """
        validated_data['basvuru_sahibi'] = self.context['request'].user
        return super().create(validated_data)


class SosyalYardimBasvurusuUpdateSerializer(serializers.ModelSerializer):
    """
    Başvuru güncelleme için serializer (yönetici/personel için)
    """
    class Meta:
        model = SosyalYardimBasvurusu
        fields = [
            'durum', 'atanan_personel', 'reddetme_gerekcesi'
        ]
    
    def validate(self, attrs):
        """
        Durum değişikliği validasyonu
        """
        instance = self.instance
        new_durum = attrs.get('durum', instance.durum)
        
        # Reddetme durumunda gerekçe zorunlu
        if new_durum == SosyalYardimBasvurusu.BasvuruDurumu.REDDEDILDI:
            reddetme_gerekcesi = attrs.get('reddetme_gerekcesi', instance.reddetme_gerekcesi)
            if not reddetme_gerekcesi:
                raise serializers.ValidationError({
                    'reddetme_gerekcesi': 'Başvuru reddedilirken gerekçe belirtilmelidir.'
                })
        
        # Karar verildikten sonra tekrar beklemede yapılamaz
        if (instance.is_karar_verilmis and 
            new_durum in [SosyalYardimBasvurusu.BasvuruDurumu.BEKLEMEDE, 
                         SosyalYardimBasvurusu.BasvuruDurumu.INCELEMEDE]):
            raise serializers.ValidationError({
                'durum': 'Karar verilmiş başvuru tekrar beklemede/incelemede durumuna alınamaz.'
            })
        
        return attrs


class YardimTuruCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Yardım türü oluşturma/güncelleme için serializer
    """
    class Meta:
        model = YardimTuru
        fields = ['ad', 'aciklama', 'aktif']
    
    def validate_ad(self, value):
        """
        Yardım türü adı benzersizlik kontrolü
        """
        instance = self.instance
        if YardimTuru.objects.filter(ad__iexact=value).exclude(
            pk=instance.pk if instance else None
        ).exists():
            raise serializers.ValidationError('Bu isimde bir yardım türü zaten mevcut.')
        return value 