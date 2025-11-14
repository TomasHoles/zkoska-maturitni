import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../services/api';
import Icon from './Icon';
import '../styles/Navbar.css';
import logo from '../assets/logo.png';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  // Zavře menu při změně routy
  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  // Zavře dropdown při kliknutí mimo něj
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Načte počet nepřečtených notifikací
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (user) {
        try {
          const response = await api.get('/notifications/notifications/');
          const unread = response.data.filter((n: any) => !n.is_read).length;
          setUnreadCount(unread);
        } catch (error) {
          console.error('Chyba při načítání notifikací:', error);
        }
      }
    };

    fetchUnreadCount();
    // Aktualizuje počet každých 30 sekund
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="navbar-logo">
          <img src={logo} alt="Plutoa Logo" className="logo-icon" />
          <span className="logo-text">Plutoa</span>
        </Link>
      </div>
      
      {/* Desktop Navigation */}
      <div className="navbar-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
        <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>Přehled</Link>
        <Link to="/transactions" className={`nav-link ${location.pathname === '/transactions' ? 'active' : ''}`}>Transakce</Link>
        <Link to="/budgets" className={`nav-link ${location.pathname === '/budgets' ? 'active' : ''}`}>Rozpočty</Link>
        <Link to="/goals" className={`nav-link ${location.pathname === '/goals' ? 'active' : ''}`}>Cíle</Link>
        <Link to="/analytics" className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}>Analytika</Link>
      </div>
      
      {/* Right Section with User & Hamburger */}
      <div className="navbar-right">
        <div className="user-section desktop-only" ref={dropdownRef}>
          {user && (
            <Link to="/notifications" className="nav-link notification-link">
              <Icon name="bell" size={20} color="currentColor" />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </Link>
          )}
          
          {/* Theme Toggle Button */}
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Přepnout na světlý režim' : 'Přepnout na tmavý režim'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} color="currentColor" />
          </button>
          
          {user ? (
            <>
              <div 
                className="user-avatar" 
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={`${user.first_name || user.username}'s avatar`} />
                ) : (
                  <div className="avatar-placeholder">
                    {(user.first_name && user.last_name) 
                      ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`
                      : user.username.charAt(0).toUpperCase()
                    }
                  </div>
                )}
              </div>
              {dropdownOpen && (
                <div className="user-dropdown">
                  <div className="user-info">
                    <h4>{user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.username}</h4>
                    {user.email && <p>{user.email}</p>}
                    <p>Měna: {user.currency_preference}</p>
                  </div>
                  <div className="dropdown-divider"></div>
                  <div className="dropdown-links">
                    <Link to="/profile" className="dropdown-link">Profil</Link>
                    <Link to="/notifications" className="dropdown-link">
                      Notifikace
                      {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
                    </Link>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button className="logout-button" onClick={handleLogout}>
                    Odhlásit se
                  </button>
                </div>
              )}
            </>
          ) : (
            <Link to="/login" className="button-primary">
              Přihlásit se
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button 
          className={`mobile-menu-toggle ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-links">
          <Link to="/" className={`mobile-nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            <Icon name="home" size={20} />
            <span>Home</span>
          </Link>
          {user && (
            <>
              <Link to="/dashboard" className={`mobile-nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <Icon name="layout" size={20} />
                <span>Přehled</span>
              </Link>
              <Link to="/transactions" className={`mobile-nav-link ${location.pathname === '/transactions' ? 'active' : ''}`}>
                <Icon name="credit-card" size={20} />
                <span>Transakce</span>
              </Link>
              <Link to="/budgets" className={`mobile-nav-link ${location.pathname === '/budgets' ? 'active' : ''}`}>
                <Icon name="pie-chart" size={20} />
                <span>Rozpočty</span>
              </Link>
              <Link to="/goals" className={`mobile-nav-link ${location.pathname === '/goals' ? 'active' : ''}`}>
                <Icon name="target" size={20} />
                <span>Cíle</span>
              </Link>
              <Link to="/analytics" className={`mobile-nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}>
                <Icon name="trending-up" size={20} />
                <span>Analytika</span>
              </Link>
              <Link to="/notifications" className={`mobile-nav-link ${location.pathname === '/notifications' ? 'active' : ''}`}>
                <Icon name="bell" size={20} />
                <span>Notifikace</span>
                {unreadCount > 0 && (
                  <span className="mobile-badge">{unreadCount}</span>
                )}
              </Link>
              <Link to="/profile" className={`mobile-nav-link ${location.pathname === '/profile' ? 'active' : ''}`}>
                <Icon name="user" size={20} />
                <span>Profil</span>
              </Link>
              <div className="mobile-divider"></div>
              <button onClick={handleLogout} className="mobile-nav-link logout-btn">
                <Icon name="log-out" size={20} />
                <span>Odhlásit se</span>
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="mobile-nav-link">
                <Icon name="log-in" size={20} />
                <span>Přihlásit se</span>
              </Link>
              <Link to="/register" className="mobile-nav-link primary">
                <Icon name="user-plus" size={20} />
                <span>Registrace</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;