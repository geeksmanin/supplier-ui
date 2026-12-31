import React from 'react';
import { Button } from '@geeksman/core-ui';
import type { GrnFastFormPageViewProps } from './GrnFastFormPage.types';

export const GrnFastFormPageMobile: React.FC<GrnFastFormPageViewProps> = ({
  onSwitchToClassic,
  onCancel,
}) => (
  <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
    <div style={{ backgroundColor: '#ffffff', borderRadius: 12, padding: '1rem', border: '1px solid #e2e8f0' }}>
      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
        Fast GRN Entry
      </h3>
      <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#64748b' }}>
        Use the mobile-optimized classic GRN form for touch entry on small screens.
      </p>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {onSwitchToClassic && (
          <Button variant="primary" onClick={onSwitchToClassic}>
            Open Mobile GRN Form
          </Button>
        )}
        <Button variant="secondary" onClick={onCancel}>
          Back to GRNs
        </Button>
      </div>
    </div>
  </div>
);
