import { useEffect, useRef, useState } from 'react';
import type { TaskTicket } from '../hooks/useStaffTaskAgent';
import type { TaskTag } from '../../utils/taskTagsStore';
import type { TaskFormSubmitData } from './TaskFormModal.types';

export function useTaskFormModal(
  editingTask: TaskTicket | null,
  onSubmit: (data: TaskFormSubmitData) => void
) {
  const [title, setTitle] = useState<string>(editingTask?.title || '');
  const [recAt, setRecAt] = useState<string>(editingTask?.metadata?.rec_at || '');
  const [description, setDescription] = useState<string>(editingTask?.description || '');
  const [selectedTags, setSelectedTags] = useState<TaskTag[]>(
    Array.isArray(editingTask?.metadata?.tags) ? editingTask!.metadata!.tags! : []
  );
  const [images, setImages] = useState<{ url: string }[]>(
    Array.isArray(editingTask?.images) ? editingTask!.images! : []
  );
  const [pendingFiles, setPendingFiles] = useState<{ id: string; file: File; previewUrl: string }[]>([]);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdUrlsRef.current = [];
    };
  }, []);

  const handleToggleTag = (tag: TaskTag) => {
    setSelectedTags((prev) =>
      prev.some((t) => t.id === tag.id) ? prev.filter((t) => t.id !== tag.id) : [...prev, tag]
    );
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const next: { id: string; file: File; previewUrl: string }[] = [];
    Array.from(fileList).forEach((file, idx) => {
      const previewUrl = URL.createObjectURL(file);
      createdUrlsRef.current.push(previewUrl);
      next.push({
        id: `pf-${Date.now()}-${idx}-${file.name}`,
        file,
        previewUrl,
      });
    });
    setPendingFiles((prev) => [...prev, ...next]);
  };

  const handleRemovePendingFile = (id: string) => {
    setPendingFiles((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        createdUrlsRef.current = createdUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleRemoveExistingImage = (url: string) => {
    setImages((prev) => prev.filter((im) => im.url !== url));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title: title.trim() || 'New Group Task',
      description: description.trim(),
      recAt: recAt.trim(),
      images,
      files: pendingFiles.map((p) => p.file),
      tags: selectedTags,
    });
  };

  return {
    title,
    setTitle,
    recAt,
    setRecAt,
    description,
    setDescription,
    selectedTags,
    handleToggleTag,
    images,
    pendingFiles,
    handleAddFiles,
    handleRemovePendingFile,
    handleRemoveExistingImage,
    handleFormSubmit,
  };
}
