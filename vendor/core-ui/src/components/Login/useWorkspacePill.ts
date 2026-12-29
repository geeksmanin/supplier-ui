import { useState, useEffect, useRef } from 'react';
import { resolveTenantByCode, TenantMetadata } from '../../api/client';
import { useAppConfig } from '../../hooks/useAppConfig';
import { getAppConfig, storeTenantCode, isBusinessTenant, NON_TENANT_SUBDOMAINS } from '../../config';

export const LAST_USED_WORKSPACE_KEY = 'last_used_workspace';
export const LAST_USED_WORKSPACE_NAME_KEY = 'last_used_workspace_name';

export function cleanWorkspaceCode(raw: string): string {
  let clean = raw.trim().toLowerCase();
  if (clean.startsWith('{') && clean.endsWith('}')) {
    try {
      const parsed = JSON.parse(clean);
      clean = parsed.tenant_code || parsed.workspace || parsed.code || clean;
    } catch {
      // keep raw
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
          clean = !NON_TENANT_SUBDOMAINS.has(parts[0].toLowerCase()) ? parts[0] : '';
        } else {
          clean = url.hostname;
        }
      }
    } catch {
      // keep raw
    }
  }
  return clean.replace(/[^a-z0-9_-]/gi, '').toLowerCase();
}

export function getLastUsedWorkspace(): { code: string; name: string } | null {
  const cfg = getAppConfig();
  if (!isBusinessTenant(cfg.lastUsedWorkspace)) {
    return {
      code: cfg.lastUsedWorkspace,
      name: cfg.lastUsedWorkspaceName || cfg.lastUsedWorkspace.toUpperCase(),
    };
  }
  return null;
}

export function setLastUsedWorkspace(code: string, name?: string): void {
  const clean = cleanWorkspaceCode(code);
  if (!isBusinessTenant(clean)) {
    storeTenantCode(clean, name);
  }
}

export function getWorkspacePillVariantStyles(variant: 'light' | 'dark' | 'glass', isBusinessPlaceholder: boolean) {
  switch (variant) {
    case 'dark':
      return {
        container: { backgroundColor: 'rgba(255, 255, 255, 0.12)', border: '1px solid rgba(255, 255, 255, 0.25)', color: '#ffffff' },
        label: { color: 'rgba(255, 255, 255, 0.75)' },
        btn: { backgroundColor: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', border: '1px solid rgba(255, 255, 255, 0.35)' },
        inputBg: 'rgba(0, 0, 0, 0.25)',
        inputColor: '#ffffff',
        inputBorder: 'rgba(255, 255, 255, 0.4)',
      };
    case 'glass':
      return {
        container: { backgroundColor: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(8px)', border: '1px solid rgba(226, 232, 240, 0.8)', color: '#0f172a' },
        label: { color: '#64748b' },
        btn: { backgroundColor: '#ffffff', color: '#2563eb', border: '1px solid #cbd5e1' },
        inputBg: '#ffffff',
        inputColor: '#0f172a',
        inputBorder: '#cbd5e1',
      };
    default:
      return {
        container: {
          backgroundColor: isBusinessPlaceholder ? '#fef3c7' : '#f1f5f9',
          border: `1px solid ${isBusinessPlaceholder ? '#fcd34d' : '#e2e8f0'}`,
          color: isBusinessPlaceholder ? '#92400e' : '#1e293b',
        },
        label: { color: isBusinessPlaceholder ? '#b45309' : '#64748b' },
        btn: { backgroundColor: '#ffffff', color: '#2563eb', border: '1px solid #cbd5e1' },
        inputBg: '#ffffff',
        inputColor: '#0f172a',
        inputBorder: '#cbd5e1',
      };
  }
}

export function useWorkspacePill({
  workspaceCode,
  workspaceName,
  onChangeClick,
  onWorkspaceChange,
  variant = 'light',
  inline = true,
  enforceSelectionOnBusiness = true,
}: {
  workspaceCode: string;
  workspaceName?: string;
  onChangeClick?: () => void;
  onWorkspaceChange?: (newCode: string, metadata?: TenantMetadata) => void;
  variant?: 'light' | 'dark' | 'glass';
  inline?: boolean;
  enforceSelectionOnBusiness?: boolean;
}) {
  const { lastUsedWorkspace, lastUsedWorkspaceName, storeTenantCode: configStoreTenantCode, isBusinessTenant: checkIsBusinessTenant } = useAppConfig();

  const isBusinessPlaceholder = checkIsBusinessTenant(workspaceCode);
  const lastUsed = lastUsedWorkspace && !checkIsBusinessTenant(lastUsedWorkspace)
    ? { code: lastUsedWorkspace, name: lastUsedWorkspaceName || lastUsedWorkspace.toUpperCase() }
    : null;

  useEffect(() => {
    if (isBusinessPlaceholder && lastUsed?.code && onWorkspaceChange) {
      onWorkspaceChange(lastUsed.code, {
        tenant_code: lastUsed.code,
        workspace: lastUsed.code,
        name: lastUsed.name,
        is_active: true,
      });
    }
  }, [isBusinessPlaceholder, lastUsed?.code]);

  const shouldEnforceEdit = isBusinessPlaceholder && !lastUsed?.code && enforceSelectionOnBusiness;
  const [isEditing, setIsEditing] = useState(shouldEnforceEdit);
  const [inputValue, setInputValue] = useState(isBusinessPlaceholder ? (lastUsed?.code || '') : workspaceCode);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const displayName = isBusinessPlaceholder
    ? (lastUsed ? lastUsed.name.toUpperCase() : 'Choose Workspace')
    : (workspaceName || workspaceCode).toUpperCase();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (shouldEnforceEdit && !isEditing) setIsEditing(true);
  }, [shouldEnforceEdit]);

  useEffect(() => {
    if (!isEditing) setInputValue(isBusinessPlaceholder ? (lastUsed?.code || '') : workspaceCode);
  }, [workspaceCode, isEditing, isBusinessPlaceholder, lastUsed?.code]);

  useEffect(() => {
    if (!isScannerOpen) stopCamera();
    return () => stopCamera();
  }, [isScannerOpen]);

  const applyWorkspace = async (targetCode: string) => {
    const cleaned = cleanWorkspaceCode(targetCode);
    if (!cleaned) {
      setErrorMessage('Please enter a valid workspace code');
      return;
    }
    try {
      let meta: TenantMetadata | null = null;
      try {
        meta = await resolveTenantByCode(cleaned);
      } catch {
        meta = { tenant_code: cleaned, workspace: cleaned, name: cleaned.toUpperCase(), is_active: true };
      }
      configStoreTenantCode(cleaned, meta?.name || cleaned.toUpperCase());
      setIsEditing(false);
      setIsScannerOpen(false);
      setErrorMessage(null);
      if (onWorkspaceChange) onWorkspaceChange(cleaned, meta || undefined);
      else if (onChangeClick) onChangeClick();
    } catch {
      setErrorMessage('Failed to save workspace');
    }
  };

  const scanVideoFrames = () => {
    if ('BarcodeDetector' in window) {
      const detector = new (window as any).BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13', 'data_matrix'] });
      const checkFrame = async () => {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes?.length > 0 && barcodes[0].rawValue) {
              const clean = cleanWorkspaceCode(barcodes[0].rawValue);
              if (clean) {
                stopCamera();
                setIsScannerOpen(false);
                applyWorkspace(clean);
                return;
              }
            }
          } catch {
            // ignore frame detection errors
          }
        }
        animFrameRef.current = requestAnimationFrame(checkFrame);
      };
      animFrameRef.current = requestAnimationFrame(checkFrame);
    }
  };

  const startCamera = async () => {
    try {
      setIsScannerOpen(true);
      setErrorMessage(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
      streamRef.current = stream;
      setTimeout(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch (e) {
            console.warn('Video play interrupted:', e);
          }
        }
      }, 50);
      scanVideoFrames();
    } catch (err) {
      console.error('Camera access failed:', err);
      setErrorMessage('Camera unavailable. Type workspace slug manually.');
    }
  };

  const handleStartEdit = () => {
    if (inline) {
      setIsEditing(true);
      setInputValue(isBusinessPlaceholder ? '' : workspaceCode);
      setErrorMessage(null);
    } else if (onChangeClick) {
      onChangeClick();
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setIsScannerOpen(false);
    stopCamera();
    setErrorMessage(null);
    setInputValue(isBusinessPlaceholder ? '' : workspaceCode);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyWorkspace(inputValue);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  return {
    isEditing,
    inputValue,
    setInputValue,
    isScannerOpen,
    setIsScannerOpen,
    errorMessage,
    displayName,
    videoRef,
    vStyles: getWorkspacePillVariantStyles(variant, isBusinessPlaceholder),
    stopCamera,
    startCamera,
    applyWorkspace,
    handleStartEdit,
    handleCancelEdit,
    handleKeyDown,
  };
}
