import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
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
      <MessageCircle size={20} strokeWidth={2} />
      <span className="support-fab-text">Поддержка</span>
    </button>
  );
}
