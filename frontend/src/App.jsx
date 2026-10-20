import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import LinkScanner from './pages/LinkScanner';
import PasswordAuditor from './pages/PasswordAuditor';
import Quiz from './pages/Quiz';
import KnowledgeHub from './pages/KnowledgeHub';
import AwarenessScore from './pages/AwarenessScore';
import Recommendations from './pages/Recommendations';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import { ThemeProvider } from './context/ThemeContext';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { checkHealth } from './services/api';

function AppContent() {
  const [activePage, setActivePage] = useState('dashboard');
  const [backendHealth, setBackendHealth] = useState(null);
  const { isAdmin, isVerifying } = useAdminAuth();

  // Periodic health check
  useEffect(() => {
    async function verifyHealth() {
      const health = await checkHealth();
      setBackendHealth(health);
    }
    verifyHealth();

    const interval = setInterval(verifyHealth, 25000);
    return () => clearInterval(interval);
  }, []);

  // Hash-based direct route handling (e.g. #/admin or #/admin-login)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase().replace('#', '').replace('/', '');
      if (hash === 'admin' || hash === 'admin-dashboard') {
        setActivePage('admin-dashboard');
      } else if (hash === 'login' || hash === 'admin-login') {
        setActivePage('admin-login');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Update hash when activePage changes for admin routes
  useEffect(() => {
    if (activePage === 'admin-dashboard') {
      window.location.hash = '/admin';
    } else if (activePage === 'admin-login') {
      window.location.hash = '/admin-login';
    } else if (window.location.hash.includes('admin')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [activePage]);

  // Full-page standalone login screen
  if (activePage === 'admin-login') {
    return <AdminLogin setActivePage={setActivePage} />;
  }

  return (
    <div className="app-shell">
      {/* Desktop Hover-to-Reveal Sidebar */}
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
      />

      {/* Main Layout Area */}
      <div className="app-main-wrapper">
        {/* Minimal Header with Breadcrumbs, Telemetry & Theme Toggle */}
        <Header 
          activePage={activePage} 
          setActivePage={setActivePage} 
          backendHealth={backendHealth} 
        />

        {/* Page Content */}
        <main className="page-content">
          {activePage === 'dashboard' && (
            <Dashboard 
              setActivePage={setActivePage} 
              backendHealth={backendHealth} 
            />
          )}
          {activePage === 'link-scanner' && (
            <LinkScanner />
          )}
          {activePage === 'password-auditor' && (
            <PasswordAuditor />
          )}
          {activePage === 'quiz' && (
            <Quiz 
              setActivePage={setActivePage} 
              onQuizCompleted={() => {}}
            />
          )}
          {activePage === 'knowledge-hub' && (
            <KnowledgeHub 
              onProgressUpdate={() => {}}
            />
          )}
          {activePage === 'awareness-score' && (
            <AwarenessScore 
              setActivePage={setActivePage} 
            />
          )}
          {activePage === 'recommendations' && (
            <Recommendations 
              setActivePage={setActivePage} 
            />
          )}

          {/* Protected Admin Dashboard: Redirect to login if unauthorized */}
          {activePage === 'admin-dashboard' && (
            isVerifying ? (
              <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                Verifying administrative authorization...
              </div>
            ) : isAdmin ? (
              <AdminDashboard setActivePage={setActivePage} />
            ) : (
              <AdminLogin setActivePage={setActivePage} />
            )
          )}
        </main>

        {/* Consistent Footer */}
        <Footer setActivePage={setActivePage} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AdminAuthProvider>
        <AppContent />
      </AdminAuthProvider>
    </ThemeProvider>
  );
}
