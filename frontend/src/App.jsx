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
import { checkHealth } from './services/api';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [backendHealth, setBackendHealth] = useState(null);

  useEffect(() => {
    async function verifyHealth() {
      const health = await checkHealth();
      setBackendHealth(health);
    }
    verifyHealth();

    // Re-check health periodically every 25 seconds
    const interval = setInterval(verifyHealth, 25000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-shell">
      {/* Desktop Hover-to-Reveal Sidebar */}
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
      />

      {/* Main Layout Area */}
      <div className="app-main-wrapper">
        {/* Minimal Header with Breadcrumbs & Mobile Drawer */}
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
        </main>

        {/* Consistent Footer */}
        <Footer setActivePage={setActivePage} />
      </div>
    </div>
  );
}
