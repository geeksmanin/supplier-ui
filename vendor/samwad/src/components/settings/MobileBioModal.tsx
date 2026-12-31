import React from 'react';
import { X } from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface MobileBioModalProps {
  isOpen: boolean;
  onClose: () => void;
  tempBio: string;
  onChangeBio: (val: string) => void;
  onSaveBio: () => void;
}

export const MobileBioModal: React.FC<MobileBioModalProps> = ({
  isOpen,
  onClose,
  tempBio,
  onChangeBio,
  onSaveBio,
}) => {
  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>Edit Status Bio</h3>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          <p style={styles.modalSubtitle}>
            Add a short status bio visible to your team members and colleagues.
          </p>
          <textarea
            value={tempBio}
            onChange={(e) => onChangeBio(e.target.value.slice(0, 120))}
            rows={3}
            placeholder="e.g. Available at Dispatch Bay 3..."
            style={styles.bioTextarea}
            maxLength={120}
            autoFocus
          />
          <div style={styles.charCounter}>{tempBio.length}/120 characters</div>
        </div>
        <div style={styles.modalFooter}>
          <button type="button" onClick={onClose} style={styles.btnSecondary}>
            Cancel
          </button>
          <button type="button" onClick={onSaveBio} style={styles.btnPrimary}>
            Save Status
          </button>
        </div>
      </div>
    </div>
  );
};
