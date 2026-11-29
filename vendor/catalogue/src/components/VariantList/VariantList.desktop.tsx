import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VariantItem } from './VariantList';
import { DataTable, Column, Button, ImageThumbnailWithZoom, Variant3DIcon } from '@geeksman/core-ui';
import { MaxxSyncButton } from '../MaxxSyncButton';

interface VariantListDesktopProps {
  variants: VariantItem[];
  loading: boolean;
  error: string;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalItems: number;
  onRefresh: () => void;
  onDeleteVariant: (id: string) => Promise<void>;
  productsList: { id: string; name: string }[];
  attributesList: any[];
  onCreateAttribute: (name: string, description: string, values: string[]) => Promise<void>;
  onUpdateAttribute: (id: number, name: string, description: string) => Promise<void>;
  onDeleteAttribute: (id: number) => Promise<void>;
  onCreateAttributeValue: (attributeId: number, value: string) => Promise<void>;
  onDeleteAttributeValue: (id: number) => Promise<void>;
  activeTab: 'variants' | 'attributes';
  setActiveTab: (tab: 'variants' | 'attributes') => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
}

export const VariantListDesktop: React.FC<VariantListDesktopProps> = ({
  variants,
  loading,
  error,
  searchQuery,
  setSearchQuery,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  totalItems,
  onRefresh,
  onDeleteVariant,
  attributesList,
  onCreateAttribute,
  onUpdateAttribute,
  onDeleteAttribute,
  onCreateAttributeValue,
  onDeleteAttributeValue,
  activeTab,
  setActiveTab,
  columnFilters,
  setColumnFilters,
}) => {
  const navigate = useNavigate();

  // Attributes UI Management States
  const [showAttrCreateModal, setShowAttrCreateModal] = useState(false);
  const [editingAttrId, setEditingAttrId] = useState<number | null>(null);
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrDesc, setNewAttrDesc] = useState('');
  const [newAttrValues, setNewAttrValues] = useState('');
  const [newValueInput, setNewValueInput] = useState<Record<number, string>>({});

  // Columns for DataTable
  const columns: Column<VariantItem>[] = [
    { key: 'index', label: '#', width: '50px', align: 'center', render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1 },
    {
      key: 'image',
      label: 'Image',
      width: '56px',
      align: 'center',
      render: (_, variant) => {
        const firstImg = (variant.imagePaths && variant.imagePaths[0]) || '';
        return (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <ImageThumbnailWithZoom
              src={firstImg}
              alt={variant.name}
              size={36}
              zoomSize={190}
              fallbackIcon={<Variant3DIcon size={28} />}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/variants/${variant.id}${window.location.search}`);
              }}
            />
          </div>
        );
      },
    },
    {
      key: 'sku',
      label: 'SKU Code',
      sortable: true,
      width: '160px',
      filterType: 'text',
      filterPlaceholder: 'Filter SKU...',
      render: (val, variant) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 'bold',
            color: '#2563eb',
            cursor: 'pointer',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            display: 'inline-block',
            maxWidth: '100%',
            whiteSpace: 'normal',
          }}
          onClick={() => navigate(`/variants/${variant.id}${window.location.search}`)}
        >
          {val || '-'}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'Variant Name',
      sortable: true,
      width: '300px',
      filterType: 'text',
      filterPlaceholder: 'Filter Name...',
      render: (val, variant) => (
        <span
          style={{ color: '#0f172a', cursor: 'pointer', fontWeight: 600, lineHeight: 1.4, display: 'inline-block' }}
          onClick={() => navigate(`/variants/${variant.id}${window.location.search}`)}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'mrp',
      label: 'MRP',
      align: 'right',
      width: '100px',
      render: (val) => (val ? `₹${Number(val).toLocaleString('en-IN')}` : '-'),
    },
    {
      key: 'salePrice',
      label: 'Sale Price',
      align: 'right',
      width: '100px',
      render: (val) => (val ? `₹${Number(val).toLocaleString('en-IN')}` : '-'),
    },
    {
      key: 'barcodes',
      label: 'Barcodes',
      width: '140px',
      filterType: 'text',
      filterPlaceholder: 'Filter Barcode...',
      render: (val: any, variant: any) => {
        let list: string[] = [];
        const raw = val || variant?.barcodes || variant?.barcode;
        if (Array.isArray(raw)) {
          list = raw.map((b) => (typeof b === 'object' && b !== null ? b.code || b.name || '' : String(b))).filter(Boolean);
        } else if (typeof raw === 'string' && raw.trim()) {
          list = raw.split(',').map((s) => s.trim()).filter(Boolean);
        }
        return list.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {list.map((code, idx) => (
              <span
                key={idx}
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  backgroundColor: '#f1f5f9',
                  color: '#334155',
                  padding: '1px 5px',
                  borderRadius: 4,
                  wordBreak: 'break-all',
                  display: 'inline-block',
                }}
              >
                {code}
              </span>
            ))}
          </div>
        ) : (
          '-'
        );
      },
    },
    {
      key: 'weight',
      label: 'Weight',
      align: 'right',
      width: '90px',
      render: (val) => (val ? `${Number(val).toFixed(2)} kg` : '-'),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '90px',
      render: (val) => (
        <span
          style={{
            padding: '0.15rem 0.5rem',
            backgroundColor: val === 'Active' ? '#ecfdf5' : '#fef2f2',
            color: val === 'Active' ? '#059669' : '#dc2626',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'attributes',
      label: 'Attributes',
      width: '180px',
      render: (val: VariantItem['attributes']) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {(val || []).map((attr) => (
            <span
              key={attr.attributeId}
              style={{
                fontSize: '0.75rem',
                padding: '0.1rem 0.4rem',
                backgroundColor: '#f1f5f9',
                borderRadius: '4px',
                color: '#334155',
              }}
            >
              <strong>{attr.attributeName}:</strong> {attr.value}
            </span>
          ))}
          {(!val || val.length === 0) && <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>-</span>}
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '140px',
      render: (_, variant) => (
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center' }}>
          <button
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10b981',
            }}
            onClick={() => navigate(`/variants/${variant.id}${window.location.search}`)}
            title="View Variant"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>

          <button
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563eb',
            }}
            onClick={() => navigate(`/variants/${variant.id}/edit${window.location.search}`)}
            title="Edit Variant"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>

          <button
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ef4444',
            }}
            onClick={() => onDeleteVariant(variant.id)}
            title="Delete Variant"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', color: '#b91c1c', fontSize: '0.85rem' }}>
          ⚠️ {error}
        </div>
      )}

      {/* VARIANTS TAB CONTENT */}
      <DataTable
        columns={columns}
        data={variants}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search by SKU, variant name, or barcode..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={totalItems}
        onRefresh={onRefresh}
        loading={loading}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={(row) => navigate(`/variants/${row.id}${window.location.search}`)}
        actionButton={
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Button
              onClick={() => navigate(`/variants/new${window.location.search}`)}
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            >
              + Create Variant
            </Button>
            <MaxxSyncButton onSyncTriggered={onRefresh} />
          </div>
        }
      />
    </div>
  );
};
