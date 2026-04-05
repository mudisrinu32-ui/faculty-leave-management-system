import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🎓</div>
          <h2>LeavePortal</h2>
          <p>Faculty Management</p>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-label">Main</div>
            <NavLink to="/dashboard" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="icon">📊</span> Dashboard
            </NavLink>
            <NavLink to="/history" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="icon">📋</span> Leave History
            </NavLink>
            {user?.role === 'faculty' && (
              <NavLink to="/apply" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon">➕</span> Apply Leave
              </NavLink>
            )}
          </div>

          {user?.role === 'hod' && (
            <div className="nav-section">
              <div className="nav-label">Admin</div>
              <NavLink to="/hod" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <span className="icon">✅</span> Approvals
              </NavLink>
            </div>
          )}
        </nav>

        <div className="sidebar-user">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role === 'hod' ? '🔑 HOD' : '👤 Faculty'}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-full btn-sm" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
