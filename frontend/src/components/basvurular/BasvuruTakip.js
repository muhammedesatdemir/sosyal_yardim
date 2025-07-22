import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,

  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Edit as EditIcon,
  History as HistoryIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  HourglassEmpty as HourglassEmptyIcon,
  Visibility as VisibilityIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  Description as DescriptionIcon,
  Phone as PhoneIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { basvuruAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const BasvuruTakip = () => {
  const { user } = useAuth();
  const [basvurular, setBasvurular] = useState([]);
  const [filteredBasvurular, setFilteredBasvurular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBasvuru, setSelectedBasvuru] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');

  // Filtreleme state'leri
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [yardimTurleri, setYardimTurleri] = useState([]);


  // Durum güncelleme form
  const [statusForm, setStatusForm] = useState({
    durum: '',
    reddetme_gerekcesi: ''
  });

  const durum_secenekleri = [
    { value: 'beklemede', label: 'Beklemede', color: 'warning', icon: <HourglassEmptyIcon /> },
    { value: 'incelemede', label: 'İncelemede', color: 'info', icon: <SearchIcon /> },
    { value: 'onaylandi', label: 'Onaylandı', color: 'success', icon: <CheckCircleIcon /> },
    { value: 'reddedildi', label: 'Reddedildi', color: 'error', icon: <CancelIcon /> }
  ];

  const getDurumData = (durum) => {
    return durum_secenekleri.find(d => d.value === durum) || durum_secenekleri[0];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Bilinmiyor';
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatShortDate = (dateString) => {
    if (!dateString) return 'Bilinmiyor';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  useEffect(() => {
    fetchBasvurular();
    fetchYardimTurleri();
  }, []);

  useEffect(() => {
    // Filtreleme işlemi
    let filtered = Array.isArray(basvurular) ? basvurular : [];

    if (searchTerm && filtered.length > 0) {
      filtered = filtered.filter(basvuru =>
        (basvuru.basvuran_adi && basvuru.basvuran_adi.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (basvuru.aciklama && basvuru.aciklama.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (basvuru.id && basvuru.id.toString().includes(searchTerm))
      );
    }

    if (statusFilter && filtered.length > 0) {
      filtered = filtered.filter(basvuru => basvuru.durum === statusFilter);
    }

    if (typeFilter && filtered.length > 0) {
      filtered = filtered.filter(basvuru => basvuru.yardim_turu?.id?.toString() === typeFilter.toString());
    }

    setFilteredBasvurular(filtered);
  }, [basvurular, searchTerm, statusFilter, typeFilter]);

  const fetchBasvurular = async () => {
    try {
      setLoading(true);
      setMessage('');
      const response = await basvuruAPI.list();
      
      // API response'u güvenli şekilde handle edelim
      let basvurularData = [];
      
      if (response.data) {
        if (response.data.results && Array.isArray(response.data.results)) {
          basvurularData = response.data.results;
        } else if (Array.isArray(response.data)) {
          basvurularData = response.data;
        } else {
          console.warn('Başvurular için beklenmeyen veri yapısı:', response.data);
          basvurularData = [];
        }
      }
      
      setBasvurular(basvurularData);
    } catch (error) {
      console.error('Başvurular yüklenirken hata:', error);
      setBasvurular([]); // Hata durumunda boş array
      setMessage('Başvurular yüklenirken bir hata oluştu.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const fetchYardimTurleri = async () => {
    try {
      const response = await basvuruAPI.getYardimTurleri();
      let turlerData = [];
      if (response.data) {
        if (response.data.results && Array.isArray(response.data.results)) {
          turlerData = response.data.results;
        } else if (Array.isArray(response.data)) {
          turlerData = response.data;
        }
      }
      setYardimTurleri(turlerData);
    } catch (error) {
      console.error('Yardım türleri yüklenirken hata:', error);
      setYardimTurleri([]);
    }
  };

  const handleDetailOpen = async (basvuru) => {
    try {
      setLoading(true);
      const response = await basvuruAPI.get(basvuru.id);
      setSelectedBasvuru(response.data);
      setDetailDialogOpen(true);
    } catch (error) {
      console.error('Başvuru detayı alınamadı:', error);
      setMessage('Başvuru detayları yüklenirken bir hata oluştu.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusDialogOpen = (basvuru) => {
    setSelectedBasvuru(basvuru);
    setStatusForm({
      durum: basvuru.durum,
      reddetme_gerekcesi: basvuru.reddetme_gerekcesi || ''
    });
    setStatusDialogOpen(true);
  };

  const handleStatusUpdate = async () => {
    console.log("handleStatusUpdate tetiklendi. Seçili durum:", statusForm.durum);
    if (!selectedBasvuru) return;

    try {
      const { durum, reddetme_gerekcesi } = statusForm;
      
      await basvuruAPI.durumGuncelle(
        selectedBasvuru.id, 
        durum, 
        durum === 'reddedildi' ? reddetme_gerekcesi : null
      );

      setMessage('Başvuru durumu başarıyla güncellendi.');
      setMessageType('success');
      setStatusDialogOpen(false);
      fetchBasvurular(); // Listeyi yenile
    } catch (error) {
      console.error('Durum güncelleme hatası:', error);
      if (error.response?.data?.error) {
        setMessage(error.response.data.error);
      } else if (error.response?.data) {
        // Diğer serializer hatalarını işle
        const errorMessages = Object.values(error.response.data).flat().join(' ');
        setMessage(errorMessages || 'Bilinmeyen bir hata oluştu.');
      } else {
        setMessage('Durum güncellenirken bir sunucu hatası oluştu.');
      }
      setMessageType('error');
    }
  };

  const createTimeline = (basvuru) => {
    const events = [];

    // Başvuru oluşturma
    events.push({
      title: 'Başvuru Oluşturuldu',
      date: basvuru.created_at,
      description: `${basvuru.basvuru_sahibi?.full_name || 'Bilinmeyen kullanıcı'} tarafından "${basvuru.yardim_turu?.ad || 'Bilinmeyen yardım'}" başvurusu yapıldı.`,
      icon: <AssignmentIcon />,
      color: 'primary'
    });

    // Personel ataması
    if (basvuru.atanan_personel?.full_name) {
      events.push({
        title: 'Personel Atandı',
        date: basvuru.updated_at, // Gerçek atama tarihi backend'den gelmelidir
        description: `${basvuru.atanan_personel.full_name} başvuruya atandı.`,
        icon: <PersonIcon />,
        color: 'info'
      });
    }

    // Durum güncellemeleri
    if (basvuru.durum === 'incelemede') {
      events.push({
        title: 'İnceleme Başladı',
        date: basvuru.updated_at,
        description: 'Başvuru inceleme aşamasına alındı.',
        icon: <SearchIcon />,
        color: 'info'
      });
    }

    if (basvuru.durum === 'onaylandi') {
      events.push({
        title: 'Başvuru Onaylandı',
        date: basvuru.karar_tarihi || basvuru.updated_at,
        description: 'Başvuru onaylandı ve yardım süreci başlatıldı.',
        icon: <CheckCircleIcon />,
        color: 'success'
      });
    }

    if (basvuru.durum === 'reddedildi') {
      events.push({
        title: 'Başvuru Reddedildi',
        date: basvuru.karar_tarihi || basvuru.updated_at,
        description: basvuru.reddetme_gerekcesi ? `Reddetme gerekçesi: ${basvuru.reddetme_gerekcesi}` : 'Başvuru reddedildi.',
        icon: <CancelIcon />,
        color: 'error'
      });
    }

    return events.sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const getUniqueTypes = () => {
    const types = new Map();
    if (Array.isArray(basvurular)) {
      basvurular.forEach(basvuru => {
        if (basvuru.yardim_turu_id && !types.has(basvuru.yardim_turu_id)) {
          types.set(basvuru.yardim_turu_id, basvuru.yardim_turu_adi);
        }
      });
    }
    return Array.from(types.entries()).map(([id, name]) => ({ id, name }));
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #6B73FF 0%, #000DFF 100%)', color: 'white' }}>
          <Typography variant="h4" gutterBottom>
            <HistoryIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
            Başvuru Takip Sistemi
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            Başvuruların durumlarını takip edin, güncelleyin ve detaylarını görüntüleyin.
          </Typography>
        </Paper>

        {/* Message */}
        {message && (
          <Alert severity={messageType} sx={{ mb: 3 }} onClose={() => setMessage('')}>
            {message}
          </Alert>
        )}

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            <FilterListIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Filtreleme ve Arama
          </Typography>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Arama"
                placeholder="Başvuran adı, açıklama veya ID ile ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel id="status-filter-label">Durum</InputLabel>
                <Select
                  labelId="status-filter-label"
                  id="status-filter-select"
                  value={statusFilter}
                  label="Durum"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Tümü</em>
                  </MenuItem>
                  {durum_secenekleri.map(durum => (
                    <MenuItem key={durum.value} value={durum.value}>
                      {durum.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel id="yardim-turu-filter-label">Yardım Türü</InputLabel>
                <Select
                  labelId="yardim-turu-filter-label"
                  id="yardim-turu-filter-select"
                  value={typeFilter}
                  label="Yardım Türü"
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Tümü</em>
                  </MenuItem>
                  {yardimTurleri.map((tur) => (
                    <MenuItem key={tur.id} value={tur.id}>
                      {tur.ad}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Results Summary */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
          <Typography variant="body2" color="text.secondary">
            Toplam {basvurular.length} başvuru • Görüntülenen: {filteredBasvurular.length}
          </Typography>
        </Paper>

        {/* Başvuru Listesi */}
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : filteredBasvurular.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Kriterlere uygun başvuru bulunamadı
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Filtreleri değiştirerek tekrar deneyin.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {Array.isArray(filteredBasvurular) && filteredBasvurular.map((basvuru) => {
              const durumData = getDurumData(basvuru.durum);
              return (
                <Grid item xs={12} key={basvuru.id}>
                  <Card sx={{ '&:hover': { boxShadow: 4 }, transition: 'box-shadow 0.3s' }}>
                    <CardContent>
                      <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={8}>
                          <Box display="flex" alignItems="center" mb={1}>
                            <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 32, height: 32 }}>
                              <AssignmentIcon fontSize="small" />
                            </Avatar>
                            <Box>
                              <Typography variant="h6">
                                #{basvuru.id} - {basvuru.basvuran_adi}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {basvuru.yardim_turu?.ad || 'Bilinmiyor'} • {formatShortDate(basvuru.created_at)}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Typography variant="body2" paragraph sx={{ mb: 2 }}>
                            {(basvuru.aciklama || '').length > 100 
                              ? `${(basvuru.aciklama || '').substring(0, 100)}...` 
                              : basvuru.aciklama || ''}
                          </Typography>
                          
                          <Box display="flex" gap={1} flexWrap="wrap">
                            <Chip
                              icon={durumData.icon}
                              label={durumData.label}
                              color={durumData.color}
                              size="small"
                            />
                            {basvuru.atanan_personel_name && (
                              <Chip
                                icon={<PersonIcon />}
                                label={basvuru.atanan_personel_name}
                                variant="outlined"
                                size="small"
                              />
                            )}
                          </Box>
                        </Grid>
                        
                        <Grid item xs={12} md={4}>
                          <Box display="flex" gap={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }} flexWrap="wrap">
                            <Tooltip title="Detayları Görüntüle">
                              <IconButton
                                color="primary"
                                onClick={() => handleDetailOpen(basvuru)}
                              >
                                <VisibilityIcon />
                              </IconButton>
                            </Tooltip>
                            
                            {(user?.role === 'admin' || user?.role === 'social_worker') && (
                              <Tooltip title="Durum Güncelle">
                                <IconButton
                                  color="secondary"
                                  onClick={() => handleStatusDialogOpen(basvuru)}
                                >
                                  <EditIcon />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}

        {/* Detay Dialog */}
        <Dialog
          open={detailDialogOpen}
          onClose={() => setDetailDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" alignItems="center">
              <AssignmentIcon sx={{ mr: 1 }} />
              Başvuru Detayı #{selectedBasvuru?.id}
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedBasvuru && (
              <Box>
                {/* Başvuru Bilgileri */}
                <Paper sx={{ p: 2, mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Başvuru Bilgileri
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Başvuran</Typography>
                      <Typography variant="body1">{selectedBasvuru.basvuru_sahibi?.full_name}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Yardım Türü</Typography>
                      <Typography variant="body1">{selectedBasvuru.yardim_turu?.ad || 'Bilinmiyor'}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Telefon</Typography>
                      <Typography variant="body1">{selectedBasvuru.basvuru_sahibi?.phone_number || 'Belirtilmemiş'}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">E-posta</Typography>
                      <Typography variant="body1">{selectedBasvuru.basvuru_sahibi?.email || 'Belirtilmemiş'}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">Açıklama</Typography>
                      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {selectedBasvuru.aciklama || 'Açıklama bulunmuyor.'}
                      </Typography>
                    </Grid>
                    {selectedBasvuru.adres && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Adres</Typography>
                        <Typography variant="body1">{selectedBasvuru.adres}</Typography>
                      </Grid>
                    )}
                  </Grid>
                </Paper>

                {/* Durum Bilgileri */}
                <Paper sx={{ p: 2, mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Durum Bilgileri
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Mevcut Durum</Typography>
                      <Chip
                        icon={getDurumData(selectedBasvuru.durum).icon}
                        label={getDurumData(selectedBasvuru.durum).label}
                        color={getDurumData(selectedBasvuru.durum).color}
                      />
                    </Grid>
                    {selectedBasvuru.atanan_personel_name && (
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Atanan Personel</Typography>
                        <Typography variant="body1">{selectedBasvuru.atanan_personel_name || 'Atanmamış'}</Typography>
                      </Grid>
                    )}
                    {selectedBasvuru.reddetme_gerekcesi && (
                      <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">Reddetme Gerekçesi</Typography>
                        <Typography variant="body1">{selectedBasvuru.reddetme_gerekcesi}</Typography>
                      </Grid>
                    )}
                  </Grid>
                </Paper>

                {/* Timeline */}
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Başvuru Geçmişi
                  </Typography>
                  <List>
                    {createTimeline(selectedBasvuru).map((event, index) => (
                      <Box key={index}>
                        <ListItem sx={{ 
                          alignItems: 'flex-start',
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                          mb: 2,
                          bgcolor: 'grey.50'
                        }}>
                          <ListItemAvatar>
                            <Avatar sx={{ 
                              bgcolor: event.color === 'success' ? 'success.main' : 
                                      event.color === 'error' ? 'error.main' :
                                      event.color === 'info' ? 'info.main' : 'primary.main',
                              color: 'white' 
                            }}>
                              {event.icon}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Typography variant="h6" component="div" gutterBottom>
                                {event.title}
                              </Typography>
                            }
                            secondary={
                              <Box>
                                <Typography variant="body2" color="text.secondary" paragraph>
                                  {event.description}
                                </Typography>
                                <Chip 
                                  label={formatDate(event.date)} 
                                  size="small" 
                                  variant="outlined"
                                  icon={<ScheduleIcon />}
                                />
                              </Box>
                            }
                          />
                        </ListItem>
                      </Box>
                    ))}
                  </List>
                </Paper>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailDialogOpen(false)}>
              Kapat
            </Button>
          </DialogActions>
        </Dialog>

        {/* Durum Güncelleme Dialog */}
        <Dialog
          open={statusDialogOpen}
          onClose={() => setStatusDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            Başvuru Durumu Güncelle #{selectedBasvuru?.id}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Yeni Durum</InputLabel>
                <Select
                  value={statusForm.durum}
                  label="Yeni Durum"
                  onChange={(e) => setStatusForm(prev => ({ ...prev, durum: e.target.value }))}
                >
                  {durum_secenekleri.map(durum => (
                    <MenuItem key={durum.value} value={durum.value}>
                      <Box display="flex" alignItems="center" gap={1}>
                        {durum.icon}
                        {durum.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {statusForm.durum === 'reddedildi' && (
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Reddetme Gerekçesi"
                  value={statusForm.reddetme_gerekcesi}
                  onChange={(e) => setStatusForm(prev => ({ ...prev, reddetme_gerekcesi: e.target.value }))}
                  margin="normal"
                  required
                  helperText="Başvuru reddedilirken gerekçe belirtilmelidir."
                />
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setStatusDialogOpen(false)}>
              İptal
            </Button>
            <Button
              variant="contained"
              onClick={handleStatusUpdate}
              disabled={statusForm.durum === 'reddedildi' && !(statusForm.reddetme_gerekcesi || '').trim()}
            >
              Güncelle
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default BasvuruTakip; 