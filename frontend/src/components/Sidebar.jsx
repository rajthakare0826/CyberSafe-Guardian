import React, { useState } from 'react';
import { 
  BarChart3, 
  ExternalLink, 
  Lock, 
  ShieldCheck, 
  BookOpen, 
  Activity, 
  Compass, 
  ChevronRight, 
  ChevronLeft,
  Shield
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function Sidebar({ activePage, setActivePage }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const { isAdmin } = useAdminAuth();

  const isExpanded = isHovered || isPinned;

  const baseNavItems = [
    { id: 'dashboard', label: 'SOC Dashboard', icon: BarChart3, shortLabel: 'Dashboard' },
    { id: 'link-scanner', label: 'Link Scanner', icon: ExternalLink, shortLabel: 'Scanner' },
    { id: 'password-auditor', label: 'Password Auditor', icon: Lock, shortLabel: 'Auditor' },
    { id: 'quiz', label: 'Threat Readiness Quiz', icon: ShieldCheck, shortLabel: 'Readiness' },
    { id: 'knowledge-hub', label: 'Knowledge Hub', icon: BookOpen, shortLabel: 'Knowledge' },
    { id: 'awareness-score', label: 'Awareness Score', icon: Activity, shortLabel: 'Awareness' },
    { id: 'recommendations', label: 'Recommendations', icon: Compass, shortLabel: 'Guidance' },
  ];

  const navItems = [
    ...baseNavItems,
    isAdmin 
      ? { id: 'admin-dashboard', label: 'Admin Portal', icon: Shield, shortLabel: 'Admin' }
      : { id: 'admin-login', label: 'Admin Access', icon: Lock, shortLabel: 'Admin' }
  ];

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredItem(null);
      }}
      aria-label="Primary Navigation"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: isExpanded ? 'var(--sidebar-expanded-width)' : 'var(--sidebar-rail-width)',
        backgroundColor: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-color)',
        zIndex: 95,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'width 220ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 220ms ease',
        boxShadow: isExpanded ? 'var(--shadow-sidebar)' : 'none',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
      className="desktop-sidebar"
    >
      {/* Brand Header */}
      <div>
        <div 
          onClick={() => setActivePage('dashboard')}
          style={{
            height: 'var(--header-height)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 1rem',
            gap: '0.875rem',
            cursor: 'pointer',
            borderBottom: '1px solid var(--border-color)',
            userSelect: 'none',
            whiteSpace: 'nowrap',
          }}
          title="CyberGuard Threat Defense"
        >
          {/* Logo Shield Icon */}
          <div style={{
            width: '38px',
            height: '38px',
            minWidth: '38px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'rgba(0, 245, 160, 0.08)',
            border: '1px solid rgba(0, 245, 160, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)',
          }}>
            <Shield size={20} />
          </div>

          {/* Wordmark and Subtitle (Fades/reveals when expanded) */}
          <div style={{
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? 'translateX(0)' : 'translateX(-8px)',
            transition: 'opacity 180ms ease, transform 180ms ease',
            pointerEvents: isExpanded ? 'auto' : 'none',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              fontSize: '1.05rem',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
              lineHeight: 1.15
            }}>
              Cyber<span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Guard</span>
            </div>
            <div style={{
              fontSize: '0.65rem',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              fontWeight: 600,
              textTransform: 'uppercase',
              fontFamily: 'var(--font-mono)',
              marginTop: '0.15rem'
            }}>
              CYBER THREAT DEFENSE
            </div>
          </div>
        </div>

        {/* Navigation Item List */}
        <nav style={{ padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const isItemHovered = hoveredItem === item.id;

            return (
              <div 
                key={item.id} 
                style={{ position: 'relative' }}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <button
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  style={{
                    width: '100%',
                    height: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.875rem',
                    padding: '0 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isActive 
                      ? 'rgba(0, 245, 160, 0.09)' 
                      : isItemHovered 
                        ? 'rgba(255, 255, 255, 0.04)' 
                        : 'transparent',
                    border: '1px solid',
                    borderColor: isActive ? 'rgba(0, 245, 160, 0.28)' : 'transparent',
                    color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.875rem',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.16s ease',
                    textAlign: 'left',
                    position: 'relative'
                  }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {/* Left accent bar for active page */}
                  {isActive && (
                    <span style={{
                      position: 'absolute',
                      left: '2px',
                      top: '8px',
                      bottom: '8px',
                      width: '3px',
                      backgroundColor: 'var(--color-primary)',
                      borderRadius: '2px',
                    }} />
                  )}

                  {/* Icon */}
                  <div style={{
                    minWidth: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)'
                  }}>
                    <Icon size={19} />
                  </div>

                  {/* Full Label */}
                  <span style={{
                    opacity: isExpanded ? 1 : 0,
                    transform: isExpanded ? 'translateX(0)' : 'translateX(-6px)',
                    transition: 'opacity 180ms ease, transform 180ms ease',
                    color: isActive ? 'var(--text-primary)' : 'inherit',
                  }}>
                    {item.label}
                  </span>
                </button>

                {/* Hover Tooltip when sidebar is collapsed */}
                {!isExpanded && isItemHovered && (
                  <div 
                    role="tooltip"
                    style={{
                      position: 'fixed',
                      left: '74px',
                      transform: 'translateY(-36px)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-color)',
                      padding: '0.35rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                      pointerEvents: 'none',
                      boxShadow: 'var(--shadow-md)',
                      zIndex: 110,
                      animation: 'fadeIn 120ms ease'
                    }}
                  >
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Accessible Keyboard Toggle & Pin Control */}
      <div style={{
        padding: '0.75rem 0.5rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isExpanded ? 'space-between' : 'center',
      }}>
        {isExpanded && (
          <span style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            paddingLeft: '0.5rem'
          }}>
            {isPinned ? 'PINNED' : 'AUTO-COLLAPSE'}
          </span>
        )}

        <button
          type="button"
          onClick={() => setIsPinned(!isPinned)}
          title={isPinned ? 'Unpin sidebar (auto-collapse)' : 'Pin sidebar expanded'}
          aria-label={isPinned ? 'Unpin sidebar' : 'Pin sidebar open'}
          style={{
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-sm)',
            color: isPinned ? 'var(--color-primary)' : 'var(--text-muted)',
            backgroundColor: isPinned ? 'rgba(0, 245, 160, 0.1)' : 'transparent',
            transition: 'all 0.15s ease',
          }}
        >
          {isPinned ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
        </button>
      </div>

      <style>{`
        @media (max-width: 980px) {
          .desktop-sidebar {
            display: none !important;
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-36px) scale(0.96); }
          to { opacity: 1; transform: translateY(-36px) scale(1); }
        }
      `}</style>
    </aside>
  );
}
