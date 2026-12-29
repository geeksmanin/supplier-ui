import React, { useRef, useEffect } from 'react';
import { Button } from '@geeksman/core-ui';
import { X, Sparkles, Check, AlertCircle, Loader2 } from 'lucide-react';
import type { MasterItem } from './PicklistManager.types';
interface PicklistEditorProps {
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: MasterItem | null;
  selectedTypeLabel: string;
  singularLabel: string;
  isViewOnly: boolean;
  isIndustry: boolean;
  isOwnerSpecific: boolean;
  formData: any;
  setFormData: (data: any) => void;
  handleSubmit: (e: React.FormEvent) => void;
  codeExists?: boolean;
  isValidatingCode?: boolean;
  hasValidatedCode?: boolean;
}
export const PicklistEditor: React.FC<PicklistEditorProps> = ({
  showModal,
  setShowModal,
  selectedItem,
  selectedTypeLabel,
  singularLabel,
  isViewOnly,
  isIndustry,
  isOwnerSpecific,
  formData,
  setFormData,
  handleSubmit,
  codeExists,
  isValidatingCode,
  hasValidatedCode,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (showModal && !isViewOnly) {
      setTimeout(() => {
        nameInputRef.current?.focus();
        nameInputRef.current?.select();
      }, 50);
    }
  }, [showModal, isViewOnly]);
  if (!showModal) return null;
  return (
    <>
      {showModal && (
        <div
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setShowModal(false);
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '1rem',
            animation: 'quick-master-fade-in 0.15s ease',
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(226, 232, 240, 0.8)',
              width: '100%',
              maxWidth: '480px',
              overflow: 'hidden',
              animation: 'quick-master-scale-up 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: '1.15rem 1.35rem',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: '#eff6ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#2563eb',
                  }}
                >
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                    {isViewOnly
                      ? `View ${singularLabel}`
                      : selectedItem
                      ? `Edit ${singularLabel}`
                      : `New ${singularLabel}`}
                  </h3>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>
                    {isViewOnly ? `Details for ${selectedType.label}` : `Master configuration option`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                type="button"
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#94a3af',
                  padding: '0.35rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f5f9';
                  e.currentTarget.style.color = '#334155';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#94a3af';
                }}
              >
                <X size={17} />
              </button>
            </div>
            {/* Form Body */}
            <form onSubmit={handleSubmit}>
              <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* 1. Name Field (Primary, auto-focused) */}
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#334155',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={isViewOnly}
                    placeholder={`e.g. ${singularLabel} name`}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #e2e8f0',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#0f172a',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>
                {/* 2. Description Field (Optional) */}
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#334155',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Description <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isViewOnly}
                    placeholder="Brief description or purpose..."
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #e2e8f0',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#0f172a',
                      resize: 'none',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>
                {/* 3. Owner Entity (if applicable) */}
                {isOwnerSpecific && (
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        color: '#334155',
                        marginBottom: '0.35rem',
                      }}
                    >
                      Owner Entity
                    </label>
                    <Select
                      value={formData.owner_entity || ''}
                      onChange={(val) => setFormData({ ...formData, owner_entity: val as string })}
                      options={[
                        { value: '', label: 'Global / None' },
                        { value: 'ORGANISATION', label: 'Organisation' },
                        { value: 'CONTACT', label: 'Contact' },
                      ]}
                      placeholder="Select Owner Entity"
                      disabled={isViewOnly}
                    />
                  </div>
                )}
                {/* 4. Status */}
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: '#334155',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Status
                  </label>
                  <Select
                    value={formData.status}
                    onChange={(val) => setFormData({ ...formData, status: val as string })}
                    options={[
                      { value: 'ACTIVE', label: 'Active' },
                      { value: 'INACTIVE', label: 'Inactive' },
                    ]}
                    placeholder="Select Status"
                    disabled={isViewOnly}
                  />
                </div>
                {/* 5. Code Field (Placed last with Auto-generate code checkbox) */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155' }}>
                      Code {!formData.auto_generate_code && <span style={{ color: '#ef4444' }}>*</span>}
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      {!formData.auto_generate_code && isValidatingCode && (
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: '#64748b',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                          }}
                        >
                          <Loader2 size={11} className="spin" /> Checking...
                        </span>
                      )}
                      {!formData.auto_generate_code && hasValidatedCode && !isValidatingCode && (
                        codeExists ? (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: '#ef4444',
                              fontWeight: 600,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                            }}
                          >
                            <AlertCircle size={11} /> Code in use
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: '#16a34a',
                              fontWeight: 600,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                            }}
                          >
                            <Check size={11} /> Available
                          </span>
                        )
                      )}
                      {!selectedItem && !isViewOnly && (
                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontSize: '0.72rem',
                            color: '#475569',
                            cursor: 'pointer',
                            userSelect: 'none',
                            fontWeight: 500,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(formData.auto_generate_code)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setFormData({
                                ...formData,
                                auto_generate_code: checked,
                                code: checked ? '' : (formData.code || ''),
                              });
                            }}
                            style={{ cursor: 'pointer', accentColor: '#2563eb' }}
                          />
                          <span>Auto-generate code</span>
                        </label>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    disabled={isViewOnly || Boolean(formData.auto_generate_code)}
                    value={formData.auto_generate_code ? '' : formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder={
                      formData.auto_generate_code
                        ? 'Auto-generated by system on save'
                        : 'e.g. CODE_NAME'
                    }
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      border: !formData.auto_generate_code && codeExists
                        ? '1.5px solid #ef4444'
                        : '1.5px solid #e2e8f0',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: formData.auto_generate_code ? '#94a3b8' : '#0f172a',
                      backgroundColor: formData.auto_generate_code ? '#f8fafc' : '#ffffff',
                      fontFamily: 'monospace',
                      cursor: (isViewOnly || formData.auto_generate_code) ? 'not-allowed' : 'text',
                      transition: 'border-color 0.15s ease',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = !formData.auto_generate_code && codeExists ? '#ef4444' : '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = !formData.auto_generate_code && codeExists ? '#ef4444' : '#e2e8f0')}
                  />
                </div>
              </div>
              {/* Footer */}
              <div
                style={{
                  padding: '0.85rem 1.35rem',
                  backgroundColor: '#f8fafc',
                  borderTop: '1px solid #f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: '#94a3b8' }}>
                  <span style={{ border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.1rem 0.35rem', backgroundColor: '#ffffff', fontFamily: 'monospace' }}>Esc</span>
                  <span>Cancel</span>
                  <span>•</span>
                  <span style={{ border: '1px solid #e2e8f0', borderRadius: '4px', padding: '0.1rem 0.35rem', backgroundColor: '#ffffff', fontFamily: 'monospace' }}>↵ Enter</span>
                  <span>Save</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Button variant="danger" onClick={() => setShowModal(false)} type="button">
                    {isViewOnly ? 'Close' : 'Cancel'}
                  </Button>
                  {!isViewOnly && (
                    <Button
                      variant="primary"
                      type="submit"
                      disabled={!formData.name?.trim() || (!formData.auto_generate_code && (codeExists || !formData.code?.trim()))}
                    >
                      Save
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
    </>
  );
};
