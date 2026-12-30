import React, { useEffect, useRef, useState } from 'react';
import { DownloadIcon, CheckCircleIcon, AlertCircleIcon, SpinnerIcon } from '../../icons';
import {
  canDownloadExportJob,
  downloadCompletedExportJob,
  listLocalExportJobs,
  subscribeExportJobs,
  type LocalExportJob,
} from '../../utils/exportJobManager';

if (typeof document !== 'undefined' && !document.getElementById('__export-widget-keyframes__')) {
  const style = document.createElement('style');
  style.id = '__export-widget-keyframes__';
  style.textContent = `
    @keyframes exportPulsePop {
      0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.55); }
      40% { transform: scale(1.18); box-shadow: 0 0 0 8px rgba(37, 99, 235, 0); }
      100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
    }
    @keyframes exportSpin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

export const ExportJobsHeaderWidget: React.FC = () => {
  const [liveJobs, setLiveJobs] = useState<LocalExportJob[]>([]);
  const [historyJobs, setHistoryJobs] = useState<LocalExportJob[]>([]);
  const [open, setOpen] = useState(false);
  const [animating, setAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = subscribeExportJobs((jobs) => {
      setLiveJobs(jobs);
    });
    void listLocalExportJobs(15).then((rows) => {
      if (rows.length > 0) setHistoryJobs(rows);
    });
    const onExportStarted = () => {
      setAnimating(true);
      setOpen(true);
      setTimeout(() => setAnimating(false), 1200);
    };
    window.addEventListener('geeksman:export-started', onExportStarted);
    return () => {
      unsub();
      window.removeEventListener('geeksman:export-started', onExportStarted);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    void listLocalExportJobs(15).then((rows) => {
      if (rows.length > 0) setHistoryJobs(rows);
    });
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  // Merge live in-memory jobs with persisted SQLite history
  const mergedMap = new Map<string, LocalExportJob>();
  historyJobs.forEach((j) => mergedMap.set(j.id, j));
  liveJobs.forEach((j) => mergedMap.set(j.id, j));
  const allJobs = Array.from(mergedMap.values()).sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );

  const ongoing = allJobs.filter((j) => j.status === 'pending' || j.status === 'running');
  const activeJob = ongoing[0];
  const activePct =
    activeJob && activeJob.total_rows > 0
      ? Math.min(100, Math.round((activeJob.processed_rows / activeJob.total_rows) * 100))
      : null;

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <button
        type="button"
        data-testid="header-exports-btn"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          cursor: 'pointer',
          padding: '4px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: ongoing.length > 0 ? '#eff6ff' : '#f3f4f6',
          border: ongoing.length > 0 ? '1px solid #93c5fd' : '1px solid #e5e7eb',
          color: ongoing.length > 0 ? '#2563eb' : '#4b5563',
          width: '32px',
          height: '32px',
          transition: 'all 0.15s ease',
          position: 'relative',
          animation: animating ? 'exportPulsePop 0.9s ease-out' : undefined,
        }}
        title={
          ongoing.length > 0
            ? `Exporting ${ongoing.length} file(s)${activePct !== null ? ` (${activePct}%)` : '...'}`
            : 'Background Exports'
        }
      >
        {ongoing.length > 0 ? (
          <SpinnerIcon size={16} strokeWidth={2.5} style={{ animation: 'exportSpin 1s linear infinite', color: '#2563eb' }} />
        ) : (
          <DownloadIcon size={16} strokeWidth={2.2} />
        )}
        {ongoing.length > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '-4px',
              minWidth: '16px',
              height: '16px',
              padding: '0 4px',
              borderRadius: '999px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              fontSize: '0.62rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px solid #ffffff',
            }}
          >
            {activePct !== null ? `${activePct}%` : ongoing.length}
          </span>
        )}
      </button>

      {open && (
        <div
          data-testid="header-exports-popover"
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '8px',
            width: '340px',
            maxHeight: '400px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.14)',
            zIndex: 200,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '10px 14px',
              borderBottom: '1px solid #f1f5f9',
              backgroundColor: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
              Background Exports
            </div>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: ongoing.length > 0 ? '#2563eb' : '#64748b' }}>
              {ongoing.length > 0 ? `${ongoing.length} running` : `${allJobs.length} recent`}
            </span>
          </div>

          <div style={{ overflowY: 'auto', maxHeight: '340px', padding: '8px' }}>
            {allJobs.length === 0 ? (
              <div style={{ padding: '24px 12px', textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
                No exports yet. Click Export on any table to run in the background.
              </div>
            ) : (
              allJobs.slice(0, 12).map((job) => {
                const isRunning = job.status === 'pending' || job.status === 'running';
                const pct =
                  job.total_rows > 0
                    ? Math.min(100, Math.round((job.processed_rows / job.total_rows) * 100))
                    : 0;
                const canRedownload = job.status === 'completed' && canDownloadExportJob(job);
                return (
                  <div
                    key={job.id}
                    data-testid={`export-job-item-${job.id}`}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid #f1f5f9',
                      backgroundColor: isRunning ? '#f8fafc' : '#ffffff',
                      marginBottom: '6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                        {isRunning ? (
                          <SpinnerIcon size={14} style={{ animation: 'exportSpin 1s linear infinite', color: '#2563eb', flexShrink: 0 }} />
                        ) : job.status === 'completed' ? (
                          <CheckCircleIcon size={14} style={{ color: '#16a34a', flexShrink: 0 }} />
                        ) : (
                          <AlertCircleIcon size={14} style={{ color: '#dc2626', flexShrink: 0 }} />
                        )}
                        <span
                          style={{
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#0f172a',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={job.filename ? `${job.title} — ${job.filename}` : job.title}
                        >
                          {job.title}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: '0.66rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: '#e2e8f0',
                          color: '#334155',
                          flexShrink: 0,
                        }}
                      >
                        {job.format}
                      </span>
                    </div>

                    {isRunning && (
                      <div style={{ width: '100%', height: '5px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: job.total_rows > 0 ? `${pct}%` : '45%',
                            height: '100%',
                            backgroundColor: '#2563eb',
                            transition: 'width 0.2s ease',
                          }}
                        />
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b' }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {isRunning
                          ? job.total_rows > 0
                            ? `${job.processed_rows} / ${job.total_rows} rows (${pct}%)`
                            : `${job.processed_rows} rows fetched...`
                          : job.status === 'completed'
                            ? `${job.total_rows} rows · ${job.filename || ''}`
                            : job.error_message || 'Failed'}
                      </span>
                      {canRedownload && (
                        <button
                          type="button"
                          onClick={() => void downloadCompletedExportJob(job)}
                          style={{
                            background: '#eff6ff',
                            color: '#2563eb',
                            border: '1px solid #bfdbfe',
                            borderRadius: '6px',
                            padding: '2px 8px',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Download
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
