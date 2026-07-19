import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Link2, BarChart2 } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Link2 size={28} style={{ strokeWidth: 2.5 }} />
        <span>TinyLink</span>
      </Link>
      <div className="nav-links">
        <Link 
          to="/" 
          className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          Dashboard
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
