import React, { useRef, useState } from 'react';
import { Send, Smile, Type, X } from 'lucide-react';
import {
  WhatsAppRichInput,
  WhatsAppFormattingToolbar,
  WhatsAppEmojiPicker,
  WhatsAppReplyBanner,
  applyFormattingToEditor,
  insertEmojiToEditor,
  FormattingType,
} from '@geeksman/comments';
import { TaskMediaActions } from './TaskMediaActions';
import './TaskAgent.css';

export interface TaskReplyTarget {
  id: string;
  author: string;
  text: string;
}

export interface TaskPendingPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface TaskChatComposerProps {
  value: string;
  onChange: (v: string) => void;
  photos: TaskPendingPhoto[];
  onFilesAdded: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  saving?: boolean;
  attachTestId?: string;
  replyingTo?: TaskReplyTarget | null;
  onCancelReply?: () => void;
}

export const TaskChatComposer: React.FC<TaskChatComposerProps> = ({
  value,
  onChange,
  photos,
  onFilesAdded,
  onRemovePhoto,
  onSubmit,
  placeholder = 'Type a message, paste checklist, or attach photo...',
  saving = false,
  attachTestId = 'task-chat-attach-btn',
  replyingTo = null,
  onCancelReply,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [showFormatting, setShowFormatting] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleApplyFormat = (type: FormattingType) => {
    if (!editorRef.current) return;
    applyFormattingToEditor(type, editorRef.current, onChange);
  };

  const handleInsertEmoji = (emoji: string) => {
    if (!editorRef.current) {
      onChange(`${value}${emoji}`);
      return;
    }
    insertEmojiToEditor(editorRef.current, emoji, onChange);
  };

  return (
    <div className="task-composer-bar" style={{ position: 'relative' }}>
      {replyingTo && onCancelReply && (
        <WhatsAppReplyBanner
          senderName={replyingTo.author}
          snippet={replyingTo.text}
          onCancel={onCancelReply}
        />
      )}

      {photos.length > 0 && (
        <div className="task-photo-strip">
          {photos.map((p) => (
            <div key={p.id} className="task-photo-thumb-wrap">
              <img src={p.previewUrl} alt={p.file.name} className="task-photo-thumb" />
              <button
                type="button"
                onClick={() => onRemovePhoto(p.id)}
                aria-label="Remove photo"
                className="task-photo-remove"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showEmoji && (
        <div style={{ position: 'absolute', bottom: '100%', left: 10, marginBottom: 6, zIndex: 1300 }}>
          <WhatsAppEmojiPicker
            onClose={() => setShowEmoji(false)}
            onSelectEmoji={(emoji) => {
              handleInsertEmoji(emoji);
              setShowEmoji(false);
            }}
          />
        </div>
      )}

      <WhatsAppFormattingToolbar
        isOpen={showFormatting}
        editorRef={editorRef}
        onApplyFormat={handleApplyFormat}
        showClipboardActions={true}
        onToggleExpand={() => setIsExpanded((v) => !v)}
        isExpanded={isExpanded}
      />

      <div className="task-composer-row">
        <div className="task-composer-pill">
          <button
            type="button"
            data-testid="task-composer-emoji-btn"
            onClick={() => setShowEmoji((v) => !v)}
            title="Emoji"
            aria-label="Emoji"
            className="task-composer-pill-icon"
          >
            <Smile size={19} />
          </button>
          <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
            <WhatsAppRichInput
              ref={editorRef}
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              isExpanded={isExpanded}
              onEnterSend={() => {
                if (!saving) onSubmit();
              }}
            />
          </div>
          <button
            type="button"
            data-testid="task-composer-format-btn"
            onClick={() => setShowFormatting((v) => !v)}
            title="Formatting (Bold, Italic, Strikethrough, Code)"
            aria-label="Formatting"
            className={`task-composer-pill-icon ${showFormatting ? 'active' : ''}`}
            style={{
              color: showFormatting ? '#008069' : undefined,
              backgroundColor: showFormatting ? 'rgba(0, 128, 105, 0.12)' : undefined,
            }}
          >
            <Type size={18} />
          </button>
          <TaskMediaActions
            onFilesAdded={onFilesAdded}
            iconOnly={true}
            testId={attachTestId}
          />
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={onSubmit}
          aria-label="Send"
          title="Send"
          className="task-composer-send-btn"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
