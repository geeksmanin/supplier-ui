import React from 'react';
import { Button } from '@geeksman/core-ui';
import { RuleCreateFormFields } from './RuleCreateFormFields';
import type { RuleCreateDrawerViewProps } from './RuleCreateDrawer.types';

export const RuleCreateDrawerMobile: React.FC<RuleCreateDrawerViewProps> = ({
  loading,
  onClose,
  onSubmit,
  isEditing,
  ...fieldProps
}) => (
  <>
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(6px)',
        zIndex: 1500,
      }}
    />
    <div
      style={{
        position: 'fixed', left: 0, right: 0, bottom: 0, maxHeight: '90vh',
        backgroundColor: '#ffffff', borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
        boxShadow: '0 -8px 30px rgba(0, 0, 0, 0.16)', zIndex: 1501,
        display: 'flex', flexDirection: 'column', fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.625rem' }}>
        <div style={{ width: '36px', height: '4px', borderRadius: '999px', backgroundColor: '#cbd5e1' }} />
      </div>
      <div style={{
        padding: '0.75rem 1.25rem 1rem', borderBottom: '1px solid #f1f5f9',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
            {isEditing ? 'Edit Pricing Rule' : 'Create Pricing Rule'}
          </h3>
          <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>
            Set custom price levels, markups, and thresholds
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#f1f5f9',
            border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#475569', fontSize: '1rem', fontWeight: 'bold',
          }}
        >
          &times;
        </button>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <RuleCreateFormFields isEditing={isEditing} {...fieldProps} />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem 1.25rem', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
          <Button type="button" variant="ghost" onClick={onClose} style={{ flex: 1 }}>Cancel</Button>
          <Button type="submit" disabled={loading} style={{ flex: 1 }}>{loading ? 'Saving...' : 'Save Rule'}</Button>
        </div>
      </form>
    </div>
  </>
);
