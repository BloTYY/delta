import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}>
          <div style={{
            maxWidth: '520px',
            width: '100%',
            textAlign: 'center',
            background: '#fff',
            borderRadius: '16px',
            padding: '40px 32px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          }}>
            <h1 style={{ fontSize: '22px', marginBottom: '12px', color: '#111' }}>
              Что-то пошло не так
            </h1>
            <p style={{ fontSize: '15px', color: '#555', marginBottom: '24px', lineHeight: 1.5 }}>
              В приложении произошла непредвиденная ошибка. Попробуйте перезагрузить страницу или вернуться на главную.
            </p>
            {this.state.error?.message && (
              <pre style={{
                textAlign: 'left',
                background: '#f6f7f9',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#666',
                overflow: 'auto',
                marginBottom: '24px',
                maxHeight: '160px',
              }}>
                {this.state.error.message}
              </pre>
            )}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={this.handleReload}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#2563eb',
                  color: '#fff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                Перезагрузить страницу
              </button>
              <button
                onClick={this.handleReset}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  background: '#fff',
                  color: '#333',
                  fontSize: '14px',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                Попробовать снова
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
