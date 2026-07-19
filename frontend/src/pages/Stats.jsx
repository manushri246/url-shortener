import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { urlService } from '../services/api';
import { ArrowLeft, Activity, Calendar, Globe, Monitor, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { toast } from 'react-toastify';

const Stats = () => {
  const { shortCode } = useParams();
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
      toast.error('Failed to load stats for the requested link.');
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Gathering traffic data analytics...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="main-content" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '3rem 1.5rem' }}>
        <div className="glass-panel" style={{ padding: '3rem 2rem' }}>
          <ShieldAlert size={48} style={{ color: 'var(--accent-rose)', marginBottom: '1.5rem' }} />
          <h2 style={{ marginBottom: '1rem' }}>Statistics Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            We could not retrieve click analytics for the short code "{shortCode}". It might not exist, or could have been deleted.
          </p>
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} /> Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="main-content" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <header className="hero-section" style={{ marginBottom: '2rem', textAlign: 'left' }}>
        <h1 className="hero-title" style={{ fontSize: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Activity size={32} className="url-short-link" />
          Analytics for /{stats.shortCode}
        </h1>
        <p className="hero-subtitle" style={{ margin: '0', maxWidth: '100%', wordBreak: 'break-all' }}>
          Redirects to: <a href={stats.originalUrl} target="_blank" rel="noopener noreferrer" className="url-original-link" style={{ textDecoration: 'underline' }}>{stats.originalUrl}</a>
        </p>
      </header>

      {/* Analytics Dashboard Grid */}
      <div className="stats-grid">
        <div className="glass-panel stat-card">
          <div className="stat-number">{stats.clickCount}</div>
          <div className="stat-label">Total Link Redirections</div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-label" style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Created At</div>
          <div style={{ fontSize: '0.95rem' }}>{formatDate(stats.createdAt)}</div>
          <div className="stat-label" style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.5rem', marginBottom: '0.25rem' }}>Last Accessed</div>
          <div style={{ fontSize: '0.95rem' }}>{formatDate(stats.lastAccessedAt)}</div>
        </div>

        {/* Traffic Chart */}
        <div className="glass-panel chart-card">
          <h4 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Daily Click Analysis</h4>
          {stats.breakdown?.clicksByDay?.length === 0 ? (
            <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No clicks registered on this link yet.
            </div>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <AreaChart data={stats.breakdown.clicksByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCountStats" x1="0" y1="0" x2="0" y2="1">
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
                  <Area type="monotone" dataKey="count" stroke="var(--accent-cyan)" strokeWidth={2} fillOpacity={1} fill="url(#colorCountStats)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Top Referrers */}
        <div className="glass-panel stat-card">
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1.1rem' }}>
            <Globe size={18} className="url-short-link" />
            Top Referring Sites
          </h4>
          <div className="analysis-list">
            {stats.breakdown?.topReferrers?.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No referrer metadata recorded.</p>
            ) : (
              stats.breakdown.topReferrers.map((ref, idx) => (
                <div className="analysis-item" key={idx}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '75%' }}>
                    {ref.referrer}
                  </span>
                  <span className="analysis-value">{ref.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top User Agents */}
        <div className="glass-panel stat-card">
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1.1rem' }}>
            <Monitor size={18} className="url-short-link" />
            Top User Agent Systems
          </h4>
          <div className="analysis-list">
            {stats.breakdown?.topUserAgents?.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No browser agent logs recorded.</p>
            ) : (
              stats.breakdown.topUserAgents.map((ua, idx) => (
                <div className="analysis-item" key={idx}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '75%' }} title={ua.userAgent}>
                    {getCleanBrowser(ua.userAgent)}
                  </span>
                  <span className="analysis-value">{ua.count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
