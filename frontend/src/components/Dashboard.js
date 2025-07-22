import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  LinearProgress,
  Avatar
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  Assignment,
  CheckCircle,
  Cancel,
  Schedule,
  Visibility
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { basvuruAPI } from '../services/api';

// Renk ve etiket tanımlamaları
const statusColors = {
  beklemede: '#ff9800',
  incelemede: '#2196f3',
  onaylandi: '#4caf50',
  reddedildi: '#f44336',
};

const statusLabels = {
  beklemede: 'Beklemede',
  incelemede: 'İncelemede',
  onaylandi: 'Onaylandı',
  reddedildi: 'Reddedildi',
};

const PIE_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560', '#775DD0'];

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await basvuruAPI.dashboardVerileri();
      setDashboardData(response.data);
    } catch (error) {
      console.error('Dashboard verileri alınamadı:', error);
      setError('Dashboard verileri yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleText = (role) => {
    const roles = {
      'admin': 'Yönetici',
      'social_worker': 'Sosyal Çalışan',
      'beneficiary': 'Yardım Alan',
      'volunteer': 'Gönüllü'
    };
    return roles[role] || role;
  };

  const getStatusColor = (status) => {
    const colors = {
      'beklemede': 'warning',
      'incelemede': 'info',
      'onaylandi': 'success',
      'reddedildi': 'error'
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'beklemede': <Schedule />,
      'incelemede': <Visibility />,
      'onaylandi': <CheckCircle />,
      'reddedildi': <Cancel />
    };
    return icons[status] || <Assignment />;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const { temel_istatistikler, son_7_gun, yardim_turu_dagilimi, son_basvurular, kullanici_verileri } = dashboardData;

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Dashboard
      </Typography>

      {/* Hoş Geldiniz Mesajı */}
      <Paper 
        sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}
      >
        <Grid container alignItems="center" spacing={2}>
          <Grid item>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 56, height: 56 }}>
              <People />
            </Avatar>
          </Grid>
          <Grid item xs>
            <Typography variant="h5" gutterBottom>
              Hoş geldiniz, {user?.first_name}!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              {getRoleText(user?.role)} olarak sisteme giriş yaptınız.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* İstatistik Kartları */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Toplam Başvuru
                  </Typography>
                  <Typography variant="h4" component="div">
                    {temel_istatistikler.toplam_basvuru}
                  </Typography>
                </Box>
                <Assignment color="primary" sx={{ fontSize: 40 }} />
              </Box>
              {temel_istatistikler.aylik_degisim !== 0 && (
                <Box display="flex" alignItems="center" mt={1}>
                  {temel_istatistikler.aylik_degisim > 0 ? (
                    <TrendingUp color="success" sx={{ mr: 0.5 }} />
                  ) : (
                    <TrendingDown color="error" sx={{ mr: 0.5 }} />
                  )}
                  <Typography 
                    variant="body2" 
                    color={temel_istatistikler.aylik_degisim > 0 ? 'success.main' : 'error.main'}
                  >
                    %{Math.abs(temel_istatistikler.aylik_degisim).toFixed(1)} geçen aya göre
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Beklemede
                  </Typography>
                  <Typography variant="h4" component="div">
                    {temel_istatistikler.beklemede}
                  </Typography>
                </Box>
                <Schedule color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Onaylanan
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main">
                    {temel_istatistikler.onaylandi}
                  </Typography>
                </Box>
                <CheckCircle color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Bu Ay
                  </Typography>
                  <Typography variant="h4" component="div">
                    {temel_istatistikler.bu_ay}
                  </Typography>
                </Box>
                <TrendingUp color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Yardım Türü Dağılımı */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Yardım Türü Dağılımı
            </Typography>
            {yardim_turu_dagilimi.map((item, index) => (
              <Box key={index} sx={{ mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body1">{item.ad}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.sayi} (%{item.oran})
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={item.oran} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Son Başvurular */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Son Başvurular
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Başvuru Sahibi</TableCell>
                    <TableCell>Yardım Türü</TableCell>
                    <TableCell>Durum</TableCell>
                    <TableCell>Tarih</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {son_basvurular.map((basvuru) => (
                    <TableRow key={basvuru.id}>
                      <TableCell>
                        <Typography variant="body2">
                          {basvuru.basvuru_sahibi}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {basvuru.yardim_turu}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(basvuru.durum_kodu)}
                          label={basvuru.durum}
                          color={getStatusColor(basvuru.durum_kodu)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(basvuru.basvuru_tarihi)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Son 7 Günlük Aktivite */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Son 7 Günlük Aktivite
            </Typography>
            <Grid container spacing={2}>
              {son_7_gun.map((gun, index) => (
                <Grid item xs key={index}>
                  <Box textAlign="center">
                    <Typography variant="body2" color="text.secondary">
                      {gun.gun.slice(0, 3)}
                    </Typography>
                    <Typography variant="h6" sx={{ my: 1 }}>
                      {gun.basvuru_sayisi}
                    </Typography>
                    <Box 
                      sx={{ 
                        height: Math.max(gun.basvuru_sayisi * 10, 5),
                        backgroundColor: 'primary.main',
                        borderRadius: 1,
                        mx: 'auto',
                        width: 20
                      }}
                    />
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Kullanıcı Bilgileri */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Kullanıcı Bilgileri
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                <strong>Ad Soyad:</strong> {user?.full_name}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>E-posta:</strong> {user?.email}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Rol:</strong> {getRoleText(user?.role)}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Durum:</strong> 
                <Chip 
                  label={user?.is_active ? 'Aktif' : 'Pasif'} 
                  color={user?.is_active ? 'success' : 'error'}
                  size="small"
                  sx={{ ml: 1 }}
                />
              </Typography>
              {user?.phone_number && (
                <Typography variant="body2" gutterBottom>
                  <strong>Telefon:</strong> {user.phone_number}
                </Typography>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard; 