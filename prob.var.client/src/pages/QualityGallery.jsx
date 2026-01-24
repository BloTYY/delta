import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './QualityGallery.css';

export default function QualityGallery() {
  const { data: certificates, isLoading } = useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const response = await api.get('/info/certificates');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="quality-gallery">
        <div className="container">
          <div className="loading">Загрузка сертификатов...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="quality-gallery">
      <div className="container">
        <h1>Галерея качества и сертификаты</h1>
        <p className="gallery-intro">
          Все наши продукты проходят строгий контроль качества и имеют 
          необходимые сертификаты соответствия. Мы гарантируем безопасность 
          и высокое качество нашей продукции.
        </p>

        {certificates && certificates.length > 0 ? (
          <div className="certificates-grid">
            {certificates.map(certificate => (
              <div key={certificate.id} className="certificate-card">
                {certificate.imageUrl && (
                  <div className="certificate-image">
                    <img src={certificate.imageUrl} alt={certificate.title} />
                  </div>
                )}
                <div className="certificate-content">
                  <h3>{certificate.title}</h3>
                  {certificate.description && (
                    <p>{certificate.description}</p>
                  )}
                  {certificate.issuer && (
                    <div className="certificate-info">
                      <strong>Выдан:</strong> {certificate.issuer}
                    </div>
                  )}
                  {certificate.issueDate && (
                    <div className="certificate-info">
                      <strong>Дата выдачи:</strong>{' '}
                      {new Date(certificate.issueDate).toLocaleDateString('ru-RU')}
                    </div>
                  )}
                  {certificate.expiryDate && (
                    <div className="certificate-info">
                      <strong>Действителен до:</strong>{' '}
                      {new Date(certificate.expiryDate).toLocaleDateString('ru-RU')}
                    </div>
                  )}
                  {certificate.documentUrl && (
                    <a 
                      href={certificate.documentUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      Скачать PDF
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📜</div>
            <p>Информация о сертификатах скоро появится</p>
          </div>
        )}

        <section className="quality-standards">
          <h2>Наши стандарты качества</h2>
          <div className="standards-grid">
            <div className="standard-item">
              <div className="standard-icon">✅</div>
              <h3>Строгий контроль</h3>
              <p>Многоуровневая система проверки качества на каждом этапе производства</p>
            </div>
            <div className="standard-item">
              <div className="standard-icon">🔬</div>
              <h3>Лабораторные испытания</h3>
              <p>Регулярные проверки в аккредитованных лабораториях</p>
            </div>
            <div className="standard-item">
              <div className="standard-icon">📋</div>
              <h3>Соответствие ГОСТ</h3>
              <p>Все продукты соответствуют государственным стандартам</p>
            </div>
            <div className="standard-item">
              <div className="standard-icon">🌿</div>
              <h3>Экологичность</h3>
              <p>Использование только экологически чистых методов обработки</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
