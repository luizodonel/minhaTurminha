import React from 'react';
import { analyticsService } from '../services/analyticsService';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    analyticsService.trackError(error?.message || 'react_error_boundary', {
      componentStack: String(errorInfo?.componentStack || '').slice(0, 350)
    });
  }

  handleRecover = () => {
    this.setState({ hasError: false });
    if (this.props.onReset) {
      this.props.onReset();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '70vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '2rem',
              padding: '2rem 1.5rem',
              maxWidth: '420px',
              width: '100%',
              textAlign: 'center',
              boxShadow: 'var(--card-shadow)',
              border: '4px solid #fde68a'
            }}
          >
            <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>🦁</div>
            <h2 style={{ fontSize: '1.5rem', color: '#0f172a', marginBottom: '0.5rem' }}>
              Ops! Vamos tentar de novo?
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Aconteceu um pequeno imprevisto, mas suas fotos e estrelinhas estão seguras!
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="kid-btn"
              style={{
                background: '#10b981',
                color: '#fff',
                padding: '0.85rem 1.75rem',
                fontSize: '1rem',
                width: '100%',
                justifyContent: 'center'
              }}
            >
              Voltar para os Jogos 🎉
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
