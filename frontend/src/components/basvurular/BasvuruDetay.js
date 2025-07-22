import React, { useState, useEffect } from 'react';
import { basvuruAPI } from '../../services/api';
import './BasvuruDetay.css';

const BasvuruDetay = ({ basvuru: initialBasvuru, onBack, onUpdate }) => {
  const [basvuru, setBasvuru] = useState(initialBasvuru);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialBasvuru?.id) {
      loadBasvuruDetay();
    }
  }, [initialBasvuru?.id]);

  const loadBasvuruDetay = async () => {
    try {
      setLoading(true);
      const response = await basvuruAPI.get(initialBasvuru.id);
      setBasvuru(response.data);
      setError(null);
    } catch (err) {
      setError('Başvuru detayları yüklenirken hata oluştu: ' + err.message);
      console.error('Başvuru detay hatası:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTarih = (tarihStr) => {
    if (!tarihStr) return '-';
    return new Date(tarihStr).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDurumClass = (durum) => {
    const durumClasses = {
      'beklemede': 'durum-beklemede',
      'incelemede': 'durum-incelemede',
      'onaylandi': 'durum-onaylandi',
      'reddedildi': 'durum-reddedildi'
    };
    return durumClasses[durum] || '';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Başvuru detayları yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <button className="btn btn-primary" onClick={onBack}>
          Geri Dön
        </button>
      </div>
    );
  }

  if (!basvuru) {
    return (
      <div className="error-container">
        <div className="error-message">Başvuru bulunamadı.</div>
        <button className="btn btn-primary" onClick={onBack}>
          Geri Dön
        </button>
      </div>
    );
  }

  return (
    <div className="basvuru-detay-container">
      {/* Header */}
      <div className="detay-header">
        <div className="header-content">
          <h2>Başvuru Detayları</h2>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={onBack}>
              ← Geri Dön
            </button>
          </div>
        </div>
      </div>

      {/* Başvuru Bilgileri */}
      <div className="detay-content">
        <div className="info-cards">
          {/* Temel Bilgiler */}
          <div className="info-card">
            <h3>Temel Bilgiler</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Başvuru ID:</label>
                <span className="value">#{basvuru.id}</span>
              </div>
              <div className="info-item">
                <label>Durum:</label>
                <span className={`durum-badge ${getDurumClass(basvuru.durum)}`}>
                  {basvuru.durum_display}
                </span>
              </div>
              <div className="info-item">
                <label>Yardım Türü:</label>
                <span className="value">{basvuru.yardim_turu?.ad}</span>
              </div>
              <div className="info-item">
                <label>Başvuru Tarihi:</label>
                <span className="value">{formatTarih(basvuru.basvuru_tarihi)}</span>
              </div>
              {basvuru.karar_tarihi && (
                <div className="info-item">
                  <label>Karar Tarihi:</label>
                  <span className="value">{formatTarih(basvuru.karar_tarihi)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Başvuru Sahibi Bilgileri */}
          <div className="info-card">
            <h3>Başvuru Sahibi</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Ad Soyad:</label>
                <span className="value">{basvuru.basvuru_sahibi?.full_name}</span>
              </div>
              <div className="info-item">
                <label>E-posta:</label>
                <span className="value">{basvuru.basvuru_sahibi?.email}</span>
              </div>
              {basvuru.basvuru_sahibi?.phone_number && (
                <div className="info-item">
                  <label>Telefon:</label>
                  <span className="value">{basvuru.basvuru_sahibi.phone_number}</span>
                </div>
              )}
            </div>
          </div>

          {/* Personel Bilgileri */}
          {basvuru.atanan_personel && (
            <div className="info-card">
              <h3>Atanan Personel</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>Ad Soyad:</label>
                  <span className="value">{basvuru.atanan_personel.full_name}</span>
                </div>
                <div className="info-item">
                  <label>E-posta:</label>
                  <span className="value">{basvuru.atanan_personel.email}</span>
                </div>
                <div className="info-item">
                  <label>Rol:</label>
                  <span className="value">
                    {basvuru.atanan_personel.role === 'admin' ? 'Yönetici' : 'Sosyal Çalışan'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Başvuru Açıklaması */}
        <div className="info-card full-width">
          <h3>Başvuru Açıklaması</h3>
          <div className="description-content">
            <p>{basvuru.aciklama}</p>
          </div>
        </div>

        {/* Yardım Türü Açıklaması */}
        {basvuru.yardim_turu?.aciklama && (
          <div className="info-card full-width">
            <h3>Yardım Türü Hakkında</h3>
            <div className="description-content">
              <p>{basvuru.yardim_turu.aciklama}</p>
            </div>
          </div>
        )}

        {/* Reddetme Gerekçesi */}
        {basvuru.durum === 'reddedildi' && basvuru.reddetme_gerekcesi && (
          <div className="info-card full-width error-card">
            <h3>Reddetme Gerekçesi</h3>
            <div className="description-content">
              <p>{basvuru.reddetme_gerekcesi}</p>
            </div>
          </div>
        )}

        {/* Zaman Çizelgesi */}
        <div className="info-card full-width">
          <h3>İşlem Geçmişi</h3>
          <div className="timeline">
            <div className="timeline-item">
              <div className="timeline-date">{formatTarih(basvuru.basvuru_tarihi)}</div>
              <div className="timeline-content">
                <strong>Başvuru Oluşturuldu</strong>
                <p>Başvuru sisteme kaydedildi</p>
              </div>
            </div>
            
            {basvuru.atanan_personel && (
              <div className="timeline-item">
                <div className="timeline-date">{formatTarih(basvuru.updated_at)}</div>
                <div className="timeline-content">
                  <strong>Personel Atandı</strong>
                  <p>{basvuru.atanan_personel.full_name} başvuruya atandı</p>
                </div>
              </div>
            )}
            
            {basvuru.is_karar_verilmis && (
              <div className="timeline-item">
                <div className="timeline-date">{formatTarih(basvuru.karar_tarihi)}</div>
                <div className="timeline-content">
                  <strong>Karar Verildi</strong>
                  <p>Başvuru {basvuru.durum_display.toLowerCase()}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasvuruDetay; 