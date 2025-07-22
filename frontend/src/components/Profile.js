import React, { useState, useRef } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  TextField,
  Button,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  Edit as EditIcon,
  Lock as LockIcon,
  PhotoCamera as PhotoCameraIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';

const TabPanel = React.memo(({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
));

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const fileInputRef = useRef(null);

  // Profil düzenleme form verileri
  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone_number: user?.phone_number || '',
    date_of_birth: user?.date_of_birth || '',
    address: user?.address || ''
  });

  // Şifre değiştirme form verileri
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  const [errors, setErrors] = useState({});

  const getRoleText = (role) => {
    const roles = {
      'admin': 'Yönetici',
      'social_worker': 'Sosyal Çalışan',
      'beneficiary': 'Yardım Alan',
      'volunteer': 'Gönüllü'
    };
    return roles[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      'admin': 'error',
      'social_worker': 'warning',
      'beneficiary': 'info',
      'volunteer': 'success'
    };
    return colors[role] || 'default';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Belirtilmemiş';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setMessage('');
    setErrors({});
  };

  const handleEditToggle = () => {
    if (editMode) {
      // İptal et - formları sıfırla
      setProfileForm({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        phone_number: user?.phone_number || '',
        date_of_birth: user?.date_of_birth || '',
        address: user?.address || ''
      });
      setErrors({});
      setMessage('');
    }
    setEditMode(!editMode);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    
    // Telefon numarası için özel validasyon
    if (name === 'phone_number') {
      const numericValue = value.replace(/\D/g, '');
      if (numericValue.length <= 10) {
        setProfileForm(prev => ({ ...prev, [name]: numericValue }));
      }
    } else {
      setProfileForm(prev => ({ ...prev, [name]: value }));
    }
    
    // Hata mesajını temizle
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
    
    // Hata mesajını temizle
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateProfileForm = () => {
    const newErrors = {};
    
    if (!profileForm.first_name.trim()) {
      newErrors.first_name = 'Ad alanı zorunludur';
    }
    
    if (!profileForm.last_name.trim()) {
      newErrors.last_name = 'Soyad alanı zorunludur';
    }
    
    if (profileForm.phone_number) {
      if (profileForm.phone_number.length !== 10) {
        newErrors.phone_number = 'Telefon numarası 10 haneli olmalıdır';
      } else if (profileForm.phone_number.startsWith('0')) {
        newErrors.phone_number = 'Telefon numarası 0 ile başlamamalıdır';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    
    if (!passwordForm.current_password) {
      newErrors.current_password = 'Mevcut şifre gereklidir';
    }
    
    if (!passwordForm.new_password) {
      newErrors.new_password = 'Yeni şifre gereklidir';
    } else if (passwordForm.new_password.length < 8) {
      newErrors.new_password = 'Şifre en az 8 karakter olmalıdır';
    }
    
    if (!passwordForm.confirm_password) {
      newErrors.confirm_password = 'Şifre tekrarı gereklidir';
    } else if (passwordForm.new_password !== passwordForm.confirm_password) {
      newErrors.confirm_password = 'Şifreler eşleşmiyor';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSave = async () => {
    if (!validateProfileForm()) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await authAPI.updateProfile(profileForm);
      await refreshUser();
      setEditMode(false);
      setMessage('Profil bilgileriniz başarıyla güncellendi.');
      setMessageType('success');
    } catch (error) {
      console.error('Profil güncelleme hatası:', error);
      if (error.response?.data) {
        const errorMessages = Object.values(error.response.data).flat();
        setMessage(errorMessages.join(' '));
      } else {
        setMessage('Profil güncellenirken bir hata oluştu.');
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSave = async () => {
    if (!validatePasswordForm()) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await authAPI.changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      });
      
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      setPasswordDialogOpen(false);
      setMessage('Şifreniz başarıyla değiştirildi.');
      setMessageType('success');
    } catch (error) {
      console.error('Şifre değiştirme hatası:', error);

      // Backend'den gelen spesifik hata mesajlarını işle
      if (error.response?.data) {
        const errorData = error.response.data;
        // Gelen hataları tek bir string'de birleştir
        const errorMessages = Object.keys(errorData).map(key => {
          const messages = Array.isArray(errorData[key]) ? errorData[key].join(' ') : errorData[key];
          // Alan adını daha okunabilir yap (örn: "current_password" -> "Mevcut Şifre")
          const fieldName = {
            current_password: 'Mevcut şifre',
            new_password: 'Yeni şifre',
            non_field_errors: ''
          }[key] || key;
          return fieldName ? `${fieldName}: ${messages}` : messages;
        }).join('\n');
        
        setMessage(errorMessages || 'Şifre değiştirilirken bir hata oluştu.');
      } else {
        setMessage('Şifre değiştirilirken bir sunucu hatası oluştu.');
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Dosya boyutu kontrolü (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setMessage('Dosya boyutu 2MB\'dan küçük olmalıdır.');
      setMessageType('error');
      return;
    }

    // Dosya tipi kontrolü
    if (!file.type.startsWith('image/')) {
      setMessage('Sadece resim dosyaları yüklenebilir.');
      setMessageType('error');
      return;
    }

    // TODO: Avatar yükleme API'si eklendiğinde burada kullanılacak
    setMessage('Avatar yükleme özelliği yakında eklenecek.');
    setMessageType('info');
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <Grid container alignItems="center" spacing={3}>
            <Grid item>
              <Box position="relative">
                <Avatar 
                  sx={{ 
                    width: 80, 
                    height: 80, 
                    bgcolor: 'rgba(255,255,255,0.2)',
                    fontSize: '2rem'
                  }}
                >
                  {user?.first_name?.[0]}{user?.last_name?.[0]}
                </Avatar>
                <IconButton
                  sx={{
                    position: 'absolute',
                    bottom: -5,
                    right: -5,
                    bgcolor: 'white',
                    '&:hover': { bgcolor: 'grey.100' }
                  }}
                  size="small"
                  onClick={handleAvatarClick}
                >
                  <PhotoCameraIcon fontSize="small" color="action" />
                </IconButton>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </Box>
            </Grid>
            <Grid item xs>
              <Typography variant="h4" gutterBottom>
                {user?.full_name || `${user?.first_name} ${user?.last_name}`}
              </Typography>
              <Chip 
                label={getRoleText(user?.role)} 
                sx={{ 
                  bgcolor: 'rgba(255,255,255,0.2)', 
                  color: 'white',
                  fontWeight: 'bold'
                }}
              />
              <Typography variant="body1" sx={{ mt: 1, opacity: 0.9 }}>
                {user?.email}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
            variant="fullWidth"
          >
            <Tab icon={<PersonIcon />} label="Profil Bilgileri" />
            <Tab icon={<LockIcon />} label="Güvenlik" />
          </Tabs>
        </Paper>

        {/* Messages */}
        {message && (
          <Alert severity={messageType} sx={{ mb: 3 }}>
            {message}
          </Alert>
        )}

        {/* Tab Panels */}
        <Paper sx={{ p: 3 }}>
          {/* Profil Bilgileri Tab */}
          <TabPanel value={tabValue} index={0}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6">
                Kişisel Bilgiler
              </Typography>
              <Button
                variant={editMode ? "outlined" : "contained"}
                startIcon={editMode ? <CancelIcon /> : <EditIcon />}
                onClick={handleEditToggle}
                disabled={loading}
              >
                {editMode ? 'İptal' : 'Düzenle'}
              </Button>
            </Box>

            <form onSubmit={(e) => { e.preventDefault(); handleProfileSave(); }}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Ad"
                    name="first_name"
                    value={editMode ? profileForm.first_name : user?.first_name || ''}
                    onChange={handleProfileChange}
                    disabled={!editMode || loading}
                    error={!!errors.first_name}
                    helperText={errors.first_name}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Soyad"
                    name="last_name"
                    value={editMode ? profileForm.last_name : user?.last_name || ''}
                    onChange={handleProfileChange}
                    disabled={!editMode || loading}
                    error={!!errors.last_name}
                    helperText={errors.last_name}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="E-posta"
                    value={user?.email || ''}
                    disabled
                    helperText="E-posta adresi değiştirilemez"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Telefon Numarası"
                    name="phone_number"
                    placeholder="5051234567"
                    value={editMode ? profileForm.phone_number : user?.phone_number || ''}
                    onChange={handleProfileChange}
                    disabled={!editMode || loading}
                    error={!!errors.phone_number}
                    helperText={errors.phone_number || "Başında 0 olmadan 10 haneli telefon numarası"}
                    inputProps={{ maxLength: 10 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Doğum Tarihi"
                    name="date_of_birth"
                    type="date"
                    value={editMode ? profileForm.date_of_birth : user?.date_of_birth || ''}
                    onChange={handleProfileChange}
                    disabled={!editMode || loading}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Rol"
                    value={getRoleText(user?.role)}
                    disabled
                    helperText="Rol değiştirilemez"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Adres"
                    name="address"
                    value={editMode ? profileForm.address : user?.address || ''}
                    onChange={handleProfileChange}
                    disabled={!editMode || loading}
                  />
                </Grid>

                {editMode && (
                  <Grid item xs={12}>
                    <Box display="flex" gap={2} justifyContent="flex-end">
                      <Button
                        variant="outlined"
                        onClick={handleEditToggle}
                        disabled={loading}
                      >
                        İptal
                      </Button>
                      <Button
                        variant="contained"
                        type="submit"
                        startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                        disabled={loading}
                      >
                        {loading ? 'Kaydediliyor...' : 'Kaydet'}
                      </Button>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </form>

            <Divider sx={{ my: 3 }} />

            {/* Hesap Bilgileri */}
            <Typography variant="h6" gutterBottom>
              Hesap Bilgileri
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Kayıt Tarihi
                </Typography>
                <Typography variant="body1">
                  {formatDate(user?.created_at)}
                </Typography>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Son Güncelleme
                </Typography>
                <Typography variant="body1">
                  {formatDate(user?.updated_at)}
                </Typography>
              </Grid>
              
              <Grid item xs={12}>
                <Box display="flex" gap={1} flexWrap="wrap">
                  <Chip 
                    label={user?.is_active ? 'Aktif' : 'Pasif'} 
                    color={user?.is_active ? 'success' : 'error'}
                    size="small"
                  />
                  <Chip 
                    label={user?.is_verified ? 'E-posta Doğrulanmış' : 'E-posta Doğrulanmamış'} 
                    color={user?.is_verified ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Güvenlik Tab */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" gutterBottom>
              Şifre Yönetimi
            </Typography>
            
            <Typography variant="body2" color="text.secondary" paragraph>
              Hesabınızın güvenliği için düzenli olarak şifrenizi değiştirin.
            </Typography>

            <Button
              variant="contained"
              startIcon={<LockIcon />}
              onClick={() => setPasswordDialogOpen(true)}
              sx={{ mb: 3 }}
            >
              Şifre Değiştir
            </Button>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Güvenlik Önerileri
            </Typography>
            
            <Box component="ul" sx={{ pl: 2 }}>
              <Typography component="li" variant="body2" gutterBottom>
                Şifreniz en az 8 karakter olmalıdır
              </Typography>
              <Typography component="li" variant="body2" gutterBottom>
                Büyük harf, küçük harf, rakam ve özel karakter kullanın
              </Typography>
              <Typography component="li" variant="body2" gutterBottom>
                Şifrenizi başkalarıyla paylaşmayın
              </Typography>
              <Typography component="li" variant="body2" gutterBottom>
                Düzenli olarak şifrenizi değiştirin
              </Typography>
            </Box>
          </TabPanel>
        </Paper>

        {/* Şifre Değiştirme Dialog */}
        <Dialog
          open={passwordDialogOpen}
          onClose={() => setPasswordDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Şifre Değiştir
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }}>
              <TextField
                fullWidth
                type="password"
                label="Mevcut Şifre"
                name="current_password"
                value={passwordForm.current_password}
                onChange={handlePasswordChange}
                error={!!errors.current_password}
                helperText={errors.current_password}
                margin="normal"
              />
              
              <TextField
                fullWidth
                type="password"
                label="Yeni Şifre"
                name="new_password"
                value={passwordForm.new_password}
                onChange={handlePasswordChange}
                error={!!errors.new_password}
                helperText={errors.new_password}
                margin="normal"
              />
              
              <TextField
                fullWidth
                type="password"
                label="Yeni Şifre (Tekrar)"
                name="confirm_password"
                value={passwordForm.confirm_password}
                onChange={handlePasswordChange}
                error={!!errors.confirm_password}
                helperText={errors.confirm_password}
                margin="normal"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setPasswordDialogOpen(false);
                setPasswordForm({
                  current_password: '',
                  new_password: '',
                  confirm_password: ''
                });
                setErrors({});
              }}
              disabled={loading}
            >
              İptal
            </Button>
            <Button
              variant="contained"
              onClick={handlePasswordSave}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
            >
              {loading ? 'Değiştiriliyor...' : 'Şifre Değiştir'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default Profile; 