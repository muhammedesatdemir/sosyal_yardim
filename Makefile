# Sosyal Yardım Takip Sistemi - Makefile
# Bu dosya proje yönetimi için kullanışlı komutlar sağlar

.PHONY: help install install-backend install-frontend setup run run-backend run-frontend test test-backend test-frontend clean clean-backend clean-frontend migrate superuser shell collectstatic lint format docker-build docker-run docker-stop

# Varsayılan hedef
help:
	@echo "🏥 Sosyal Yardım Takip Sistemi - Makefile Komutları"
	@echo "=================================================="
	@echo ""
	@echo "📦 Kurulum Komutları:"
	@echo "  install          - Tüm bağımlılıkları kurar (backend + frontend)"
	@echo "  install-backend  - Sadece backend bağımlılıklarını kurar"
	@echo "  install-frontend - Sadece frontend bağımlılıklarını kurar"
	@echo "  setup            - Otomatik kurulum script'ini çalıştırır"
	@echo ""
	@echo "🚀 Çalıştırma Komutları:"
	@echo "  run              - Backend ve frontend'i ayrı terminallerde başlatır"
	@echo "  run-backend      - Sadece backend'i başlatır"
	@echo "  run-frontend     - Sadece frontend'i başlatır"
	@echo ""
	@echo "🧪 Test Komutları:"
	@echo "  test             - Tüm testleri çalıştırır"
	@echo "  test-backend     - Backend testlerini çalıştırır"
	@echo "  test-frontend    - Frontend testlerini çalıştırır"
	@echo ""
	@echo "🔧 Yönetim Komutları:"
	@echo "  migrate          - Database migration'larını çalıştırır"
	@echo "  superuser        - Django superuser oluşturur"
	@echo "  shell            - Django shell'i açar"
	@echo "  collectstatic    - Static dosyaları toplar"
	@echo ""
	@echo "🧹 Temizlik Komutları:"
	@echo "  clean            - Tüm cache ve build dosyalarını temizler"
	@echo "  clean-backend    - Backend cache dosyalarını temizler"
	@echo "  clean-frontend   - Frontend build dosyalarını temizler"
	@echo ""
	@echo "🐳 Docker Komutları:"
	@echo "  docker-build     - Docker image'larını oluşturur"
	@echo "  docker-run       - Docker container'larını başlatır"
	@echo "  docker-stop      - Docker container'larını durdurur"

# Kurulum komutları
install: install-backend install-frontend

install-backend:
	@echo "🔧 Backend bağımlılıkları kuruluyor..."
	cd backend && python -m venv venv
	cd backend && venv/bin/pip install -r requirements.txt
	@echo "✅ Backend kurulumu tamamlandı!"

install-frontend:
	@echo "🎨 Frontend bağımlılıkları kuruluyor..."
	cd frontend && npm install
	@echo "✅ Frontend kurulumu tamamlandı!"

setup:
	@echo "🚀 Otomatik kurulum başlatılıyor..."
	python setup.py

# Çalıştırma komutları
run: run-backend run-frontend

run-backend:
	@echo "🚀 Backend başlatılıyor..."
	cd backend && source venv/bin/activate && python manage.py runserver

run-frontend:
	@echo "🎨 Frontend başlatılıyor..."
	cd frontend && npm start

# Test komutları
test: test-backend test-frontend

test-backend:
	@echo "🧪 Backend testleri çalıştırılıyor..."
	cd backend && source venv/bin/activate && python manage.py test

test-frontend:
	@echo "🧪 Frontend testleri çalıştırılıyor..."
	cd frontend && npm test

# Yönetim komutları
migrate:
	@echo "🗄️ Database migration'ları çalıştırılıyor..."
	cd backend && source venv/bin/activate && python manage.py migrate

superuser:
	@echo "👤 Superuser oluşturuluyor..."
	cd backend && source venv/bin/activate && python manage.py createsuperuser

shell:
	@echo "🐍 Django shell açılıyor..."
	cd backend && source venv/bin/activate && python manage.py shell

collectstatic:
	@echo "📁 Static dosyalar toplanıyor..."
	cd backend && source venv/bin/activate && python manage.py collectstatic --noinput

# Temizlik komutları
clean: clean-backend clean-frontend

clean-backend:
	@echo "🧹 Backend cache dosyaları temizleniyor..."
	find backend -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find backend -name "*.pyc" -delete 2>/dev/null || true
	@echo "✅ Backend temizliği tamamlandı!"

clean-frontend:
	@echo "🧹 Frontend build dosyaları temizleniyor..."
	cd frontend && rm -rf build node_modules/.cache 2>/dev/null || true
	@echo "✅ Frontend temizliği tamamlandı!"

# Docker komutları (opsiyonel)
docker-build:
	@echo "🐳 Docker image'ları oluşturuluyor..."
	docker-compose build

docker-run:
	@echo "🐳 Docker container'ları başlatılıyor..."
	docker-compose up -d

docker-stop:
	@echo "🐳 Docker container'ları durduruluyor..."
	docker-compose down

# Windows için özel komutlar
install-backend-windows:
	@echo "🔧 Backend bağımlılıkları kuruluyor (Windows)..."
	cd backend && python -m venv venv
	cd backend && venv\Scripts\pip install -r requirements.txt
	@echo "✅ Backend kurulumu tamamlandı!"

run-backend-windows:
	@echo "🚀 Backend başlatılıyor (Windows)..."
	cd backend && venv\Scripts\activate && python manage.py runserver

# Yardımcı komutlar
status:
	@echo "📊 Proje durumu kontrol ediliyor..."
	@echo "Backend:"
	@cd backend && ls -la venv/bin/python 2>/dev/null && echo "✅ Virtual environment mevcut" || echo "❌ Virtual environment bulunamadı"
	@echo "Frontend:"
	@cd frontend && ls -la node_modules 2>/dev/null && echo "✅ Node modules mevcut" || echo "❌ Node modules bulunamadı"

logs:
	@echo "📋 Son log'lar gösteriliyor..."
	@cd backend && tail -f *.log 2>/dev/null || echo "Log dosyası bulunamadı"

# Geliştirici komutları
dev-setup: install
	@echo "🔧 Geliştirici ortamı hazırlanıyor..."
	cd backend && source venv/bin/activate && python manage.py migrate
	@echo "✅ Geliştirici ortamı hazır!"

dev-run: dev-setup
	@echo "🚀 Geliştirici sunucuları başlatılıyor..."
	@echo "Backend: http://localhost:8000"
	@echo "Frontend: http://localhost:3000"
	@echo "Admin: http://localhost:8000/admin"
	make run
