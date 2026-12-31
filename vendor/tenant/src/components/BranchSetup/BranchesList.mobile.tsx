import React, { useState } from 'react';
import { DataListMobile } from '@geeksman/core-ui';
import { Branch } from './BranchesList.types';

export interface BranchesListMobileProps {
  branches: Branch[];
  loading: boolean;
  onRefresh: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onCreate: () => void;
  onEdit: (id: string) => void;
}

export const BranchesListMobile: React.FC<BranchesListMobileProps> = ({
  branches,
  loading,
  onDelete,
  onCreate,
  onEdit,
}) => {
  const [search, setSearch] = useState('');

  const filtered = branches.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.name?.toLowerCase().includes(q) ||
      b.code?.toLowerCase().includes(q) ||
      b.gstin?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ width: '100%', backgroundColor: '#FFFFFF', paddingBottom: '5rem' }}>
      <DataListMobile
        items={filtered}
        loading={loading}
        keyExtractor={(b) => b.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search branches..."
        createButtonLabel="New Branch"
        onCreate={onCreate}
        cardProps={(b) => ({
          title: b.name,
          subtitle: `${b.code}${b.is_head_office ? ' • Head Office' : ''}${b.gstin ? ` • GSTIN: ${b.gstin}` : ''}`,
          badge: {
            label: b.is_active ? 'Active' : 'Inactive',
            color: b.is_active ? '#008069' : '#64748b',
            bg: b.is_active ? '#E7FCE3' : '#F1F5F9',
          },
        })}
        detailConfig={(b) => ({
          title: b.name,
          subtitle: b.code,
          badge: (
            <span
              style={{
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '0.72rem',
                fontWeight: 700,
                backgroundColor: b.is_active ? '#E7FCE3' : '#F1F5F9',
                color: b.is_active ? '#008069' : '#64748b',
              }}
            >
              {b.is_active ? 'Active' : 'Inactive'}
            </span>
          ),
          sections: [
            {
              title: 'Branch Information',
              properties: [
                { label: 'Code', value: b.code },
                { label: 'Head Office', value: b.is_head_office ? 'Yes' : 'No' },
                { label: 'GSTIN', value: b.gstin || '-' },
              ],
            },
          ],
          actions: [
            { label: 'Edit Branch', onClick: () => onEdit(b.id), variant: 'primary' },
            {
              label: 'Delete Branch',
              onClick: () => onDelete(b.id, { stopPropagation: () => {} } as React.MouseEvent),
              variant: 'danger',
            },
          ],
        })}
        emptyState={{
          title: 'No branches found',
          description: 'Tap + to add a branch.',
        }}
      />
    </div>
  );
};
