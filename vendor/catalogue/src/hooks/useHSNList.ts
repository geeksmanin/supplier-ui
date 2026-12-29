import { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast, useRefreshOnVisible, fetchAllPaginated, Column } from '@geeksman/core-ui';
import { fetchCatalogueHsnMasters } from '../../hooks/useCatalogueMasterApi';
import type { HSNItem, HSNReferenceItem, ChapterSummary } from '../components/HSNList/HSNList.types';

export const useHSNList = () => {
  const { showToast } = useToast();

  // Active View Tab: 'national' (Directory) vs 'tenant' (Custom Overrides)
  const [activeTab, setActiveTab] = useState<'national' | 'tenant'>('national');

  // ─── 1. National Directory States ──────────────────────────────────────────
  const [directoryList, setDirectoryList] = useState<HSNReferenceItem[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [chaptersList, setChaptersList] = useState<ChapterSummary[]>([]);
  const [directoryPage, setDirectoryPage] = useState(1);
  const [directoryPageSize, setDirectoryPageSize] = useState(25);
  const [directoryTotal, setDirectoryTotal] = useState(0);
  const [directoryColumnFilters, setDirectoryColumnFilters] = useState<Record<string, string>>({});

  // ─── 2. Tenant Custom Overrides States ─────────────────────────────────────
  const [tenantHsnList, setTenantHsnList] = useState<HSNItem[]>([]);
  const [tenantLoading, setTenantLoading] = useState(false);
  const [tenantSearch, setTenantSearch] = useState('');
  const [tenantPage, setTenantPage] = useState(1);
  const [tenantPageSize, setTenantPageSize] = useState(10);
  const [tenantTotal, setTenantTotal] = useState(0);
  const [tenantColumnFilters, setTenantColumnFilters] = useState<Record<string, string>>({});

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHSN, setEditingHSN] = useState<HSNItem | null>(null);
  const [formData, setFormData] = useState({ code: '', description: '', gst_rate: 18 });

  // Delete Modal States
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [hsnToDelete, setHsnToDelete] = useState<number | string | null>(null);

  // ─── Fetch Chapters for National Directory ────────────────────────────────
  const fetchChapters = async () => {
    try {
      const res = await apiClient.get('/catalogue/hsn-reference/chapters');
      if (res.data?.data) {
        setChaptersList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch HSN chapters:', err);
    }
  };

  // ─── Fetch National Directory Records ─────────────────────────────────────
  const fetchDirectory = useCallback(async () => {
    setDirectoryLoading(true);
    try {
      const params: Record<string, any> = {
        page: directoryPage,
        limit: directoryPageSize,
      };
      const rawSearch = [
        directorySearch,
        directoryColumnFilters.hsn,
        directoryColumnFilters.description,
      ].filter(Boolean).join(' ').trim();

      if (rawSearch) {
        params.q = rawSearch;
      }
      const chap = directoryColumnFilters.chapter || selectedChapter;
      if (chap) {
        params.chapter = Number(chap);
      }
      const res = await apiClient.get('/catalogue/hsn-reference/search', { params });
      if (res.data?.data) {
        setDirectoryList(res.data.data.records || []);
        setDirectoryTotal(res.data.data.total || 0);
      }
    } catch (err: any) {
      console.error('Failed to search national HSN directory:', err);
      showToast('Failed to load National HSN directory', 'error');
    } finally {
      setDirectoryLoading(false);
    }
  }, [directoryPage, directoryPageSize, directorySearch, selectedChapter, directoryColumnFilters, showToast]);

  // ─── Fetch Tenant Custom HSN Masters ──────────────────────────────────────
  const fetchTenantHSN = useCallback(async () => {
    setTenantLoading(true);
    try {
      const params = {
        page: tenantPage,
        limit: tenantPageSize,
        search: tenantSearch,
      };
      const res = await fetchCatalogueHsnMasters(params);
      if (res.data?.data) {
        setTenantHsnList(res.data.data);
        setTenantTotal(res.data.pagination_data?.total_results || res.data.data.length);
      }
    } catch (err) {
      console.error('Failed to fetch tenant HSN masters:', err);
    } finally {
      setTenantLoading(false);
    }
  }, [tenantPage, tenantPageSize, tenantSearch]);

  useEffect(() => {
    fetchChapters();
  }, []);

  useEffect(() => {
    if (activeTab === 'national') {
      fetchDirectory();
    } else {
      fetchTenantHSN();
    }
  }, [activeTab, fetchDirectory, fetchTenantHSN]);

  useRefreshOnVisible(() => {
    if (activeTab === 'national') {
      fetchDirectory();
    } else {
      fetchTenantHSN();
    }
  });

  // ─── Modal Actions ────────────────────────────────────────────────────────
  const handleOpenCreate = () => {
    setEditingHSN(null);
    setFormData({ code: '', description: '', gst_rate: 18 });
    setIsModalOpen(true);
  };

  const handleBookmarkFromDirectory = (refItem: HSNReferenceItem) => {
    setEditingHSN(null);
    setFormData({
      code: refItem.hsn,
      description: refItem.description,
      gst_rate: refItem.igst || 18,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (hsn: HSNItem) => {
    setEditingHSN(hsn);
    let gstRate = 18;
    try {
      const rules = typeof hsn.tax_rules === 'string' ? JSON.parse(hsn.tax_rules) : (hsn.tax_rules || []);
      const igst = rules.find((r: any) => r.tax_type === 'IGST');
      if (igst) {
        gstRate = igst.rate;
      } else {
        const cgst = rules.find((r: any) => r.tax_type === 'CGST');
        const sgst = rules.find((r: any) => r.tax_type === 'SGST');
        if (cgst && sgst) gstRate = cgst.rate + sgst.rate;
      }
    } catch (e) {}

    setFormData({
      code: hsn.code,
      description: hsn.description || '',
      gst_rate: gstRate,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number | string) => {
    setHsnToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!hsnToDelete) return;
    try {
      await apiClient.delete(`/catalogue/hsn-masters/${hsnToDelete}`);
      showToast('HSN Master deleted successfully', 'success');
      setDeleteModalOpen(false);
      setHsnToDelete(null);
      fetchTenantHSN();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete HSN Master', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const halfRate = formData.gst_rate / 2;
      const parsedRules = [
        { tax_type: 'IGST', rate: formData.gst_rate },
        { tax_type: 'CGST', rate: halfRate },
        { tax_type: 'SGST', rate: halfRate },
      ];

      const payload = {
        code: formData.code,
        description: formData.description,
        tax_rules: parsedRules,
      };

      if (editingHSN) {
        await apiClient.put(`/catalogue/hsn-masters/${editingHSN.id}`, payload);
        showToast('Tenant HSN Master updated successfully', 'success');
      } else {
        await apiClient.post('/catalogue/hsn-masters', payload);
        showToast(`HSN ${formData.code} saved to Tenant Masters successfully`, 'success');
      }
      setIsModalOpen(false);
      fetchTenantHSN();
      if (activeTab === 'national') {
        setActiveTab('tenant');
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save HSN Master', 'error');
    }
  };

  // ─── Columns for National Directory Table ─────────────────────────────────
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

  const mobileProps = {
    activeTab,
    setActiveTab,
    directoryList,
    directoryLoading,
    directorySearch,
    setDirectorySearch,
    selectedChapter,
    setSelectedChapter,
    chaptersList,
    directoryPage,
    setDirectoryPage,
    directoryPageSize,
    setDirectoryPageSize,
    directoryTotal,
    fetchDirectory,
    tenantHsnList,
    tenantLoading,
    tenantSearch,
    setTenantSearch,
    tenantPage,
    setTenantPage,
    tenantPageSize,
    setTenantPageSize,
    tenantTotal,
    fetchTenantHSN,
    handleOpenCreate,
    handleBookmarkFromDirectory,
    handleOpenEdit,
    handleDelete,
    isModalOpen,
    setIsModalOpen,
    editingHSN,
    formData,
    setFormData,
    handleSubmit,
    deleteModalOpen,
    confirmDelete,
    setDeleteModalOpen,
    setHsnToDelete,
  };
  const exportAllDirectory = async () => fetchAllPaginated(async (page, limit) => {
    const params: Record<string, any> = { page, limit };
    const rawSearch = [
      directorySearch,
      directoryColumnFilters.hsn,
      directoryColumnFilters.description,
    ].filter(Boolean).join(' ').trim();
    if (rawSearch) params.q = rawSearch;
    const chap = directoryColumnFilters.chapter || selectedChapter;
    if (chap) params.chapter = Number(chap);
    const res = await apiClient.get('/catalogue/hsn-reference/search', { params });
    return { items: res.data?.data?.records || [], total: res.data?.data?.total };
  });

  const exportAllTenantHSN = async () => fetchAllPaginated(async (page, limit) => {
    const res = await fetchCatalogueHsnMasters({ page, limit, search: tenantSearch });
    const items = res.data?.data || [];
    const totalCount = res.data?.pagination_data?.total_results;
    return { items, total: totalCount };
  });

  return {
    mobileProps,
    desktopProps: {
      activeTab, setActiveTab,
      directoryHsnList, directoryLoading, directorySearch, setDirectorySearch,
      directoryPage, setDirectoryPage, directoryPageSize, setDirectoryPageSize,
      directoryTotal, directoryColumns, directoryColumnFilters, setDirectoryColumnFilters,
      chapters, selectedChapter, setSelectedChapter, fetchDirectory, exportAllDirectory,
      tenantHsnList, tenantLoading, tenantSearch, setTenantSearch,
      tenantPage, setTenantPage, tenantPageSize, setTenantPageSize,
      tenantTotal, tenantColumns, tenantColumnFilters, setTenantColumnFilters,
      fetchTenantHSN, exportAllTenantHSN,
      handleOpenCreate, handleBookmarkFromDirectory, handleOpenEdit, handleDelete,
      isModalOpen, setIsModalOpen, editingHSN, formData, setFormData, handleSubmit,
      deleteModalOpen, confirmDelete, setDeleteModalOpen, setHsnToDelete,
    },
  };
};
