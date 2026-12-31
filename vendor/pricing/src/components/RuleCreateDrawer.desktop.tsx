import React from 'react';
import { Button } from '@geeksman/core-ui';
import { RuleCreateFormFields } from './RuleCreateFormFields';
import type { RuleCreateDrawerViewProps } from './RuleCreateDrawer.types';

export const RuleCreateDrawerDesktop: React.FC<RuleCreateDrawerViewProps> = ({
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
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(4px)',
        zIndex: 1500,
      }}
    />
    <div
      style={{
        position: 'fixed', top: 0, right: 0, width: '480px', height: '100vh',
        backgroundColor: '#ffffff', boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
        zIndex: 1501, display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e5e7eb',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div style={{
        padding: '1.5rem', borderBottom: '1px solid #f3f4f6', backgroundColor: '#ffffff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1f2937' }}>
            {isEditing ? 'Edit Pricing Rule' : 'Create Pricing Rule'}
          </h3>
          <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.72rem', color: '#6b7280' }}>
            Set custom price levels, markups, and thresholds
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{
            width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f3f4f6',
            border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#4b5563', fontSize: '1rem', fontWeight: 'bold',
          }}
        >
          &times;
        </button>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <RuleCreateFormFields isEditing={isEditing} {...fieldProps} />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Rule'}</Button>
        </div>
      </form>
    </div>
  </>
);
