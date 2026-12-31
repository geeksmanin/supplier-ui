export interface LogoutConfirmModalViewProps {
  onClose: () => void;
  onConfirm: () => void;
  clearWorkspaceData: boolean;
  onToggleClearWorkspaceData: (val: boolean) => void;
}
