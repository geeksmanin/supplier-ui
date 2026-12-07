import React from 'react';
import { ImageUpload } from '@geeksman/core-ui';
import {
  MAX_ENTITY_ATTACHMENTS,
  resolveAttachmentMediaUrl
} from '../utils/entityAttachments';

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

const isImageUrl = (path: string) => {
  if (!path) return false;
  const cleanUrl = path.toLowerCase().split('?')[0];
  return cleanUrl.endsWith('.png') ||
    cleanUrl.endsWith('.jpg') ||
    cleanUrl.endsWith('.jpeg') ||
    cleanUrl.endsWith('.gif') ||
    cleanUrl.endsWith('.webp') ||
    cleanUrl.endsWith('.svg') ||
    cleanUrl.endsWith('.bmp') ||
    path.startsWith('data:image/');
};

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
    {showNudge && !disabled && value.length === 0 && (
      <div
        style={{
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          backgroundColor: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#92400e',
          fontSize: '0.85rem',
          marginBottom: '0.75rem'
        }}
      >
        {nudgeMessage || 'Supporting documents are recommended (optional).'}
      </div>
    )}
    {disabled ? (
      value.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {value.map((url, i) => {
            const mediaUrl = resolveAttachmentMediaUrl(url);
            const fileLabel = url.split('/').pop() || `File ${i + 1}`;
            if (isImageUrl(url)) {
              return (
                <a
                  key={`${url}-${i}`}
                  href={mediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={fileLabel}
                >
                  <img
                    src={mediaUrl}
                    alt={fileLabel}
                    style={{
                      width: '72px',
                      height: '72px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0'
                    }}
                  />
                </a>
              );
            }
            return (
              <a
                key={`${url}-${i}`}
                href={mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={fileLabel}
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  color: '#4b5563',
                  textDecoration: 'none',
                  padding: '4px',
                  boxSizing: 'border-box'
                }}
              >
                <span style={{ fontSize: '1.25rem', marginBottom: '2px' }}>📄</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', whiteSpace: 'nowrap', textAlign: 'center' }}>
                  {fileLabel.substring(0, 12)}
                </span>
              </a>
            );
          })}
        </div>
      ) : (
        <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No attachments uploaded.</div>
      )
    ) : (
      <ImageUpload
        folder={folder}
        label={label}
        value={value}
        onChange={onChange}
        multiple
        maxFiles={MAX_ENTITY_ATTACHMENTS}
      />
    )}
    {syncing && (
      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>Saving attachments...</div>
    )}
  </>
);
