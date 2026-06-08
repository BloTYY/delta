import { useInfiniteQuery } from '@tanstack/react-query';
import AboutSectionShell from '../components/AboutSectionShell';
import LoadMoreButton from '../components/LoadMoreButton';
import { getTeamMembersPage, INFO_PAGE_SIZE } from '../services/firebase';
import { Spinner } from '../components/ui';
import './Team.css';

export default function Team() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError, error } =
    useInfiniteQuery({
      queryKey: ['team', 'paged'],
      queryFn: ({ pageParam }) => getTeamMembersPage(INFO_PAGE_SIZE, pageParam ?? 0),
      initialPageParam: 0,
      getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextPageIndex : undefined),
    });

  const team = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <AboutSectionShell
      title="Наша команда"
      lead="Мы — команда профессионалов, которые любят своё дело и стремятся дать вам лучший сервис и качественную продукцию."
    >
      <div className="team">
        {isError ? (
          <div className="empty-state" role="alert">
            <p>Не удалось загрузить команду.</p>
            <p className="empty-subtitle">{error?.message || 'Проверьте правила Firestore и наличие данных.'}</p>
          </div>
        ) : isLoading ? (
          <Spinner text="Загрузка команды..." />
        ) : team.length > 0 ? (
          <>
            <div className="team-grid">
              {team.map((member) => (
                <div key={member.id} className="team-member-card">
                  {member.photoUrl ? (
                    <img decoding="async" src={member.photoUrl} alt={member.name} className="member-photo" loading="lazy" />
                  ) : (
                    <div className="member-avatar">{member.name.charAt(0).toUpperCase()}</div>
                  )}
                  <h3>{member.name}</h3>
                  {member.position && <p className="position">{member.position}</p>}
                  {member.bio && <p className="bio">{member.bio}</p>}
                  {member.email && (
                    <a href={`mailto:${member.email}`} className="member-email">
                      {member.email}
                    </a>
                  )}
                </div>
              ))}
            </div>
            <LoadMoreButton
              hasMore={Boolean(hasNextPage)}
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
              loadedCount={team.length}
            />
          </>
        ) : (
          <div className="empty-state">
            <p>Информация о команде скоро появится</p>
          </div>
        )}
      </div>
    </AboutSectionShell>
  );
}
