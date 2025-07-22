from django.contrib.auth.base_user import BaseUserManager  # type: ignore
from django.utils.translation import gettext_lazy as _  # type: ignore

class UserManager(BaseUserManager):
    """
    Sosyal Yardım Sistemi için özel kullanıcı yöneticisi
    """
    
    def create_user(self, email, first_name, last_name, password=None, **extra_fields):
        """
        Normal kullanıcı oluşturur
        """
        if not email:
            raise ValueError(_('E-posta adresi gereklidir'))
        
        if not first_name:
            raise ValueError(_('Ad gereklidir'))
        
        if not last_name:
            raise ValueError(_('Soyad gereklidir'))
        
        email = self.normalize_email(email)
        user = self.model(
            email=email,
            first_name=first_name,
            last_name=last_name,
            **extra_fields
        )
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, first_name, last_name, password=None, **extra_fields):
        """
        Süper kullanıcı (admin) oluşturur
        """
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_verified', True)
        extra_fields.setdefault('role', 'admin')
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError(_('Superuser must have is_staff=True.'))
        
        if extra_fields.get('is_superuser') is not True:
            raise ValueError(_('Superuser must have is_superuser=True.'))
        
        return self.create_user(email, first_name, last_name, password, **extra_fields)
    
    def create_social_worker(self, email, first_name, last_name, password=None, **extra_fields):
        """
        Sosyal çalışan kullanıcısı oluşturur
        """
        extra_fields.setdefault('role', 'social_worker')
        extra_fields.setdefault('is_verified', True)
        return self.create_user(email, first_name, last_name, password, **extra_fields)
    
    def create_volunteer(self, email, first_name, last_name, password=None, **extra_fields):
        """
        Gönüllü kullanıcısı oluşturur
        """
        extra_fields.setdefault('role', 'volunteer')
        return self.create_user(email, first_name, last_name, password, **extra_fields)
    
    def create_beneficiary(self, email, first_name, last_name, password=None, **extra_fields):
        """
        Yardım alan kullanıcısı oluşturur
        """
        extra_fields.setdefault('role', 'beneficiary')
        return self.create_user(email, first_name, last_name, password, **extra_fields) 