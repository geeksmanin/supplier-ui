import React, { useState, useEffect, useRef } from 'react';
import { Search, Users, Phone, MessageSquare, Video, X, RefreshCw } from 'lucide-react';
import { resolveMediaUrl, CachedImage } from '@geeksman/core-ui';
import { WhatsAppDirectoryProps, StaffMember } from './WhatsAppDirectory.types';

export const WhatsAppDirectoryMobile: React.FC<WhatsAppDirectoryProps> = ({
  staffList,
  onStartChat,
  onDialPhone,
  onCreateGroupClick,
  onRefresh,
  isRefreshing = false,
  onSearchBackend
}) => {
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<string>('All');
  const searchTimeoutRef = useRef<any>(null);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (onSearchBackend) {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => {
        onSearchBackend(val);
      }, 300);
    }
  };

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const branches = ['All', ...Array.from(new Set(staffList.map((s) => s.branch).filter(Boolean)))];

  const filtered = staffList.filter((s) => {
    const nameLower = (s.name || '').toLowerCase();
    const roleLower = (s.role || '').toLowerCase();
    if (nameLower === 'platform' || nameLower.includes('bot') || roleLower.includes('bot')) {
      return false;
    }
    const matchesSearch =
      nameLower.includes(search.toLowerCase()) ||
      roleLower.includes(search.toLowerCase()) ||
      s.phone.includes(search);
    const matchesBranch = selectedBranch === 'All' || s.branch === selectedBranch;
    return matchesSearch && matchesBranch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#FFFFFF' }}>
      {/* Search Bar */}
      <div style={{ padding: '10px 16px', background: '#FFFFFF', borderBottom: '1px solid #F1F5F9' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#F0F2F5',
          borderRadius: '24px',
          padding: '8px 14px',
          gap: '10px',
          boxSizing: 'border-box'
        }}>
          <Search size={17} color="#54656F" style={{ flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search staff, designation or phone..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              width: '100%',
              fontSize: '14px',
              color: '#111B21'
            }}
          />
          {search && (
            <button
              onClick={() => {
                setSearch('');
                if (onSearchBackend) onSearchBackend('');
              }}
              type="button"
              title="Clear search"
              aria-label="Clear search"
              className="clear-search-btn"
              style={{
                border: 'none',
                background: 'transparent',
                padding: '2px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#54656F'
              }}
            >
              <X size={16} />
            </button>
          )}
          {onRefresh && (
            <button
              onClick={() => onRefresh()}
              disabled={isRefreshing}
              type="button"
              title="Refresh staff directory"
              style={{
                border: 'none',
                background: 'transparent',
                padding: '2px',
                cursor: isRefreshing ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#008069'
              }}
            >
              <RefreshCw size={17} className={isRefreshing ? 'animate-spin' : ''} />
            </button>
          )}
        </div>

        {/* Branch Chips */}
        {branches.length > 2 && (
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginTop: '8px', paddingBottom: '2px' }}>
            {branches.map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBranch(b)}
                style={{
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: selectedBranch === b ? 600 : 400,
                  background: selectedBranch === b ? '#008069' : '#F0F2F5',
                  color: selectedBranch === b ? '#FFFFFF' : '#54656F',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }}
              >
                {b}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Create Group Action Row */}
        {onCreateGroupClick && (
          <div
            onClick={onCreateGroupClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '14px 16px',
              gap: '14px',
              cursor: 'pointer',
              borderBottom: '1px solid #F0F2F5'
            }}
          >
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#008069', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={22} color="#FFFFFF" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#111B21' }}>New Operational Group</div>
              <div style={{ fontSize: '12px', color: '#667781' }}>Create dispatch, shift or department team</div>
            </div>
          </div>
        )}

        {/* Staff Members Count */}
        <div style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: '#54656F', textTransform: 'uppercase', letterSpacing: '0.5px', background: '#F8FAFC' }}>
          Staff Contacts ({filtered.length})
        </div>

        {/* Staff List */}
        {filtered.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center', color: '#667781', fontSize: '14px' }}>
            No staff members found matching query
          </div>
        ) : (
          filtered.map((staff) => (
            <div
              key={staff.id}
              className="staff-directory-card"
              data-staff-name={staff.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px 16px',
                gap: '12px',
                borderBottom: '1px solid #F6F7F8'
              }}
            >
              {/* Avatar with Status Indicator */}
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: staff.avatarBg || '#DCFCE7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '17px',
                    fontWeight: 700,
                    color: '#166534',
                    overflow: 'hidden'
                  }}
                >
                  {(staff.photo_url || staff.avatarUrl) ? (
                    <CachedImage
                      src={resolveMediaUrl(staff.photo_url || staff.avatarUrl || '')}
                      alt={staff.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      fallback={<>{staff.avatarText || staff.name.slice(0, 2).toUpperCase()}</>}
                    />
                  ) : (
                    staff.avatarText || staff.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                {staff.status === 'online' && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '1px',
                      right: '1px',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: '#25D366',
                      border: '2px solid #FFFFFF'
                    }}
                  />
                )}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '15px', fontWeight: 600, color: '#111B21', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {staff.name}
                  </span>
                </div>
                {staff.role && (
                  <div style={{ fontSize: '12px', color: '#008069', fontWeight: 500, marginTop: '2px' }}>
                    {staff.role}
                  </div>
                )}
                {staff.phone && (
                  <div style={{ fontSize: '12px', color: '#667781', marginTop: '2px' }}>
                    {staff.phone}
                  </div>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => onStartChat(staff)}
                  title="Message"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#008069'
                  }}
                >
                  <MessageSquare size={17} />
                </button>
                <a
                  href={`tel:${staff.phone.replace(/\s+/g, '')}`}
                  title="Call via Phone"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#54656F',
                    textDecoration: 'none'
                  }}
                >
                  <Phone size={17} />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
