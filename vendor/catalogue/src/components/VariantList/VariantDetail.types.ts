export interface VariantDetailDesktopProps {
  variant: any | null;
  loading: boolean;
  activeImage: string;
  setActiveImage: (img: string) => void;
  showDeleteConfirm: boolean;
  setShowDeleteConfirm: (show: boolean) => void;
  deleting: boolean;
  handleBack: () => void;
  handleEdit: () => void;
  handleDelete: () => Promise<void>;
  resolveMediaUrl: (path: string) => string;
}
