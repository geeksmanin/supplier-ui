import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useMaxxERP } from '../hooks/useMaxxERP';
import { maxxStyles } from './MaxxSyncButton.styles';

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
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isAccountMode ? (
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
          ) : (
            <>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </>
          )}
        </svg>
        <span>{isOrderSyncing ? 'Syncing...' : labelToDisplay}</span>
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
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    {isAccountMode ? (
                      <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                    ) : (
                      <>
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </>
                    )}
                  </svg>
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
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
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
                      {isOrderSyncing ? 'Syncing...' : 'Fetch Maxx Enquiries'}
                    </button>
                  )}
                  {target !== 'enquiries' && (
                    <button
                      type="button"
                      onClick={handleConfirmAccountOrderSync}
                      disabled={isOrderSyncing}
                      style={maxxStyles.orderSyncBtn(isOrderSyncing)}
                    >
                      {isOrderSyncing ? 'Syncing...' : 'Fetch Maxx Orders'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Organisation Mode Content (Tabs: File Import / Phone Search) */
              <div style={maxxStyles.orgModeContainer}>
                {/* Mode Switcher Tabs */}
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
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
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
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    <span>Phone Lookup</span>
                  </button>
                </div>

                {/* TAB 1: FILE IMPORT */}
                {activeTab === 'file' && (
                  <div style={maxxStyles.fileTabBody}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".gz,.jsonl,.json,.jsonl.gz,.json.gz"
                      style={{ display: 'none' }}
                      onChange={(e) => handleFileSelect(e.target.files)}
                    />

                    {/* Drag & Drop Area */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        handleFileSelect(e.dataTransfer.files);
                      }}
                      onClick={() => {
                        if (!isUploading) {
                          fileInputRef.current?.click();
                        }
                      }}
                      style={maxxStyles.dropArea(isDragging, isUploading)}
                    >
                      <div style={maxxStyles.dropIconCircle}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                      </div>
                      <div>
                        <div style={maxxStyles.dropTitle}>
                          {selectedFile ? 'Change Selected File' : 'Click to browse or drag & drop file here'}
                        </div>
                        <div style={maxxStyles.dropSubtitle}>
                          Supports <strong>.jsonl.gz</strong>, <strong>.json.gz</strong>, <strong>.jsonl</strong>, <strong>.json</strong>
                        </div>
                      </div>
                    </div>

                    {/* Selected File Card */}
                    {selectedFile && (
                      <div style={maxxStyles.selectedFileRow}>
                        <div style={maxxStyles.selectedFileLeft}>
                          <span style={{ fontSize: '1.25rem' }}>📦</span>
                          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <span style={maxxStyles.selectedFileName}>
                              {selectedFile.name}
                            </span>
                            <span style={maxxStyles.selectedFileSize}>
                              {formatFileSize(selectedFile.size)}
                            </span>
                          </div>
                        </div>
                        {!isUploading && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedFile(null);
                              setImportResult(null);
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            style={maxxStyles.removeFileBtn}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    )}

                    {/* Parity Info Note */}
                    <div style={maxxStyles.infoBanner}>
                      <span style={{ fontSize: '0.9rem' }}>💡</span>
                      <span>
                        <strong>Code Parity:</strong> Organisation Code is strictly assigned as <strong>MaxxAccountID</strong> to ensure seamless continuity across direct syncs, UI edits, and integrations.
                      </span>
                    </div>

                    {/* Loading indicator */}
                    {isUploading && (
                      <div style={maxxStyles.uploadingBanner}>
                        <div style={maxxStyles.uploadSpinner} />
                        <style>{`
                          @keyframes spin {
                            to { transform: rotate(360deg); }
                          }
                        `}</style>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                            Processing and importing MaxxERP accounts...
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            Decompressing and saving organisations, addresses, and contacts.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Import Results Summary */}
                    {importResult && (
                      <div style={maxxStyles.resultsContainer}>
                        <div style={maxxStyles.resultsHeader}>
                          <span style={maxxStyles.resultsTitle}>
                            ✓ Import Complete
                          </span>
                          <span style={maxxStyles.resultsCount}>
                            Processed {importResult.total} records
                          </span>
                        </div>

                        <div style={maxxStyles.statsGrid}>
                          <div style={maxxStyles.statCardTotal}>
                            <div style={maxxStyles.statLabel}>TOTAL</div>
                            <div style={maxxStyles.statValue}>{importResult.total}</div>
                          </div>
                          <div style={maxxStyles.statCardCreated}>
                            <div style={maxxStyles.statLabelCreated}>CREATED</div>
                            <div style={maxxStyles.statValueCreated}>{importResult.created}</div>
                          </div>
                          <div style={maxxStyles.statCardUpdated}>
                            <div style={maxxStyles.statLabelUpdated}>UPDATED</div>
                            <div style={maxxStyles.statValueUpdated}>{importResult.updated}</div>
                          </div>
                          <div style={maxxStyles.statCardFailed(importResult.failed > 0)}>
                            <div style={maxxStyles.statLabelFailed(importResult.failed > 0)}>FAILED</div>
                            <div style={maxxStyles.statValueFailed(importResult.failed > 0)}>{importResult.failed}</div>
                          </div>
                        </div>

                        {importResult.errors && importResult.errors.length > 0 && (
                          <div style={maxxStyles.errorsBox}>
                            <div style={{ fontWeight: 600, marginBottom: '2px' }}>Error Details:</div>
                            {importResult.errors.map((err, idx) => (
                              <div key={idx}>• {err}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Import Error */}
                    {importError && (
                      <div style={maxxStyles.errorAlert}>
                        ⚠️ {importError}
                      </div>
                    )}

                    {/* Action buttons */}
                    <div style={maxxStyles.footerRow}>
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        disabled={isUploading}
                        style={maxxStyles.cancelBtn(isUploading)}
                      >
                        {importResult ? 'Close' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={handleUploadFile}
                        disabled={!selectedFile || isUploading}
                        style={maxxStyles.startUploadBtn(!selectedFile || isUploading)}
                      >
                        {isUploading ? 'Importing...' : 'Start Import'}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: PHONE LOOKUP */}
                {activeTab === 'phone' && (
                  <div
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (!phoneSyncing && searchMobile.trim()) {
                          handleSearchByMobile();
                        }
                      }
                    }}
                    style={maxxStyles.phoneTabBody}
                  >
                    <div style={maxxStyles.phoneInputWrapper}>
                      <label style={maxxStyles.phoneLabel}>
                        Customer / Vendor Mobile Number
                      </label>
                      <div style={maxxStyles.phoneRow}>
                        <input
                          type="tel"
                          value={searchMobile}
                          onChange={(e) => setSearchMobile(e.target.value)}
                          placeholder="e.g. 9991960959"
                          autoFocus
                          disabled={phoneSyncing}
                          style={maxxStyles.phoneInput}
                        />
                        <button
                          type="button"
                          onClick={() => handleSearchByMobile()}
                          disabled={phoneSyncing || !searchMobile.trim()}
                          style={maxxStyles.searchBtn(phoneSyncing || !searchMobile.trim())}
                        >
                          {phoneSyncing ? 'Searching...' : 'Search & Sync'}
                        </button>
                      </div>
                      <span style={maxxStyles.phoneHint}>
                        Fetches account details, addresses, and contacts directly from MaxxERP and creates/syncs into GeeksmanOS.
                      </span>
                    </div>

                    {phoneSyncError && (
                      <div style={maxxStyles.errorAlert}>
                        ⚠️ {phoneSyncError}
                      </div>
                    )}

                    {syncedOrg && (
                      <div style={maxxStyles.syncedOrgBanner}>
                        <div style={{ fontWeight: 700 }}>
                          ✓ Successfully Synced Organisation:
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>
                          {syncedOrg.name} ({syncedOrg.code || 'Synced'})
                        </div>
                      </div>
                    )}

                    <div style={maxxStyles.footerRow}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowModal(false);
                          setSyncedOrg(null);
                          setPhoneSyncError(null);
                        }}
                        style={maxxStyles.closePhoneBtn}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
};
