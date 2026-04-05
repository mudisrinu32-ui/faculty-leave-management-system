import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { leaveAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, leavesRes] = await Promise.all([
          leaveAPI.getStats(),
          user.role === 'hod' ? leaveAPI.getAllLeaves('pending') : leaveAPI.getMyLeaves()
        ]);
        setStats(statsRes.data);
        setRecentLeaves(leavesRes.data.slice(0, 5));
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  const balanceMax = { casual: 12, medical: 10, earned: 15, special: 5 };

  return (
    <div>
      <div className="page-header">
        <h1>👋 Welcome, {user?.name?.split(' ')[0]}</h1>
        <p>{user?.department} · {user?.role === 'hod' ? 'Head of Department' : 'Faculty Member'} · ID: {user?.employeeId}</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Total Requests', value: stats.total, icon: '📋', color: 'var(--accent-light)' },
          { label: 'Pending', value: stats.pending, icon: '⏳', color: 'var(--warning)' },
          { label: 'Approved', value: stats.approved, icon: '✅', color: 'var(--success)' },
          { label: 'Rejected', value: stats.rejected, icon: '❌', color: 'var(--danger)' },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{loading ? '—' : s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        {/* Leave Balance (faculty only) */}
        {user?.role === 'faculty' && (
          <div className="card">
            <div className="section-title">🗓️ Leave Balance</div>
            <div className="balance-grid">
              {Object.entries(user?.leaveBalance || {}).map(([type, count]) => (
                <div className="balance-item" key={type}>
                  <div className="balance-count">{count}</div>
                  <div className="balance-type">{type}</div>
                  <div className="balance-bar">
                    <div className="balance-fill" style={{ width: `${(count / balanceMax[type]) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="card" style={user?.role === 'hod' ? { gridColumn: '1 / -1' } : {}}>
          <div className="section-title">
            🕐 {user?.role === 'hod' ? 'Pending Approvals' : 'Recent Leaves'}
          </div>
          {loading ? (
            <div style={{ color: 'var(--text-muted)', padding: '20px', textAlign: 'center' }}>Loading...</div>
          ) : recentLeaves.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No records found</h3>
              <p>{user?.role === 'faculty' ? 'Apply for your first leave' : 'No pending approvals'}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {user?.role === 'hod' && <th>Faculty</th>}
                    <th>Type</th>
                    <th>Dates</th>
                    <th>Days</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeaves.map(leave => (
                    <tr key={leave._id}>
                      {user?.role === 'hod' && <td style={{ fontWeight: 600 }}>{leave.faculty?.name}</td>}
                      <td style={{ textTransform: 'capitalize' }}>{leave.leaveType}</td>
                      <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {new Date(leave.startDate).toLocaleDateString()} – {new Date(leave.endDate).toLocaleDateString()}
                      </td>
                      <td>{leave.totalDays}d</td>
                      <td><span className={`badge badge-${leave.status}`}>{leave.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
            {user?.role === 'faculty' && (
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/apply')}>➕ Apply Leave</button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => navigate(user?.role === 'hod' ? '/hod' : '/history')}>
              View All →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
