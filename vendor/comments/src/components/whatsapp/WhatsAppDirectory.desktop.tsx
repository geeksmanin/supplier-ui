import React, { useState, useEffect, useRef } from 'react';
import { Search, Users, Phone, MessageSquare, Video, Building, Mail, RefreshCw, X } from 'lucide-react';
import { Select, resolveMediaUrl, CachedImage } from '@geeksman/core-ui';
import { WhatsAppDirectoryProps, StaffMember } from './WhatsAppDirectory.types';

export const WhatsAppDirectoryDesktop: React.FC<WhatsAppDirectoryProps> = ({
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
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.role && s.role.toLowerCase().includes(search.toLowerCase())) ||
      (s.phone && s.phone.includes(search)) ||
      (s.email && s.email.toLowerCase().includes(search.toLowerCase()));
    const matchesBranch = selectedBranch === 'All' || s.branch === selectedBranch;
    return matchesSearch && matchesBranch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F8FAFC', padding: '24px', overflowY: 'auto' }}>
      {/* Top Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111B21', margin: 0 }}>Staff Directory & Teams</h2>
          <p style={{ fontSize: '13px', color: '#667781', margin: '4px 0 0 0' }}>Connect with operational colleagues across branches and warehouse zones</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {onRefresh && (
            <button
              onClick={() => onRefresh()}
              disabled={isRefreshing}
              title="Refresh staff directory"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                padding: '9px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#008069',
                cursor: isRefreshing ? 'not-allowed' : 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
            >
              <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          )}

          {onCreateGroupClick && (
            <button
              onClick={onCreateGroupClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#008069',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,128,105,0.25)'
              }}
            >
              <Users size={18} />
              <span>New Operational Group</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', gap: '16px', background: '#FFFFFF', padding: '16px', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: '20px' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: '#F0F2F5', borderRadius: '8px', padding: '8px 14px', gap: '10px' }}>
          <Search size={18} color="#54656F" style={{ flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search by name, designation, email or phone number..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '14px', color: '#111B21' }}
          />
          {search && (
            <button
              onClick={() => {
                setSearch('');
                if (onSearchBackend) onSearchBackend('');
              }}
              type="button"
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
                color: '#54656F'
              }}
              title="Clear search"
              aria-label="Clear search"
              className="clear-search-btn"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {branches.length > 1 && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '220px' }}>
            <Building size={16} color="#64748B" />
            <Select
              value={selectedBranch}
              onChange={(val) => setSelectedBranch(String(val))}
              options={branches.map((b) => ({
                value: b,
                label: `Branch: ${b}`
              }))}
              style={{ width: '180px' }}
            />
          </div>
        )}
      </div>

      {/* Staff Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
        {filtered.map((staff) => (
          <div
            key={staff.id}
            className="staff-directory-card"
            data-staff-name={staff.name}
            style={{
              background: '#FFFFFF',
              borderRadius: '10px',
              padding: '18px',
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    background: staff.avatarBg || '#DCFCE7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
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
                      bottom: '2px',
                      right: '2px',
                      width: '13px',
                      height: '13px',
                      borderRadius: '50%',
                      background: '#25D366',
                      border: '2px solid #FFFFFF'
                    }}
                  />
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#111B21', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {staff.name}
                </div>
                <div style={{ fontSize: '13px', color: '#008069', fontWeight: 500 }}>
                  {staff.role}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <span>📍 {staff.branch}</span>
                </div>
              </div>
            </div>

            <div style={{ fontSize: '12px', color: '#475569', background: '#F8FAFC', padding: '8px 10px', borderRadius: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={13} color="#94A3B8" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{staff.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Phone size={13} color="#94A3B8" />
                <span>{staff.phone}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}>
              <button
                onClick={() => onStartChat(staff)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: '#008069',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <MessageSquare size={15} />
                <span>Message</span>
              </button>
              <a
                href={`tel:${staff.phone.replace(/\s+/g, '')}`}
                title="Call via Phone"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#54656F',
                  textDecoration: 'none'
                }}
              >
                <Phone size={15} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
