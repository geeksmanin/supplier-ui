import { useSamwadSettingsModal } from '../hooks/useSamwadSettingsModal';

export interface SamwadSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
  tenantCode?: string;
  currentUserPhoto?: string;
  onLogout?: () => void;
}

export type SamwadSettingsModalViewProps = SamwadSettingsModalProps &
  ReturnType<typeof useSamwadSettingsModal>;
