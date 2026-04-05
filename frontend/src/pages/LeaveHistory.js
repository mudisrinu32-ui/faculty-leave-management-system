import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { leaveAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function LeaveHistory() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await leaveAPI.getMyLeaves();
      setLeaves(res.data);
      setFiltered(res.data);
    } catch (err) {
      toast.error('Failed to load leave history');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (status) => {
    setActiveFilter(status);
    if (status === 'all') setFiltered(leaves);
    else setFiltered(leaves.filter(l => l.status === status));
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await leaveAPI.cancel(id);
      toast.success('Leave cancelled');
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const filters = ['all', 'pending', 'approved', 'rejected'];

  return (
    <div>
      <div className="page-header">
        <h1>📋 Leave History</h1>
        <p>All your leave requests and their status</p>
      </div>

      <div className="card">
        <div className="filter-tabs">
          {filters.map(f => (
            <button key={f} className={`filter-tab ${activeFilter === f ? 'active' : ''}`} onClick={() => handleFilter(f)}>
              {f === 'all' ? '📋 All' : f === 'pending' ? '⏳ Pending' : f === 'approved' ? '✅ Approved' : '❌ Rejected'}
              <span style={{ marginLeft: '6px', fontSize: '11px', opacity: 0.8 }}>
                ({f === 'all' ? leaves.length : leaves.filter(l => l.status === f).length})
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>⏳ Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No leaves found</h3>
            <p>No {activeFilter !== 'all' ? activeFilter : ''} leave records</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>HOD Remark</th>
                  <th>Applied On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(leave => (
                  <tr key={leave._id}>
                    <td>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>
                        {leave.leaveType === 'casual' ? '☀️' : leave.leaveType === 'medical' ? '🏥' : leave.leaveType === 'earned' ? '🏆' : '⭐'} {leave.leaveType}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px' }}>{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td style={{ fontSize: '12px' }}>{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>{leave.totalDays}</td>
                    <td style={{ maxWidth: '180px', fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {leave.reason}
                    </td>
                    <td><span className={`badge badge-${leave.status}`}>{leave.status}</span></td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '140px' }}>
                      {leave.hodComment || '—'}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {new Date(leave.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      {leave.status === 'pending' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancel(leave._id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
