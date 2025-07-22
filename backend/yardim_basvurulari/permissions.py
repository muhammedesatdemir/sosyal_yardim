from rest_framework import permissions  # type: ignore


class IsOwnerOrAdminOrSocialWorker(permissions.BasePermission):
    """
    Başvuru sahibi veya yönetici/sosyal çalışan yetkisi
    """
    
    def has_permission(self, request, view):
        """
        Authenticated kullanıcılar için genel izin
        """
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        """
        Nesne düzeyinde izin kontrolü
        """
        # Başvuru sahibi kendi başvurularını görebilir
        if obj.basvuru_sahibi == request.user:
            return True
        
        # Admin ve sosyal çalışanlar tüm başvuruları görebilir
        if request.user.role in ['admin', 'social_worker']:
            return True
        
        return False


class IsAdminOrSocialWorker(permissions.BasePermission):
    """
    Sadece yönetici ve sosyal çalışanlar için izin
    """
    
    def has_permission(self, request, view):
        """
        Sadece admin veya sosyal çalışanlar erişebilir
        """
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['admin', 'social_worker']
        )


class IsOwnerForCreate(permissions.BasePermission):
    """
    Başvuru oluşturma için özel izin
    """
    
    def has_permission(self, request, view):
        """
        Authenticated kullanıcılar başvuru oluşturabilir
        """
        return request.user and request.user.is_authenticated


class CanUpdateBasvuru(permissions.BasePermission):
    """
    Başvuru güncelleme için özel izin
    """
    
    def has_permission(self, request, view):
        """
        Authenticated kullanıcılar için genel izin
        """
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        """
        Başvuru güncelleme izin kontrolü
        """
        # Admin ve sosyal çalışanlar tüm başvuruları güncelleyebilir
        if request.user.role in ['admin', 'social_worker']:
            return True
        
        # Başvuru sahibi sadece kendi başvurusunu ve sadece açıklama kısmını güncelleyebilir
        # (durum değişiklikleri sadece yetkili personel tarafından yapılabilir)
        if obj.basvuru_sahibi == request.user:
            # Sadece beklemede veya incelemede olan başvurular güncellenebilir
            if obj.durum in ['beklemede', 'incelemede']:
                return True
        
        return False


class IsAdmin(permissions.BasePermission):
    """
    Sadece admin kullanıcılar için izin
    """
    
    def has_permission(self, request, view):
        """
        Sadece admin kullanıcılar erişebilir
        """
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'admin'
        ) 