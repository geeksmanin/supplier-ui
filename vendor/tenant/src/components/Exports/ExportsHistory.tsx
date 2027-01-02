import React, { useState } from 'react';
import { DataTable, DataListMobile, Button, useMediaQuery, SpinnerIcon, DownloadIcon, RefreshIcon } from '@geeksman/core-ui';
import { useExportsHistory, type ExportJob } from '../../hooks/useExportsHistory';

export const ExportsHistory: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { jobs, loading, fetchJobs, downloadExportFile } = useExportsHistory();
  const [searchVal, setSearchVal] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getEntityLabel = (type: string) => {
    if (type === 'leads') return 'CRM Leads';
    return type.toUpperCase();
  };

  const getStatusBadge = (status: ExportJob['status']) => {
    const styles: Record<string, React.CSSProperties> = {
      pending: { backgroundColor: '#fef3c7', color: '#d97706', padding: '0.25rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 },
      processing: { backgroundColor: '#dbeafe', color: '#2563eb', padding: '0.25rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' },
      completed: { backgroundColor: '#d1fae5', color: '#059669', padding: '0.25rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 },
      failed: { backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.25rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 }
    };

    if (status === 'processing') {
      return (
        <span style={styles.processing}>
          <SpinnerIcon size={12} strokeWidth={3} style={{ animation: 'spin 1s linear infinite' }} />
          Processing
        </span>
      );
    }

    return <span style={styles[status] || styles.pending}>{status.toUpperCase()}</span>;
  };

  const columns = [
    { key: 'index', label: '#', width: '60px', render: (_: any, __: any, idx: number) => idx + 1 },
    { key: 'entity_type', label: 'Export Type', render: (val: string) => <span style={{ fontWeight: 600, color: '#334155' }}>{getEntityLabel(val)}</span> },
    { key: 'format', label: 'Format', render: (val: string) => <span style={{ textTransform: 'uppercase', color: '#475569', fontWeight: 500 }}>{val}</span> },
    { key: 'status', label: 'Status', render: (val: ExportJob['status']) => getStatusBadge(val) },
    { key: 'file_size', label: 'File Size', render: (val: number) => formatSize(val) },
    { key: 'created_at', label: 'Requested At', render: (val: string) => new Date(val).toLocaleString() },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center' as const,
      width: '150px',
      render: (_: any, row: ExportJob) => {
        if (row.status === 'completed' && row.file_path) {
          return (
            <Button
              variant="primary"
              onClick={() => downloadExportFile(row.file_path!)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
            >
              <DownloadIcon size={14} />
              Download
            </Button>
          );
        }
        if (row.status === 'failed') {
          return (
            <span
              title={row.error_message || 'Unknown generation error'}
              style={{ color: '#ef4444', fontSize: '0.875rem', cursor: 'help', textDecoration: 'underline dotted' }}
            >
              View Error
            </span>
          );
        }
        return <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Processing...</span>;
      }
    }
  ];

  if (!isDesktop) {
    return (
      <div style={{ width: '100%', padding: 0 }}>
        <DataListMobile<ExportJob>
          items={jobs}
          loading={loading}
          searchPlaceholder="Search exports..."
          searchValue={searchVal}
          onSearchChange={setSearchVal}
          keyExtractor={(row) => String(row.id)}
          cardProps={(row) => ({
            title: `${getEntityLabel(row.entity_type)} (${row.format.toUpperCase()})`,
            subtitle: new Date(row.created_at).toLocaleString(),
            footerRight: formatSize(row.file_size),
            badge: {
              label: row.status.toUpperCase(),
              color: row.status === 'completed' ? 'var(--color-success)' : row.status === 'failed' ? 'var(--color-danger)' : 'var(--color-warning)',
              bg: row.status === 'completed' ? 'var(--color-success-bg)' : row.status === 'failed' ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)',
            },
          })}
          detailConfig={(row) => ({
            title: `${getEntityLabel(row.entity_type)} Export`,
            subtitle: new Date(row.created_at).toLocaleString(),
            sections: [
              {
                title: 'Export Job Details',
                properties: [
                  { label: 'Format', value: row.format.toUpperCase() },
                  { label: 'Status', value: row.status.toUpperCase() },
                  { label: 'File Size', value: formatSize(row.file_size) },
                  ...(row.error_message ? [{ label: 'Error', value: row.error_message }] : []),
                ],
              },
            ],
            actions: row.status === 'completed' && row.file_path
              ? [{ label: 'Download File', onClick: () => downloadExportFile(row.file_path!), variant: 'primary' }]
              : [{ label: 'Refresh', onClick: fetchJobs, variant: 'secondary' }],
          })}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: isDesktop ? '2rem' : '1rem', backgroundColor: '#ffffff', minHeight: '100vh' }}>
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>System Exports History</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>View, track progress, and download Excel/CSV data exports.</p>
        </div>
        <Button variant="secondary" onClick={fetchJobs} disabled={loading} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
          <RefreshIcon className={loading ? 'animate-spin' : ''} size={16} />
          Refresh
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={jobs}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
        searchPlaceholder="Search exports..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={jobs.length}
        onExportAll={() => jobs}
        onRefresh={fetchJobs}
        onRowClick={(row: ExportJob) => {
          if (row.status === 'completed' && row.file_path) {
            downloadExportFile(row.file_path);
          }
        }}
      />
    </div>
  );
};
