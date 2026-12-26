import { TaskTicket, TaskTicketItem } from '../hooks/useStaffTaskAgent';

export interface TaskFormSubmitData {
  title: string;
  description: string;
  rawText?: string;
  items: TaskTicketItem[];
  images?: { url: string }[];
  files?: File[];
}

export interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: TaskTicket | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (data: TaskFormSubmitData) => void;
}

