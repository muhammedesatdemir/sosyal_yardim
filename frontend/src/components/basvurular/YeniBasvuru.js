import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Step,
  Stepper,
  StepLabel
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  Send as SendIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { basvuruAPI, yardimTuruAPI } from '../../services/api';

const YeniBasvuru = () => {
  const [formData, setFormData] = useState({
    yardim_turu: '',
    aciklama: ''
  });
  const [yardimTurleri, setYardimTurleri] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');

  const { user } = useAuth();
  const navigate = useNavigate();

  const steps = ['Yardım Türü Seçimi', 'Başvuru Detayları', 'Başvuru Gönderimi'];
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    fetchYardimTurleri();
  }, []);

  const fetchYardimTurleri = async () => {
    try {
      setLoadingTypes(true);
      setMessage('');
      const response = await yardimTuruAPI.list();
      
      // Yardım türleri verisini güvenli şekilde set edelim
      if (response.data && Array.isArray(response.data)) {
        setYardimTurleri(response.data);
      } else if (response.data && response.data.results && Array.isArray(response.data.results)) {
        setYardimTurleri(response.data.results);
      } else {
        console.warn('Yardım türleri için beklenmeyen veri yapısı:', response.data);
        setYardimTurleri([]);
        setMessage('Yardım türleri yüklenirken bir sorun oluştu.');
        setMessageType('warning');
      }
    } catch (error) {
      console.error('Yardım türleri alınamadı:', error);
      setYardimTurleri([]); // Hata durumunda boş array
      setMessage('Yardım türleri yüklenirken bir hata oluştu.');
      setMessageType('error');
    } finally {
      setLoadingTypes(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Hata mesajını temizle
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.yardim_turu) {
      newErrors.yardim_turu = 'Yardım türü seçimi zorunludur';
    }

    if (!formData.aciklama) {
      newErrors.aciklama = 'Başvuru açıklaması zorunludur';
    } else if (formData.aciklama.length < 20) {
      newErrors.aciklama = 'Açıklama en az 20 karakter olmalıdır';
    } else if (formData.aciklama.length > 1000) {
      newErrors.aciklama = 'Açıklama en fazla 1000 karakter olabilir';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (activeStep === 0 && !formData.yardim_turu) {
      setErrors({ yardim_turu: 'Yardım türü seçimi zorunludur' });
      return;
    }
    if (activeStep === 1) {
      if (!formData.aciklama) {
        setErrors({ aciklama: 'Başvuru açıklaması zorunludur' });
        return;
      }
      if (formData.aciklama.length < 20) {
        setErrors({ aciklama: 'Açıklama en az 20 karakter olmalıdır' });
        return;
      }
    }
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await basvuruAPI.create(formData);
      
      setMessage('Başvurunuz başarıyla oluşturuldu. Başvuru durumunuzu takip edebilirsiniz.');
      setMessageType('success');
      
      // 2 saniye sonra başvurular sayfasına yönlendir
      setTimeout(() => {
        navigate('/basvurular');
      }, 2000);
      
    } catch (error) {
      console.error('Başvuru oluşturma hatası:', error);
      if (error.response?.data?.detail) {
        setMessage(error.response.data.detail);
      } else if (error.response?.data) {
        const errorMessages = Object.values(error.response.data).flat();
        setMessage(errorMessages.join(' '));
      } else {
        setMessage('Başvuru oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
      }
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const getSelectedYardimTuru = () => {
    return Array.isArray(yardimTurleri) ? yardimTurleri.find(yt => yt.id === formData.yardim_turu) : null;
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Yardım Türü Seçimi
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Lütfen ihtiyacınız olan yardım türünü seçiniz.
            </Typography>
            
            {loadingTypes ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={2}>
                {Array.isArray(yardimTurleri) && yardimTurleri.map((yardimTuru) => (
                  <Grid item xs={12} sm={6} md={4} key={yardimTuru.id}>
                    <Card 
                      sx={{ 
                        cursor: 'pointer',
                        border: formData.yardim_turu === yardimTuru.id ? 2 : 1,
                        borderColor: formData.yardim_turu === yardimTuru.id ? 'primary.main' : 'divider',
                        '&:hover': {
                          borderColor: 'primary.main',
                          transform: 'translateY(-2px)',
                          transition: 'all 0.2s'
                        }
                      }}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, yardim_turu: yardimTuru.id }));
                        setErrors(prev => ({ ...prev, yardim_turu: '' }));
                      }}
                    >
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {yardimTuru.ad}
                        </Typography>
                        {yardimTuru.aciklama && (
                          <Typography variant="body2" color="text.secondary">
                            {yardimTuru.aciklama}
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
            
            {errors.yardim_turu && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {errors.yardim_turu}
              </Alert>
            )}
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Başvuru Detayları
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Başvurunuzun detaylarını açıklayınız. Ne tür yardıma ihtiyacınız olduğunu ve mevcut durumunuzu belirtiniz.
            </Typography>

            {getSelectedYardimTuru() && (
              <Alert severity="info" sx={{ mb: 3 }}>
                <strong>Seçilen Yardım Türü:</strong> {getSelectedYardimTuru().ad}
              </Alert>
            )}

            <TextField
              fullWidth
              multiline
              rows={8}
              name="aciklama"
              label="Başvuru Açıklaması"
              placeholder="Başvuru sebebinizi, mevcut durumunuzu ve ihtiyacınızı detaylı olarak açıklayınız..."
              value={formData.aciklama}
              onChange={handleChange}
              error={!!errors.aciklama}
              helperText={
                errors.aciklama || 
                `${formData.aciklama.length}/1000 karakter (minimum 20 karakter)`
              }
              disabled={loading}
            />
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Başvuru Özeti
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Başvuru bilgilerinizi kontrol ediniz ve göndermek için onaylayınız.
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    <strong>Başvuru Sahibi Bilgileri</strong>
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Ad Soyad:</strong> {user?.full_name}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>E-posta:</strong> {user?.email}
                  </Typography>
                  {user?.phone_number && (
                    <Typography variant="body2" gutterBottom>
                      <strong>Telefon:</strong> +90 {user.phone_number}
                    </Typography>
                  )}
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    <strong>Başvuru Bilgileri</strong>
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Yardım Türü:</strong> {getSelectedYardimTuru()?.ad}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Başvuru Tarihi:</strong> {new Date().toLocaleDateString('tr-TR')}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Durum:</strong> Beklemede
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12}>
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    <strong>Başvuru Açıklaması</strong>
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {formData.aciklama}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        );

      default:
        return 'Bilinmeyen adım';
    }
  };

  if (loadingTypes) {
    return (
      <Container maxWidth="md">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          {/* Header */}
          <Box display="flex" alignItems="center" mb={4}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/basvurular')}
              sx={{ mr: 2 }}
            >
              Geri
            </Button>
            <Box display="flex" alignItems="center" flex={1}>
              <AssignmentIcon sx={{ mr: 2, color: 'primary.main', fontSize: 32 }} />
              <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                Yeni Başvuru
              </Typography>
            </Box>
          </Box>

          {/* Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Messages */}
          {message && (
            <Alert severity={messageType} sx={{ mb: 3 }}>
              {message}
            </Alert>
          )}

          {/* Step Content */}
          <Box sx={{ mb: 4, minHeight: 300 }}>
            {renderStepContent(activeStep)}
          </Box>

          {/* Navigation Buttons */}
          <Box display="flex" justifyContent="space-between">
            <Button
              disabled={activeStep === 0 || loading}
              onClick={handleBack}
            >
              Geri
            </Button>
            
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
                  size="large"
                >
                  {loading ? 'Gönderiliyor...' : 'Başvuruyu Gönder'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={loading}
                  size="large"
                >
                  İleri
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default YeniBasvuru; 