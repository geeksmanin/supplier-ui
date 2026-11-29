import React from 'react';
import { ImageUpload } from '@geeksman/core-ui';
import { MAX_ENTITY_ATTACHMENTS } from '../utils/entityAttachments';

interface Props {
  folder: string;
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  syncing?: boolean;
  showNudge?: boolean;
  nudgeMessage?: string;
  disabled?: boolean;
}

export const EntityAttachmentsField: React.FC<Props> = ({
  folder,
  label,
  value,
  onChange,
  syncing,
  showNudge,
  nudgeMessage,
  disabled
}) => (
  <>
    {showNudge && value.length === 0 && (
      <div
        style={{
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          backgroundColor: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#92400e',
          fontSize: '0.85rem'
        }}
      >
        {nudgeMessage || 'Supporting documents are recommended (optional).'}
      </div>
    )}
    <ImageUpload
      folder={folder}
      label={label}
      value={value}
      onChange={disabled ? () => {} : onChange}
      multiple
      maxFiles={disabled ? value.length || MAX_ENTITY_ATTACHMENTS : MAX_ENTITY_ATTACHMENTS}
    />
    {syncing && (
      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Saving attachments...</div>
    )}
  </>
);
