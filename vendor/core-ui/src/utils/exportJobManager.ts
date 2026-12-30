import * as XLSX from 'xlsx';
import React from 'react';
import { LocalDBFactory } from '../local-db/LocalDBFactory';
import { registerCoreMigrations } from '../migrations';
import { dispatchGlobalToast } from '../components/Toast/Toast';
import { isDesktopEnvironment } from './downloader';
import { saveDesktopExportFile } from './desktopExport';
import { subscribeExportProgress } from './paginationExport';

export type ExportFormat = 'xlsx' | 'csv' | 'json';
export type LocalExportJobStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface LocalExportJob {
  id: string;
  title: string;
  format: ExportFormat;
  status: LocalExportJobStatus;
  total_rows: number;
  processed_rows: number;
  filename?: string;
  opfs_path?: string;
  error_message?: string;
  created_at: string;
  completed_at?: string;
}

export interface ExportColumnSpec<T = any> {
  key: string;
  label: string;
  render?: (val: any, row: T, rowIdx: number) => React.ReactNode;
  exportValue?: (val: any, row: T, rowIdx: number) => string | number;
}

export interface EnqueueExportJobOptions<T = any> {
  title: string;
  format?: ExportFormat;
  columns: ExportColumnSpec<T>[];
  getData: () => Promise<T[]> | T[];
  filenamePrefix?: string;
}

let jobSeq = 0;
const jobListeners = new Set<(jobs: LocalExportJob[]) => void>();
const activeJobs = new Map<string, LocalExportJob>();

const EXPORTS_OPFS_DIR = 'exports';

async function saveExportFileToOpfs(
  jobId: string,
  filename: string,
  data: BlobPart,
  mimeType: string
): Promise<string | undefined> {
  if (typeof navigator === 'undefined' || typeof navigator.storage?.getDirectory !== 'function') {
    return undefined;
  }
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle(EXPORTS_OPFS_DIR, { create: true });
    const safeName = `${jobId}_${filename}`.replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileHandle = await dir.getFileHandle(safeName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(new Blob([data], { type: mimeType }));
    await writable.close();
    return safeName;
  } catch (err) {
    console.warn('[exportJobManager] Failed to write export file to OPFS:', err);
    return undefined;
  }
}

async function readExportFileFromOpfs(opfsPath: string): Promise<File | null> {
  if (typeof navigator === 'undefined' || typeof navigator.storage?.getDirectory !== 'function') {
    return null;
  }
  try {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle(EXPORTS_OPFS_DIR, { create: false });
    const fileHandle = await dir.getFileHandle(opfsPath, { create: false });
    return await fileHandle.getFile();
  } catch {
    return null;
  }
}

function generateJobId(): string {
  jobSeq += 1;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `exp_${crypto.randomUUID()}`;
  }
  return `exp_${Date.now()}_${jobSeq}`;
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function extractReactText(el: any): string {
  if (!el) return '';
  if (typeof el === 'string' || typeof el === 'number') return String(el);
  if (Array.isArray(el)) return el.map(extractReactText).join(' ');
  if (el.props && el.props.children) return extractReactText(el.props.children);
  return '';
}

function notifyListeners() {
  const snapshot = Array.from(activeJobs.values()).sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  jobListeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function subscribeExportJobs(listener: (jobs: LocalExportJob[]) => void): () => void {
  jobListeners.add(listener);
  listener(
    Array.from(activeJobs.values()).sort((a, b) => b.created_at.localeCompare(a.created_at))
  );
  return () => {
    jobListeners.delete(listener);
  };
}

async function upsertJobInSqlite(job: LocalExportJob): Promise<void> {
  try {
    registerCoreMigrations();
    const db = LocalDBFactory.getAppDB();
    await db.execute(
      `INSERT INTO export_jobs (
        id, title, format, status, total_rows, processed_rows, filename, opfs_path, error_message, created_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        status = excluded.status,
        total_rows = excluded.total_rows,
        processed_rows = excluded.processed_rows,
        filename = excluded.filename,
        opfs_path = excluded.opfs_path,
        error_message = excluded.error_message,
        completed_at = excluded.completed_at`,
      [
        job.id,
        job.title,
        job.format,
        job.status,
        job.total_rows,
        job.processed_rows,
        job.filename ?? null,
        job.opfs_path ?? null,
        job.error_message ?? null,
        job.created_at,
        job.completed_at ?? null,
      ]
    );
  } catch (err) {
    console.warn('[exportJobManager] Failed to persist export job in SQLite:', err);
  }
}

export async function listLocalExportJobs(limit = 30): Promise<LocalExportJob[]> {
  try {
    registerCoreMigrations();
    const db = LocalDBFactory.getAppDB();
    const rows = await db.query<LocalExportJob>(
      `SELECT id, title, format, status, total_rows, processed_rows, filename, opfs_path, error_message, created_at, completed_at
       FROM export_jobs ORDER BY created_at DESC LIMIT ?`,
      [limit]
    );
    return rows || [];
  } catch {
    return Array.from(activeJobs.values()).slice(0, limit);
  }
}

async function buildRowsNonBlocking<T>(
  exportData: T[],
  columns: ExportColumnSpec<T>[],
  onProgress?: (processed: number) => void
): Promise<{ headers: string[]; rows: Record<string, any>[] }> {
  const exportCols = columns.filter(
    (col) => col.key !== 'action' && col.key !== 'actions' && col.key !== 'index'
  );
  const headers = exportCols.map((col) => col.label);
  const rows: Record<string, any>[] = [];
  const CHUNK_SIZE = 250;

  for (let i = 0; i < exportData.length; i++) {
    const row = exportData[i];
    const rowData: Record<string, any> = {};
    for (let c = 0; c < exportCols.length; c++) {
      const col = exportCols[c];
      let val = (row as any)[col.key];
      if (col.exportValue) {
        val = col.exportValue(val, row, i);
      } else if (col.render) {
        const rendered = col.render(val, row, i);
        if (typeof rendered === 'string' || typeof rendered === 'number') {
          val = rendered;
        } else if (React.isValidElement(rendered)) {
          const extracted = extractReactText(rendered).trim();
          if (extracted) {
            val = extracted;
          }
        }
      }
      rowData[col.label] = val === undefined || val === null ? '' : val;
    }
    rows.push(rowData);

    if ((i + 1) % CHUNK_SIZE === 0) {
      onProgress?.(i + 1);
      await yieldToEventLoop();
    }
  }
  onProgress?.(exportData.length);
  return { headers, rows };
}

/**
 * Registers an export job in local SQLite (`export_jobs`), immediately returns control
 * so the UI never freezes, runs data fetching + file generation in background chunks,
 * and notifies the user via toast when the download is ready.
 */
export function enqueueExportJob<T = any>(options: EnqueueExportJobOptions<T>): string {
  const format: ExportFormat = options.format || 'xlsx';
  const id = generateJobId();
  const job: LocalExportJob = {
    id,
    title: options.title || 'Data Export',
    format,
    status: 'pending',
    total_rows: 0,
    processed_rows: 0,
    created_at: new Date().toISOString(),
  };

  activeJobs.set(id, job);
  notifyListeners();
  void upsertJobInSqlite(job);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('geeksman:export-started', { detail: { id, title: job.title, format } })
    );
  }

  dispatchGlobalToast(
    `Exporting ${job.title} (${format.toUpperCase()}) in the background. You can keep working.`,
    'info',
    'Export Started'
  );

  // Defer execution off the click handler so the UI paints & responds immediately
  setTimeout(() => {
    void runExportJob(id, options, format);
  }, 16);

  return id;
}

async function runExportJob<T>(
  id: string,
  options: EnqueueExportJobOptions<T>,
  format: ExportFormat
): Promise<void> {
  const job = activeJobs.get(id);
  if (!job) return;

  job.status = 'running';
  notifyListeners();
  void upsertJobInSqlite(job);

  const unsubscribe = subscribeExportProgress((progress) => {
    if (!progress) return;
    job.processed_rows = progress.fetched;
    if (progress.total !== undefined) {
      job.total_rows = progress.total;
    }
    notifyListeners();
  });

  try {
    const rawData = await Promise.resolve(options.getData());
    const exportData = Array.isArray(rawData) ? rawData : [];
    job.total_rows = exportData.length;
    notifyListeners();
    await yieldToEventLoop();

    const { headers, rows } = await buildRowsNonBlocking(exportData, options.columns, (processed) => {
      job.processed_rows = processed;
      notifyListeners();
    });

    await yieldToEventLoop();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const shortTag = Date.now().toString(36).slice(-4);
    const baseName = `${options.filenamePrefix || 'DataTable_Export'}_${dateStamp}_${shortTag}`;
    let filename = `${baseName}.${format}`;

    let opfsPath: string | undefined;

    if (format === 'json') {
      const jsonStr = JSON.stringify(rows, null, 2);
      opfsPath = await saveExportFileToOpfs(id, filename, jsonStr, 'application/json;charset=utf-8;');
      if (!isDesktopEnvironment()) {
        const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Exported Data');
        await saveDesktopExportFile(workbook, filename, jsonStr, false);
      }
    } else {
      const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
      await yieldToEventLoop();
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Exported Data');

      if (format === 'csv') {
        const csvStr = XLSX.utils.sheet_to_csv(worksheet);
        opfsPath = await saveExportFileToOpfs(id, filename, csvStr, 'text/csv;charset=utf-8;');
        if (!isDesktopEnvironment()) {
          const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
        } else {
          await saveDesktopExportFile(workbook, filename, csvStr, false);
        }
      } else {
        const b64 = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
        opfsPath = await saveExportFileToOpfs(
          id,
          filename,
          bytes,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        if (!isDesktopEnvironment()) {
          XLSX.writeFile(workbook, filename);
        } else {
          await saveDesktopExportFile(workbook, filename, b64, true);
        }
      }
    }

    job.status = 'completed';
    job.filename = filename;
    job.opfs_path = opfsPath;
    job.processed_rows = rows.length;
    job.total_rows = rows.length;
    job.completed_at = new Date().toISOString();
    notifyListeners();
    await upsertJobInSqlite(job);

    dispatchGlobalToast(
      `${filename} (${rows.length} rows) is ready and downloaded.`,
      'success',
      'Export Complete'
    );
  } catch (err: any) {
    job.status = 'failed';
    job.error_message = err?.message || String(err);
    job.completed_at = new Date().toISOString();
    notifyListeners();
    await upsertJobInSqlite(job);

    dispatchGlobalToast(
      `Export failed: ${job.error_message}`,
      'error',
      'Export Failed'
    );
  } finally {
    unsubscribe();
  }
}

export function canDownloadExportJob(job: Pick<LocalExportJob, 'opfs_path'>): boolean {
  return Boolean(job?.opfs_path);
}

export async function downloadCompletedExportJob(
  job: Pick<LocalExportJob, 'opfs_path' | 'filename'>
): Promise<boolean> {
  if (!job?.opfs_path) return false;
  const file = await readExportFileFromOpfs(job.opfs_path);
  if (!file) return false;
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = job.filename || file.name;
  a.click();
  URL.revokeObjectURL(url);
  return true;
}
