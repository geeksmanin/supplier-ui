import { apiClient } from '../api/client';
import * as XLSX from 'xlsx';

export async function saveRuntimeFile(
  filename: string,
  content: string,
  isBase64 = true
): Promise<{ cancelled?: boolean; path?: string }> {
  const res = await apiClient.post('/runtime/save-file', {
    filename,
    content,
    is_base64: isBase64,
  });
  return {
    cancelled: Boolean(res.data?.cancelled),
    path: res.data?.data?.path || res.data?.path || '',
  };
}

export async function saveDesktopExportFile(
  workbook: XLSX.WorkBook,
  filename: string,
  content: string,
  isBase64 = true
): Promise<void> {
  try {
    const result = await saveRuntimeFile(filename, content, isBase64);
    if (result.cancelled) {
      return;
    }
    console.info(`File exported successfully: ${result.path || ''}`);
  } catch (err: any) {
    console.warn('Native save failed, falling back to browser write:', err);
    XLSX.writeFile(workbook, filename);
  }
}

