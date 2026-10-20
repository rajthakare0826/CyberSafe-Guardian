import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Menu, 
  X, 
  BarChart3, 
  ExternalLink, 
  Lock, 
  ShieldCheck, 
  BookOpen, 
  Activity, 
  Compass, 
  Radio,
  ChevronRight,
  Gauge,
  LogOut
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function Header({ activePage, setActivePage, backendHealth }) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const { isAdmin, adminUser, logout } = useAdminAuth();

  // Map page IDs to human-readable titles
  const pageTitles = {
    'dashboard': 'SOC Dashboard',
    'link-scanner': 'Suspicious Link Scanner',
    'password-auditor': 'Password Strength Auditor',
    'quiz': 'Threat Readiness Assessment',
    'knowledge-hub': 'Safety Knowledge Hub',
    'awareness-score': 'Awareness Score Dashboard',
    'recommendations': 'Personalized Recommendations',
    'admin-login': 'Admin Portal Authentication',
    'admin-dashboard': 'Admin Security Operations Center',
  };

  const navItems = [
    { id: 'dashboard', label: 'SOC Dashboard', icon: BarChart3 },
    { id: 'link-scanner', label: 'Link Scanner', icon: ExternalLink },
    { id: 'password-auditor', label: 'Password Auditor', icon: Lock },
    { id: 'quiz', label: 'Threat Readiness Quiz', icon: ShieldCheck },
    { id: 'knowledge-hub', label: 'Knowledge Hub', icon: BookOpen },
    { id: 'awareness-score', label: 'Awareness Score', icon: Activity },
    { id: 'recommendations', label: 'Recommendations', icon: Compass },
  ];

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen]);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileDrawerOpen]);

  const handleMobileNavClick = (id) => {
    setActivePage(id);
    setMobileDrawerOpen(false);
  };

  return (
    <>
      <header style={{
        height: 'var(--header-height)',
        backgroundColor: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 80,
        backdropFilter: 'blur(8px)'
      }}>
        {/* Left: Mobile Brand & Desktop Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="mobile-hamburger-btn"
            aria-label="Open navigation drawer"
            style={{
              display: 'none',
              padding: '0.45rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-elevated)',
            }}
          >
            <Menu size={20} />
          </button>

          {/* Mobile Brand (visible only on mobile) */}
          <div 
            onClick={() => setActivePage('dashboard')}
            className="mobile-brand-wrapper"
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(0, 245, 160, 0.08)',
              border: '1px solid rgba(0, 245, 160, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)'
            }}>
              <Shield size={16} />
            </div>
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Cyber<span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Guard</span>
            </span>
          </div>

          {/* Desktop Breadcrumb & Current Title */}
          <div className="desktop-breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>CyberGuard</span>
            <ChevronRight size={14} color="var(--text-muted)" />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {pageTitles[activePage] || 'Security Console'}
            </h2>
          </div>
        </div>

        {/* Right: Theme Toggle, Telemetry Status & Admin Action */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {/* Theme Toggle (Dark / Light) */}
          <ThemeToggle />

          {/* Defense Heartbeat Indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.25rem 0.65rem',
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.725rem'
          }}>
            <span style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: backendHealth?.status === 'ok' ? 'var(--color-primary)' : 'var(--color-cyan)',
              boxShadow: backendHealth?.status === 'ok' 
                ? '0 0 6px rgba(0, 245, 160, 0.8)' 
                : '0 0 6px rgba(0, 217, 255, 0.8)',
            }} className="animate-pulse-subtle" />
            <span style={{ color: 'var(--text-muted)' }}>DEFENSE:</span>
            <span style={{ 
              color: backendHealth?.status === 'ok' ? 'var(--color-primary)' : 'var(--color-cyan)',
              fontWeight: 600 
            }}>
              {backendHealth?.status === 'ok' ? 'ACTIVE' : 'STANDALONE'}
            </span>
          </div>

          {/* Admin Portal Shortcut Button */}
          {isAdmin ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <button
                type="button"
                onClick={() => setActivePage(activePage === 'admin-dashboard' ? 'dashboard' : 'admin-dashboard')}
                title="Switch view"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: activePage === 'admin-dashboard' ? 'rgba(0, 245, 160, 0.12)' : 'var(--bg-elevated)',
                  border: '1px solid',
                  borderColor: activePage === 'admin-dashboard' ? 'rgba(0, 245, 160, 0.4)' : 'var(--border-color)',
                  color: activePage === 'admin-dashboard' ? 'var(--color-primary)' : 'var(--text-primary)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Shield size={14} />
                <span>{activePage === 'admin-dashboard' ? 'Public View' : 'Admin Portal'}</span>
              </button>
              <button
                type="button"
                onClick={logout}
                title="Logout admin session"
                style={{
                  padding: '0.35rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(255, 77, 109, 0.35)',
                  backgroundColor: 'rgba(255, 77, 109, 0.08)',
                  color: 'var(--color-danger)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <LogOut size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActivePage('admin-login')}
              title="Administrator Login"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.35rem 0.7rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-cyan)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
            >
              <Lock size={13} />
              <span>Admin</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Slide-out Drawer & Backdrop */}
      {mobileDrawerOpen && (
        <>
          {/* Dark backdrop */}
          <div
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(5, 8, 13, 0.75)',
              backdropFilter: 'blur(4px)',
              zIndex: 120,
              animation: 'fadeIn 180ms ease'
            }}
          />

          {/* Slide-out drawer */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              bottom: 0,
              width: '280px',
              maxWidth: '85vw',
              backgroundColor: 'var(--bg-secondary)',
              borderRight: '1px solid var(--border-color)',
              zIndex: 130,
              display: 'flex',
              flexDirection: 'column',
              boxShadow: 'var(--shadow-sidebar)',
              animation: 'slideInLeft 220ms cubic-bezier(0.4, 0, 0.2, 1)',
              overflowY: 'auto'
            }}
          >
            {/* Drawer Header */}
            <div style={{
              height: 'var(--header-height)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 1.25rem',
              borderBottom: '1px solid var(--border-color)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(0, 245, 160, 0.08)',
                  border: '1px solid rgba(0, 245, 160, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-primary)'
                }}>
                  <Shield size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.15 }}>
                    Cyber<span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Guard</span>
                  </div>
                  <div style={{
                    fontSize: '0.625rem',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    letterSpacing: '0.04em'
                  }}>
                    CYBER THREAT DEFENSE
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation drawer"
                style={{
                  padding: '0.4rem',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-secondary)',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Navigation Links */}
            <nav style={{ padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNavClick(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      padding: '0.75rem 1rem',
                      minHeight: '44px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: isActive ? 'rgba(0, 245, 160, 0.09)' : 'transparent',
                      border: '1px solid',
                      borderColor: isActive ? 'rgba(0, 245, 160, 0.28)' : 'transparent',
                      color: isActive ? 'var(--color-primary)' : 'var(--text-primary)',
                      fontSize: '0.9rem',
                      fontWeight: isActive ? 600 : 500,
                      textAlign: 'left',
                      width: '100%',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <Icon size={18} color={isActive ? 'var(--color-primary)' : 'var(--text-secondary)'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {/* Admin Portal Entry */}
              <button
                type="button"
                onClick={() => handleMobileNavClick(isAdmin ? 'admin-dashboard' : 'admin-login')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.75rem 1rem',
                  minHeight: '44px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: activePage.startsWith('admin') ? 'rgba(0, 245, 160, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid',
                  borderColor: activePage.startsWith('admin') ? 'var(--color-primary)' : 'var(--border-color)',
                  color: activePage.startsWith('admin') ? 'var(--color-primary)' : 'var(--text-primary)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textAlign: 'left',
                  width: '100%',
                  marginTop: '0.5rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <Shield size={18} color={activePage.startsWith('admin') ? 'var(--color-primary)' : 'var(--color-cyan)'} />
                <span>{isAdmin ? 'Admin Portal' : 'Admin Login'}</span>
              </button>
            </nav>

            {/* Drawer Footer Telemetry */}
            <div style={{
              marginTop: 'auto',
              padding: '1.25rem',
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.75rem',
              color: 'var(--text-muted)'
            }}>
              <div>Client-Side Cryptographic Isolation</div>
              <div style={{ marginTop: '0.25rem', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>
                System Ready // Threat Level: Low
              </div>
            </div>
          </aside>
        </>
      )}

      <style>{`
        @media (max-width: 980px) {
          .mobile-hamburger-btn {
            display: flex !important;
          }
          .mobile-brand-wrapper {
            display: flex !important;
          }
          .desktop-breadcrumb {
            display: none !important;
          }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
}
