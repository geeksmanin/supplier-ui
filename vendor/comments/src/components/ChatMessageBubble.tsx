import React from 'react';
import {
  CornerUpLeft, Ban, RotateCcw, Info, FileText, Download,
  Clock, AlertCircle, CheckCheck
} from 'lucide-react';
import { ChatTheme, ChatMessage, ChatMediaType, getMediaType, formatFileName } from './ChatPanel.types';
import { TableData } from '../types/table';
import { ChatTableView } from './table/ChatTableView';
import { ChatTableEditor } from './table/ChatTableEditor';
import { isTableContent, parseMessageBlocks } from '../utils/tableHtmlConverter';
import { parseFormattedText, parseMessageDate } from '../utils/textParser';
import { ChatOperationalCard } from './card/ChatOperationalCard';
import { ChatMessageMenu } from './ChatMessageMenu';

export interface ChatMessageBubbleProps {
  msg: ChatMessage;
  isSelf: boolean;
  name: string;
  isDiscarded: boolean;
  activeTheme: ChatTheme;
  hoveredMsgId: string | null;
  setHoveredMsgId: (id: string | null) => void;
  activeMenuMsgId: string | null;
  setActiveMenuMsgId: React.Dispatch<React.SetStateAction<string | null>>;
  copiedMsgId: string | null;
  setReplyingTo: (msg: ChatMessage | null) => void;
  handleToggleDiscard: (msgId: string, discard: boolean) => void;
  handleCopyMessage: (content: string, id: string) => void;
  handleRecompose: (msg: ChatMessage) => void;
  recomposingTableMsgId: string | null;
  handleRecomposeTableSend: (msg: ChatMessage, data: TableData) => void;
  handleRecomposeTableCancel: () => void;
  getAbsoluteMediaUrl: (url: string) => string;
  setPreviewMediaUrl: (url: string | null) => void;
  setPreviewMediaType: (type: ChatMediaType | null) => void;
  setPreviewMediaName: (name: string) => void;
  parentMsg?: any;
  isAdmin: boolean;
}

export type ChatMessageBubbleDesktopProps = ChatMessageBubbleProps;

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  msg,
  isSelf,
  name,
  isDiscarded,
  activeTheme,
  hoveredMsgId,
  setHoveredMsgId,
  activeMenuMsgId,
  setActiveMenuMsgId,
  copiedMsgId,
  setReplyingTo,
  handleToggleDiscard,
  handleCopyMessage,
  handleRecompose,
  recomposingTableMsgId,
  handleRecomposeTableSend,
  handleRecomposeTableCancel,
  getAbsoluteMediaUrl,
  setPreviewMediaUrl,
  setPreviewMediaType,
  setPreviewMediaName,
  parentMsg,
  isAdmin
}) => {
  return (
    <div
      id={`msg-${msg.id}`}
      onMouseEnter={() => setHoveredMsgId(msg.id)}
      onMouseLeave={() => setHoveredMsgId(null)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: isSelf ? 'flex-end' : 'flex-start',
        gap: '0.4rem',
        width: '100%',
        textAlign: 'left',
        marginBottom: '0.5rem'
      }}
    >
      {/* Action buttons on LEFT if sent by ME */}
      {isSelf && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setReplyingTo(msg)}
            style={{ background: 'rgba(241, 245, 249, 0.8)', border: 'none', color: 'var(--text-secondary, gray)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
            title="Reply to message"
          >
            <CornerUpLeft size={14} />
          </button>
          {!isDiscarded ? (
            <button
              type="button"
              onClick={() => handleToggleDiscard(msg.id, true)}
              style={{ background: 'rgba(241, 245, 249, 0.8)', border: 'none', color: 'var(--danger, red)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
              title="Mark as Discarded"
            >
              <Ban size={13} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleToggleDiscard(msg.id, false)}
              style={{ background: 'rgba(241, 245, 249, 0.8)', border: 'none', color: 'var(--success, green)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
              title="Restore / Un-discard Message"
            >
              <RotateCcw size={13} />
            </button>
          )}
        </div>
      )}

      {/* Bubble Container */}
      <div
        style={{
          maxWidth: '70%',
          backgroundColor: isDiscarded
            ? (isSelf ? 'var(--bg-muted, white)' : 'var(--card-bg, white)')
            : (isSelf ? activeTheme.bubbleSelfBg : activeTheme.bubbleOtherBg),
          color: isDiscarded
            ? 'var(--text-secondary, gray)'
            : (isSelf ? activeTheme.bubbleSelfText : activeTheme.bubbleOtherText),
          padding: '0.6rem 2.2rem 0.6rem 0.9rem',
          borderRadius: isSelf ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          border: isDiscarded
            ? '1px solid var(--border-color, lightgray)'
            : (isSelf ? activeTheme.bubbleSelfBorder : activeTheme.bubbleOtherBorder),
          position: 'relative',
          overflow: 'visible',
          opacity: isDiscarded ? 0.9 : 1
        }}
      >
        {/* Dropdown Options Menu */}
        <ChatMessageMenu
          msg={msg}
          isSelf={isSelf}
          activeTheme={activeTheme}
          hoveredMsgId={hoveredMsgId}
          activeMenuMsgId={activeMenuMsgId}
          setActiveMenuMsgId={setActiveMenuMsgId}
          copiedMsgId={copiedMsgId}
          handleCopyMessage={handleCopyMessage}
          handleRecompose={handleRecompose}
        />

        {/* Discarded Header Badge */}
        {isDiscarded && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.66rem', fontWeight: 800, color: 'var(--text-secondary, gray)', backgroundColor: 'rgba(100, 116, 139, 0.12)', padding: '2px 7px', borderRadius: '4px', marginBottom: '6px', textTransform: 'uppercase' }}>
            <Ban size={11} />
            <span>VOID / DISCARDED</span>
            {msg.metadata?.discarded_by && (
              <span style={{ fontWeight: 500, textTransform: 'none', marginLeft: '2px' }}>
                • by {msg.metadata.discarded_by}
              </span>
            )}
          </div>
        )}

        {/* Quoted parent reply preview */}
        {parentMsg && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              const el = document.getElementById(`msg-${parentMsg.id}`);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            style={{ backgroundColor: 'rgba(0,0,0,0.05)', borderLeft: `3px solid ${activeTheme.primaryColor}`, padding: '0.4rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', marginBottom: '0.4rem', color: 'var(--text-primary, black)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <span style={{ fontWeight: 800, display: 'block', fontSize: '0.7rem', color: activeTheme.primaryColor }}>
                {parentMsg.created_by?.name || 'User'}
              </span>
              <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px' }}>
                {parentMsg.content || 'Photo'}
              </span>
            </div>
          </div>
        )}

        {!isSelf && (
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-secondary, gray)', marginBottom: '0.2rem' }}>
            {name}
          </div>
        )}

        {/* Content text / tables */}
        <div style={{ fontSize: '0.85rem', lineHeight: 1.4, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: isDiscarded ? 'var(--text-secondary, gray)' : undefined }}>
          {msg.content ? (
            isTableContent(msg.content) ? (
              <div>
                {parseMessageBlocks(msg.content).map((block, bIdx) => {
                  if (block.type === 'table' && block.tableData) {
                    if (recomposingTableMsgId === msg.id) {
                      return (
                        <ChatTableEditor
                          key={bIdx}
                          initialData={block.tableData}
                          mode="recompose"
                          isSelf={isSelf}
                          onSend={(updated) => handleRecomposeTableSend(msg, updated)}
                          onCancel={handleRecomposeTableCancel}
                        />
                      );
                    }
                    return (
                      <ChatTableView
                        key={bIdx}
                        data={block.tableData}
                        isSelf={isSelf}
                      />
                    );
                  }
                  return (
                    <span key={bIdx} dangerouslySetInnerHTML={{ __html: parseFormattedText(block.content) }} />
                  );
                })}
              </div>
            ) : (
              <span dangerouslySetInnerHTML={{ __html: parseFormattedText(msg.content) }} />
            )
          ) : (msg.images && msg.images.length > 0) ? (
            <span style={{ fontStyle: 'italic', color: 'var(--text-muted, gray)', fontSize: '0.8rem' }}>
              Attachment ({msg.images.length})
            </span>
          ) : null}

          {/* Operational Card Renderer (Pluggable Inversion of Control via core-ui) */}
          <ChatOperationalCard message={msg} />

          <span style={{ float: 'right', fontSize: '0.63rem', color: 'var(--text-muted, gray)', display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '0.75rem', marginTop: '0.15rem' }}>
            <span>{parseMessageDate(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            {isSelf && (
              <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                {msg.status === 'sending' ? (
                  <Clock size={11} color="var(--text-muted, gray)" />
                ) : msg.status === 'error' ? (
                  <AlertCircle size={11} color="var(--danger, red)" />
                ) : (
                  <CheckCheck size={13} color={activeTheme.primaryColor} />
                )}
              </span>
            )}
          </span>
        </div>

        {/* Media Attachments */}
        {msg.images && msg.images.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem', opacity: isDiscarded ? 0.75 : 1 }}>
            {msg.images.map((img, i) => {
              const mediaType = getMediaType(img);
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', position: 'relative' }}>
                  {mediaType === 'image' ? (
                    <div
                      onClick={() => {
                        setPreviewMediaUrl(getAbsoluteMediaUrl(img.url));
                        setPreviewMediaType('image');
                        setPreviewMediaName(img.name || 'Image');
                      }}
                      style={{ borderRadius: '0.5rem', overflow: 'hidden', cursor: 'pointer' }}
                    >
                      <img src={getAbsoluteMediaUrl(img.url)} alt={img.name || "Attachment"} style={{ maxWidth: '150px', maxHeight: '150px', objectFit: 'cover' }} />
                    </div>
                  ) : mediaType === 'video' ? (
                    <video src={getAbsoluteMediaUrl(img.url)} controls style={{ maxWidth: '240px', maxHeight: '180px', borderRadius: '8px' }} />
                  ) : mediaType === 'audio' ? (
                    <audio src={getAbsoluteMediaUrl(img.url)} controls style={{ maxWidth: '240px' }} />
                  ) : (
                    <div
                      onClick={() => {
                        const fullUrl = getAbsoluteMediaUrl(img.url);
                        if (mediaType === 'pdf') {
                          setPreviewMediaUrl(fullUrl);
                          setPreviewMediaType('pdf');
                          setPreviewMediaName(img.name || 'Document.pdf');
                        } else {
                          window.open(fullUrl, '_blank');
                        }
                      }}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '10px', padding: '0.5rem 0.75rem', cursor: 'pointer', maxWidth: '240px' }}
                    >
                      <FileText size={18} color="var(--primary, blue)" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {formatFileName(img.name || 'Document')}
                        </span>
                      </div>
                      <Download size={14} color="var(--text-muted, gray)" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action buttons on RIGHT if sent by OTHER party */}
      {!isSelf && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setReplyingTo(msg)}
            style={{ background: 'rgba(241, 245, 249, 0.8)', border: 'none', color: 'var(--text-secondary, gray)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
            title="Reply to message"
          >
            <CornerUpLeft size={14} />
          </button>
          {isAdmin && (
            !isDiscarded ? (
              <button
                type="button"
                onClick={() => handleToggleDiscard(msg.id, true)}
                style={{ background: 'rgba(241, 245, 249, 0.8)', border: 'none', color: 'var(--danger, red)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
                title="Mark as Discarded"
              >
                <Ban size={13} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleToggleDiscard(msg.id, false)}
                style={{ background: 'rgba(241, 245, 249, 0.8)', border: 'none', color: 'var(--success, green)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0 }}
                title="Restore / Un-discard Message"
              >
                <RotateCcw size={13} />
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
};

export const ChatMessageBubbleDesktop = ChatMessageBubble;

