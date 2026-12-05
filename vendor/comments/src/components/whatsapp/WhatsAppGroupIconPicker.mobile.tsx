import React from 'react';
import { WhatsAppGroupIconPickerModalProps } from './WhatsAppGroupIconPicker.types';
import { WhatsAppGroupIconPickerBody } from './WhatsAppGroupIconPickerBody';
import { useGroupIconPicker } from './useGroupIconPicker';

export const WhatsAppGroupIconPickerMobile: React.FC<WhatsAppGroupIconPickerModalProps> = ({
  initialIcon,
  initialColor,
  onClose,
  onSave,
  onUploadPhoto,
}) => {
  const picker = useGroupIconPicker({ initialIcon, initialColor, onClose, onSave, onUploadPhoto });
  const isBusy = picker.isUploading || picker.isSaving;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(11, 20, 26, 0.5)',
        zIndex: 1150,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 0,
      }}
      onClick={() => {
        if (!isBusy) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !isBusy) {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Set group icon"
      data-testid="group-icon-picker-modal"
    >
      <div
        style={{
          backgroundColor: 'var(--bg-surface, #FFFFFF)',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxSizing: 'border-box',
          borderRadius: '18px 18px 0 0',
          padding: '1.25rem 1rem calc(1.25rem + env(safe-area-inset-bottom, 0px)) 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <WhatsAppGroupIconPickerBody
          draftIcon={picker.draftIcon}
          draftColor={picker.draftColor}
          hasPhoto={picker.hasPhoto}
          isUploading={picker.isUploading}
          isSaving={picker.isSaving}
          errorMsg={picker.errorMsg}
          fileInputRef={picker.fileInputRef}
          onSelectIcon={picker.setDraftIcon}
          onSelectColor={picker.setDraftColor}
          onFileChange={picker.handleFileChange}
          onClose={onClose}
          onSave={picker.handleConfirmSave}
        />
      </div>
    </div>
  );
};
