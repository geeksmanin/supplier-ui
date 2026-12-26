export interface LightboxImageItem {
  id: string;
  url: string;
  file?: File;
  caption?: string;
}

export interface WhatsAppImageLightboxProps {
  isOpen: boolean;
  imageUrl: string;
  caption?: string;
  isComposing?: boolean;
  file?: File;
  images?: LightboxImageItem[];
  initialIndex?: number;
  onClose: () => void;
  onSendWithCaption?: (caption: string, editedFile?: File, editedUrl?: string) => void;
  onSendMultipleImages?: (items: Array<{ url: string; caption?: string; file?: File }>) => void;
  onAddMoreImages?: (files: File[]) => void;
  onRequestCamera?: () => void;
}

