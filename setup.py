#!/usr/bin/env python3
"""
Sosyal Yardım Takip Sistemi - Kurulum Scripti
Bu script projeyi hızlıca kurmak için kullanılır.
"""

import os
import sys
import subprocess
import platform
from pathlib import Path

def print_banner():
    """Proje banner'ını yazdırır"""
    print("=" * 60)
    print("🏥 SOSYAL YARDIM TAKİP SİSTEMİ - KURULUM SİHİRBAZI")
    print("=" * 60)
    print()

def check_python_version():
    """Python versiyonunu kontrol eder"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 veya üzeri gerekli!")
        print(f"   Mevcut versiyon: {sys.version}")
        sys.exit(1)
    print(f"✅ Python {sys.version.split()[0]} tespit edildi")

def check_node():
    """Node.js'in kurulu olup olmadığını kontrol eder"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Node.js {result.stdout.strip()} tespit edildi")
            return True
    except FileNotFoundError:
        pass
    
    print("❌ Node.js bulunamadı!")
    print("   Lütfen https://nodejs.org adresinden Node.js'i indirin")
    return False

def check_npm():
    """npm'in kurulu olup olmadığını kontrol eder"""
    try:
        result = subprocess.run(['npm', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ npm {result.stdout.strip()} tespit edildi")
            return True
    except FileNotFoundError:
        pass
    
    print("❌ npm bulunamadı!")
    return False

def setup_backend():
    """Backend'i kurar"""
    print("\n🔧 Backend kurulumu başlatılıyor...")
    
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print("❌ Backend dizini bulunamadı!")
        return False
    
    os.chdir(backend_dir)
    
    # Virtual environment oluştur
    print("📦 Virtual environment oluşturuluyor...")
    if platform.system() == "Windows":
        subprocess.run([sys.executable, "-m", "venv", "venv"])
    else:
        subprocess.run([sys.executable, "-m", "venv", "venv"])
    
    # Virtual environment'ı aktifleştir
    if platform.system() == "Windows":
        activate_script = backend_dir / "venv" / "Scripts" / "activate.bat"
        pip_path = backend_dir / "venv" / "Scripts" / "pip.exe"
    else:
        activate_script = backend_dir / "venv" / "bin" / "activate"
        pip_path = backend_dir / "venv" / "bin" / "pip"
    
    # Bağımlılıkları yükle
    print("📥 Python bağımlılıkları yükleniyor...")
    subprocess.run([str(pip_path), "install", "-r", "requirements.txt"])
    
    # Environment dosyasını kopyala
    env_example = Path("env.example")
    env_file = Path(".env")
    if env_example.exists() and not env_file.exists():
        print("📋 Environment dosyası oluşturuluyor...")
        with open(env_example, 'r') as f:
            content = f.read()
        with open(env_file, 'w') as f:
            f.write(content)
        print("   .env dosyası oluşturuldu. Lütfen gerekli değerleri düzenleyin.")
    
    # Migration'ları çalıştır
    print("🗄️ Veritabanı migration'ları çalıştırılıyor...")
    python_path = backend_dir / "venv" / "Scripts" / "python.exe" if platform.system() == "Windows" else backend_dir / "venv" / "bin" / "python"
    subprocess.run([str(python_path), "manage.py", "migrate"])
    
    print("✅ Backend kurulumu tamamlandı!")
    os.chdir("..")
    return True

def setup_frontend():
    """Frontend'i kurar"""
    print("\n🎨 Frontend kurulumu başlatılıyor...")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend dizini bulunamadı!")
        return False
    
    os.chdir(frontend_dir)
    
    # Node.js bağımlılıklarını yükle
    print("📥 Node.js bağımlılıkları yükleniyor...")
    subprocess.run(["npm", "install"])
    
    # Environment dosyasını kopyala
    env_example = Path("env.example")
    env_file = Path(".env")
    if env_example.exists() and not env_file.exists():
        print("📋 Environment dosyası oluşturuluyor...")
        with open(env_example, 'r') as f:
            content = f.read()
        with open(env_file, 'w') as f:
            f.write(content)
        print("   .env dosyası oluşturuldu. Lütfen gerekli değerleri düzenleyin.")
    
    print("✅ Frontend kurulumu tamamlandı!")
    os.chdir("..")
    return True

def create_superuser():
    """Superuser oluşturma seçeneği sunar"""
    print("\n👤 Superuser oluşturmak ister misiniz? (y/n): ", end="")
    choice = input().lower()
    
    if choice in ['y', 'yes', 'evet', 'e']:
        print("🔧 Superuser oluşturuluyor...")
        backend_dir = Path("backend")
        os.chdir(backend_dir)
        
        python_path = backend_dir / "venv" / "Scripts" / "python.exe" if platform.system() == "Windows" else backend_dir / "venv" / "bin" / "python"
        subprocess.run([str(python_path), "manage.py", "createsuperuser"])
        
        os.chdir("..")
        print("✅ Superuser oluşturuldu!")

def print_next_steps():
    """Sonraki adımları yazdırır"""
    print("\n" + "=" * 60)
    print("🎉 KURULUM TAMAMLANDI!")
    print("=" * 60)
    print("\n📋 Sonraki adımlar:")
    print("1. Backend'i başlatın:")
    print("   cd backend")
    print("   # Windows:")
    print("   venv\\Scripts\\activate")
    print("   # macOS/Linux:")
    print("   source venv/bin/activate")
    print("   python manage.py runserver")
    print("\n2. Frontend'i başlatın (yeni terminal):")
    print("   cd frontend")
    print("   npm start")
    print("\n3. Tarayıcıda http://localhost:3000 adresini açın")
    print("\n4. Admin paneline http://localhost:8000/admin adresinden erişin")
    print("\n📚 Detaylı bilgi için README.md dosyasını inceleyin")

def main():
    """Ana kurulum fonksiyonu"""
    print_banner()
    
    # Gereksinimleri kontrol et
    print("🔍 Sistem gereksinimleri kontrol ediliyor...")
    check_python_version()
    
    if not check_node():
        sys.exit(1)
    
    if not check_npm():
        sys.exit(1)
    
    print("\n✅ Tüm gereksinimler karşılanıyor!")
    
    # Kurulumları başlat
    if not setup_backend():
        print("❌ Backend kurulumu başarısız!")
        sys.exit(1)
    
    if not setup_frontend():
        print("❌ Frontend kurulumu başarısız!")
        sys.exit(1)
    
    # Superuser oluşturma seçeneği
    create_superuser()
    
    # Sonraki adımları göster
    print_next_steps()

if __name__ == "__main__":
    main()
