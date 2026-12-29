import React from 'react';
import { TenantMetadata } from '../../api/client';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useWorkspaceSelectModal } from './useWorkspaceSelectModal';
import { WorkspaceSelectModalDesktop } from './WorkspaceSelectModal.desktop';
import { WorkspaceSelectModalMobile } from './WorkspaceSelectModal.mobile';

export interface WorkspaceSelectModalViewProps {
  onClose: () => void;
  isLocked: boolean;
  workspaceInput: string;
  setWorkspaceInput: (v: string) => void;
  isScannerOpen: boolean;
  setIsScannerOpen: (v: boolean) => void;
  validating: boolean;
  previewMetadata: TenantMetadata | null;
  setPreviewMetadata: (m: TenantMetadata | null) => void;
  validationError: string | null;
  setValidationError: (e: string | null) => void;
  checkWorkspace: (code: string) => void;
  handleApply: (code?: string) => void;
  handleScanSuccess: (data: any) => void;
}

export interface WorkspaceSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentWorkspace?: string;
  onSelectWorkspace: (workspaceCode: string, metadata?: TenantMetadata) => void;
}

export const WorkspaceSelectModal: React.FC<WorkspaceSelectModalProps> = ({
  isOpen,
  onClose,
  currentWorkspace = '',
  onSelectWorkspace,
}) => {
  const isMobile = useIsMobile();
  const state = useWorkspaceSelectModal(isOpen, currentWorkspace, onSelectWorkspace, onClose);

  if (!isOpen) return null;

  return isMobile ? (
    <WorkspaceSelectModalMobile onClose={onClose} {...state} />
  ) : (
    <WorkspaceSelectModalDesktop onClose={onClose} {...state} />
  );
};
