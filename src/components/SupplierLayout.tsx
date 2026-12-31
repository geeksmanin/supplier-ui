import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Package, Menu, X, LogOut } from 'lucide-react';
import { useMediaQuery } from '@geeksman/core-ui';
import { createSupplierLayoutStyles } from './SupplierLayout.styles';

export const SupplierLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const isDesktop = useMediaQuery('(min-width: 1025px)');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userName, setUserName] = useState('Supplier User');

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const u = JSON.parse(storedUser);
        setUserName(u.display_name || u.first_name || 'Supplier User');
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/dashboard',
      icon: <Home size={18} />,
    },
    {
      id: 'products',
      label: 'Products Catalogue',
      path: '/products',
      icon: <Package size={18} />,
    },
  ];

  const styles = createSupplierLayoutStyles(isDesktop, sidebarOpen);

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <div>
          <div style={styles.logoContainer}>
            <div style={styles.logoWrapper}>
              <img src="/geeksman-side-logo.png" alt="Geeksman Logo" style={styles.logoImg} />
              {(sidebarOpen || !isDesktop) && <span style={styles.logoText}>SUPPLIER</span>}
            </div>
            {!isDesktop && (
              <button onClick={() => setSidebarOpen(false)} style={styles.closeBtn}>
                <X size={20} />
              </button>
            )}
          </div>

          <nav style={styles.nav}>
            {navItems.map((item) => {
              const isActive = currentPath === item.path || (item.path !== '/dashboard' && currentPath.startsWith(item.path));
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate(item.path);
                    if (!isDesktop) setSidebarOpen(false);
                  }}
                  style={styles.navItem(isActive)}
                >
                  <span>{item.icon}</span>
                  {(sidebarOpen || !isDesktop) && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={styles.sidebarFooter}>
          {(sidebarOpen || !isDesktop) && (
            <div style={styles.userSection}>
              <div style={styles.avatar}>
                {userName.charAt(0).toUpperCase()}
              </div>
              <div style={styles.userInfo}>
                <p style={styles.userName}>{userName}</p>
                <p style={styles.userRole}>Supplier Rep</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={styles.logoutBtn}>
            <LogOut size={18} />
            {(sidebarOpen || !isDesktop) && <span>Logout</span>}
          </button>
        </div>
      </div>

      <div style={styles.mainContent}>
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={styles.menuBtn}>
              <Menu size={20} />
            </button>
            <h2 style={styles.headerTitle}>Supplier Management Center</h2>
          </div>

          <div style={styles.headerRight}>
            <div style={styles.statusBadge}>
              <span style={styles.statusDot}></span>
              <span style={{ color: '#64748b' }}>Supplier Portal Online</span>
            </div>
          </div>
        </header>

        <main style={styles.contentArea}>
          {children}
        </main>
      </div>
    </div>
  );
};
