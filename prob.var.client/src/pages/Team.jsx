import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import './Team.css';

export default function Team() {
  const { data: team, isLoading } = useQuery({
    queryKey: ['team'],
    queryFn: async () => {
      const response = await api.get('/info/team');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="team">
        <div className="container">
          <div className="loading">Загрузка команды...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="team">
      <div className="container">
        <h1>Наша команда</h1>
        <p className="team-intro">
          Мы - команда профессионалов, которые любят свое дело и стремятся 
          предоставить вам лучший сервис и качественную продукцию.
        </p>
        {team && team.length > 0 ? (
          <div className="team-grid">
            {team.map(member => (
              <div key={member.id} className="team-member-card">
                {member.photoUrl ? (
                  <img src={member.photoUrl} alt={member.name} className="member-photo" />
                ) : (
                  <div className="member-avatar">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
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
        ) : (
          <div className="empty-state">
            <p>Информация о команде скоро появится</p>
          </div>
        )}
      </div>
    </div>
  );
}
