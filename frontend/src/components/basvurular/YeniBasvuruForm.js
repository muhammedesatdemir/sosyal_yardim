import React, { useState, useEffect } from 'react';
import { basvuruAPI, yardimTuruAPI } from '../../services/api';
import './YeniBasvuruForm.css';

const YeniBasvuruForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    yardim_turu: '',
    aciklama: ''
  });
  const [yardimTurleri, setYardimTurleri] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    loadYardimTurleri();
  }, []);

  const loadYardimTurleri = async () => {
    try {
      const response = await yardimTuruAPI.list();
      setYardimTurleri(response.data.results || response.data);
    } catch (err) {
      console.error('Yardım türleri yüklenemedi:', err);
      setError('Yardım türleri yüklenirken hata oluştu.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Validasyon hatasını temizle
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.yardim_turu) {
      errors.yardim_turu = 'Yardım türü seçilmelidir.';
    }

    if (!formData.aciklama.trim()) {
      errors.aciklama = 'Başvuru açıklaması gereklidir.';
    } else if (formData.aciklama.trim().length < 20) {
      errors.aciklama = 'Başvuru açıklaması en az 20 karakter olmalıdır.';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await basvuruAPI.create(formData);
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      console.error('Başvuru oluşturma hatası:', err);
      
      if (err.response?.data) {
        // Backend'den gelen validasyon hataları
        setValidationErrors(err.response.data);
      } else {
        setError('Başvuru oluşturulurken hata oluştu: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      yardim_turu: '',
      aciklama: ''
    });
    setValidationErrors({});
    setError(null);
  };

  const selectedYardimTuru = yardimTurleri.find(tur => tur.id == formData.yardim_turu);

  return (
    <div className="yeni-basvuru-form-container">
      <div className="form-header">
        <h2>Yeni Sosyal Yardım Başvurusu</h2>
        <p className="form-description">
          Sosyal yardım talebinizi aşağıdaki formu doldurarak iletebilirsiniz.
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="basvuru-form">
        {/* Yardım Türü Seçimi */}
        <div className="form-group">
          <label htmlFor="yardim_turu" className="form-label">
            Yardım Türü <span className="required">*</span>
          </label>
          <select
            id="yardim_turu"
            name="yardim_turu"
            value={formData.yardim_turu}
            onChange={handleInputChange}
            className={`form-control ${validationErrors.yardim_turu ? 'is-invalid' : ''}`}
          >
            <option value="">Yardım türü seçiniz</option>
            {yardimTurleri.map(tur => (
              <option key={tur.id} value={tur.id}>
                {tur.ad}
              </option>
            ))}
          </select>
          {validationErrors.yardim_turu && (
            <div className="invalid-feedback">
              {validationErrors.yardim_turu}
            </div>
          )}
        </div>

        {/* Seçilen Yardım Türü Açıklaması */}
        {selectedYardimTuru && selectedYardimTuru.aciklama && (
          <div className="yardim-turu-info">
            <h4>Seçilen Yardım Türü Hakkında</h4>
            <p>{selectedYardimTuru.aciklama}</p>
          </div>
        )}

        {/* Başvuru Açıklaması */}
        <div className="form-group">
          <label htmlFor="aciklama" className="form-label">
            Başvuru Açıklaması <span className="required">*</span>
          </label>
          <textarea
            id="aciklama"
            name="aciklama"
            value={formData.aciklama}
            onChange={handleInputChange}
            placeholder="Başvuru gerekçenizi ve durumunuzu detaylı olarak açıklayınız... (En az 20 karakter)"
            rows="6"
            className={`form-control ${validationErrors.aciklama ? 'is-invalid' : ''}`}
          />
          <div className="form-help">
            <small>
              Karakter sayısı: {formData.aciklama.length} / minimum 20
            </small>
          </div>
          {validationErrors.aciklama && (
            <div className="invalid-feedback">
              {validationErrors.aciklama}
            </div>
          )}
        </div>

        {/* Form Butonları */}
        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
          >
            İptal
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="btn btn-outline-secondary"
          >
            Temizle
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Gönderiliyor...
              </>
            ) : (
              'Başvuru Gönder'
            )}
          </button>
        </div>
      </form>

      {/* Bilgilendirme */}
      <div className="form-info">
        <h4>Bilgilendirme</h4>
        <ul>
          <li>Başvurunuz sistem tarafından kaydedildikten sonra ilgili personel tarafından incelenecektir.</li>
          <li>Başvuru durumunuzu "Başvurularım" bölümünden takip edebilirsiniz.</li>
          <li>Gerekli durumlarda sizinle iletişime geçilebilmesi için profil bilgilerinizin güncel olması önemlidir.</li>
          <li>Başvuru süreciniz hakkında sorularınız için sistem yöneticileri ile iletişime geçebilirsiniz.</li>
        </ul>
      </div>
    </div>
  );
};

export default YeniBasvuruForm; 