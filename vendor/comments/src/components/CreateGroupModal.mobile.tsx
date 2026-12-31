import React from 'react';
import { X, Search } from 'lucide-react';
import type { CreateGroupModalProps } from './CreateGroupModal';

export const CreateGroupModalMobile: React.FC<CreateGroupModalProps> = ({
  showCreateGroupModal,
  setShowCreateGroupModal,
  selectedStaffMembers,
  setSelectedStaffMembers,
  staffSearchQuery,
  setStaffSearchQuery,
  filteredStaffList,
  handleStartDirectChat,
  handleCreateGroup,
  newGroupName,
  setNewGroupName,
  newGroupDescription,
  setNewGroupDescription,
  creatingGroup
}) => {
  if (!showCreateGroupModal) return null;

  const handleClose = () => {
    setShowCreateGroupModal(false);
    setSelectedStaffMembers([]);
    setStaffSearchQuery('');
    setNewGroupName('');
    setNewGroupDescription('');
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 100 }} onClick={handleClose}>
      <div style={{ backgroundColor: 'var(--card-bg, white)', borderRadius: '20px 20px 0 0', width: '100%', display: 'flex', flexDirection: 'column', maxHeight: '90vh', boxShadow: '0 -10px 30px rgba(0,0,0,0.2)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ width: '36px', height: '4px', borderRadius: '2px', backgroundColor: '#cbd5e1', margin: '10px auto 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border-color, lightgray)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary, black)', margin: 0 }}>Create Group Chat</h3>
          <button onClick={handleClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary, gray)' }}><X size={20} /></button>
        </div>

        <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', flex: 1 }}>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-input, lightgray)', borderRadius: '10px', padding: '0.55rem 0.75rem', gap: '0.5rem', border: '1px solid var(--border-color, lightgray)' }}>
              <Search size={16} color="var(--text-secondary, gray)" />
              <input
                type="text"
                placeholder="Search staff name or email..."
                value={staffSearchQuery}
                onChange={e => setStaffSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.9rem', width: '100%', color: 'var(--text-primary, black)' }}
              />
            </div>
          </div>

          <div style={{ maxHeight: '190px', overflowY: 'auto', border: '1px solid var(--border-color, lightgray)', borderRadius: '10px', marginBottom: '1rem' }}>
            {filteredStaffList.length === 0 ? (
              <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary, gray)', fontSize: '0.85rem' }}>No staff members found.</div>
            ) : (
              filteredStaffList.map(st => {
                const isChecked = selectedStaffMembers.includes(st.id);
                return (
                  <div
                    key={st.id}
                    onClick={() => setSelectedStaffMembers(prev => isChecked ? prev.filter(id => id !== st.id) : [...prev, st.id])}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.85rem', borderBottom: '1px solid var(--border-color, lightgray)', cursor: 'pointer', backgroundColor: isChecked ? 'rgba(26, 86, 219, 0.04)' : 'transparent' }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary, black)' }}>{st.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, gray)' }}>{st.role}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleStartDirectChat(st); }}
                        style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--primary, blue)', background: 'transparent', color: 'var(--primary, blue)', fontSize: '0.72rem', fontWeight: 700 }}
                      >
                        1-on-1
                      </button>
                      <input type="checkbox" checked={isChecked} onChange={() => { }} style={{ width: '18px', height: '18px' }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleCreateGroup} style={{ borderTop: '1px solid var(--border-color, lightgray)', paddingTop: '1rem' }}>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary, black)', marginBottom: '0.3rem' }}>Group Name</label>
              <input type="text" placeholder="Enter group name..." value={newGroupName} onChange={e => setNewGroupName(e.target.value)} required style={{ width: '100%', border: '1px solid var(--border-color, lightgray)', borderRadius: '10px', padding: '0.65rem', fontSize: '0.9rem', outline: 'none' }} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary, black)', marginBottom: '0.3rem' }}>Group Description</label>
              <input type="text" placeholder="Optional description..." value={newGroupDescription} onChange={e => setNewGroupDescription(e.target.value)} style={{ width: '100%', border: '1px solid var(--border-color, lightgray)', borderRadius: '10px', padding: '0.65rem', fontSize: '0.9rem', outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" onClick={handleClose} style={{ flex: 1, padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-secondary, gray)', fontSize: '0.9rem', fontWeight: 600 }}>Cancel</button>
              <button type="submit" disabled={selectedStaffMembers.length === 0 || creatingGroup} style={{ flex: 2, padding: '0.75rem', borderRadius: '10px', border: 'none', background: selectedStaffMembers.length > 0 ? 'var(--primary, blue)' : 'gray', color: 'white', fontSize: '0.9rem', fontWeight: 700 }}>
                {creatingGroup ? 'Creating…' : `Create (${selectedStaffMembers.length})`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
