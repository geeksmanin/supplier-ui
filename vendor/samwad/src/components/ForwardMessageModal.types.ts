import { WhatsAppMessageProps } from '@geeksman/comments';
import { ForwardTargetChannel } from '../hooks/useForwardMessage';

export interface ForwardMessageModalProps {
  isOpen: boolean;
  isMobile?: boolean;
  message: WhatsAppMessageProps | null;
  channels: ForwardTargetChannel[];
  loading: boolean;
  submitting: boolean;
  searchQuery: string;
  selectedIds: string[];
  onSearchChange: (q: string) => void;
  onToggleChannel: (id: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}
