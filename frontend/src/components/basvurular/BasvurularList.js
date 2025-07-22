import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Pagination,
  InputAdornment,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Assignment as AssignmentIcon,
  Visibility as VisibilityIcon,
  Schedule,
  CheckCircle,
  Cancel,
  Info as InfoIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { basvuruAPI, yardimTuruAPI } from '../../services/api';

const BasvurularList = () => {
  const [basvurular, setBasvurular] = useState([]);
  const [yardimTurleri, setYardimTurleri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBasvuru, setSelectedBasvuru] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  
  // Filtreleme ve sayfalama
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 9;

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBasvurular();
    fetchYardimTurleri();
  }, [currentPage, statusFilter, typeFilter, searchTerm]);

  const fetchBasvurular = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        page: currentPage,
        page_size: itemsPerPage,
        durum: statusFilter || undefined,
        yardim_turu: typeFilter || undefined,
        search: searchTerm || undefined,
      };
      
      const response = await basvuruAPI.list(params);
      const data = response.data;

      if (data && Array.isArray(data.results)) {
        setBasvurular(data.results);
        setTotalPages(Math.ceil(data.count / itemsPerPage));
      } else if (data && Array.isArray(data)) {
        setBasvurular(data);
        setTotalPages(1);
      } else {
        setBasvurular([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Başvurular alınamadı:', error);
      setError('Başvurular yüklenirken bir hata oluştu.');
      setBasvurular([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchYardimTurleri = async () => {
    try {
      const response = await yardimTuruAPI.list();
      const data = response.data;

      if (data && Array.isArray(data.results)) {
        setYardimTurleri(data.results);
      } else if (data && Array.isArray(data)) {
        setYardimTurleri(data);
      } else {
        setYardimTurleri([]);
      }
    } catch (error) {
      console.error('Yardım türleri alınamadı:', error);
      setYardimTurleri([]);
    }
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
      'incelemede': <InfoIcon />,
      'onaylandi': <CheckCircle />,
      'reddedildi': <Cancel />
    };
    return icons[status] || <AssignmentIcon />;
  };

  const getStatusText = (status) => {
    const texts = {
      'beklemede': 'Beklemede',
      'incelemede': 'İncelemede',
      'onaylandi': 'Onaylandı',
      'reddedildi': 'Reddedildi'
    };
    return texts[status] || status;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDetailOpen = async (basvuru) => {
    try {
      const response = await basvuruAPI.get(basvuru.id);
      setSelectedBasvuru(response.data);
      setDetailDialogOpen(true);
    } catch (error) {
      console.error('Başvuru detayı alınamadı:', error);
      setError('Başvuru detayı yüklenirken bir hata oluştu.');
    }
  };

  const handleDetailClose = () => {
    setDetailDialogOpen(false);
    setSelectedBasvuru(null);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setCurrentPage(1);
  };

  const handleTypeFilterChange = (event) => {
    setTypeFilter(event.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setTypeFilter('');
    setCurrentPage(1);
  };

  if (loading && currentPage === 1) {
    return (
      <Container>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Başvurularım
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/basvuru/yeni')}
            size="large"
        >
          Yeni Başvuru
          </Button>
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            <FilterIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Filtrele ve Ara
          </Typography>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Başvuru ara..."
            value={searchTerm}
            onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
          />
            </Grid>
        
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Durum</InputLabel>
                <Select
                  value={statusFilter}
                  label="Durum"
                  onChange={handleStatusFilterChange}
                >
                  <MenuItem value="">Tümü</MenuItem>
                  <MenuItem value="beklemede">Beklemede</MenuItem>
                  <MenuItem value="incelemede">İncelemede</MenuItem>
                  <MenuItem value="onaylandi">Onaylandı</MenuItem>
                  <MenuItem value="reddedildi">Reddedildi</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Yardım Türü</InputLabel>
                <Select
                  value={typeFilter}
                  label="Yardım Türü"
                  onChange={handleTypeFilterChange}
          >
                  <MenuItem value="">Tümü</MenuItem>
                  {yardimTurleri.map((yt) => (
                    <MenuItem key={yt.id} value={yt.id}>
                      {yt.ad}
                    </MenuItem>
            ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <Button
                variant="outlined"
                onClick={clearFilters}
                fullWidth
              >
                Temizle
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Error Message */}
      {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
          {error}
          </Alert>
      )}

        {/* Başvurular Grid */}
        {basvurular.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Henüz başvurunuz bulunmuyor
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Sosyal yardım başvurusu yapmak için "Yeni Başvuru" butonuna tıklayın.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/basvuru/yeni')}
            >
              İlk Başvurunuzu Yapın
            </Button>
          </Paper>
        ) : (
          <>
            <Grid container spacing={3}>
              {basvurular.map((basvuru) => (
                <Grid item xs={12} md={6} lg={4} key={basvuru.id}>
                  <Card 
                    sx={{ 
                      height: '100%',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4
                      }
                    }}
                    onClick={() => handleDetailOpen(basvuru)}
                  >
                    <CardContent>
                      {/* Header */}
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Typography variant="h6" component="div" noWrap>
                          {basvuru.yardim_turu?.ad || 'Bilinmiyor'}
                        </Typography>
                        <Chip
                          icon={getStatusIcon(basvuru.durum)}
                          label={getStatusText(basvuru.durum)}
                          color={getStatusColor(basvuru.durum)}
                          size="small"
                        />
                      </Box>

                      {/* Content */}
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {basvuru.aciklama?.length > 100 
                          ? `${basvuru.aciklama.substring(0, 100)}...` 
                          : basvuru.aciklama
                        }
                      </Typography>

                      {/* Footer */}
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Başvuru Tarihi: {formatDate(basvuru.basvuru_tarihi)}
                        </Typography>
                        {basvuru.karar_tarihi && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            Karar Tarihi: {formatDate(basvuru.karar_tarihi)}
                          </Typography>
                        )}
                        {basvuru.atanan_personel_name && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            Sorumlu: {basvuru.atanan_personel_name}
                          </Typography>
                        )}
                      </Box>

                      {/* Action Button */}
                      <Box mt={2}>
                        <Button
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDetailOpen(basvuru);
                          }}
                        >
                          Detayları Gör
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box display="flex" justifyContent="center" mt={4}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}

        {/* Floating Action Button */}
        <Fab
          color="primary"
          aria-label="add"
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
          }}
          onClick={() => navigate('/basvuru/yeni')}
        >
          <AddIcon />
        </Fab>

        {/* Detail Dialog */}
        <Dialog
          open={detailDialogOpen}
          onClose={handleDetailClose}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h6">Başvuru Detayları</Typography>
              {selectedBasvuru && (
                <Chip 
                  icon={getStatusIcon(selectedBasvuru.durum)}
                  label={getStatusText(selectedBasvuru.durum)}
                  color={getStatusColor(selectedBasvuru.durum)}
                />
              )}
            </Box>
          </DialogTitle>
          <DialogContent dividers>
            {selectedBasvuru ? (
              <Box>
                <Typography gutterBottom variant="h6">
                  Başvuru Bilgileri
                </Typography>
                <Typography gutterBottom>
                  <strong>Yardım Türü:</strong> {selectedBasvuru.yardim_turu?.ad}
                </Typography>
                <Typography gutterBottom>
                  <strong>Başvuru Tarihi:</strong> {formatDate(selectedBasvuru.basvuru_tarihi)}
                </Typography>
                
                <Divider sx={{ my: 2 }} />

                <Typography gutterBottom variant="h6">
                  Başvuru Açıklaması
                </Typography>
                <Typography 
                  variant="body1" 
                  color="text.secondary" 
                  sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', p: 1, bgcolor: 'grey.50', borderRadius: 1 }}
                >
                  {selectedBasvuru.aciklama || 'Açıklama mevcut değil.'}
                </Typography>

                {selectedBasvuru.reddetme_gerekcesi && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography gutterBottom variant="h6" color="error">
                      Reddetme Gerekçesi
                    </Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', p: 1, bgcolor: 'error.lighter', color: 'error.darker', borderRadius: 1 }}
                    >
                      {selectedBasvuru.reddetme_gerekcesi}
                    </Typography>
                  </>
                )}
              </Box>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" sx={{ minHeight: 150 }}>
                <CircularProgress />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDetailClose}>
              Kapat
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default BasvurularList; 