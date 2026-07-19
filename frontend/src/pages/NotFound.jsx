import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="main-content" style={{ maxWidth: '600px', margin: '6rem auto 0 auto', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '4rem 2rem' }}>
        <ShieldAlert size={64} style={{ color: 'var(--accent-rose)', marginBottom: '1.5rem' }} />
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: 800 }}>404 - Page Not Found</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
          The page you are looking for does not exist or has been moved to another location.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={16} /> Return to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
