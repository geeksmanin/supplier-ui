import React, { useState, useEffect, useRef } from 'react';
import { useToast, RefreshIcon, WrongIcon, UploadIcon, PhoneIcon, SpinnerIcon } from '@geeksman/core-ui';
import { useMaxxERP } from '../hooks/useMaxxERP';
import { maxxStyles } from './MaxxSyncButton.styles';
import { MaxxSyncFileTab } from './MaxxSyncFileTab';
import { MaxxSyncPhoneTab } from './MaxxSyncPhoneTab';

export interface MaxxSyncButtonProps {
  onSyncTriggered?: () => void;
  onOrgSynced?: (org: any) => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
  accountId?: number | string;
  target?: 'orders' | 'enquiries' | 'both';
}

interface ImportResult {
  total: number;
  created: number;
  updated: number;
  failed: number;
  errors?: string[];
}

export const MaxxSyncButton: React.FC<MaxxSyncButtonProps> = ({
  onSyncTriggered,
  onOrgSynced,
  style,
  className,
  buttonLabel,
  accountId,
  target = 'both',
}) => {
  const { showToast } = useToast();
  const {
    fetchSyncStatus,
    importMaxxOrganisations,
    searchMaxxByMobile,
    triggerMaxxSync,
    submitMaxxEnquiries,
  } = useMaxxERP();
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Tabs for Organisation mode: 'file' | 'phone'
  const [activeTab, setActiveTab] = useState<'file' | 'phone'>('file');

  // File import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Phone lookup state
  const [searchMobile, setSearchMobile] = useState('');
  const [phoneSyncing, setPhoneSyncing] = useState(false);
  const [phoneSyncError, setPhoneSyncError] = useState<string | null>(null);
  const [syncedOrg, setSyncedOrg] = useState<any | null>(null);

  // Account orders mode state
  const [isOrderSyncing, setIsOrderSyncing] = useState(false);
  const [forceSync, setForceSync] = useState(false);

  const isAccountMode = accountId !== undefined && accountId !== null && accountId !== '';
  const defaultLabel = isAccountMode
    ? (target === 'enquiries' ? 'Fetch Maxx Enquiries' : 'Sync Account Orders')
    : (target === 'enquiries' ? 'Fetch Maxx Enquiries' : 'Maxx Sync / Import');
  const labelToDisplay = buttonLabel || defaultLabel;

  useEffect(() => {
    const checkMaxxStatus = async () => {
      const data = await fetchSyncStatus();
      if (data?.enabled !== undefined) {
        setIsMaxxEnabled(Boolean(data.enabled));
      } else {
        setIsMaxxEnabled(false);
      }
    };
    checkMaxxStatus();

    // Check URL query parameters for direct open
    if (typeof window !== 'undefined' && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('openMaxxImport') === 'true') {
        setShowModal(true);
        setActiveTab('file');
      }
    }
  }, []);

  const handleOpenModal = () => {
    setPhoneSyncError(null);
    setSyncedOrg(null);
    setImportError(null);
    setShowModal(true);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const validExtensions = ['.gz', '.json', '.jsonl'];
    const lowerName = file.name.toLowerCase();
    const isValid = validExtensions.some(ext => lowerName.endsWith(ext));
    if (!isValid) {
      setImportError('Please select a valid JSON, JSONL, or Gzip (.gz) file.');
      return;
    }
    setSelectedFile(file);
    setImportError(null);
    setImportResult(null);
  };

  const handleUploadFile = async () => {
    if (!selectedFile) {
      setImportError('Please select a file to import.');
      return;
    }

    setIsUploading(true);
    setImportError(null);
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await importMaxxOrganisations(formData);
      const data = res?.data;
      const summary: ImportResult = {
        total: data?.total ?? 0,
        created: data?.created ?? 0,
        updated: data?.updated ?? 0,
        failed: data?.failed ?? 0,
        errors: data?.errors || [],
      };

      setImportResult(summary);
      showToast(`MaxxERP import completed: ${summary.created} created, ${summary.updated} updated`, 'success');

      if (onSyncTriggered) {
        onSyncTriggered();
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to import organisations from file.';
      setImportError(msg);
      showToast(msg, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSearchByMobile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanNumber = searchMobile.trim().replace(/\D/g, '');
    if (!cleanNumber || cleanNumber.length < 5) {
      setPhoneSyncError('Please enter a valid mobile number (e.g. 9991960959)');
      return;
    }

    setPhoneSyncing(true);
    setPhoneSyncError(null);
    setSyncedOrg(null);

    try {
      const data = await searchMaxxByMobile(cleanNumber);
      const org = data?.organisation || data;
      setSyncedOrg(org);
      showToast('Organisation synced successfully from MaxxERP!', 'success');

      if (onOrgSynced && org) {
        onOrgSynced(org);
      }

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 1200);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'No account found in MaxxERP with this mobile number.';
      setPhoneSyncError(msg);
    } finally {
      setPhoneSyncing(false);
    }
  };

  const handleConfirmAccountOrderSync = async () => {
    setIsOrderSyncing(true);
    try {
      const parsedAccountId = Number(accountId);
      const payload = {
        event: 'account_order',
        account_id: !isNaN(parsedAccountId) && parsedAccountId > 0 ? parsedAccountId : accountId,
        force: forceSync,
      };

      await triggerMaxxSync(payload);
      showToast('Sales order sync initiated for this account from MaxxERP', 'success');
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 2000);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to trigger MaxxERP order sync', 'error');
    } finally {
      setIsOrderSyncing(false);
    }
  };

  const handleConfirmAccountEnquirySync = async () => {
    setIsOrderSyncing(true);
    try {
      const parsedAccountId = Number(accountId);
      const payload = {
        event: 'SYNC_ACCOUNT_ENQUIRIES',
        account_id: !isNaN(parsedAccountId) && parsedAccountId > 0 ? parsedAccountId : accountId,
        force: forceSync,
      };

      await submitMaxxEnquiries(payload);
      showToast('Enquiries sync initiated for this account from MaxxERP', 'success');
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 2000);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to trigger MaxxERP enquiry sync', 'error');
    } finally {
      setIsOrderSyncing(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={isMaxxEnabled ? handleOpenModal : undefined}
        disabled={!isMaxxEnabled}
        style={maxxStyles.triggerBtn(isMaxxEnabled, style)}
        onMouseEnter={(e) => {
          if (isMaxxEnabled) {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 3px 8px rgba(79, 70, 229, 0.35)';
          }
        }}
        onMouseLeave={(e) => {
          if (isMaxxEnabled) {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(79, 70, 229, 0.25)';
          }
        }}
        title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Import or Sync organisations from MaxxERP'}
      >
        {isOrderSyncing ? (
          <SpinnerIcon size={14} />
        ) : isAccountMode ? (
          <RefreshIcon size={14} strokeWidth={2.3} />
        ) : (
          <UploadIcon size={14} strokeWidth={2.3} />
        )}
        <span>{labelToDisplay}</span>
      </button>

      {/* Modal */}
      {showModal && (
        <>
          <div
            style={maxxStyles.backdrop}
            onClick={() => {
              if (!isUploading && !phoneSyncing) {
                setShowModal(false);
              }
            }}
          />
          <div style={maxxStyles.modalDialog(isAccountMode)}>
            {/* Header */}
            <div style={maxxStyles.modalHeader}>
              <div style={maxxStyles.headerTitleGroup}>
                <div style={maxxStyles.headerIcon}>
                  {isAccountMode ? <RefreshIcon size={20} strokeWidth={2.3} /> : <UploadIcon size={20} strokeWidth={2.3} />}
                </div>
                <div>
                  <h3 style={maxxStyles.title}>
                    {isAccountMode ? 'Sync Account Sales Orders' : 'MaxxERP Organisations Integration'}
                  </h3>
                  <p style={maxxStyles.subtitle}>
                    {isAccountMode
                      ? 'Synchronize sales orders and vouchers for this account from MaxxERP'
                      : 'Import accounts in bulk via archive file or sync individually by phone'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={isUploading || phoneSyncing}
                style={maxxStyles.closeBtn(isUploading || phoneSyncing)}
              >
                <WrongIcon size={20} />
              </button>
            </div>

            {/* Account Orders Mode Content */}
            {isAccountMode ? (
              <div style={maxxStyles.accountModeContainer}>
                <div
                  onClick={() => setForceSync(!forceSync)}
                  style={maxxStyles.forceSyncCard(forceSync)}
                >
                  <input
                    type="checkbox"
                    checked={forceSync}
                    onChange={(e) => setForceSync(e.target.checked)}
                    style={maxxStyles.checkbox}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={maxxStyles.forceSyncTitle(forceSync)}>
                      Force Sync (Ignore Cache)
                    </span>
                    <span style={maxxStyles.forceSyncDesc}>
                      Re-fetches and synchronizes all orders for account #{String(accountId)} from MaxxERP.
                    </span>
                  </div>
                </div>

                <div style={maxxStyles.footerRow}>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={maxxStyles.cancelBtn()}
                  >
                    Cancel
                  </button>
                  {target !== 'orders' && (
                    <button
                      type="button"
                      onClick={handleConfirmAccountEnquirySync}
                      disabled={isOrderSyncing}
                      style={maxxStyles.enquirySyncBtn(isOrderSyncing)}
                    >
                      {isOrderSyncing ? <SpinnerIcon size={14} /> : 'Fetch Maxx Enquiries'}
                    </button>
                  )}
                  {target !== 'enquiries' && (
                    <button
                      type="button"
                      onClick={handleConfirmAccountOrderSync}
                      disabled={isOrderSyncing}
                      style={maxxStyles.orderSyncBtn(isOrderSyncing)}
                    >
                      {isOrderSyncing ? <SpinnerIcon size={14} /> : 'Fetch Maxx Orders'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Organisation Mode Content (Tabs: File Import / Phone Search) */
              <div style={maxxStyles.orgModeContainer}>
                <div style={maxxStyles.tabNav}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('file');
                      setPhoneSyncError(null);
                      setSyncedOrg(null);
                    }}
                    style={maxxStyles.tabBtn(activeTab === 'file')}
                  >
                    <UploadIcon size={15} strokeWidth={2.2} />
                    <span>Import Accounts File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('phone');
                      setImportError(null);
                      setImportResult(null);
                    }}
                    style={maxxStyles.tabBtn(activeTab === 'phone')}
                  >
                    <PhoneIcon size={15} strokeWidth={2.2} />
                    <span>Phone Lookup</span>
                  </button>
                </div>

                {activeTab === 'file' && (
                  <MaxxSyncFileTab
                    fileInputRef={fileInputRef}
                    selectedFile={selectedFile}
                    setSelectedFile={setSelectedFile}
                    isDragging={isDragging}
                    setIsDragging={setIsDragging}
                    isUploading={isUploading}
                    importResult={importResult}
                    setImportResult={setImportResult}
                    importError={importError}
                    handleFileSelect={handleFileSelect}
                    handleUploadFile={handleUploadFile}
                    formatFileSize={formatFileSize}
                    onClose={() => setShowModal(false)}
                  />
                )}

                {activeTab === 'phone' && (
                  <MaxxSyncPhoneTab
                    searchMobile={searchMobile}
                    setSearchMobile={setSearchMobile}
                    phoneSyncing={phoneSyncing}
                    phoneSyncError={phoneSyncError}
                    syncedOrg={syncedOrg}
                    handleSearchByMobile={handleSearchByMobile}
                    onClose={() => {
                      setShowModal(false);
                      setSyncedOrg(null);
                      setPhoneSyncError(null);
                    }}
                  />
                )}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
};
