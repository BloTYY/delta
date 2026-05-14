import { NavLink } from 'react-router-dom';
import './AboutSectionNav.css';

const LINKS = [
  { to: '/about', label: 'О компании', end: true },
  { to: '/team', label: 'Команда' },
  { to: '/production', label: 'Производство' },
  { to: '/quality', label: 'Сертификаты' },
  { to: '/careers', label: 'Карьера' },
  { to: '/partnership', label: 'Сотрудничество' },
];

export default function AboutSectionNav() {
  return (
    <nav className="about-section-nav" aria-label="Раздел о компании">
      <ul className="about-section-nav-list">
        {LINKS.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `about-section-nav-link${isActive ? ' about-section-nav-link--active' : ''}`
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
