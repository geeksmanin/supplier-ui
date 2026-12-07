import { ChatMediaType } from './ChatPanel.types';

export interface ChatPanelMediaPreviewModalProps {
  previewMediaUrl: string | null;
  previewMediaType: ChatMediaType | null;
  previewMediaName: string;
  onClose: () => void;
}

export type ChatPanelMediaPreviewModalDesktopProps = ChatPanelMediaPreviewModalProps;
export type ChatPanelMediaPreviewModalMobileProps = ChatPanelMediaPreviewModalProps;

