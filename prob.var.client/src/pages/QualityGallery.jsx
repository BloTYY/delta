import { useInfiniteQuery } from '@tanstack/react-query';
import { ShieldCheck, FlaskConical, ClipboardCheck, Leaf } from 'lucide-react';
import AboutSectionShell from '../components/AboutSectionShell';
import LoadMoreButton from '../components/LoadMoreButton';
import { getCertificatesPage, INFO_PAGE_SIZE } from '../services/firebase';
import { Spinner, EmptyState } from '../components/ui';
import './QualityGallery.css';

const standards = [
  { icon: ShieldCheck, title: 'Строгий контроль', desc: 'Многоуровневая система проверки качества на каждом этапе производства' },
  { icon: FlaskConical, title: 'Лабораторные испытания', desc: 'Регулярные проверки в аккредитованных лабораториях' },
  { icon: ClipboardCheck, title: 'Соответствие ГОСТ', desc: 'Все продукты соответствуют государственным стандартам' },
  { icon: Leaf, title: 'Экологичность', desc: 'Использование только экологически чистых методов обработки' },
];

export default function QualityGallery() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error } =
    useInfiniteQuery({
      queryKey: ['certificates', 'paged'],
      queryFn: ({ pageParam }) => getCertificatesPage(INFO_PAGE_SIZE, pageParam ?? 0),
      initialPageParam: 0,
      getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextPageIndex : undefined),
    });

  const certificates = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <AboutSectionShell
      title="Галерея качества и сертификаты"
      lead="Вся продукция проходит строгий контроль качества и имеет необходимые сертификаты соответствия. Мы гарантируем безопасность и высокое качество."
    >
      <div className="quality-gallery">
        {isError ? (
          <div className="empty-state" role="alert">
            <p>Не удалось загрузить сертификаты.</p>
            <p className="empty-subtitle">{error?.message || 'Проверьте правила Firestore и наличие данных.'}</p>
          </div>
        ) : isLoading ? (
          <Spinner text="Загрузка сертификатов..." />
        ) : certificates.length > 0 ? (
          <>
            <div className="certificates-grid">
              {certificates.map((certificate) => (
                <div key={certificate.id} className="certificate-card">
                  {certificate.imageUrl && (
                    <div className="certificate-image">
                      <img decoding="async" src={certificate.imageUrl} alt={certificate.title} loading="lazy" />
                    </div>
                  )}
                  <div className="certificate-content">
                    <h3>{certificate.title}</h3>
                    {certificate.description && <p>{certificate.description}</p>}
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
            <LoadMoreButton
              hasMore={Boolean(hasNextPage)}
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              loadedCount={certificates.length}
            />
          </>
        ) : (
          <EmptyState
            icon="search"
            title="Информация о сертификатах скоро появится"
            description="Загляните позже — мы обновляем раздел."
          />
        )}

        <section className="quality-standards">
          <h2>Наши стандарты качества</h2>
          <div className="standards-grid">
            {standards.map((s) => (
              <div key={s.title} className="standard-item">
                <div className="standard-icon">
                  <s.icon size={28} strokeWidth={1.5} />
                </div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AboutSectionShell>
  );
}
