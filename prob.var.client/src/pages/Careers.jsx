import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Careers.css';

export default function Careers() {
  const { data: careers, isLoading } = useQuery({
    queryKey: ['careers'],
    queryFn: async () => {
      const response = await api.get('/info/careers');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="careers">
        <div className="container">
          <div className="loading">Загрузка вакансий...</div>
        </div>
      </div>
    );
  }

  const formatSalary = (from, to) => {
    if (from && to) {
      return `${from.toLocaleString('ru-RU')} - ${to.toLocaleString('ru-RU')} ₽`;
    } else if (from) {
      return `от ${from.toLocaleString('ru-RU')} ₽`;
    }
    return 'По договоренности';
  };

  return (
    <div className="careers">
      <div className="container">
        <h1>Карьера в Дельта</h1>
        <p className="careers-intro">
          Мы всегда рады талантливым и амбициозным людям, которые готовы 
          развиваться вместе с нами. Присоединяйтесь к команде профессионалов!
        </p>

        {careers && careers.length > 0 ? (
          <div className="careers-list">
            {careers.map(career => (
              <div key={career.id} className="career-card">
                <div className="career-header">
                  <div>
                    <h2>{career.title}</h2>
                    {career.department && (
                      <p className="department">{career.department}</p>
                    )}
                  </div>
                  {career.location && (
                    <div className="career-location">
                      📍 {career.location}
                    </div>
                  )}
                </div>

                {career.description && (
                  <div className="career-section">
                    <h3>Описание</h3>
                    <p>{career.description}</p>
                  </div>
                )}

                {career.responsibilities && (
                  <div className="career-section">
                    <h3>Обязанности</h3>
                    <div className="career-content" dangerouslySetInnerHTML={{ __html: career.responsibilities.replace(/\n/g, '<br />') }} />
                  </div>
                )}

                {career.requirements && (
                  <div className="career-section">
                    <h3>Требования</h3>
                    <div className="career-content" dangerouslySetInnerHTML={{ __html: career.requirements.replace(/\n/g, '<br />') }} />
                  </div>
                )}

                <div className="career-footer">
                  <div className="career-info">
                    {career.employmentType && (
                      <span className="info-badge">{career.employmentType}</span>
                    )}
                    <span className="salary">{formatSalary(career.salaryFrom, career.salaryTo)}</span>
                  </div>
                  {career.applicationDeadline && (
                    <p className="deadline">
                      Прием заявок до: {new Date(career.applicationDeadline).toLocaleDateString('ru-RU')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">💼</div>
            <p>В данный момент открытых вакансий нет</p>
            <p className="empty-subtitle">
              Но мы всегда рады получить ваше резюме! Отправьте его на наш email.
            </p>
          </div>
        )}

        <section className="careers-benefits">
          <h2>Преимущества работы в Дельта</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon">💰</div>
              <h3>Конкурентная зарплата</h3>
              <p>Достойное вознаграждение за ваш труд</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">📈</div>
              <h3>Профессиональный рост</h3>
              <p>Возможности для развития и карьерного роста</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🏥</div>
              <h3>Социальный пакет</h3>
              <p>Медицинское страхование и другие льготы</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🎓</div>
              <h3>Обучение</h3>
              <p>Корпоративное обучение и тренинги</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
