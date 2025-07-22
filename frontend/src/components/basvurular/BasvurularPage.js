import React, { useState } from 'react';
import BasvurularList from './BasvurularList';
import YeniBasvuruForm from './YeniBasvuruForm';
import BasvuruDetay from './BasvuruDetay';
import './BasvurularPage.css';

const BasvurularPage = () => {
  const [currentView, setCurrentView] = useState('list'); // 'list', 'new', 'detail'
  const [selectedBasvuru, setSelectedBasvuru] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleYeniBasvuru = () => {
    setCurrentView('new');
  };

  const handleBasvuruSelect = (basvuru) => {
    setSelectedBasvuru(basvuru);
    setCurrentView('detail');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedBasvuru(null);
    // Liste yenilenmesi için key güncelle
    setRefreshKey(prev => prev + 1);
  };

  const handleBasvuruSuccess = () => {
    setCurrentView('list');
    // Liste yenilenmesi için key güncelle
    setRefreshKey(prev => prev + 1);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'new':
        return (
          <YeniBasvuruForm
            onSuccess={handleBasvuruSuccess}
            onCancel={handleBackToList}
          />
        );
      
      case 'detail':
        return (
          <BasvuruDetay
            basvuru={selectedBasvuru}
            onBack={handleBackToList}
            onUpdate={handleBackToList}
          />
        );
      
      case 'list':
      default:
        return (
          <BasvurularList
            key={refreshKey}
            onBasvuruSelect={handleBasvuruSelect}
            onYeniBasvuru={handleYeniBasvuru}
          />
        );
    }
  };

  return (
    <div className="basvurular-page">
      {/* Breadcrumb Navigation */}
      <div className="breadcrumb">
        <span 
          className={`breadcrumb-item ${currentView === 'list' ? 'active' : ''}`}
          onClick={currentView !== 'list' ? handleBackToList : undefined}
        >
          Başvurular
        </span>
        {currentView === 'new' && (
          <>
            <span className="breadcrumb-separator">›</span>
            <span className="breadcrumb-item active">Yeni Başvuru</span>
          </>
        )}
        {currentView === 'detail' && selectedBasvuru && (
          <>
            <span className="breadcrumb-separator">›</span>
            <span className="breadcrumb-item active">
              Başvuru #{selectedBasvuru.id}
            </span>
          </>
        )}
      </div>

      {/* Current View Content */}
      <div className="page-content">
        {renderCurrentView()}
      </div>
    </div>
  );
};

export default BasvurularPage; 