import React from 'react';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useDocumentSeriesManager } from '../../hooks/useDocumentSeriesManager';
import type { DocumentType, SeriesDomain } from '../../services/documentSeriesService';
import { DocumentSeriesManagerDesktop } from './DocumentSeriesManager.desktop';
import { DocumentSeriesManagerMobile } from './DocumentSeriesManager.mobile';

export interface DocumentSeriesManagerProps {
  domain?: SeriesDomain;
  initialDocumentType?: DocumentType;
}

export const DocumentSeriesManager: React.FC<DocumentSeriesManagerProps> = ({
  domain,
  initialDocumentType,
}) => {
  const isMobile = useIsMobile();
  const mgr = useDocumentSeriesManager({ domain, initialDocumentType });

  const viewProps = {
    documentTypes: mgr.documentTypes,
    docTypeLabels: mgr.docTypeLabels,
    selectedDocType: mgr.selectedDocType,
    onDocTypeChange: mgr.setSelectedDocType,
    branchFilter: mgr.branchFilter,
    onBranchFilterChange: mgr.setBranchFilter,
    branchOptions: mgr.branchOptions,
    searchTerm: mgr.searchTerm,
    onSearchChange: mgr.setSearchTerm,
    seriesList: mgr.seriesList,
    loading: mgr.loading,
    saving: mgr.saving,
    isModalOpen: mgr.isModalOpen,
    editingSeries: mgr.editingSeries,
    formState: mgr.formState,
    formPreview: mgr.formPreview,
    onOpenCreate: () => mgr.openCreateModal(),
    onOpenEdit: mgr.openEditModal,
    onCloseModal: mgr.closeModal,
    onUpdateField: mgr.updateFormField,
    onSave: mgr.handleSave,
    onSetDefault: mgr.handleSetDefault,
    deleteTarget: mgr.deleteTarget,
    onRequestDelete: mgr.setDeleteTarget,
    onConfirmDelete: mgr.confirmDelete,
    onRefresh: mgr.refresh,
  };

  return isMobile ? (
    <DocumentSeriesManagerMobile {...viewProps} />
  ) : (
    <DocumentSeriesManagerDesktop {...viewProps} />
  );
};
