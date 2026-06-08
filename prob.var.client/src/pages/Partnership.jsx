import { useInfiniteQuery } from '@tanstack/react-query';
import { Package, Truck, Store, Mail, Phone } from 'lucide-react';
import AboutSectionShell from '../components/AboutSectionShell';
import LoadMoreButton from '../components/LoadMoreButton';
import { getPartnershipsPage, INFO_PAGE_SIZE } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import './Partnership.css';

const partnershipTypes = [
  { icon: Package, title: 'Оптовые поставки', desc: 'Специальные условия для оптовых покупателей. Гибкая система скидок и индивидуальные условия оплаты.' },
  { icon: Truck, title: 'Дистрибьюторство', desc: 'Станьте официальным дистрибьютором нашей продукции в вашем регионе. Поддержка и обучение.' },
  { icon: Store, title: 'Франчайзинг', desc: 'Откройте магазин под брендом «Дельта» в вашем городе. Готовая бизнес-модель и полная поддержка.' },
];

export default function Partnership() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error } =
    useInfiniteQuery({
      queryKey: ['partnerships', 'paged'],
      queryFn: ({ pageParam }) => getPartnershipsPage(INFO_PAGE_SIZE, pageParam ?? 0),
      initialPageParam: 0,
      getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextPageIndex : undefined),
    });

  const partnerships = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <AboutSectionShell
      title="Сотрудничество"
      lead="ООО «Дельта» открыта для сотрудничества с оптовыми покупателями, дистрибьюторами и партнёрами. Выгодные условия и индивидуальный подход к каждому партнёру."
    >
      <div className="partnership">
        {isError ? (
          <div className="empty-state" role="alert">
            <p>Не удалось загрузить программы сотрудничества.</p>
            <p className="empty-subtitle">{error?.message || 'Проверьте правила Firestore и наличие данных.'}</p>
          </div>
        ) : isLoading ? (
          <Spinner text="Загрузка информации..." />
        ) : partnerships.length > 0 ? (
          <>
            <div className="partnerships-list">
              {partnerships.map((item) => (
                <div key={item.id} className="partnership-card">
                  <div className="partnership-header">
                    <h2>{item.title}</h2>
                    {item.type && <span className="partnership-type">{item.type}</span>}
                  </div>

                  {item.description && (
                    <div className="partnership-section">
                      <p>{item.description}</p>
                    </div>
                  )}

                  {item.benefits && (
                    <div className="partnership-section">
                      <h3>Преимущества сотрудничества</h3>
                      <div
                        className="partnership-content"
                        dangerouslySetInnerHTML={{ __html: item.benefits.replace(/\n/g, '<br />') }}
                      />
                    </div>
                  )}

                  {item.requirements && (
                    <div className="partnership-section">
                      <h3>Условия сотрудничества</h3>
                      <div
                        className="partnership-content"
                        dangerouslySetInnerHTML={{ __html: item.requirements.replace(/\n/g, '<br />') }}
                      />
                    </div>
                  )}

                  {(item.contactEmail || item.contactPhone) && (
                    <div className="partnership-contact">
                      <h3>Контакты для связи</h3>
                      <div className="contact-info">
                        {item.contactEmail && (
                          <a href={`mailto:${item.contactEmail}`} className="contact-link">
                            <Mail size={16} />
                            {item.contactEmail}
                          </a>
                        )}
                        {item.contactPhone && (
                          <a href={`tel:${item.contactPhone}`} className="contact-link">
                            <Phone size={16} />
                            {item.contactPhone}
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <LoadMoreButton
              hasMore={Boolean(hasNextPage)}
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              loadedCount={partnerships.length}
            />
          </>
        ) : (
          <EmptyState
            icon="search"
            title="Информация о программах сотрудничества скоро появится"
            description="Загляните позже — мы обновляем раздел."
          />
        )}

        <section className="partnership-types">
          <h2>Виды сотрудничества</h2>
          <div className="types-grid">
            {partnershipTypes.map((t) => (
              <div key={t.title} className="type-card">
                <div className="type-icon">
                  <t.icon size={28} strokeWidth={1.5} />
                </div>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AboutSectionShell>
  );
}
