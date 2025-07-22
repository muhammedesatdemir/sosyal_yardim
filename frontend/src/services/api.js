import axios from 'axios';

// API base URL - environment'a göre otomatik ayarlanır
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? process.env.REACT_APP_API_URL || 'https://your-backend-app.railway.app'
  : 'http://localhost:8000';

// Axios instance oluştur
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - JWT token'ı ekle
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - token yenileme
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/api/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          localStorage.setItem('accessToken', access);

          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API'leri
export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  logout: () => api.post('/auth/logout/'),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
};

// Yardım Türleri API'leri
export const yardimTuruAPI = {
  list: () => api.get('/yardim-basvurulari/yardim-turleri/'),
  get: (id) => api.get(`/yardim-basvurulari/yardim-turleri/${id}/`),
  create: (data) => api.post('/yardim-basvurulari/yardim-turleri/', data),
  update: (id, data) => api.put(`/yardim-basvurulari/yardim-turleri/${id}/`, data),
  delete: (id) => api.delete(`/yardim-basvurulari/yardim-turleri/${id}/`),
};

// Sosyal Yardım Başvuruları API'leri
export const basvuruAPI = {
  list: (params = {}) => api.get('/yardim-basvurulari/basvurular/', { params }),
  get: (id) => api.get(`/yardim-basvurulari/basvurular/${id}/`),
  create: (data) => api.post('/yardim-basvurulari/basvurular/', data),
  update: (id, data) => api.put(`/yardim-basvurulari/basvurular/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`/yardim-basvurulari/basvurular/${id}/`, data),
  delete: (id) => api.delete(`/yardim-basvurulari/basvurular/${id}/`),
  
  // Özel endpoint'ler
  atamaYap: (id, personelId) => api.post(`/yardim-basvurulari/basvurular/${id}/atama-yap/`, { personel_id: personelId }),
  durumGuncelle: (id, durum, reddetmeGerekcesi = null) => 
    api.post(`/yardim-basvurulari/basvurular/${id}/durum-guncelle/`, { 
      durum, 
      reddetme_gerekcesi: reddetmeGerekcesi 
    }),
  istatistikler: () => api.get('/yardim-basvurulari/basvurular/istatistikler/'),
  dashboardVerileri: () => api.get('/yardim-basvurulari/basvurular/dashboard_verileri/'),
  personelAtamalari: () => api.get('/yardim-basvurulari/basvurular/personel-atamalari/'),
  getYardimTurleri: () => yardimTuruAPI.list(),
};

export default api; 