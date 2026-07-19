import React, { useState, useEffect } from 'react';
import { urlService } from '../services/api';
import { X, Calendar, Globe, Monitor, HelpCircle, Activity } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { toast } from 'react-toastify';

const StatsModal = ({ shortCode, onClose }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (shortCode) {
      fetchStats();
    }
  }, [shortCode]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await urlService.getStats(shortCode);
      setStats(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch statistics.');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!shortCode) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getCleanBrowser = (ua) => {
    if (!ua) return 'Unknown';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Chrome') && !ua.includes('Chromium')) return 'Chrome';
    if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
    if (ua.includes('Edge')) return 'Edge';
    if (ua.includes('Postman')) return 'Postman client';
    return ua.length > 30 ? `${ua.substring(0, 30)}...` : ua;
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content">
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity className="url-short-link" size={24} />
            Link Performance Analytics
          </h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
            <p>Gathering traffic data...</p>
          </div>
        ) : !stats ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <p>No statistics available.</p>
          </div>
        ) : (
          <div>
            {/* Quick stats info cards */}
            <div className="stats-grid">
              <div className="glass-panel stat-card">
                <div className="stat-number">{stats.clickCount}</div>
                <div className="stat-label">Total Visits</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-label" style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Created At</div>
                <div style={{ fontSize: '0.95rem' }}>{formatDate(stats.createdAt)}</div>
                <div className="stat-label" style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.5rem', marginBottom: '0.25rem' }}>Last Hit</div>
                <div style={{ fontSize: '0.95rem' }}>{formatDate(stats.lastAccessedAt)}</div>
              </div>

              {/* Chart Card */}
              <div className="glass-panel chart-card">
                <h4 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Daily Traffic Volume</h4>
                {stats.breakdown?.clicksByDay?.length === 0 ? (
                  <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No traffic activity recorded yet.
                  </div>
                ) : (
                  <div style={{ width: '100%', height: 220 }}>
                    <ResponsiveContainer>
                      <AreaChart data={stats.breakdown.clicksByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-cyan)" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="var(--accent-cyan)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis 
                          dataKey="date" 
                          stroke="var(--text-secondary)" 
                          tickFormatter={(tick) => new Date(tick).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          style={{ fontSize: '0.75rem' }}
                        />
                        <YAxis stroke="var(--text-secondary)" allowDecimals={false} style={{ fontSize: '0.75rem' }} />
                        <Tooltip 
                          contentStyle={{ background: 'rgba(11,15,25,0.95)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
                          labelFormatter={(label) => formatDate(label).split(',')[0]}
                        />
                        <Area type="monotone" dataKey="count" stroke="var(--accent-cyan)" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Top Referrers */}
              <div className="glass-panel stat-card" style={{ gridColumn: 'span 1' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1rem' }}>
                  <Globe size={16} className="url-short-link" />
                  Top Referrers
                </h4>
                <div className="analysis-list">
                  {stats.breakdown?.topReferrers?.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No referrer data.</p>
                  ) : (
                    stats.breakdown.topReferrers.map((ref, idx) => (
                      <div className="analysis-item" key={idx}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
                          {ref.referrer}
                        </span>
                        <span className="analysis-value">{ref.count}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Top Browsers / Devices */}
              <div className="glass-panel stat-card" style={{ gridColumn: 'span 1' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1rem' }}>
                  <Monitor size={16} className="url-short-link" />
                  Top Browsers / Clients
                </h4>
                <div className="analysis-list">
                  {stats.breakdown?.topUserAgents?.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No browser data.</p>
                  ) : (
                    stats.breakdown.topUserAgents.map((ua, idx) => (
                      <div className="analysis-item" key={idx}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }} title={ua.userAgent}>
                          {getCleanBrowser(ua.userAgent)}
                        </span>
                        <span className="analysis-value">{ua.count}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={onClose}>
                Close Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsModal;
