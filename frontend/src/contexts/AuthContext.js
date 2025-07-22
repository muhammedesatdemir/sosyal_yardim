import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Axios base URL ayarı
axios.defaults.baseURL = 'http://localhost:8000';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('accessToken'));

  // Axios interceptor - her isteğe token ekle
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token süresi dolmuş, logout yap
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [token]);

  // Sayfa yüklendiğinde token kontrolü
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('accessToken');
      if (storedToken) {
        setToken(storedToken);
        try {
          // Kullanıcı bilgilerini al
          const response = await axios.get('/api/auth/profile/', {
            headers: { Authorization: `Bearer ${storedToken}` }
          });
          setUser(response.data);
        } catch (error) {
          // Token geçersiz, temizle
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setToken(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      console.log('🔍 Login attempt:', { email }); // Debug log
      
      const response = await axios.post('/api/auth/login/', {
        email,
        password
      });

      console.log('✅ Login response:', response.data); // Debug log

      const { user: userData, tokens } = response.data;
      
      // Token'ları localStorage'a kaydet
      localStorage.setItem('accessToken', tokens.access);
      localStorage.setItem('refreshToken', tokens.refresh);
      
      setToken(tokens.access);
      setUser(userData);
      
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('❌ Login error:', error); // Debug log
      console.error('Error response:', error.response?.data); // Debug log
      
      let message = 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        message = errorData.email?.[0] || 
                 errorData.password?.[0] || 
                 errorData.non_field_errors?.[0] ||
                 errorData.detail ||
                 message;
      } else if (error.code === 'ERR_NETWORK') {
        message = 'Sunucuya bağlanılamıyor. Backend server\'ının çalıştığından emin olun.';
      }
      
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register/', userData);
      
      const { user: newUser, tokens } = response.data;
      
      // Token'ları localStorage'a kaydet
      localStorage.setItem('accessToken', tokens.access);
      localStorage.setItem('refreshToken', tokens.refresh);
      
      setToken(tokens.access);
      setUser(newUser);
      
      return { success: true, message: response.data.message };
    } catch (error) {
      const errors = error.response?.data;
      let message = 'Kayıt işlemi başarısız.';
      
      if (errors) {
        if (errors.email) message = errors.email[0];
        else if (errors.password) message = errors.password[0];
        else if (errors.non_field_errors) message = errors.non_field_errors[0];
      }
      
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await axios.post('/api/auth/logout/', {
          refresh: refreshToken
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Her durumda local storage'ı temizle
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setToken(null);
      setUser(null);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await axios.put('/api/auth/profile/', profileData);
      setUser(response.data.user);
      return { success: true, message: response.data.message };
    } catch (error) {
      const message = error.response?.data?.detail || 'Profil güncellenirken hata oluştu.';
      return { success: false, message };
    }
  };

  const refreshUser = async () => {
    try {
      if (token) {
        const response = await axios.get('/api/auth/profile/');
        setUser(response.data);
        return { success: true };
      }
    } catch (error) {
      console.error('Kullanıcı bilgileri yenilenemedi:', error);
      return { success: false };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    refreshUser,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 