import React from 'react';
import { Column } from '@geeksman/core-ui';
import { BookmarkPlus, BookmarkCheck, Plus } from 'lucide-react';
import type { HSNItem, HSNReferenceItem, ChapterSummary } from './HSNList.types';

export const getHSNColumns = (ctx: any) => {
  const {
    directoryPage,
    directoryPageSize,
    tenantPage,
    tenantPageSize,
    chapters,
    tenantHsnList,
    handleBookmarkFromDirectory,
    handleOpenEdit,
    handleDelete,
  } = ctx;
  const isDesktop = true;
  const chaptersList = chapters as ChapterSummary[];

  const directoryColumns: Column<HSNReferenceItem>[] = [
    {
      key: 'index',
      label: '#',
      width: '50px',
      align: 'center',
      render: (_, __, idx) => (directoryPage - 1) * directoryPageSize + idx + 1,
    },
    {
      key: 'hsn',
      label: 'HSN / SAC Code',
      width: '130px',
      filterType: 'text',
      filterPlaceholder: 'Filter code...',
      render: (val) => (
        <span
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontWeight: 700,
            fontSize: '0.82rem',
            color: '#1d4ed8',
            backgroundColor: '#eff6ff',
            padding: '2px 7px',
            borderRadius: '5px',
            border: '1px solid #bfdbfe',
            display: 'inline-block',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'chapter',
      label: 'Chapter',
      width: '180px',
      filterType: 'select',
      filterOptions: chaptersList.map(c => ({ label: `Ch ${c.chapter}: ${c.title}`, value: String(c.chapter) })),
      filterPlaceholder: 'All Chapters',
      render: (_, row) => (
        <span style={{ fontSize: '0.74rem', color: '#475569', fontWeight: 500 }} title={row.chapter_title}>
          Ch {row.chapter}: {row.chapter_title?.length > 22 ? `${row.chapter_title.slice(0, 22)}...` : row.chapter_title}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Tariff Item Description',
      filterType: 'text',
      filterPlaceholder: 'Filter description...',
      render: (val) => (
        <span style={{ fontSize: '0.78rem', color: '#1e293b', lineHeight: '1.3' }}>
          {val || '-'}
        </span>
      ),
    },
    {
      key: 'igst',
      label: 'GST Rate',
      width: '95px',
      render: (val) => {
        const rate = Number(val) || 0;
        let bg = '#ecfdf5';
        let color = '#047857';
        let border = '#a7f3d0';
        if (rate >= 28) {
          bg = '#fef2f2';
          color = '#b91c1c';
          border = '#fecaca';
        } else if (rate >= 18) {
          bg = '#eff6ff';
          color = '#1d4ed8';
          border = '#bfdbfe';
        } else if (rate === 0) {
          bg = '#f1f5f9';
          color = '#475569';
          border = '#cbd5e1';
        }

        return (
          <span
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              backgroundColor: bg,
              color: color,
              border: `1px solid ${border}`,
              padding: '2px 6px',
              borderRadius: '6px',
              display: 'inline-block',
            }}
          >
            {rate}% GST
          </span>
        );
      },
    },
    {
      key: 'bcd',
      label: 'Duty (BCD)',
      width: '90px',
      render: (val) => (
        <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
          {Number(val) > 0 ? `${Number(val)}%` : '0%'}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '130px',
      render: (_, row) => (
        <button
          type="button"
          onClick={() => handleBookmarkFromDirectory(row)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            padding: '3px 8px',
            fontSize: '0.72rem',
            color: '#334155',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#eff6ff';
            e.currentTarget.style.borderColor = '#93c5fd';
            e.currentTarget.style.color = '#1d4ed8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc';
            e.currentTarget.style.borderColor = '#cbd5e1';
            e.currentTarget.style.color = '#334155';
          }}
          title="Save as tenant custom override"
        >
          <BookmarkPlus size={12} />
          <span>Save Override</span>
        </button>
      ),
    },
  ];

  // ─── Columns for Tenant Custom Overrides Table ────────────────────────────
  const tenantColumns: Column<HSNItem>[] = [
    {
      key: 'index',
      label: '#',
      width: '50px',
      align: 'center',
      render: (_, __, idx) => (tenantPage - 1) * tenantPageSize + idx + 1,
    },
    {
      key: 'code',
      label: 'HSN / SAC Code',
      width: '130px',
      filterType: 'text',
      filterPlaceholder: 'Filter code...',
      render: (val) => (
        <span
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontWeight: 700,
            fontSize: '0.82rem',
            color: '#15803d',
            backgroundColor: '#f0fdf4',
            padding: '2px 7px',
            borderRadius: '5px',
            border: '1px solid #bbf7d0',
            display: 'inline-block',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      filterType: 'text',
      filterPlaceholder: 'Filter description...',
      render: (val) => (
        <span style={{ fontSize: '0.78rem', color: '#1e293b' }}>
          {val || '-'}
        </span>
      ),
    },
    {
      key: 'tax_rules',
      label: 'GST Rate (%)',
      width: '120px',
      render: (val) => {
        try {
          const rules = typeof val === 'string' ? JSON.parse(val) : (val || []);
          const igst = rules.find((r: any) => r.tax_type === 'IGST');
          if (igst) {
            return (
              <span style={{ fontWeight: 700, color: '#047857', backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '5px', border: '1px solid #a7f3d0', fontSize: '0.74rem' }}>
                {igst.rate}% GST
              </span>
            );
          }
          const cgst = rules.find((r: any) => r.tax_type === 'CGST');
          const sgst = rules.find((r: any) => r.tax_type === 'SGST');
          if (cgst && sgst) {
            return (
              <span style={{ fontWeight: 700, color: '#047857', backgroundColor: '#ecfdf5', padding: '2px 6px', borderRadius: '5px', border: '1px solid #a7f3d0', fontSize: '0.74rem' }}>
                {cgst.rate + sgst.rate}% GST
              </span>
            );
          }
        } catch (e) {}
        return <span style={{ color: '#94a3b8' }}>-</span>;
      },
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '110px',
      render: (_, hsn) => (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center' }}>
          <button
            type="button"
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
              color: '#2563eb',
            }}
            onClick={() => handleOpenEdit(hsn)}
            title="Edit HSN"
          >
            Edit
          </button>
          <button
            type="button"
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
              color: '#ef4444',
            }}
            onClick={() => handleDelete(hsn.id)}
            title="Delete HSN"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  const sidebarStyles: React.CSSProperties = isDesktop ? {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '420px',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 20px rgba(0, 0, 0, 0.15)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    animation: 'slideInRight 0.2s ease-out',
  } : {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  };

  return { directoryColumns, tenantColumns };
};
