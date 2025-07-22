#!/usr/bin/env python3
"""
Test verileri oluşturma scripti
"""
import os
import sys
import django
from datetime import datetime, timedelta

# Django ayarlarını yükle
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sosyal_yardim_api.settings')
django.setup()

from django.contrib.auth import get_user_model
from yardim_basvurulari.models import YardimTuru, SosyalYardimBasvurusu

User = get_user_model()

def create_yardim_turleri():
    """Yardım türlerini oluştur"""
    print("Yardım türleri oluşturuluyor...")
    
    yardim_turleri = [
        {
            'ad': 'Gıda Yardımı',
            'aciklama': 'Temel gıda ihtiyaçları için yapılan yardımlar. Gıda kolileri, ekmek yardımı ve benzeri.',
            'aktif': True
        },
        {
            'ad': 'Nakdi Yardım',
            'aciklama': 'Acil durumlarda ve temel ihtiyaçlar için nakit para yardımı.',
            'aktif': True
        },
        {
            'ad': 'Barınma Yardımı',
            'aciklama': 'Ev kirası, geçici barınma ve konaklama yardımları.',
            'aktif': True
        },
        {
            'ad': 'Sağlık Yardımı',
            'aciklama': 'Tedavi masrafları, ilaç yardımı ve sağlık hizmetleri desteği.',
            'aktif': True
        },
        {
            'ad': 'Eğitim Yardımı',
            'aciklama': 'Okul masrafları, kitap, kırtasiye ve eğitim materyali yardımları.',
            'aktif': True
        },
        {
            'ad': 'Giyim Yardımı',
            'aciklama': 'Kış aylarında giyim, ayakkabı ve battaniye yardımları.',
            'aktif': True
        },
        {
            'ad': 'Yakıt Yardımı',
            'aciklama': 'Kış aylarında ısınma için kömür, odun ve doğalgaz yardımları.',
            'aktif': True
        },
        {
            'ad': 'Ulaşım Yardımı',
            'aciklama': 'Toplu taşıma kartı, benzin ve ulaşım masrafları yardımı.',
            'aktif': True
        }
    ]
    
    created_count = 0
    for yardim_data in yardim_turleri:
        yardim_turu, created = YardimTuru.objects.get_or_create(
            ad=yardim_data['ad'],
            defaults={
                'aciklama': yardim_data['aciklama'],
                'aktif': yardim_data['aktif']
            }
        )
        if created:
            created_count += 1
            print(f"✓ {yardim_turu.ad} oluşturuldu")
        else:
            print(f"- {yardim_turu.ad} zaten mevcut")
    
    print(f"\nToplam {created_count} yeni yardım türü oluşturuldu.")
    return YardimTuru.objects.all()

def create_sample_applications():
    """Örnek başvurular oluştur"""
    print("\nÖrnek başvurular oluşturuluyor...")
    
    # Kullanıcıları al
    try:
        # Yardım alan kullanıcıları al
        yardim_alanlar = User.objects.filter(role='beneficiary')
        if not yardim_alanlar.exists():
            print("Yardım alan kullanıcı bulunamadı. Önce create_test_users.py çalıştırın.")
            return
        
        # Yardım türlerini al
        yardim_turleri = YardimTuru.objects.filter(aktif=True)
        if not yardim_turleri.exists():
            print("Yardım türü bulunamadı.")
            return
        
        # Sosyal çalışan ve admin kullanıcılarını al
        personeller = User.objects.filter(role__in=['admin', 'social_worker'])
        
        sample_applications = [
            {
                'basvuru_sahibi': yardim_alanlar.first(),
                'yardim_turu': yardim_turleri.filter(ad='Gıda Yardımı').first(),
                'aciklama': '''Merhaba,

Ailecek zor bir dönemden geçiyoruz. Eşim işsiz kaldı ve ben de hastalığım nedeniyle çalışamıyorum. 3 çocuğumuz var ve temel gıda ihtiyaçlarımızı karşılamakta zorlanıyoruz.

Özellikle şu anda ihtiyacımız olanlar:
- Temel gıda maddeleri (un, şeker, pirinç, makarna)
- Süt ürünleri
- Et ve tavuk
- Temizlik malzemeleri

Bu zor günlerimizde bize yardım edebilirseniz çok memnun olacağız.

Saygılarımla.''',
                'durum': 'beklemede'
            },
            {
                'basvuru_sahibi': yardim_alanlar.first() if yardim_alanlar.count() == 1 else yardim_alanlar[1] if yardim_alanlar.count() > 1 else yardim_alanlar.first(),
                'yardim_turu': yardim_turleri.filter(ad='Nakdi Yardım').first(),
                'aciklama': '''Sayın Yetkililer,

Acil nakdi yardıma ihtiyacım var. Babam hastaneye kaldırıldı ve tedavi masrafları çok yüksek. Aynı zamanda ev kirası ve elektrik faturalarımız birikti.

Yaklaşık 2000 TL civarında bir yardıma ihtiyacımız var. Bu parayı tedavi masrafları ve faturalar için kullanacağız.

Maaşım düşük olduğu için bu yükü kaldıramıyorum. Yardımınızı bekliyorum.

Teşekkürler.''',
                'durum': 'incelemede',
                'atanan_personel': personeller.first() if personeller.exists() else None
            },
            {
                'basvuru_sahibi': yardim_alanlar.first(),
                'yardim_turu': yardim_turleri.filter(ad='Barınma Yardımı').first(),
                'aciklama': '''Merhaba,

Ev sahibim evi satmak istediği için tahliye edilmek zorunda kaldım. Yeni ev bulmaya çalışıyorum ama depozit ve ilk ay kirasını ödemekte zorlanıyorum.

2+1 bir daire için ortalama 3000 TL depozit + 1500 TL kira = 4500 TL'ye ihtiyacım var.

Çalışıyorum ama maaşım bu kadar büyük bir parayı karşılamaya yetmiyor. Geçici olarak akrabalarımda kalıyorum.

Bu konuda yardımcı olabilirseniz çok sevinirim.''',
                'durum': 'onaylandi',
                'atanan_personel': personeller.first() if personeller.exists() else None,
                'karar_tarihi': datetime.now() - timedelta(days=2)
            },
            {
                'basvuru_sahibi': yardim_alanlar.first(),
                'yardim_turu': yardim_turleri.filter(ad='Sağlık Yardımı').first(),
                'aciklama': '''Değerli Yetkililer,

Kronik böbrek hastasıyım ve düzenli diyalize giriyorum. Sağlık masraflarım çok yüksek ve ilaçlarımı almakta zorlanıyorum.

Bu ay ödemem gereken:
- Diyaliz masrafları: 800 TL
- İlaç masrafları: 300 TL
- Kontrole gitme masrafı: 100 TL

Toplam 1200 TL civarında bir yardıma ihtiyacım var.

Emekli maaşım düşük olduğu için bu masrafları karşılamakta zorlanıyorum.''',
                'durum': 'reddedildi',
                'atanan_personel': personeller.first() if personeller.exists() else None,
                'reddetme_gerekcesi': 'Başvuru sahibinin sosyal güvenlik kurumundan aldığı yardım nedeniyle şu an için yeterli desteğe sahip olduğu değerlendirilmiştir. 6 ay sonra tekrar başvurabilir.',
                'karar_tarihi': datetime.now() - timedelta(days=1)
            }
        ]
        
        created_count = 0
        for app_data in sample_applications:
            if app_data['yardim_turu']:  # Yardım türü mevcutsa
                # Aynı başvuru var mı kontrol et
                existing = SosyalYardimBasvurusu.objects.filter(
                    basvuru_sahibi=app_data['basvuru_sahibi'],
                    yardim_turu=app_data['yardim_turu'],
                    aciklama__icontains=app_data['aciklama'][:50]
                ).exists()
                
                if not existing:
                    basvuru_data = {
                        'basvuru_sahibi': app_data['basvuru_sahibi'],
                        'yardim_turu': app_data['yardim_turu'],
                        'aciklama': app_data['aciklama'],
                        'durum': app_data['durum']
                    }
                    
                    if app_data.get('atanan_personel'):
                        basvuru_data['atanan_personel'] = app_data['atanan_personel']
                    
                    if app_data.get('reddetme_gerekcesi'):
                        basvuru_data['reddetme_gerekcesi'] = app_data['reddetme_gerekcesi']
                    
                    basvuru = SosyalYardimBasvurusu.objects.create(**basvuru_data)
                    
                    # Karar tarihi varsa güncelle
                    if app_data.get('karar_tarihi'):
                        basvuru.karar_tarihi = app_data['karar_tarihi']
                        basvuru.save()
                    
                    created_count += 1
                    print(f"✓ {app_data['yardim_turu'].ad} başvurusu oluşturuldu ({app_data['durum']})")
        
        print(f"\nToplam {created_count} örnek başvuru oluşturuldu.")
        
    except Exception as e:
        print(f"Hata: {e}")

def main():
    print("=== Test Verileri Oluşturuluyor ===\n")
    
    # Yardım türlerini oluştur
    yardim_turleri = create_yardim_turleri()
    
    # Örnek başvurular oluştur
    create_sample_applications()
    
    print("\n=== Test verileri başarıyla oluşturuldu! ===")
    print("\nŞimdi frontend uygulamasını kullanarak aşağıdaki özellikleri test edebilirsiniz:")
    print("1. Dashboard - İstatistikler ve grafikler")
    print("2. Başvurular listesi - Filtreleme ve arama")
    print("3. Yeni başvuru oluşturma")
    print("4. Başvuru detayları görüntüleme")

if __name__ == '__main__':
    main() 