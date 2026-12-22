import React from 'react';
import { Z_INDEX } from '@geeksman/core-ui';
import {
  FileText,
  Camera,
  Image,
  Headphones,
  Table as TableIcon,
  Mic,
  MapPin,
  ScanLine
} from 'lucide-react';

export interface AttachmentOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  bgColor: string;
}

export interface WhatsAppAttachmentMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (optionId: string) => void;
}

export const WhatsAppAttachmentMenu: React.FC<WhatsAppAttachmentMenuProps> = ({
  isOpen,
  onClose,
  onSelectOption
}) => {
  if (!isOpen) return null;

  const options: AttachmentOption[] = [
    {
      id: 'document',
      label: 'Document',
      icon: <FileText size={24} color="#ffffff" />,
      bgColor: '#5F66CD'
    },
    {
      id: 'camera',
      label: 'Camera',
      icon: <Camera size={24} color="#ffffff" />,
      bgColor: '#D3396D'
    },
    {
      id: 'scan_document',
      label: 'Scan Doc',
      icon: <ScanLine size={24} color="#ffffff" />,
      bgColor: '#0284c7'
    },
    {
      id: 'gallery',
      label: 'Gallery',
      icon: <Image size={24} color="#ffffff" />,
      bgColor: '#AC44CF'
    },
    {
      id: 'audio',
      label: 'Audio',
      icon: <Headphones size={24} color="#ffffff" />,
      bgColor: '#E25F38'
    },
    {
      id: 'insert_table',
      label: 'Insert Table',
      icon: <TableIcon size={24} color="#ffffff" />,
      bgColor: '#008069'
    },
    {
      id: 'order_table',
      label: 'Order Items',
      icon: <TableIcon size={24} color="#ffffff" />,
      bgColor: '#0ea5e9'
    },
    {
      id: 'voice_note',
      label: 'Voice Note',
      icon: <Mic size={24} color="#ffffff" />,
      bgColor: '#088586'
    }
  ];

  return (
    <>
      <div style={styles.backdrop} onClick={onClose} />
      <div style={styles.menuContainer}>
        <div style={styles.grid}>
          {options.map((opt) => (
            <button
              key={opt.id}
              style={styles.itemBtn}
              onClick={() => {
                onSelectOption(opt.id);
                onClose();
              }}
              type="button"
            >
              <div style={{ ...styles.iconCircle, backgroundColor: opt.bgColor }}>
                {opt.icon}
              </div>
              <span style={styles.itemLabel}>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
};

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: Z_INDEX.MODAL_BACKDROP
  },
  menuContainer: {
    position: 'absolute',
    bottom: '68px',
    left: '12px',
    right: '12px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '18px 12px 14px 12px',
    boxShadow: '0 6px 20px rgba(11, 20, 26, 0.18)',
    zIndex: Z_INDEX.MODAL,
    animation: 'slideUpAttachment 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px 12px'
  },
  itemBtn: {
    background: 'none',
    border: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer'
  },
  iconCircle: {
    width: '54px',
    height: '54px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 3px 8px rgba(0, 0, 0, 0.12)',
    transition: 'transform 0.12s ease'
  },
  itemLabel: {
    fontSize: '0.74rem',
    color: '#54656F',
    fontWeight: 500,
    textAlign: 'center'
  }
};
