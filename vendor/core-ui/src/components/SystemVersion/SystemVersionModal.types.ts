import { SystemVersionInfo } from '../../hooks/useSystemVersion';

export interface SystemVersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  versionInfo: SystemVersionInfo;
  appName?: string;
}
