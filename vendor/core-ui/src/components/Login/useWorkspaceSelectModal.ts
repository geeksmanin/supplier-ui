import { useState, useEffect, useCallback } from 'react';
import { resolveTenantByCode, TenantMetadata } from '../../api/client';
import { useToast } from '../Toast/Toast';
import { useAppConfig } from '../../hooks/useAppConfig';

export const cleanWorkspaceCode = (raw: string): string => {
  let clean = raw.trim().toLowerCase();
  if (clean.startsWith('{') && clean.endsWith('}')) {
    try {
      const parsed = JSON.parse(clean);
      clean = parsed.tenant_code || parsed.workspace || parsed.code || clean;
    } catch {
      // use raw
    }
  }
  if (clean.includes('http://') || clean.includes('https://')) {
    try {
      const url = new URL(clean);
      const queryWs = url.searchParams.get('workspace') || url.searchParams.get('tenant') || url.searchParams.get('tenant_code');
      if (queryWs) {
        clean = queryWs;
      } else {
        const parts = url.hostname.split('.');
        if (parts.length > 2 && (url.hostname.includes('geeksman.') || url.hostname.includes('anyrdp.'))) {
          clean = parts[0];
        } else {
          clean = url.hostname;
        }
      }
    } catch {
      // use raw
    }
  }
  return clean.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
};

export function useWorkspaceSelectModal(
  isOpen: boolean,
  currentWorkspace: string,
  onSelectWorkspace: (workspaceCode: string, metadata?: TenantMetadata) => void,
  onClose: () => void
) {
  const { showToast } = useToast();
  const { storeTenantCode, isBusinessTenant: checkIsBusinessTenant } = useAppConfig();
  const isLocked = checkIsBusinessTenant(currentWorkspace);
  const [workspaceInput, setWorkspaceInput] = useState(isLocked ? '' : currentWorkspace);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [validating, setValidating] = useState(false);
  const [previewMetadata, setPreviewMetadata] = useState<TenantMetadata | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const checkWorkspace = useCallback(async (code: string) => {
    const cleaned = cleanWorkspaceCode(code);
    if (!cleaned) {
      setPreviewMetadata(null);
      setValidationError(null);
      return;
    }
    setValidating(true);
    setValidationError(null);
    try {
      const meta = await resolveTenantByCode(cleaned);
      setPreviewMetadata(meta);
    } catch {
      setPreviewMetadata({
        tenant_code: cleaned,
        workspace: cleaned,
        name: cleaned.toUpperCase(),
        is_active: true,
      });
    } finally {
      setValidating(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      const initial = checkIsBusinessTenant(currentWorkspace) ? '' : currentWorkspace;
      setWorkspaceInput(initial);
      setPreviewMetadata(null);
      setValidationError(null);
      if (initial.trim()) {
        checkWorkspace(initial.trim());
      }
    }
  }, [isOpen, currentWorkspace, checkIsBusinessTenant, checkWorkspace]);

  const handleApply = (codeToApply?: string) => {
    const targetCode = cleanWorkspaceCode(codeToApply || workspaceInput);
    if (!targetCode) {
      setValidationError('Please enter a valid workspace code or scan a QR code.');
      return;
    }
    try {
      storeTenantCode(targetCode, previewMetadata?.name);
      showToast(`Workspace switched to ${targetCode.toUpperCase()}`, 'success');
      onSelectWorkspace(targetCode, previewMetadata || undefined);
      onClose();
    } catch (err) {
      console.error('Failed to save workspace code:', err);
      setValidationError('Failed to persist workspace settings.');
    }
  };

  const handleScanSuccess = (scannedData: any) => {
    const rawCode = typeof scannedData === 'string' ? scannedData : scannedData?.code || scannedData?.sku || '';
    const cleaned = cleanWorkspaceCode(rawCode);
    if (cleaned) {
      setWorkspaceInput(cleaned);
      setIsScannerOpen(false);
      checkWorkspace(cleaned);
      handleApply(cleaned);
    } else {
      showToast('Could not recognize workspace from QR code', 'error');
    }
  };

  return {
    isLocked,
    workspaceInput,
    setWorkspaceInput,
    isScannerOpen,
    setIsScannerOpen,
    validating,
    previewMetadata,
    setPreviewMetadata,
    validationError,
    setValidationError,
    checkWorkspace,
    handleApply,
    handleScanSuccess,
  };
}
