export interface ActivePhoneAction {
  normalized: string;
  display: string;
  anchorX: number;
  anchorY: number;
}

export interface MessagePhoneActionMenuProps {
  activePhone: ActivePhoneAction | null;
  hasImage: boolean;
  hasMultipleImages: boolean;
  phoneCopied: boolean;
  onShareWhatsApp: (phone: string) => void;
  onCopyPhone: (displayPhone: string) => void;
  onClose: () => void;
}
