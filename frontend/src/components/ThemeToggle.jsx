import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ showLabel = false, className = '' }) {
  const { theme, isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle-btn ${className}`}
      aria-label={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.45rem',
        padding: '0.45rem 0.65rem',
        borderRadius: 'var(--radius-sm)',
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-color)',
        color: isDark ? 'var(--color-warning)' : 'var(--color-cyan)',
        cursor: 'pointer',
        fontSize: '0.8rem',
        fontWeight: 500,
        transition: 'all 0.18s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = isDark ? 'rgba(255, 181, 71, 0.4)' : 'rgba(2, 132, 199, 0.4)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border-color)';
      }}
    >
      {isDark ? (
        <Sun size={16} style={{ color: 'var(--color-warning)' }} />
      ) : (
        <Moon size={16} style={{ color: 'var(--color-cyan)' }} />
      )}
      {showLabel && (
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );
}
