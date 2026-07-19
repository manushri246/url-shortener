import React, { useState } from 'react';
import UrlCard from './UrlCard';
import { ArrowUpDown, RefreshCw, Search } from 'lucide-react';

const UrlList = ({
  urls,
  pagination,
  onPageChange,
  onSortChange,
  onEdit,
  onDelete,
  onViewStats,
  onRefresh,
  isLoading
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  const handleSortChange = (newSortBy) => {
    const newOrder = sortBy === newSortBy && sortOrder === 'DESC' ? 'ASC' : 'DESC';
    setSortBy(newSortBy);
    setSortOrder(newOrder);
    onSortChange(newSortBy, newOrder);
  };

  // Filter links on client-side based on search term (original url, short code or custom alias)
  const filteredUrls = urls.filter((url) => {
    const term = searchTerm.toLowerCase();
    return (
      url.originalUrl.toLowerCase().includes(term) ||
      url.shortCode.toLowerCase().includes(term) ||
      (url.customAlias && url.customAlias.toLowerCase().includes(term))
    );
  });

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <div className="dashboard-header">
        <h3 className="dashboard-title">Shortened Links Directory</h3>
        <button className="btn-icon" onClick={onRefresh} title="Refresh Directory" disabled={isLoading}>
          <RefreshCw size={18} className={isLoading ? 'spin-animation' : ''} />
        </button>
      </div>

      {/* Search & Sort Controls */}
      <div className="search-filter-row">
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search original link or alias..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem', width: '100%' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className={`btn btn-secondary ${sortBy === 'created_at' ? 'active' : ''}`}
            onClick={() => handleSortChange('created_at')}
            style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
          >
            Date <ArrowUpDown size={14} style={{ marginLeft: '4px' }} />
          </button>
          <button 
            className={`btn btn-secondary ${sortBy === 'click_count' ? 'active' : ''}`}
            onClick={() => handleSortChange('click_count')}
            style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
          >
            Clicks <ArrowUpDown size={14} style={{ marginLeft: '4px' }} />
          </button>
        </div>
      </div>

      {/* Listing Content */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
          <RefreshCw size={36} className="spin-animation" style={{ marginBottom: '1rem' }} />
          <p>Fetching link inventory...</p>
        </div>
      ) : filteredUrls.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-secondary)' }}>
          <p>{searchTerm ? 'No matches found for search query.' : 'No shortened links created yet.'}</p>
        </div>
      ) : (
        <div className="list-container">
          {filteredUrls.map((url) => (
            <UrlCard
              key={url.id}
              url={url}
              onEdit={onEdit}
              onDelete={onDelete}
              onViewStats={onViewStats}
            />
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="pagination-container">
          <div className="pagination-info">
            Showing page {pagination.page} of {pagination.totalPages}
          </div>
          <div className="pagination-buttons">
            <button
              className="btn btn-secondary"
              disabled={pagination.page <= 1}
              onClick={() => onPageChange(pagination.page - 1)}
              style={{ padding: '0.5rem 1rem' }}
            >
              Prev
            </button>
            <button
              className="btn btn-secondary"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              style={{ padding: '0.5rem 1rem' }}
            >
              Next
            </button>
          </div>
        </div>
      )}
      
      {/* Adding a spinning keyframes inline styling helper */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default UrlList;
