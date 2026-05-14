import { Link } from 'react-router-dom';

import SupportFab from '../components/SupportFab';
import './NotFound.css';

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="container">
        <div className="not-found-card">
          <div className="not-found-icon">404</div>
          <h1>Страница не существует</h1>
          <p>Похоже, вы перешли по неверному адресу или страница недоступна.</p>
          <div className="not-found-actions">
            <Link to="/" className="btn-primary">
              На главную
            </Link>
            <Link to="/catalog" className="btn-secondary">
              Каталог
            </Link>
          </div>
        </div>
      </div>
      <SupportFab />
    </div>
  );
}

