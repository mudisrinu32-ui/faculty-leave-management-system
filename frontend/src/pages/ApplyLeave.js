import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { leaveAPI } from '../utils/api';
import toast from 'react-hot-toast';

const LEAVE_TYPES = [
  { value: 'casual', label: 'Casual Leave', desc: 'For personal work or short breaks', icon: '☀️' },
  { value: 'medical', label: 'Medical Leave', desc: 'For health issues or medical appointments', icon: '🏥' },
  { value: 'earned', label: 'Earned Leave', desc: 'Accumulated leave based on service', icon: '🏆' },
  { value: 'special', label: 'Special Leave', desc: 'For special circumstances', icon: '⭐' },
];

export default function ApplyLeave() {
  const { user, updateUserBalance } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ leaveType: '', startDate: '', endDate: '', reason: '' });
  const [loading, setLoading] = useState(false);
  const [previewDays, setPreviewDays] = useState(0);

  const calcDays = (start, end) => {
    if (!start || !end) return 0;
    let count = 0;
    const cur = new Date(start);
    const endD = new Date(end);
    if (cur > endD) return 0;
    while (cur <= endD) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    return count;
  };

  const handleDateChange = (field, val) => {
    const updated = { ...form, [field]: val };
    setForm(updated);
    setPreviewDays(calcDays(updated.startDate, updated.endDate));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.leaveType || !form.startDate || !form.endDate || !form.reason.trim())
      return toast.error('Please fill all fields');
    if (previewDays <= 0)
      return toast.error('Invalid date range. End date must be after start date.');
    if ((user?.leaveBalance?.[form.leaveType] || 0) < previewDays)
      return toast.error(`Insufficient ${form.leaveType} leave balance`);

    setLoading(true);
    try {
      await leaveAPI.apply(form);
      // Update local balance optimistically
      const newBalance = { ...user.leaveBalance };
      toast.success('Leave application submitted successfully! HOD has been notified.');
      navigate('/history');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply leave');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const balance = user?.leaveBalance?.[form.leaveType];

  return (
    <div>
      <div className="page-header">
        <h1>➕ Apply for Leave</h1>
        <p>Submit a new leave request for HOD approval</p>
      </div>

      <div className="two-col">
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Leave Type *</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                {LEAVE_TYPES.map(lt => (
                  <div
                    key={lt.value}
                    onClick={() => setForm({ ...form, leaveType: lt.value })}
                    style={{
                      padding: '12px', borderRadius: '10px', cursor: 'pointer',
                      border: `1px solid ${form.leaveType === lt.value ? 'var(--accent)' : 'var(--border)'}`,
                      background: form.leaveType === lt.value ? 'var(--accent-glow)' : 'var(--card)',
                      transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ fontSize: '20px', marginBottom: '4px' }}>{lt.icon}</div>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{lt.label}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{lt.desc}</div>
                    {form.leaveType === lt.value && user?.leaveBalance?.[lt.value] !== undefined && (
                      <div style={{ fontSize: '11px', color: 'var(--accent-light)', marginTop: '4px', fontWeight: 600 }}>
                        Balance: {user.leaveBalance[lt.value]} days
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Start Date *</label>
                <input
                  type="date" className="form-input" min={today}
                  value={form.startDate}
                  onChange={e => handleDateChange('startDate', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">End Date *</label>
                <input
                  type="date" className="form-input" min={form.startDate || today}
                  value={form.endDate}
                  onChange={e => handleDateChange('endDate', e.target.value)}
                />
              </div>
            </div>

            {previewDays > 0 && (
              <div style={{
                background: 'var(--accent-glow)', border: '1px solid rgba(59,130,246,0.2)',
                borderRadius: '8px', padding: '10px 14px', marginBottom: '16px',
                fontSize: '13px', color: 'var(--accent-light)'
              }}>
                📅 <strong>{previewDays} working day{previewDays !== 1 ? 's' : ''}</strong> selected
                {form.leaveType && balance !== undefined && (
                  <span style={{ color: balance >= previewDays ? 'var(--success)' : 'var(--danger)', marginLeft: '8px' }}>
                    · Balance after: {balance - previewDays} days
                  </span>
                )}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Reason *</label>
              <textarea
                className="form-textarea" rows={4}
                placeholder="Provide a detailed reason for your leave request..."
                value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? '⏳ Submitting...' : '📤 Submit Application'}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/history')}>
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Balance summary */}
        <div>
          <div className="card">
            <div className="section-title">🗓️ Your Leave Balance</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {LEAVE_TYPES.map(lt => {
                const bal = user?.leaveBalance?.[lt.value] || 0;
                const max = { casual: 12, medical: 10, earned: 15, special: 5 }[lt.value];
                return (
                  <div key={lt.value} style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px', borderRadius: '8px',
                    background: form.leaveType === lt.value ? 'var(--accent-glow)' : 'transparent'
                  }}>
                    <div style={{ fontSize: '20px' }}>{lt.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 500 }}>{lt.label}</span>
                        <span style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent-light)' }}>
                          {bal}/{max}
                        </span>
                      </div>
                      <div className="balance-bar">
                        <div className="balance-fill" style={{ width: `${(bal / max) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card" style={{ marginTop: '16px' }}>
            <div className="section-title">ℹ️ Guidelines</div>
            <ul style={{ fontSize: '13px', color: 'var(--text-muted)', paddingLeft: '16px', lineHeight: '2' }}>
              <li>Weekends are excluded from leave count</li>
              <li>Medical leave may require documentation</li>
              <li>Apply at least 2 days in advance</li>
              <li>HOD will be notified via email</li>
              <li>You'll receive email on status change</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
