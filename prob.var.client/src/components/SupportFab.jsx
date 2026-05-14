import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './SupportFab.css';

export default function SupportFab() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleClick = () => {
    if (user) navigate('/support');
    else navigate('/login');
  };

  return (
    <button type="button" className="support-fab" onClick={handleClick} aria-label="Поддержка">
      <span className="support-fab-icon">💬</span>
      <span className="support-fab-text">Поддержка</span>
    </button>
  );
}

