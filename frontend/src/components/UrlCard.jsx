import React, { useState } from 'react';
import { Copy, Check, Edit2, Trash2, BarChart2, ExternalLink, Calendar } from 'lucide-react';
import { toast } from 'react-toastify';

const UrlCard = ({ url, onEdit, onDelete, onViewStats }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url.shortUrl);
    setCopied(true);
    toast.success('Copied short link to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const isExpired = url.expiresAt ? new Date(url.expiresAt) < new Date() : false;

  // Determine Badge State
  let badgeClass = 'badge-active';
  let badgeLabel = 'Active';
  if (!url.isActive) {
    badgeClass = 'badge-inactive';
    badgeLabel = 'Inactive';
  } else if (isExpired) {
    badgeClass = 'badge-expired';
    badgeLabel = 'Expired';
  }

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  return (
    <div className="glass-panel url-card">
      {/* Destination URL Info */}
      <div className="url-original">
        <div className="url-original-label">Destination Link</div>
        <a 
          href={url.originalUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="url-original-link"
          title={url.originalUrl}
        >
          {truncateText(url.originalUrl, 45)}
        </a>
      </div>

      {/* Short URL Info */}
      <div className="url-short">
        <a 
          href={url.shortUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="url-short-link"
        >
          {truncateText(url.shortUrl.replace(/^https?:\/\//, ''), 25)}
        </a>
        <button 
          onClick={handleCopy} 
          className="btn-icon" 
          title="Copy Link"
          style={{ padding: '0.35rem' }}
        >
          {copied ? <Check size={14} className="badge-active" /> : <Copy size={14} />}
        </button>
      </div>

      {/* Clicks */}
      <div className="url-stat-pill">
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Clicks:</span>
        <strong>{url.clickCount}</strong>
      </div>

      {/* Status Badge */}
      <div>
        <span className={`url-badge ${badgeClass}`}>{badgeLabel}</span>
      </div>

      {/* Actions */}
      <div className="url-actions">
        <button 
          onClick={() => onViewStats(url.shortCode)} 
          className="btn-icon" 
          title="Analytics"
        >
          <BarChart2 size={16} />
        </button>
        <button 
          onClick={() => onEdit(url)} 
          className="btn-icon" 
          title="Edit Link"
        >
          <Edit2 size={16} />
        </button>
        <button 
          onClick={() => onDelete(url.shortCode)} 
          className="btn-icon" 
          title="Delete Link"
          style={{ color: 'var(--accent-rose)' }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default UrlCard;
