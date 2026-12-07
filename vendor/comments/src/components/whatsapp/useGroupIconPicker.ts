import { useRef, useState } from 'react';
import { uploadMediaFile } from '../../utils/uploadUtils';
import { isImageAvatarUrl } from './WhatsAppGroupIconPicker.types';

export interface UseGroupIconPickerOptions {
  initialIcon: string;
  initialColor: string;
  onClose: () => void;
  onSave: (icon: string, color: string) => Promise<void> | void;
  onUploadPhoto?: (file: File) => Promise<string>;
}

export function useGroupIconPicker({
  initialIcon,
  initialColor,
  onClose,
  onSave,
  onUploadPhoto,
}: UseGroupIconPickerOptions) {
  const [draftIcon, setDraftIcon] = useState<string>(initialIcon || '👥');
  const [draftColor, setDraftColor] = useState<string>(initialColor || '#DCFCE7');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasPhoto = isImageAvatarUrl(draftIcon);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file.');
      return;
    }
    setErrorMsg(null);
    setIsUploading(true);
    try {
      const uploadedUrl = onUploadPhoto
        ? await onUploadPhoto(file)
        : await uploadMediaFile(file, 'samwad');
      if (uploadedUrl) {
        setDraftIcon(uploadedUrl);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to upload group photo.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmSave = async () => {
    if (isSaving || isUploading) return;
    setErrorMsg(null);
    setIsSaving(true);
    try {
      await onSave(draftIcon, draftColor);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save group icon.');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    draftIcon,
    setDraftIcon,
    draftColor,
    setDraftColor,
    isUploading,
    isSaving,
    errorMsg,
    hasPhoto,
    fileInputRef,
    handleFileChange,
    handleConfirmSave,
  };
}
