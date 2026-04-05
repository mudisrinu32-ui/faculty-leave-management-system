import React, { useEffect, useState } from 'react';
import { leaveAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function HodDashboard() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('pending');
  const [modalLeave, setModalLeave] = useState(null);
  const [actionForm, setActionForm] = useState({ status: '', hodComment: '' });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, [activeFilter]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await leaveAPI.getAllLeaves(activeFilter);
      setLeaves(res.data);
    } catch (err) {
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (leave, status) => {
    setModalLeave(leave);
    setActionForm({ status, hodComment: '' });
  };

  const handleAction = async () => {
    if (!actionForm.status) return;
    setProcessing(true);
    try {
      await leaveAPI.action(modalLeave._id, actionForm);
      toast.success(`Leave ${actionForm.status} successfully! Faculty notified.`);
      setModalLeave(null);
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setProcessing(false);
    }
  };

  const filters = ['all', 'pending', 'approved', 'rejected'];

  return (
    <div>
      <div className="page-header">
        <h1>✅ Leave Approvals</h1>
        <p>Review and manage faculty leave requests for your department</p>
      </div>

      <div className="card">
        <div className="filter-tabs">
          {filters.map(f => (
            <button key={f} className={`filter-tab ${activeFilter === f ? 'active' : ''}`} onClick={() => setActiveFilter(f)}>
              {f === 'all' ? '📋 All' : f === 'pending' ? '⏳ Pending' : f === 'approved' ? '✅ Approved' : '❌ Rejected'}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>⏳ Loading...</div>
        ) : leaves.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>All clear!</h3>
            <p>No {activeFilter !== 'all' ? activeFilter : ''} leave requests</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Faculty</th>
                  <th>Emp ID</th>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map(leave => (
                  <tr key={leave._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{leave.faculty?.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{leave.faculty?.email}</div>
                    </td>
                    <td style={{ fontSize: '12px', fontFamily: 'JetBrains Mono, monospace' }}>{leave.faculty?.employeeId}</td>
                    <td style={{ textTransform: 'capitalize', fontWeight: 500 }}>
                      {leave.leaveType === 'casual' ? '☀️' : leave.leaveType === 'medical' ? '🏥' : leave.leaveType === 'earned' ? '🏆' : '⭐'} {leave.leaveType}
                    </td>
                    <td style={{ fontSize: '12px' }}>{new Date(leave.startDate).toLocaleDateString()}</td>
                    <td style={{ fontSize: '12px' }}>{new Date(leave.endDate).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent-light)' }}>{leave.totalDays}</td>
                    <td style={{ maxWidth: '160px', fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {leave.reason}
                    </td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(leave.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge-${leave.status}`}>{leave.status}</span>
                      {leave.hodComment && (
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '3px' }}>{leave.hodComment}</div>
                      )}
                    </td>
                    <td>
                      {leave.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-success btn-sm" onClick={() => openModal(leave, 'approved')}>✅</button>
                          <button className="btn btn-danger btn-sm" onClick={() => openModal(leave, 'rejected')}>❌</button>
                        </div>
                      )}
                      {leave.status !== 'pending' && (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          by {leave.approvedBy?.name || 'You'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {modalLeave && (
        <div className="modal-overlay" onClick={() => setModalLeave(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>
              {actionForm.status === 'approved' ? '✅ Approve' : '❌ Reject'} Leave Request
            </h3>

            <div style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: '8px', padding: '14px', marginBottom: '20px', fontSize: '13px'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Faculty:</span> <strong>{modalLeave.faculty?.name}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>Type:</span> <strong style={{ textTransform: 'capitalize' }}>{modalLeave.leaveType}</strong></div>
                <div><span style={{ color: 'var(--text-muted)' }}>From:</span> {new Date(modalLeave.startDate).toLocaleDateString()}</div>
                <div><span style={{ color: 'var(--text-muted)' }}>To:</span> {new Date(modalLeave.endDate).toLocaleDateString()}</div>
                <div><span style={{ color: 'var(--text-muted)' }}>Days:</span> <strong>{modalLeave.totalDays}</strong></div>
              </div>
              <div style={{ marginTop: '8px', color: 'var(--text-muted)' }}>
                Reason: <span style={{ color: 'var(--text)' }}>{modalLeave.reason}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Remark (Optional)</label>
              <textarea
                className="form-textarea" rows={3}
                placeholder={actionForm.status === 'approved' ? 'Any comments for the faculty...' : 'Reason for rejection...'}
                value={actionForm.hodComment}
                onChange={e => setActionForm({ ...actionForm, hodComment: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className={`btn ${actionForm.status === 'approved' ? 'btn-success' : 'btn-danger'}`}
                onClick={handleAction} disabled={processing}
              >
                {processing ? '⏳ Processing...' : actionForm.status === 'approved' ? '✅ Confirm Approve' : '❌ Confirm Reject'}
              </button>
              <button className="btn btn-ghost" onClick={() => setModalLeave(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
