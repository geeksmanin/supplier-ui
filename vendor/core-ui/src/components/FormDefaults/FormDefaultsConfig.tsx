import React from 'react';
import { Button } from '../Button';
import { Select } from '../Select';
import { QuickMasterModal } from '../QuickMasterModal';
import { SlidersIcon, RefreshIcon, CheckCircleIcon } from '../../icons';

import { FormDefaultFieldDefinition, FormDefaultsConfigProps } from './FormDefaultsConfig.types';
import { useFormDefaultsConfig } from './useFormDefaultsConfig';
export type { FormDefaultFieldDefinition, FormDefaultsConfigProps } from './FormDefaultsConfig.types';

export const FormDefaultsConfig: React.FC<FormDefaultsConfigProps> = ({
  formKey,
  title = 'Form Default Values',
  description = 'Configure default values automatically pre-selected when creating new records.',
  fields,
  onSaveSuccess,
}) => {
  const {
    formValues,
    setFormValues,
    fieldOptions,
    loading,
    saving,
    isDirty,
    setIsDirty,
    activeModal,
    setActiveModal,
    loadOptionsForField,
    loadAllData,
    handleSave,
  } = useFormDefaultsConfig(formKey, fields, onSaveSuccess);

  return (
    <div style={{ width: '100%', boxSizing: 'border-box' }}>
      {/* Continuous Settings Card */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
          overflow: 'visible',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            padding: '1.25rem 1.75rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#ffffff',
            borderTopLeftRadius: '12px',
            borderTopRightRadius: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: '#eff6ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563eb',
              }}
            >
              <SlidersIcon size={18} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                  {title}
                </h3>
                {isDirty ? (
                  <span
                    style={{
                      backgroundColor: '#fef3c7',
                      color: '#b45309',
                      border: '1px solid #fde68a',
                      borderRadius: '9999px',
                      padding: '0.15rem 0.55rem',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: '#d97706',
                      }}
                    />
                    Not Saved
                  </span>
                ) : (
                  <span
                    style={{
                      backgroundColor: '#ecfdf5',
                      color: '#047857',
                      border: '1px solid #a7f3d0',
                      borderRadius: '9999px',
                      padding: '0.15rem 0.55rem',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                    }}
                  >
                    <CheckCircleIcon size={12} />
                    Saved
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                {description}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Button
              variant="primary"
              onClick={loadAllData}
              disabled={loading || saving}
              style={{ fontSize: '0.825rem', padding: '0.4rem 0.75rem' }}
              title="Refresh form defaults and picklists"
            >
              <RefreshIcon size={14} style={{ marginRight: '0.35rem' }} />
              Refresh
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={loading || saving || !isDirty}
              style={{
                fontSize: '0.825rem',
                padding: '0.4rem 0.9rem',
                fontWeight: 600,
                backgroundColor: isDirty ? '#2563eb' : undefined,
                boxShadow: isDirty ? '0 2px 8px rgba(37, 99, 235, 0.25)' : 'none',
              }}
            >
              {saving ? 'Saving...' : 'Save Defaults (Ctrl+S)'}
            </Button>
          </div>
        </div>

        {/* Unsaved Changes Banner */}
        {isDirty && (
          <div
            style={{
              backgroundColor: '#fffbeb',
              borderBottom: '1px solid #fde68a',
              padding: '0.65rem 1.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              color: '#92400e',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>⚠️</span>
              <span>
                You have unsaved changes to default choices. Click <strong>Save Defaults</strong> to apply them across forms.
              </span>
            </div>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={saving}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', height: '28px' }}
            >
              {saving ? 'Saving...' : 'Save Now'}
            </Button>
          </div>
        )}

        {/* Content Body */}
        <div style={{ padding: '1.75rem 1.75rem 12rem 1.75rem', minHeight: '480px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b', fontSize: '0.9rem' }}>
              Loading default settings...
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
                alignItems: 'start',
              }}
            >
              {fields.map(field => {
                const options = fieldOptions[field.fieldKey] || [];
                const rawValue = formValues[field.fieldKey];
                const currentValue = rawValue !== undefined && rawValue !== null ? rawValue : '';
                const isConfigured = currentValue !== '';

                return (
                  <div key={field.fieldKey}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                        {field.label}
                      </label>
                      {isConfigured && (
                        <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                          <CheckCircleIcon size={12} /> Configured
                        </span>
                      )}
                    </div>

                    {field.type === 'boolean' || field.type === 'toggle' ? (() => {
                      const isChecked = isConfigured
                        ? (currentValue === true || currentValue === 'true' || currentValue === 1 || currentValue === '1')
                        : (field.defaultValue !== undefined ? Boolean(field.defaultValue) : true);

                      const onLabel = field.toggleLabels?.on || (field.fieldKey === 'auto_create_default_contact' ? 'ON (Auto-create Contact)' : 'Enabled');
                      const offLabel = field.toggleLabels?.off || (field.fieldKey === 'auto_create_default_contact' ? 'OFF (Do Not Auto-create)' : 'Disabled');

                      const toggleValue = () => {
                        const nextVal = isChecked ? false : true;
                        setFormValues(prev => ({ ...prev, [field.fieldKey]: nextVal }));
                        setIsDirty(true);
                      };

                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', height: '38px' }}>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isChecked}
                            onClick={toggleValue}
                            style={{
                              position: 'relative',
                              width: '46px',
                              height: '24px',
                              borderRadius: '9999px',
                              backgroundColor: isChecked ? '#2563eb' : '#cbd5e1',
                              border: 'none',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s ease',
                              padding: 0,
                              outline: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: '2px',
                                left: isChecked ? '24px' : '2px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                backgroundColor: '#ffffff',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                                transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                              }}
                            />
                          </button>
                          <span
                            onClick={toggleValue}
                            style={{
                              fontSize: '0.825rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              userSelect: 'none',
                              color: isChecked ? '#1d4ed8' : '#64748b',
                            }}
                          >
                            {isChecked ? onLabel : offLabel}
                          </span>
                        </div>
                      );
                    })() : (
                      <Select
                        value={currentValue}
                        onChange={val => {
                          setFormValues(prev => ({ ...prev, [field.fieldKey]: val as string }));
                          setIsDirty(true);
                        }}
                        onRefresh={() => loadOptionsForField(field)}
                        onCreateOption={
                          field.onCreateOption
                            ? field.onCreateOption
                            : (field.quickMasterEndpoint || field.picklistEndpoint)
                            ? (searchTerm) => {
                                setActiveModal({
                                  isOpen: true,
                                  title: field.quickMasterTitle || `New ${field.label}`,
                                  endpoint: (field.quickMasterEndpoint || field.picklistEndpoint)!,
                                  initialName: searchTerm || '',
                                  masterTabUrl: field.masterTabUrl,
                                  fieldKey: field.fieldKey,
                                  field,
                                });
                              }
                            : undefined
                        }
                        createOptionText={
                          field.createOptionText ||
                          ((search) => (search ? `+ Create "${search}"` : `+ Create new ${field.label.toLowerCase()}`))
                        }
                        options={[
                          { value: '', label: 'None' },
                          ...options,
                        ]}
                      />
                    )}

                    {field.description && (
                      <p style={{ fontSize: '0.725rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>
                        {field.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Unified Quick Master Creation Modal */}
      {activeModal && activeModal.isOpen && (
        <QuickMasterModal
          isOpen={activeModal.isOpen}
          onClose={() => setActiveModal(null)}
          title={activeModal.title}
          endpoint={activeModal.endpoint}
          initialName={activeModal.initialName}
          masterTabUrl={activeModal.masterTabUrl}
          onSuccess={async (newItem) => {
            await loadOptionsForField(activeModal.field);
            setFormValues(prev => ({
              ...prev,
              [activeModal.fieldKey]: newItem.id || newItem.name,
            }));
            setIsDirty(true);
          }}
        />
      )}
    </div>
  );
};
