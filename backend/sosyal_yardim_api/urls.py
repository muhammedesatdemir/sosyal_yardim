"""
URL configuration for sosyal_yardim_api project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin  # type: ignore
from django.urls import path, include  # type: ignore
from django.http import JsonResponse  # type: ignore

def api_root(request):
    """
    API ana endpoint'i - Mevcut API'lerin listesi
    """
    return JsonResponse({
        'message': 'Sosyal Yardım Takip Sistemi API',
        'version': '1.0.0',
        'endpoints': {
            'admin': '/admin/',
            'auth': '/api/auth/',
            'yardim_basvurulari': '/api/yardim-basvurulari/',
        },
        'auth_endpoints': {
            'login': '/api/auth/login/',
            'register': '/api/auth/register/',
            'profile': '/api/auth/profile/',
            'token_refresh': '/api/auth/token/refresh/',
        },
        'yardim_endpoints': {
            'basvurular': '/api/yardim-basvurulari/basvurular/',
            'yardim_turleri': '/api/yardim-basvurulari/yardim-turleri/',
        }
    })

urlpatterns = [
    path('', api_root, name='api_root'),
    path('admin/', admin.site.urls),
    path('api/', api_root, name='api_root_with_prefix'),
    path('api/auth/', include('users.urls')),
    path('api/yardim-basvurulari/', include('yardim_basvurulari.urls')),
]
