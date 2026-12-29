import React, { useState, useEffect } from 'react';
import { apiClient, Button, ImportWizard, ImportHistoryPage } from '@geeksman/core-ui';
import { fetchMaxxSyncStatus } from '../hooks/usePurchaseOrderList';
import { FileSpreadsheet, History, X } from 'lucide-react';

export interface MaxxPOImportButtonProps {
  onImportComplete?: () => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
  showHistoryButton?: boolean;
}

export const MaxxPOImportButton: React.FC<MaxxPOImportButtonProps> = ({
  onImportComplete,
  style,
  className,
  buttonLabel = 'Maxx PO Import',
  showHistoryButton = true,
}) => {
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [isImportWizardOpen, setIsImportWizardOpen] = useState(false);
  const [isImportHistoryOpen, setIsImportHistoryOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const checkMaxxStatus = async () => {
      try {
        const res = await fetchMaxxSyncStatus();
        if (isMounted && res.data?.data?.enabled) {
          setIsMaxxEnabled(true);
        }
      } catch (err) {
        // Silently ignore if integrations service not configured
      }
    };
    checkMaxxStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <div
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          ...style,
        }}
      >
        {showHistoryButton && (
          <Button
            type="button"
            onClick={() => isMaxxEnabled && setIsImportHistoryOpen(true)}
            disabled={!isMaxxEnabled}
            variant="secondary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              whiteSpace: 'nowrap',
              fontSize: '0.85rem',
              fontWeight: 600,
              borderColor: '#cbd5e1',
              opacity: !isMaxxEnabled ? 0.65 : 1,
              cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
            }}
            title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'View Maxx PO Import History & Logs'}
          >
            <History size={15} /> History
          </Button>
        )}

        <Button
          type="button"
          onClick={() => isMaxxEnabled && setIsImportWizardOpen(true)}
          disabled={!isMaxxEnabled}
          variant="secondary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            whiteSpace: 'nowrap',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: !isMaxxEnabled ? '#94a3b8' : '#047857',
            borderColor: !isMaxxEnabled ? '#cbd5e1' : '#a7f3d0',
            backgroundColor: !isMaxxEnabled ? '#f1f5f9' : '#ecfdf5',
            opacity: !isMaxxEnabled ? 0.65 : 1,
            cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
          }}
          title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Import Purchase Orders from MaxxERP Excel File'}
        >
          <FileSpreadsheet size={15} color={!isMaxxEnabled ? '#94a3b8' : '#059669'} /> {buttonLabel}
        </Button>
      </div>

      <ImportWizard
        isOpen={isImportWizardOpen}
        onClose={() => setIsImportWizardOpen(false)}
        entityType="maxx_purchase_orders"
        directUpload={true}
        onImportComplete={() => {
          setIsImportWizardOpen(false);
          onImportComplete?.();
        }}
      />

      {isImportHistoryOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1100,
            padding: '1rem',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsImportHistoryOpen(false);
            }
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              width: '1000px',
              maxWidth: '96vw',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem 1.5rem',
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#0f172a' }}>
                  Purchase Order Import History
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  Audit logs and error reports for MaxxERP purchase order batch imports
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsImportHistoryOpen(false)}
                style={{
                  border: 'none',
                  background: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: '#64748b',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
              <ImportHistoryPage entityType="maxx_purchase_orders" hideHeader={true} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
