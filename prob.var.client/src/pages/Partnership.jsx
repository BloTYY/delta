import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Partnership.css';

export default function Partnership() {
  const { data: partnerships, isLoading } = useQuery({
    queryKey: ['partnerships'],
    queryFn: async () => {
      const response = await api.get('/info/partnerships');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="partnership">
        <div className="container">
          <div className="loading">Загрузка информации...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="partnership">
      <div className="container">
        <h1>Сотрудничество</h1>
        <p className="partnership-intro">
          ООО «Дельта» открыта для сотрудничества с оптовыми покупателями, 
          дистрибьюторами и партнерами. Мы предлагаем выгодные условия и 
          индивидуальный подход к каждому партнеру.
        </p>

        {partnerships && partnerships.length > 0 ? (
          <div className="partnerships-list">
            {partnerships.map(partnership => (
              <div key={partnership.id} className="partnership-card">
                <div className="partnership-header">
                  <h2>{partnership.title}</h2>
                  {partnership.type && (
                    <span className="partnership-type">{partnership.type}</span>
                  )}
                </div>

                {partnership.description && (
                  <div className="partnership-section">
                    <p>{partnership.description}</p>
                  </div>
                )}

                {partnership.benefits && (
                  <div className="partnership-section">
                    <h3>Преимущества сотрудничества</h3>
                    <div className="partnership-content" dangerouslySetInnerHTML={{ __html: partnership.benefits.replace(/\n/g, '<br />') }} />
                  </div>
                )}

                {partnership.requirements && (
                  <div className="partnership-section">
                    <h3>Условия сотрудничества</h3>
                    <div className="partnership-content" dangerouslySetInnerHTML={{ __html: partnership.requirements.replace(/\n/g, '<br />') }} />
                  </div>
                )}

                {(partnership.contactEmail || partnership.contactPhone) && (
                  <div className="partnership-contact">
                    <h3>Контакты для связи</h3>
                    <div className="contact-info">
                      {partnership.contactEmail && (
                        <a href={`mailto:${partnership.contactEmail}`} className="contact-link">
                          📧 {partnership.contactEmail}
                        </a>
                      )}
                      {partnership.contactPhone && (
                        <a href={`tel:${partnership.contactPhone}`} className="contact-link">
                          📞 {partnership.contactPhone}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🤝</div>
            <p>Информация о программах сотрудничества скоро появится</p>
          </div>
        )}

        <section className="partnership-types">
          <h2>Виды сотрудничества</h2>
          <div className="types-grid">
            <div className="type-card">
              <div className="type-icon">📦</div>
              <h3>Оптовые поставки</h3>
              <p>
                Специальные условия для оптовых покупателей. 
                Гибкая система скидок и индивидуальные условия оплаты.
              </p>
            </div>
            <div className="type-card">
              <div className="type-icon">🚚</div>
              <h3>Дистрибьюторство</h3>
              <p>
                Станьте официальным дистрибьютором нашей продукции 
                в вашем регионе. Поддержка и обучение.
              </p>
            </div>
            <div className="type-card">
              <div className="type-icon">🏪</div>
              <h3>Франчайзинг</h3>
              <p>
                Откройте магазин под брендом "Дельта" в вашем городе. 
                Готовая бизнес-модель и полная поддержка.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
