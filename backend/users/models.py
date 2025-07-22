from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin  # type: ignore
from django.db import models  # type: ignore
from django.core.exceptions import ValidationError  # type: ignore
import re
from .managers import UserManager

def validate_phone_number(value):
    """
    Türkiye telefon numarası formatını doğrular.
    Kabul edilen formatlar:
    - 05xxxxxxxxx (11 karakter, 0 ile başlıyor)
    - 5xxxxxxxxx (10 karakter, 0 olmadan)
    """
    if not value:
        return  # Boş değer kabul edilir (blank=True)
    
    # Sadece rakam kontrolü
    if not value.isdigit():
        raise ValidationError('Telefon numarası sadece rakam içermelidir.')
    
    # Uzunluk kontrolü
    if len(value) == 11:
        # 11 karakterse 0 ile başlamalı
        if not value.startswith('0'):
            raise ValidationError('11 haneli telefon numarası 0 ile başlamalıdır.')
        # İkinci karakter 5 olmalı (Türkiye cep telefonu formatı)
        if value[1] != '5':
            raise ValidationError('Geçerli bir cep telefonu numarası giriniz (05xxxxxxxxx).')
    elif len(value) == 10:
        # 10 karakterse 5 ile başlamalı
        if not value.startswith('5'):
            raise ValidationError('10 haneli telefon numarası 5 ile başlamalıdır.')
    else:
        raise ValidationError('Telefon numarası 10 veya 11 haneli olmalıdır.')

class User(AbstractBaseUser, PermissionsMixin):
    """
    Sosyal Yardım Sistemi için özel kullanıcı modeli
    """
    
    # Kullanıcı Rolleri
    class UserRole(models.TextChoices):
        ADMIN = 'admin', 'Yönetici'
        SOCIAL_WORKER = 'social_worker', 'Sosyal Çalışan'
        BENEFICIARY = 'beneficiary', 'Yardım Alan'
        VOLUNTEER = 'volunteer', 'Gönüllü'
    
    email = models.EmailField(
        'E-posta Adresi',
        unique=True,
        max_length=255,
        help_text='Kullanıcının benzersiz e-posta adresi'
    )
    
    first_name = models.CharField(
        'Ad',
        max_length=30,
        help_text='Kullanıcının adı'
    )
    
    last_name = models.CharField(
        'Soyad',
        max_length=30,
        help_text='Kullanıcının soyadı'
    )
    
    role = models.CharField(
        'Rol',
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.BENEFICIARY,
        help_text='Kullanıcının sistem içindeki rolü'
    )
    
    phone_number = models.CharField(
        'Telefon Numarası',
        max_length=15,
        blank=True,
        null=True,
        validators=[validate_phone_number],
        help_text='Kullanıcının telefon numarası (05xxxxxxxxx veya 5xxxxxxxxx formatında)'
    )
    
    address = models.TextField(
        'Adres',
        blank=True,
        null=True,
        help_text='Kullanıcının adresi'
    )
    
    date_of_birth = models.DateField(
        'Doğum Tarihi',
        blank=True,
        null=True,
        help_text='Kullanıcının doğum tarihi'
    )
    
    is_active = models.BooleanField(
        'Aktif',
        default=True,
        help_text='Kullanıcının aktif olup olmadığını belirtir'
    )
    
    is_staff = models.BooleanField(
        'Personel',
        default=False,
        help_text='Kullanıcının admin paneline erişim yetkisi'
    )
    
    is_verified = models.BooleanField(
        'Doğrulanmış',
        default=False,
        help_text='E-posta adresinin doğrulanıp doğrulanmadığı'
    )
    
    created_at = models.DateTimeField(
        'Oluşturulma Tarihi',
        auto_now_add=True
    )
    
    updated_at = models.DateTimeField(
        'Güncellenme Tarihi',
        auto_now=True
    )
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    class Meta:
        verbose_name = 'Kullanıcı'
        verbose_name_plural = 'Kullanıcılar'
        db_table = 'users'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"
    
    @property
    def full_name(self):
        """Kullanıcının tam adını döndürür"""
        return f"{self.first_name} {self.last_name}".strip()
    
    @property
    def is_admin(self):
        """Kullanıcının admin olup olmadığını kontrol eder"""
        return self.role == self.UserRole.ADMIN
    
    @property
    def is_social_worker(self):
        """Kullanıcının sosyal çalışan olup olmadığını kontrol eder"""
        return self.role == self.UserRole.SOCIAL_WORKER
    
    @property
    def is_beneficiary(self):
        """Kullanıcının yardım alan olup olmadığını kontrol eder"""
        return self.role == self.UserRole.BENEFICIARY
    
    @property
    def is_volunteer(self):
        """Kullanıcının gönüllü olup olmadığını kontrol eder"""
        return self.role == self.UserRole.VOLUNTEER
