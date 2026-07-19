import React, { useState, useEffect } from 'react';
import { urlService } from '../services/api';
import { toast } from 'react-toastify';
import { Link2, Sparkles, Calendar, Settings } from 'lucide-react';

const UrlForm = ({ onSubmitSuccess, editData, onCancel }) => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const isEditMode = !!editData;

  useEffect(() => {
    if (isEditMode) {
      setOriginalUrl(editData.originalUrl || '');
      setCustomAlias(editData.customAlias || '');
      setExpiresAt(editData.expiresAt ? editData.expiresAt.substring(0, 16) : '');
      setIsActive(editData.isActive !== undefined ? editData.isActive : true);
    } else {
      resetForm();
    }
  }, [editData]);

  const resetForm = () => {
    setOriginalUrl('');
    setCustomAlias('');
    setExpiresAt('');
    setIsActive(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!originalUrl) {
      toast.error('Original URL is required.');
      return;
    }

    setLoading(false);

    try {
      if (isEditMode) {
        await urlService.update(editData.shortCode, {
          originalUrl,
          customAlias: customAlias || '',
          expiresAt: expiresAt || null,
          isActive,
        });
        toast.success('Short link updated successfully!');
        if (onCancel) onCancel();
      } else {
        const res = await urlService.create(originalUrl, customAlias || null, expiresAt || null);
        toast.success(`Short code "${res.data.shortCode}" created!`);
        resetForm();
      }
      if (onSubmitSuccess) onSubmitSuccess();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'An error occurred. Please try again.';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel creator-panel">
      <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isEditMode ? <Settings size={22} className="url-short-link" /> : <Sparkles size={22} className="url-short-link" />}
        {isEditMode ? 'Modify Link Settings' : 'Shorten a Long Link'}
      </h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Destination URL</label>
          <div style={{ position: 'relative' }}>
            <input
              type="url"
              className="form-control"
              placeholder="https://example.com/very/long/path/name..."
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Custom Alias (Optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="my-custom-name"
              value={customAlias}
              onChange={(e) => setCustomAlias(e.target.value)}
              disabled={isEditMode && editData.customAlias === editData.shortCode} // Prevent modifying customAlias if it acts as primary shortCode
            />
          </div>

          <div className="form-group">
            <label className="form-label">Expiration Date (Optional)</label>
            <input
              type="datetime-local"
              className="form-control"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>
        </div>

        {isEditMode && (
          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem', margin: '0.5rem 0 1.5rem 0' }}>
            <input
              type="checkbox"
              id="isActive"
              className="form-control"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
            />
            <label htmlFor="isActive" className="form-label" style={{ cursor: 'pointer', marginBottom: 0 }}>
              Link is Active (If checked, redirection works)
            </label>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
            {loading ? 'Processing...' : isEditMode ? 'Save Changes' : 'Shorten Link'}
          </button>
          {isEditMode && (
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default UrlForm;
