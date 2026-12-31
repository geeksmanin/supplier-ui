import React from 'react';
import { Edit2, Check, X, Star, ShieldCheck } from 'lucide-react';
import { BusinessOverviewCardProps } from './types';
import type { UseBusinessOverviewCardReturn } from './useBusinessOverviewCard';
import './ProfileAgentCards.css';

export const BusinessOverviewCardMobileView: React.FC<BusinessOverviewCardProps & { state: UseBusinessOverviewCardReturn }> = ({
  data,
  onSetPrimary,
  state,
}) => {
  const {
    loading,
    isEditing,
    setIsEditing,
    name,
    setName,
    tradeName,
    setTradeName,
    handleSave,
    handleSetPrimary,
  } = state;
  const setPrimaryBusiness = async (_id?: string) => { await handleSetPrimary(); };

  return (
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left" style={{ gap: '12px' }}>
          <div
            className="profile-card-icon-wrap profile-card-icon-business"
            style={{ width: '44px', height: '44px', borderRadius: '12px', fontSize: '18px' }}
          >
            {data.logo ? (
              <img src={data.logo} alt={data.name} style={{ width: '100%', height: '100%', borderRadius: '12px', objectFit: 'cover' }} />
            ) : (
              (data.name || 'B').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="profile-card-title" style={{ fontSize: '16px' }}>{data.name}</span>
              {data.status === 'ACTIVE' && <ShieldCheck size={16} color="#10B981" />}
            </div>
            {data.trade_name && data.trade_name !== data.name && (
              <div className="profile-card-subtitle" style={{ fontSize: '13px', marginTop: '2px' }}>Trade: {data.trade_name}</div>
            )}
          </div>
        </div>

        <div>
          {data.is_primary ? (
            <span className="profile-badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 8px', fontSize: '12px' }}>
              <Star size={12} fill="#008069" /> Primary
            </span>
          ) : (
            <button
              type="button"
              onClick={onSetPrimary || (() => setPrimaryBusiness(data.id))}
              disabled={loading}
              className="profile-filter-chip"
              style={{ minHeight: '36px', padding: '6px 10px', fontSize: '12px' }}
            >
              Set Primary
            </button>
          )}
        </div>
      </div>

      {!isEditing ? (
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '12px 0' }}>
            {data.constitution_name && (
              <span className="profile-card-chip" style={{ fontSize: '12px', padding: '4px 10px' }}>{data.constitution_name}</span>
            )}
            {data.code && (
              <span className="profile-card-chip" style={{ fontSize: '12px', padding: '4px 10px', fontFamily: 'monospace' }}>{data.code}</span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="profile-card-btn-action"
              style={{ minHeight: '44px', fontSize: '14px', gap: '6px' }}
            >
              <Edit2 size={16} /> Edit Info
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #F3F4F6' }}>
          <div className="profile-card-form-group" style={{ marginBottom: '12px' }}>
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>Legal Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
              placeholder="Legal Name"
            />
          </div>
          <div className="profile-card-form-group" style={{ marginBottom: '14px' }}>
            <label className="profile-card-label" style={{ fontSize: '12px', marginBottom: '4px' }}>Trade / Brand Name</label>
            <input
              type="text"
              value={tradeName}
              onChange={(e) => setTradeName(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
              placeholder="Trade / Brand Name"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <X size={16} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading || !name.trim()}
              className="profile-card-btn-save profile-card-btn-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <Check size={16} /> Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
