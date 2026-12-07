import React, { useState, useEffect, useCallback } from 'react';
import { Button, useToast, useFormKeyboardShortcuts, saveStoredFormDefaults, getStoredFormDefaults } from '@geeksman/core-ui';
import { ShieldCheck, RefreshCw, CheckCircle2, Users, AlertCircle, Info } from 'lucide-react';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';

interface ConstitutionTypeItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  status: string;
}

export const ConstitutionRulesConfig: React.FC = () => {
  const { showToast } = useToast();
  const { fetchPicklist, fetchFormConfig, saveFormConfig } = usePicklistMaster();
  const [constitutions, setConstitutions] = useState<ConstitutionTypeItem[]>([]);
  const [minContactsMap, setMinContactsMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  const FORM_KEY = 'contacts_constitution_rules';

  // Load all constitution types and existing rules
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch Constitution Types
      const constRes = await fetchPicklist('/contacts/constitution-types', { limit: 100 });
      const rawTypes = constRes.data || [];
      const validTypes: ConstitutionTypeItem[] = Array.isArray(rawTypes) ? rawTypes : [];
      setConstitutions(validTypes);

      // 2. Load cached rules from IndexedDB
      const cached = await getStoredFormDefaults(FORM_KEY);
      if (cached?.data?.constitution_min_contacts) {
        setMinContactsMap(cached.data.constitution_min_contacts);
      }

      // 3. Fetch canonical saved rules from server
      const serverConfig = await fetchFormConfig(FORM_KEY);
      if (serverConfig?.constitution_min_contacts) {
        setMinContactsMap(serverConfig.constitution_min_contacts);
        await saveStoredFormDefaults(FORM_KEY, serverConfig);
      }
      setIsDirty(false);
    } catch (err) {
      console.error('Failed to load constitution data:', err);
      showToast('Failed to load constitution types', 'error');
    } finally {
      setLoading(false);
    }
  }, [fetchFormConfig, fetchPicklist, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Save
  const handleSave = async () => {
    setSaving(true);
    try {
      const configPayload = {
        constitution_min_contacts: minContactsMap,
      };

      await saveFormConfig(FORM_KEY, configPayload);
      await saveStoredFormDefaults(FORM_KEY, configPayload);

      // Dispatch event to inform live forms
      window.dispatchEvent(
        new CustomEvent('form_defaults_updated', {
          detail: { formKey: FORM_KEY, config: configPayload },
        })
      );

      setIsDirty(false);
      showToast('Constitution contact rules saved successfully', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save rules', 'error');
    } finally {
      setSaving(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: handleSave,
  });

  const handleMinChange = (identifier: string, value: number) => {
    const clamped = Math.max(0, Math.min(50, Math.floor(value || 0)));
    setMinContactsMap(prev => ({
      ...prev,
      [identifier]: clamped,
    }));
    setIsDirty(true);
  };

  return (
    <div style={{ width: '100%', boxSizing: 'border-box' }}>
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
          overflow: 'visible',
        }}
      >
        {/* Header */}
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
              <ShieldCheck size={18} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                  Constitution Contact Rules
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
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#d97706' }} />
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
                    <CheckCircle2 size={12} />
                    Saved
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>
                Enforce minimum required linked contacts (e.g. minimum 2 directors for Private Limited) before organisation registration.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Button
              variant="primary"
              onClick={loadData}
              disabled={loading || saving}
              style={{ fontSize: '0.825rem', padding: '0.4rem 0.75rem' }}
              title="Refresh constitution list and rules"
            >
              <RefreshCw size={14} style={{ marginRight: '0.35rem' }} />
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
              {saving ? 'Saving...' : 'Save Rules (Ctrl+S)'}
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
                You have unsaved changes to constitution contact rules. Click <strong>Save Rules</strong> to enforce them.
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

        {/* Rules Table Body */}
        <div style={{ padding: '1.5rem 1.75rem 4rem 1.75rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b', fontSize: '0.9rem' }}>
              Loading constitution types and rules...
            </div>
          ) : constitutions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b', fontSize: '0.9rem' }}>
              No constitution types found. Please configure constitution types in Masters.
            </div>
          ) : (
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 }}>
                    <th style={{ padding: '0.85rem 1.25rem', width: '35%' }}>Constitution Type</th>
                    <th style={{ padding: '0.85rem 1.25rem', width: '25%' }}>Min Linked Contacts</th>
                    <th style={{ padding: '0.85rem 1.25rem', width: '40%' }}>Validation Rule Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  {constitutions.map((c, idx) => {
                    const minContacts = minContactsMap[c.id] ?? minContactsMap[c.code] ?? minContactsMap[c.name] ?? 0;
                    const isConfigured = minContacts > 0;

                    return (
                      <tr
                        key={c.id || c.code}
                        style={{
                          borderBottom: idx === constitutions.length - 1 ? 'none' : '1px solid #f1f5f9',
                          backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fcfcfd',
                          transition: 'background-color 0.15s ease',
                        }}
                      >
                        {/* Constitution Name & Code */}
                        <td style={{ padding: '0.85rem 1.25rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontWeight: 600, color: '#1e293b' }}>{c.name}</span>
                            <span style={{ fontSize: '0.7rem', color: '#64748b', backgroundColor: '#f1f5f9', padding: '0.1rem 0.4rem', borderRadius: '4px', fontFamily: 'monospace' }}>
                              {c.code}
                            </span>
                          </div>
                          {c.description && (
                            <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.72rem', color: '#94a3b8' }}>
                              {c.description}
                            </p>
                          )}
                        </td>

                        {/* Minimum Contacts Input */}
                        <td style={{ padding: '0.85rem 1.25rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                              type="number"
                              min={0}
                              max={50}
                              value={minContacts}
                              onChange={(e) => handleMinChange(c.id, parseInt(e.target.value, 10))}
                              style={{
                                width: '70px',
                                padding: '0.45rem 0.6rem',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                textAlign: 'center',
                                borderRadius: '6px',
                                border: isConfigured ? '1.5px solid #3b82f6' : '1.5px solid #cbd5e1',
                                backgroundColor: isConfigured ? '#eff6ff' : '#ffffff',
                                color: isConfigured ? '#1d4ed8' : '#334155',
                                outline: 'none',
                              }}
                            />
                            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>contact{minContacts === 1 ? '' : 's'}</span>
                          </div>
                        </td>

                        {/* Behavior Rule Badge */}
                        <td style={{ padding: '0.85rem 1.25rem' }}>
                          {isConfigured ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#1d4ed8', fontSize: '0.78rem', fontWeight: 500 }}>
                              <Users size={14} />
                              <span>Must attach at least <strong>{minContacts}</strong> contact{minContacts > 1 ? 's' : ''} to create</span>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.75rem' }}>
                              <Info size={13} />
                              <span>Optional (no minimum contacts required)</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
