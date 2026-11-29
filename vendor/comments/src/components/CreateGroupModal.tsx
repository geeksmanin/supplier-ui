import React from 'react';
import { X, Search } from 'lucide-react';
import { StaffMember } from './ChatHub.types';

export interface CreateGroupModalProps {
  showCreateGroupModal: boolean;
  setShowCreateGroupModal: (show: boolean) => void;
  selectedStaffMembers: string[];
  setSelectedStaffMembers: React.Dispatch<React.SetStateAction<string[]>>;
  staffSearchQuery: string;
  setStaffSearchQuery: (query: string) => void;
  filteredStaffList: StaffMember[];
  handleStartDirectChat: (staff: StaffMember) => void;
  handleCreateGroup: (e: React.FormEvent) => void;
  newGroupName: string;
  setNewGroupName: (name: string) => void;
  newGroupDescription: string;
  setNewGroupDescription: (desc: string) => void;
  creatingGroup: boolean;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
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

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
      <div style={{ backgroundColor: 'var(--card-bg, white)', borderRadius: '14px', width: '100%', maxWidth: '460px', display: 'flex', flexDirection: 'column', maxHeight: '90vh', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color, lightgray)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary, black)', margin: 0 }}>Create Group Chat</h3>
          <button onClick={() => {
            setShowCreateGroupModal(false);
            setSelectedStaffMembers([]);
            setStaffSearchQuery('');
          }} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary, gray)' }}><X size={20} /></button>
        </div>

        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary, black)', marginBottom: '0.375rem' }}>Search Staff Members</label>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'var(--bg-input, lightgray)', borderRadius: '8px', padding: '0.5rem 0.75rem', gap: '0.5rem', border: '1px solid var(--border-color, lightgray)' }}>
              <Search size={16} color="var(--text-secondary, gray)" />
              <input
                type="text"
                placeholder="Search name or email..."
                value={staffSearchQuery}
                onChange={e => setStaffSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.85rem', width: '100%', color: 'var(--text-primary, black)' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary, black)', marginBottom: '0.5rem' }}>Select Staff to Add to Group:</div>
            <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border-color, lightgray)', borderRadius: '8px' }}>
              {filteredStaffList.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary, gray)', fontSize: '0.85rem' }}>No staff members found.</div>
              ) : (
                filteredStaffList.map(st => {
                  const isChecked = selectedStaffMembers.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      onClick={() => {
                        setSelectedStaffMembers(prev =>
                          isChecked ? prev.filter(id => id !== st.id) : [...prev, st.id]
                        );
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.65rem 0.85rem',
                        borderBottom: '1px solid var(--border-color, lightgray)',
                        cursor: 'pointer',
                        backgroundColor: isChecked ? 'rgba(26, 86, 219, 0.04)' : 'transparent'
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary, black)' }}>{st.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, gray)', marginTop: '2px' }}>{st.role}</div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartDirectChat(st);
                          }}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px solid var(--primary, blue)',
                            background: 'transparent',
                            color: 'var(--primary, blue)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Chat 1-on-1
                        </button>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => { }}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <form onSubmit={handleCreateGroup} style={{ borderTop: '1px solid var(--border-color, lightgray)', paddingTop: '1.25rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary, black)', marginBottom: '0.375rem' }}>Group Name</label>
              <input
                type="text"
                placeholder="Enter group name..."
                value={newGroupName}
                onChange={e => setNewGroupName(e.target.value)}
                required
                style={{ width: '100%', border: '1px solid var(--border-color, lightgray)', borderRadius: '8px', padding: '0.6rem', fontSize: '0.875rem', outline: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary, black)', marginBottom: '0.375rem' }}>Group Description</label>
              <input
                type="text"
                placeholder="Optional group description..."
                value={newGroupDescription}
                onChange={e => setNewGroupDescription(e.target.value)}
                style={{ width: '100%', border: '1px solid var(--border-color, lightgray)', borderRadius: '8px', padding: '0.6rem', fontSize: '0.875rem', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => {
                setSelectedStaffMembers([]);
                setNewGroupName('');
                setNewGroupDescription('');
              }} style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-secondary, gray)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Clear Selection</button>
              <button type="submit" disabled={selectedStaffMembers.length === 0 || creatingGroup} style={{ padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none', background: selectedStaffMembers.length > 0 ? 'var(--primary, blue)' : 'gray', color: 'white', fontSize: '0.85rem', fontWeight: 600, cursor: selectedStaffMembers.length > 0 ? 'pointer' : 'default' }}>
                {creatingGroup ? 'Creating…' : `Create Group (${selectedStaffMembers.length})`}
              </button>
            </div>
          </form>
        </div>

        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color, lightgray)', backgroundColor: 'var(--bg-muted, white)', display: 'flex', justifyContent: 'flex-end', borderRadius: '0 0 14px 14px' }}>
          <button
            type="button"
            onClick={() => {
              setShowCreateGroupModal(false);
              setSelectedStaffMembers([]);
              setStaffSearchQuery('');
              setNewGroupName('');
              setNewGroupDescription('');
            }}
            style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color, lightgray)', background: 'var(--card-bg, white)', color: 'var(--text-secondary, gray)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

