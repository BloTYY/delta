import { useInfiniteQuery } from '@tanstack/react-query';
import { Banknote, TrendingUp, HeartPulse, GraduationCap, MapPin } from 'lucide-react';
import AboutSectionShell from '../components/AboutSectionShell';
import LoadMoreButton from '../components/LoadMoreButton';
import { getCareersPage, INFO_PAGE_SIZE } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import './Careers.css';

const benefits = [
  { icon: Banknote, title: 'Конкурентная зарплата', desc: 'Достойное вознаграждение за ваш труд' },
  { icon: TrendingUp, title: 'Профессиональный рост', desc: 'Возможности для развития и карьерного роста' },
  { icon: HeartPulse, title: 'Социальный пакет', desc: 'Медицинское страхование и другие льготы' },
  { icon: GraduationCap, title: 'Обучение', desc: 'Корпоративное обучение и тренинги' },
];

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
            {benefits.map((b) => (
              <div key={b.title} className="benefit-item">
                <div className="benefit-icon">
                  <b.icon size={28} strokeWidth={1.5} />
                </div>
                <h3>{b.title}</h3>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {isLoading ? (
          <Spinner text="Загрузка вакансий..." />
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
                    {career.location && (
                      <div className="career-location">
                        <MapPin size={14} />
                        {career.location}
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
          <EmptyState
            icon="search"
            title="В данный момент открытых вакансий нет"
            description="Но мы всегда рады получить ваше резюме! Отправьте его на наш email."
          />
        )}
      </div>
    </AboutSectionShell>
  );
}
