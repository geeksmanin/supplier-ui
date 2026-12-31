import React from 'react';
import { ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { DraftBanner } from '@geeksman/core-ui';
import type { UseOrganisationFormCardReturn } from '../hooks/useOrganisationFormCard';

export const CreateOrgMobileHeader: React.FC<{ form: UseOrganisationFormCardReturn }> = ({ form }) => (
  <>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 12,
        borderBottom: '1px solid var(--border-color, #e2e8f0)',
        marginBottom: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          onClick={form.onCancel}
          aria-label="Back to organisations list"
          style={{
            background: 'none',
            border: 'none',
            padding: 6,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
            New Organisation
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
            1-Click GST auto-fill or manual entry
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={form.handleSubmit}
        disabled={form.submitting || !form.name.trim()}
        className="business-btn-save"
        style={{ padding: '6px 14px', fontSize: 13 }}
      >
        {form.submitting ? <Loader2 size={14} className="animate-spin" /> : 'Save'}
      </button>
    </div>

    {form.hasDraft && (
      <div style={{ marginBottom: 12 }}>
        <DraftBanner
          draftTime={form.draftTime || ''}
          onRestore={form.handleRestoreDraft}
          onDismiss={form.handleDismissDraft}
        />
      </div>
    )}

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: form.gstin ? 'var(--color-success-bg, #f0fdf4)' : form.pan ? 'var(--color-info-bg, #eff6ff)' : 'var(--bg-secondary, #f8fafc)',
        border: `1.5px solid ${form.gstin ? 'var(--color-success-border, #86efac)' : form.pan ? 'var(--color-info-border, #93c5fd)' : 'var(--border-color, #cbd5e1)'}`,
        borderRadius: '10px',
        padding: '8px 12px',
        marginBottom: '14px',
        gap: 8,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {form.gstin ? (
          <>
            <CheckCircle2 size={15} color="var(--color-success, #16a34a)" />
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-success-text, #166534)' }}>
              GSTIN: <code style={{ letterSpacing: '0.05em' }}>{form.gstin}</code>
            </span>
          </>
        ) : form.pan ? (
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-info-text, #1e40af)' }}>
            PAN: <code>{form.pan}</code>
          </span>
        ) : (
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary, #334155)' }}>
            Manual Registration
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={form.restartOnboarding}
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: 'var(--primary, #008069)',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        Change Tax Method
      </button>
    </div>
  </>
);
