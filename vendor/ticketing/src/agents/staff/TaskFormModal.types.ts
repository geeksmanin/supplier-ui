import type { TaskTicket } from '../hooks/useStaffTaskAgent';
import type { TaskTag } from '../../utils/taskTagsStore';

export interface TaskFormSubmitData {
  title: string;
  description: string;
  recAt?: string;
  images?: { url: string }[];
  files?: File[];
  tags?: TaskTag[];
}

export interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: TaskTicket | null;
  saving: boolean;
  availableTags?: TaskTag[];
  onClose: () => void;
  onSubmit: (data: TaskFormSubmitData) => void;
}
