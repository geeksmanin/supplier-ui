import React from 'react';
import { OrganisationImportPage } from './OrganisationImportPage';

interface OrganisationImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  apiClient: any;
  showToast: (msg: string, type: 'success' | 'error' | 'info' | 'warning') => void;
  onImportComplete: () => void;
}

export const OrganisationImportDialog: React.FC<OrganisationImportDialogProps> = ({
  isOpen,
  onClose,
  apiClient,
  showToast,
  onImportComplete,
}) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: '#f8fafc',
      zIndex: 9999,
      overflowY: 'auto',
    }}>
      <OrganisationImportPage
        onClose={onClose}
        apiClient={apiClient}
        showToast={showToast}
        onImportComplete={onImportComplete}
      />
    </div>
  );
};

export default OrganisationImportDialog;
