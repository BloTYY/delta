import { useInfiniteQuery } from '@tanstack/react-query';
import AboutSectionShell from '../components/AboutSectionShell';
import LoadMoreButton from '../components/LoadMoreButton';
import { getCareersPage, INFO_PAGE_SIZE } from '../services/firebase';
import './Careers.css';

export default function Careers() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['careers', 'paged'],
    queryFn: ({ pageParam }) => getCareersPage(INFO_PAGE_SIZE, pageParam ?? 0),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextPageIndex : undefined),
  });

  const careers = data?.pages.flatMap((p) => p.items) ?? [];

  const formatSalary = (from, to) => {
    if (from && to) {
      return `${from.toLocaleString('ru-RU')} - ${to.toLocaleString('ru-RU')} ₽`;
    }
    if (from) {
      return `от ${from.toLocaleString('ru-RU')} ₽`;
    }
    return 'По договорённости';
  };

  return (
    <AboutSectionShell
      title="Карьера в Дельта"
      lead="Мы рады талантливым и амбициозным людям, готовым развиваться вместе с нами. Присоединяйтесь к команде профессионалов!"
    >
      <div className="careers">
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

        {isLoading ? (
          <div className="loading">Загрузка вакансий…</div>
        ) : careers.length > 0 ? (
          <>
            <div className="careers-list">
              {careers.map((career) => (
                <div key={career.id} className="career-card">
                  <div className="career-header">
                    <div>
                      <h2>{career.title}</h2>
                      {career.department && <p className="department">{career.department}</p>}
                    </div>
                    {career.location && <div className="career-location">📍 {career.location}</div>}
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
                      <div
                        className="career-content"
                        dangerouslySetInnerHTML={{
                          __html: career.responsibilities.replace(/\n/g, '<br />'),
                        }}
                      />
                    </div>
                  )}

                  {career.requirements && (
                    <div className="career-section">
                      <h3>Требования</h3>
                      <div
                        className="career-content"
                        dangerouslySetInnerHTML={{
                          __html: career.requirements.replace(/\n/g, '<br />'),
                        }}
                      />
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
                        Приём заявок до:{' '}
                        {new Date(career.applicationDeadline).toLocaleDateString('ru-RU')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <LoadMoreButton
              hasMore={Boolean(hasNextPage)}
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              loadedCount={careers.length}
            />
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">💼</div>
            <p>В данный момент открытых вакансий нет</p>
            <p className="empty-subtitle">
              Но мы всегда рады получить ваше резюме! Отправьте его на наш email.
            </p>
          </div>
        )}
      </div>
    </AboutSectionShell>
  );
}
