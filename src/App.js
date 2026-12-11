import React, { useState } from 'react';
import DashboardOverview from './components/DashboardOverview';
import StudentManager from './components/StudentManager';
import AttendanceMarker from './components/AttendanceMarker';
import ReportsAnalytics from './components/ReportsAnalytics';
import { getActionHistory, STORAGE_KEY } from './app/middleware';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showMiddlewareLogs, setShowMiddlewareLogs] = useState(false);

  const handleResetDemoData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  return (
    <div className="app-container">
      <header className="navbar">
        <div className="navbar-brand">
          <h1>Student Attendance Management System</h1>
          <span>Redux Toolkit</span>
        </div>

        <nav className="nav-tabs">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard & Summaries
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            Mark Attendance
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            Students
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            Reports & CSV
          </button>
          <button
            type="button"
            className="nav-btn"
            onClick={() => setShowMiddlewareLogs((prev) => !prev)}
          >
            {showMiddlewareLogs ? 'Hide Action Logs' : 'Middleware Logs'}
          </button>
        </nav>
      </header>

      <main className="main-content">
        {showMiddlewareLogs && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Redux Middleware Monitor & State Persistence</h2>
              <button type="button" className="btn btn-danger btn-sm" onClick={handleResetDemoData}>
                Clear LocalStorage & Reset
              </button>
            </div>
            <div className="log-drawer">
              {getActionHistory().length === 0 ? (
                <div>No actions dispatched yet in this session.</div>
              ) : (
                getActionHistory().map((log, i) => (
                  <div key={i} className="log-entry">
                    [{log.timestamp}] <strong>{log.type}</strong> — {log.durationMs}ms
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && <DashboardOverview />}
        {activeTab === 'attendance' && <AttendanceMarker />}
        {activeTab === 'students' && <StudentManager />}
        {activeTab === 'reports' && <ReportsAnalytics />}
      </main>
    </div>
  );
}
