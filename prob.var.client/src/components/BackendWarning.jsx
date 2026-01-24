import { useState, useEffect } from 'react';
import './BackendWarning.css';

export default function BackendWarning() {
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    // Проверяем доступность backend
    const checkBackend = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        
        const response = await fetch('/api/products?pageSize=1', {
          method: 'GET',
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          setShowWarning(true);
        } else {
          setShowWarning(false);
        }
      } catch (error) {
        if (error.name === 'AbortError' || error.message?.includes('Failed to fetch') || error.message?.includes('ECONNREFUSED')) {
          setShowWarning(true);
        }
      }
    };

    // Первая проверка через 1 секунду после загрузки
    const initialTimeout = setTimeout(checkBackend, 1000);
    
    // Затем проверяем каждые 10 секунд
    const interval = setInterval(checkBackend, 10000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, []);

  if (!showWarning) return null;

  return (
    <div className="backend-warning">
      <div className="warning-content">
        <div className="warning-icon">⚠️</div>
        <div className="warning-text">
          <strong>Backend сервер не запущен!</strong>
          <p>Для работы приложения необходимо запустить backend сервер.</p>
          <div className="warning-steps">
            <p>1. Откройте терминал и перейдите в папку <code>prob.var.Server</code></p>
            <p>2. Выполните команду: <code>dotnet run</code></p>
            <p>3. Дождитесь сообщения "Now listening on: http://localhost:5260"</p>
          </div>
        </div>
        <button 
          className="warning-close"
          onClick={() => setShowWarning(false)}
          aria-label="Закрыть"
        >
          ×
        </button>
      </div>
    </div>
  );
}

