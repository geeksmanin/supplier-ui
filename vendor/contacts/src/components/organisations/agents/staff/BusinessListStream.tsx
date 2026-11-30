import React, { useState, useMemo } from 'react';
import { Search, Plus, ChevronRight, CheckCircle2, Building2 } from 'lucide-react';
import { BusinessOverviewData } from '../../cards/types';
import '../../cards/ProfileAgentCards.css';

export interface BusinessListStreamProps {
  organisations: BusinessOverviewData[];
  activeOrgId?: string;
  onSelectBusiness: (org: BusinessOverviewData) => void;
  onOnboardNew: () => void;
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
}

export const BusinessListStream: React.FC<BusinessListStreamProps> = ({
  organisations,
  activeOrgId,
  onSelectBusiness,
  onOnboardNew,
  title = 'My Businesses',
  subtitle = 'Manage linked companies & branches',
  searchPlaceholder = 'Search businesses by name, GSTIN...',
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrganisations = useMemo(() => {
    if (!searchQuery.trim()) return organisations;
    const q = searchQuery.toLowerCase().trim();
    return organisations.filter(
      (org) =>
        org.name?.toLowerCase().includes(q) ||
        org.trade_name?.toLowerCase().includes(q) ||
        org.gstin?.toLowerCase().includes(q) ||
        org.pan?.toLowerCase().includes(q)
    );
  }, [organisations, searchQuery]);

  return (
    <div className="profile-list-container">
      {/* Search Bar */}
      <div className="profile-search-wrap">
        <div className="profile-search-input-wrap">
          <Search size={16} className="profile-search-icon" />
          <input
            type="text"
            className="profile-search-input"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* WhatsApp List Feed */}
      <div className="profile-list-scroll">
        {/* Sticky Onboard New Action Row */}
        <div
          className="profile-list-item profile-list-item-onboard"
          onClick={onOnboardNew}
          role="button"
          tabIndex={0}
        >
          <div
            className="profile-avatar-circle"
            style={{ backgroundColor: '#DCFCE7', color: '#008069' }}
          >
            <Plus size={22} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
              <span style={{ fontSize: '15px', fontWeight: 700, color: '#008069' }}>
                Onboard New Business
              </span>
            </div>
            <div style={{ fontSize: '12px', color: '#6B7280' }}>
              Fast 1-click GST verification & legal profile setup
            </div>
          </div>

          <ChevronRight size={18} color="#94A3B8" />
        </div>

        {/* Existing Businesses Feed */}
        {filteredOrganisations.length === 0 ? (
          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#6B7280' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>
              {searchQuery ? 'No businesses found' : 'No businesses yet'}
            </div>
            <div style={{ fontSize: '12px' }}>
              {searchQuery
                ? 'Try a different search keyword or GSTIN'
                : 'Click above to onboard your first business entity'}
            </div>
          </div>
        ) : (
          filteredOrganisations.map((org, index) => {
            const isSelected = org.id === activeOrgId;
            const initials = org.name ? org.name.substring(0, 2).toUpperCase() : 'BI';

            return (
              <div
                key={org.id || index}
                className={`profile-list-item ${isSelected ? 'profile-list-item-active' : ''}`}
                onClick={() => onSelectBusiness(org)}
                role="button"
                tabIndex={0}
              >
                <div
                  className="profile-avatar-circle"
                  style={{
                    backgroundColor: org.is_primary ? '#EFF6FF' : '#F3F4F6',
                    color: org.is_primary ? '#007AFF' : '#4B5563',
                  }}
                >
                  {initials}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, marginBottom: '2px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {org.trade_name || org.name}
                    </span>
                    {org.is_primary && (
                      <span className="profile-badge-primary">
                        Primary
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '11.5px', color: '#6B7280', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {org.short_address && (
                      <span>{org.short_address}</span>
                    )}
                    {isSelected && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', color: '#007AFF', fontSize: '11px', fontWeight: 600 }}>
                        <CheckCircle2 size={12} /> Active Now
                      </span>
                    )}
                  </div>
                </div>

                <ChevronRight size={14} color="#94A3B8" />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

