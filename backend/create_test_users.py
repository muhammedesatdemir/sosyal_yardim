#!/usr/bin/env python
"""
Test kullanıcıları oluşturmak için script
"""
import os
import sys

try:
    import django  # type: ignore
except ImportError:
    print("Django not found. Make sure virtual environment is activated.")
    sys.exit(1)

# Django ortamını ayarla
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sosyal_yardim_api.settings')
django.setup()

from users.models import User

def create_test_users():
    """Farklı rollerde test kullanıcıları oluştur"""
    
    print("🔄 Test kullanıcıları oluşturuluyor...")
    
    # Admin kullanıcı
    admin_user, created = User.objects.get_or_create(
        email='admin@test.com',
        defaults={
            'first_name': 'Admin',
            'last_name': 'User',
            'role': 'admin',
            'is_staff': True,
            'is_superuser': True,
            'is_active': True,
            'is_verified': True,
            'phone_number': '+90 555 123 4567'
        }
    )
    if created:
        admin_user.set_password('admin123')
        admin_user.save()
        print("✅ Admin kullanıcı oluşturuldu: admin@test.com / admin123")
    else:
        print("ℹ️ Admin kullanıcı zaten mevcut: admin@test.com")
    
    # Sosyal çalışan
    social_worker, created = User.objects.get_or_create(
        email='sosyal.calisan@test.com',
        defaults={
            'first_name': 'Ayşe',
            'last_name': 'Yılmaz',
            'role': 'social_worker',
            'is_active': True,
            'is_verified': True,
            'phone_number': '+90 555 234 5678',
            'address': 'Ankara, Çankaya'
        }
    )
    if created:
        social_worker.set_password('sosyal123')
        social_worker.save()
        print("✅ Sosyal çalışan oluşturuldu: sosyal.calisan@test.com / sosyal123")
    else:
        print("ℹ️ Sosyal çalışan zaten mevcut: sosyal.calisan@test.com")
    
    # Gönüllü
    volunteer, created = User.objects.get_or_create(
        email='gonullu@test.com',
        defaults={
            'first_name': 'Mehmet',
            'last_name': 'Demir',
            'role': 'volunteer',
            'is_active': True,
            'is_verified': True,
            'phone_number': '+90 555 345 6789',
            'address': 'İstanbul, Kadıköy'
        }
    )
    if created:
        volunteer.set_password('gonullu123')
        volunteer.save()
        print("✅ Gönüllü oluşturuldu: gonullu@test.com / gonullu123")
    else:
        print("ℹ️ Gönüllü zaten mevcut: gonullu@test.com")
    
    # Yardım alan
    beneficiary, created = User.objects.get_or_create(
        email='yardim.alan@test.com',
        defaults={
            'first_name': 'Fatma',
            'last_name': 'Özkan',
            'role': 'beneficiary',
            'is_active': True,
            'is_verified': False,  # E-posta henüz doğrulanmamış
            'phone_number': '+90 555 456 7890',
            'address': 'İzmir, Konak'
        }
    )
    if created:
        beneficiary.set_password('yardim123')
        beneficiary.save()
        print("✅ Yardım alan oluşturuldu: yardim.alan@test.com / yardim123")
    else:
        print("ℹ️ Yardım alan zaten mevcut: yardim.alan@test.com")
    
    print("\n📋 Test Hesapları Özeti:")
    print("="*50)
    print("👨‍💼 Admin:")
    print("   📧 E-posta: admin@test.com")
    print("   🔑 Şifre: admin123")
    print("   👤 Rol: Yönetici")
    print()
    print("👩‍💼 Sosyal Çalışan:")
    print("   📧 E-posta: sosyal.calisan@test.com") 
    print("   🔑 Şifre: sosyal123")
    print("   👤 Rol: Sosyal Çalışan")
    print()
    print("🙋‍♂️ Gönüllü:")
    print("   📧 E-posta: gonullu@test.com")
    print("   🔑 Şifre: gonullu123")
    print("   👤 Rol: Gönüllü")
    print()
    print("🤝 Yardım Alan:")
    print("   📧 E-posta: yardim.alan@test.com")
    print("   🔑 Şifre: yardim123")
    print("   👤 Rol: Yardım Alan")
    print()
    print("🌐 Test için:")
    print("   🔗 Backend: http://localhost:8000")
    print("   🔗 Frontend: http://localhost:3000")
    print("   🔗 Admin Panel: http://localhost:8000/admin")

if __name__ == '__main__':
    create_test_users() 