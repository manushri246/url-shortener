import React, { useState, useEffect } from 'react';
import UrlForm from '../components/UrlForm';
import UrlList from '../components/UrlList';
import StatsModal from '../components/StatsModal';
import { urlService } from '../services/api';
import { toast } from 'react-toastify';
import { Sparkles, Library } from 'lucide-react';

const Home = () => {
  const [urls, setUrls] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [isLoading, setIsLoading] = useState(true);

  // Modal and Edit states
  const [editUrlData, setEditUrlData] = useState(null);
  const [activeStatsCode, setActiveStatsCode] = useState(null);

  useEffect(() => {
    fetchUrls();
  }, [page, sortBy, sortOrder]);

  const fetchUrls = async () => {
    setIsLoading(true);
    try {
      const res = await urlService.list(page, limit, sortBy, sortOrder);
      setUrls(res.data.urls);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
      toast.error('Could not load short link directory.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (url) => {
    setEditUrlData(url);
    // Scroll form into view
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (shortCode) => {
    const choice = window.prompt(
      `Delete link "${shortCode}"?\n\nType 'hard' to permanently delete this link from database.\nPress OK / Enter without typing to soft-delete (deactivate link).\nClick Cancel to abort.`
    );
    if (choice === null) return; // User cancelled

    const isHard = choice.trim().toLowerCase() === 'hard';
    try {
      await urlService.delete(shortCode, isHard);
      toast.success(isHard ? 'Link permanently deleted!' : 'Link deactivated (soft-deleted).');
      fetchUrls();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error occurred during deletion.');
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleSortChange = (newSortBy, newSortOrder) => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setPage(1); // Reset to first page on sort
  };

  return (
    <div className="main-content">
      <header className="hero-section">
        <h1 className="hero-title">Simplify Your Link Management</h1>
        <p className="hero-subtitle">
          Create short, memorable links and track detailed traffic analytics in real-time.
        </p>
      </header>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Shortener Form */}
        <UrlForm
          onSubmitSuccess={() => {
            fetchUrls();
            setEditUrlData(null);
          }}
          editData={editUrlData}
          onCancel={() => setEditUrlData(null)}
        />

        {/* Directory Listing */}
        <UrlList
          urls={urls}
          pagination={pagination}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onViewStats={(code) => setActiveStatsCode(code)}
          onRefresh={fetchUrls}
          isLoading={isLoading}
        />
      </div>

      {/* Analytics Modal */}
      {activeStatsCode && (
        <StatsModal
          shortCode={activeStatsCode}
          onClose={() => setActiveStatsCode(null)}
        />
      )}
    </div>
  );
};

export default Home;
