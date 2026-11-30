import React, { useState, useEffect, useRef } from 'react';
import { Edit2, Check, X, Star, ShieldCheck, Copy } from 'lucide-react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { BusinessOverviewCardProps } from './types';
import './ProfileAgentCards.css';

export const BusinessOverviewCardDesktop: React.FC<BusinessOverviewCardProps> = ({
  data,
  onUpdate,
  onSetPrimary,
}) => {
  const { updateBusinessOverview, setPrimaryBusiness, loading } = useBusinessProfileAgent();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(data.name || '');
  const [tradeName, setTradeName] = useState(data.trade_name || '');
  const [copied, setCopied] = useState(false);

  const prevIdRef = useRef(data?.id);
  useEffect(() => {
    if (prevIdRef.current !== data?.id) {
      prevIdRef.current = data?.id;
      setName(data.name || '');
      setTradeName(data.trade_name || '');
    }
  }, [data]);

  const handleSave = async () => {
    if (!data.id || !name.trim()) return;
    const res = await updateBusinessOverview(data.id, {
      name: name.trim(),
      trade_name: tradeName.trim() || name.trim(),
    });
    if (res && onUpdate) {
      onUpdate({ ...data, name: name.trim(), trade_name: tradeName.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleCopy = () => {
    const text = data.trade_name || data.name;
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap profile-card-icon-business">
            {data.logo ? (
              <img src={data.logo} alt={data.name} style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }} />
            ) : (
              (data.name || 'B').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="profile-card-title">{data.name}</span>
              {data.status === 'ACTIVE' && <ShieldCheck size={14} color="#10B981" />}
              <button
                type="button"
                onClick={handleCopy}
                title="Copy business name"
                className="profile-card-btn-action profile-card-copy-btn"
              >
                <Copy size={12} />
              </button>
              {copied && <span className="profile-card-copied-text">Copied!</span>}
            </div>
            {data.trade_name && data.trade_name !== data.name && (
              <div className="profile-card-subtitle">Trade: {data.trade_name}</div>
            )}
          </div>
        </div>

        <div>
          {data.is_primary ? (
            <span className="profile-badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Star size={11} fill="#008069" /> Primary
            </span>
          ) : (
            <button
              type="button"
              onClick={onSetPrimary || (() => setPrimaryBusiness(data.id))}
              disabled={loading}
              className="profile-filter-chip"
              style={{ padding: '2px 8px', fontSize: '11px' }}
            >
              Set Primary
            </button>
          )}
        </div>
      </div>

      {!isEditing ? (
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '8px 0' }}>
            {data.constitution_name && (
              <span className="profile-card-chip">{data.constitution_name}</span>
            )}
            {data.code && (
              <span className="profile-card-chip" style={{ fontFamily: 'monospace' }}>{data.code}</span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="profile-card-btn-action"
            >
              <Edit2 size={12} /> Edit Info
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #F3F4F6' }} onKeyDown={handleKeyDown}>
          <div className="profile-card-form-group">
            <label className="profile-card-label">Legal Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
              placeholder="e.g. Acme Pharmaceuticals Pvt Ltd"
            />
          </div>
          <div className="profile-card-form-group">
            <label className="profile-card-label">Trade / Brand Name</label>
            <input
              type="text"
              value={tradeName}
              onChange={(e) => setTradeName(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
              placeholder="e.g. Acme Pharma"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-desktop"
            >
              <X size={12} /> Cancel (Esc)
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading || !name.trim()}
              className="profile-card-btn-save profile-card-btn-desktop"
            >
              <Check size={12} /> Save (Cmd+Enter)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
