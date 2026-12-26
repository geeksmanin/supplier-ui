import { useState } from 'react';
import { TaskTicket, TaskTicketItem } from '../hooks/useStaffTaskAgent';
import { parseIncomingStockTaskMessage } from '../../utils/incomingStockParser';
import { TaskFormSubmitData } from './TaskFormModal.types';

export function useTaskFormModal(
  editingTask: TaskTicket | null,
  onSubmit: (data: TaskFormSubmitData) => void
) {
  const [title, setTitle] = useState<string>(editingTask?.title || '');
  const [description, setDescription] = useState<string>(
    editingTask?.description || editingTask?.metadata?.rec_at || 'MAIN GODOWN'
  );
  const [rawText, setRawText] = useState<string>('');
  const [items, setItems] = useState<TaskTicketItem[]>(
    Array.isArray(editingTask?.metadata?.items) ? editingTask!.metadata!.items! : []
  );
  const [images, setImages] = useState<{ url: string }[]>(
    Array.isArray(editingTask?.images) ? editingTask!.images! : []
  );
  const [pendingFiles, setPendingFiles] = useState<{ id: string; file: File; previewUrl: string }[]>([]);

  const handleParseRawText = () => {
    const parsed = parseIncomingStockTaskMessage(rawText);
    if (!parsed) return;
    if (!title.trim()) setTitle(`Physical / Received Stocks ${parsed.ref_no}`);
    if (parsed.rec_at) setDescription(parsed.rec_at);
    setItems(parsed.items);
  };

  const handleAddEmptyItem = () => {
    const nextIdx = items.length + 1;
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${nextIdx}`,
        location: 'BORA ROOM',
        sort_order: nextIdx,
        item_name: '',
        item_code: '',
        batch_spec: '',
        repack_instruction: '',
        expected_qty: 100,
        completed_qty: 0,
        unit: 'PIECE',
        is_completed: false,
      },
    ]);
  };

  const handleUpdateRow = (id: string, patch: Partial<TaskTicketItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleRemoveRow = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const next: { id: string; file: File; previewUrl: string }[] = [];
    Array.from(fileList).forEach((file, idx) => {
      next.push({
        id: `pf-${Date.now()}-${idx}-${file.name}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    });
    setPendingFiles((prev) => [...prev, ...next]);
  };

  const handleRemovePendingFile = (id: string) => {
    setPendingFiles((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRemoveExistingImage = (url: string) => {
    setImages((prev) => prev.filter((im) => im.url !== url));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: title.trim() || 'New Task',
      description: description.trim(),
      rawText: rawText.trim() || undefined,
      items: items.filter((i) => i.item_name.trim().length > 0),
      images,
      files: pendingFiles.map((p) => p.file),
    });
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    rawText,
    setRawText,
    items,
    images,
    pendingFiles,
    handleAddFiles,
    handleRemovePendingFile,
    handleRemoveExistingImage,
    handleParseRawText,
    handleAddEmptyItem,
    handleUpdateRow,
    handleRemoveRow,
    handleFormSubmit,
  };
}

