import React from 'react';
import {
  Send, Paperclip, Camera, Mic, X, Video, CornerUpLeft,
  Pause, Play, Table as TableIcon, ShoppingBag
} from 'lucide-react';
import { ChatTheme, ChatMessage, ChatMessageImage, LANGUAGES } from './ChatPanel.types';
import { TableData } from '../types/table';
import { ChatTableEditor } from './table/ChatTableEditor';
import { OrderItemLine, createOrderItemsTableData } from '../utils/orderTableUtils';

export interface ChatPanelComposerProps {
  replyingTo: ChatMessage | null;
  setReplyingTo: (msg: ChatMessage | null) => void;
  draftTableData: TableData | null;
  setDraftTableData: React.Dispatch<React.SetStateAction<TableData | null>>;
  uploadedImages: ChatMessageImage[];
  setUploadedImages: React.Dispatch<React.SetStateAction<ChatMessageImage[]>>;
  newComment: string;
  setNewComment: (val: string) => void;
  commentUploading: boolean;
  commentFileInputRef: React.RefObject<HTMLInputElement | null>;
  handleFilesDirectUpload: (files: File[]) => void | Promise<void>;
  showAttachMenu: boolean;
  setShowAttachMenu: React.Dispatch<React.SetStateAction<boolean>>;
  startCamera: () => void;
  startVideoRecord: () => void;
  langMenuOpen: boolean;
  setLangMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  speechLanguage: string;
  setSpeechLanguage: (code: string) => void;
  speechActive: boolean;
  toggleSpeechRecognition: () => void;
  setShowInsertTableModal: (show: boolean) => void;
  orderItems?: OrderItemLine[];
  orderCaption?: string;
  audioRecording: boolean;
  recordingTime: number;
  audioRecordingPaused: boolean;
  pauseAudioRecord: () => void;
  resumeAudioRecord: () => void;
  stopAudioRecord: (discard?: boolean) => void;
  startAudioRecord: () => void;
  handleSend: (e?: React.FormEvent) => void;
  activeTheme: ChatTheme;
  textareaRef: React.RefObject<HTMLDivElement | null>;
  handleInputText: (e: React.FormEvent<HTMLDivElement>) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export type ChatPanelComposerDesktopProps = ChatPanelComposerProps;

export const ChatPanelComposer: React.FC<ChatPanelComposerProps> = ({
  replyingTo,
  setReplyingTo,
  draftTableData,
  setDraftTableData,
  uploadedImages,
  setUploadedImages,
  newComment,
  setNewComment,
  commentUploading,
  commentFileInputRef,
  handleFilesDirectUpload,
  showAttachMenu,
  setShowAttachMenu,
  startCamera,
  startVideoRecord,
  langMenuOpen,
  setLangMenuOpen,
  speechLanguage,
  setSpeechLanguage,
  speechActive,
  toggleSpeechRecognition,
  setShowInsertTableModal,
  orderItems,
  orderCaption,
  audioRecording,
  recordingTime,
  audioRecordingPaused,
  pauseAudioRecord,
  resumeAudioRecord,
  stopAudioRecord,
  startAudioRecord,
  handleSend,
  activeTheme,
  textareaRef,
  handleInputText,
  handleKeyDown,
  onSubmit
}) => {
  const insertTextIntoEditor = (text: string) => {
    const editor = textareaRef.current;
    if (!editor) return;
    editor.focus();

    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();

      const lines = text.split('\n');
      const fragment = document.createDocumentFragment();
      lines.forEach((line, idx) => {
        if (idx > 0) fragment.appendChild(document.createElement('br'));
        if (line) fragment.appendChild(document.createTextNode(line));
      });

      const lastChild = fragment.lastChild;
      range.insertNode(fragment);
      if (lastChild) {
        const newRange = document.createRange();
        newRange.setStartAfter(lastChild);
        newRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }
    } else {
      const lines = text.split('\n');
      lines.forEach((line, idx) => {
        if (idx > 0 || (editor.childNodes.length > 0 && editor.innerText.trim())) {
          editor.appendChild(document.createElement('br'));
        }
        if (line) editor.appendChild(document.createTextNode(line));
      });
      const newRange = document.createRange();
      newRange.selectNodeContents(editor);
      newRange.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(newRange);
    }
    setNewComment(editor.innerText);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.stopPropagation();
    const text = e.clipboardData?.getData('text/plain');
    const files: File[] = [];
    const clipboardFiles = e.clipboardData?.files;
    if (clipboardFiles && clipboardFiles.length > 0) {
      for (let i = 0; i < clipboardFiles.length; i++) {
        files.push(clipboardFiles[i]);
      }
    } else {
      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === 'file' || item.type?.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) files.push(file);
          }
        }
      }
    }

    if (files.length > 0) {
      e.preventDefault();
      handleFilesDirectUpload(files);
      if (text) {
        insertTextIntoEditor(text);
      }
      return;
    }

    if (!text) return;
    e.preventDefault();
    insertTextIntoEditor(text);
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--border-color, lightgray)', backgroundColor: 'var(--card-bg, white)' }}>
      {/* Replying Banner */}
      {replyingTo && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 1.25rem', backgroundColor: 'var(--bg-muted, white)', borderBottom: '1px solid var(--border-color, lightgray)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <CornerUpLeft size={16} color="var(--primary, blue)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary, gray)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Replying to <strong>{replyingTo.created_by?.name || 'User'}</strong>: {replyingTo.content}
            </span>
          </div>
          <button type="button" onClick={() => setReplyingTo(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted, gray)' }}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Draft Table Preview */}
      {draftTableData && (
        <div style={{ padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-color, lightgray)', backgroundColor: 'var(--bg-muted, white)' }}>
          <ChatTableEditor
            initialData={draftTableData}
            onChange={setDraftTableData}
            onRemove={() => setDraftTableData(null)}
          />
        </div>
      )}

      {/* Uploaded Images Preview Chips */}
      {uploadedImages.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', padding: '0.5rem 1.25rem', overflowX: 'auto', borderBottom: '1px solid var(--border-color, lightgray)' }}>
          {uploadedImages.map((img, i) => (
            <div key={i} style={{ position: 'relative', width: '48px', height: '48px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border-color, lightgray)', flexShrink: 0 }}>
              <img src={img.url} alt="upload preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button
                type="button"
                onClick={() => setUploadedImages(prev => prev.filter((_, idx) => idx !== i))}
                style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Composer Input Row */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '0.65rem 1.25rem', gap: '8px', position: 'relative' }}>
        <input
          type="file"
          ref={commentFileInputRef}
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            if (files.length > 0) {
              handleFilesDirectUpload(files);
            }
          }}
          style={{ display: 'none' }}
          multiple
        />

        {/* Attachment menu trigger */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowAttachMenu(prev => !prev)}
            style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', background: showAttachMenu ? 'rgba(0,0,0,0.06)' : 'transparent', color: 'var(--text-secondary, gray)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            title="Attach Media or Table"
          >
            <Paperclip size={18} />
          </button>

          {showAttachMenu && (
            <div style={{ position: 'absolute', bottom: '120%', left: 0, backgroundColor: 'var(--card-bg, white)', border: '1px solid var(--border-color, lightgray)', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)', padding: '0.75rem', display: 'flex', gap: '1rem', zIndex: 100 }}>
              <button
                type="button"
                onClick={() => { setShowAttachMenu(false); commentFileInputRef.current?.click(); }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary, black)' }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary, blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Paperclip size={18} />
                </div>
                <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>File</span>
              </button>

              <button
                type="button"
                onClick={() => { setShowAttachMenu(false); startCamera(); }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary, black)' }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success, green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Camera size={18} />
                </div>
                <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>Camera</span>
              </button>

              <button
                type="button"
                onClick={() => { setShowAttachMenu(false); startVideoRecord(); }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary, black)' }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger, red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Video size={18} />
                </div>
                <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>Video</span>
              </button>

              <button
                type="button"
                onClick={() => { setShowAttachMenu(false); setShowInsertTableModal(true); }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary, black)' }}
              >
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(13, 148, 136, 0.1)', color: 'teal', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TableIcon size={18} />
                </div>
                <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>Table</span>
              </button>

              {orderItems && orderItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAttachMenu(false);
                    setDraftTableData(createOrderItemsTableData(orderItems, orderCaption || 'Order Items & Quantities'));
                  }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary, black)' }}
                >
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary, blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShoppingBag size={18} />
                  </div>
                  <span style={{ fontSize: '0.65rem', fontWeight: 600 }}>Order Items</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Standalone Table Quick Action Button */}
        <button
          type="button"
          onClick={() => setShowInsertTableModal(true)}
          style={{ width: '38px', height: '38px', borderRadius: '50%', border: draftTableData ? '1.5px solid var(--primary, blue)' : 'none', background: draftTableData ? 'rgba(37, 99, 235, 0.1)' : 'transparent', color: draftTableData ? 'var(--primary, blue)' : 'var(--text-secondary, gray)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          title={draftTableData ? "Edit Table" : "Insert Table"}
        >
          <TableIcon size={18} />
        </button>

        {audioRecording ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '24px', padding: '0.4rem 1.25rem', gap: '12px', height: '40px', boxSizing: 'border-box', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, bottom: 0, height: '4px', backgroundColor: 'var(--danger, red)', width: `${(recordingTime / 60) * 100}%`, transition: 'width 1s cubic-bezier(0.25, 1, 0.5, 1)' }} />
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--danger, red)', display: 'inline-block' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--danger, red)', fontFamily: 'monospace' }}>
              {String(Math.floor(recordingTime / 60)).padStart(2, '0')}:{String(recordingTime % 60).padStart(2, '0')}
            </span>
            <div style={{ flex: 1 }} />
            <button type="button" onClick={audioRecordingPaused ? resumeAudioRecord : pauseAudioRecord} style={{ background: 'none', border: 'none', color: 'var(--text-secondary, gray)', cursor: 'pointer', padding: '4px' }}>
              {audioRecordingPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button type="button" onClick={() => stopAudioRecord(true)} style={{ background: 'none', border: 'none', color: 'var(--danger, red)', cursor: 'pointer', padding: '4px' }}>
              <X size={16} />
            </button>
            <button type="button" onClick={() => stopAudioRecord(false)} style={{ background: 'var(--primary, blue)', border: 'none', color: 'white', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Send size={14} />
            </button>
          </div>
        ) : (
          <div
            ref={textareaRef}
            contentEditable
            onInput={handleInputText}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            data-placeholder="Type a message..."
            style={{
              flex: 1,
              minHeight: '38px',
              maxHeight: '120px',
              overflowY: 'auto',
              padding: '0.5rem 0.75rem',
              border: '1px solid var(--border-color, lightgray)',
              borderRadius: '8px',
              outline: 'none',
              fontSize: '0.875rem',
              color: 'var(--text-primary, black)'
            }}
          />
        )}

        {/* Speech recognition toggle */}
        <button
          type="button"
          onClick={toggleSpeechRecognition}
          style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', background: speechActive ? 'rgba(239, 68, 68, 0.15)' : 'transparent', color: speechActive ? 'var(--danger, red)' : 'var(--text-secondary, gray)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          title={speechActive ? "Stop Dictation" : "Voice Dictation"}
        >
          <Mic size={18} />
        </button>

        {/* Send button or Voice Record button */}
        {(newComment.trim() || uploadedImages.length > 0 || draftTableData) ? (
          <button
            type="submit"
            disabled={commentUploading}
            style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', backgroundColor: 'var(--primary, blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <Send size={16} />
          </button>
        ) : (
          !audioRecording && (
            <button
              type="button"
              onClick={startAudioRecord}
              style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', backgroundColor: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary, blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              title="Record Voice Message"
            >
              <Mic size={18} />
            </button>
          )
        )}
      </div>
    </form>
  );
};

export const ChatPanelComposerDesktop = ChatPanelComposer;

