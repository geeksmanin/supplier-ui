import React, { useState, useRef, useEffect } from 'react';
import { ArrowDown, Info } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { useChatController } from '../hooks/useChatController';
import { ChatPanelDesktopProps, defaultTheme, ChatMediaType } from './ChatPanel.types';
import { TableData } from '../types/table';
import { replaceTableInContent, tableDataToHtml } from '../utils/tableHtmlConverter';
import { createOrderItemsTableData } from '../utils/orderTableUtils';
import { ChatPanelHeaderDesktop } from './ChatPanelHeader.desktop';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatPanelComposer } from './ChatPanelComposer';
import { ChatPanelCameraOverlay } from './ChatPanelCameraOverlay';
import { ChatPanelMediaPreviewModal } from './ChatPanelMediaPreviewModal';
import { InsertTableModal } from './table/InsertTableModal';

export const ChatPanelDesktop: React.FC<ChatPanelDesktopProps> = ({
  selectedChannel,
  currentUserId,
  fetchComments,
  onSendMessage,
  onFilesUpload,
  onToggleDiscardMessage,
  isAdmin = false,
  showHeader = true,
  theme = defaultTheme,
  mediaBaseUrl = '',
  apiBaseUrl,
  tenantCode,
  organisationId,
  entityName,
  maxVideoDurationSeconds = 15,
  resolveUrl,
  resolveConfig,
  userToken,
  topSlot,
  initialScrollPosition,
  hideDiscarded = false,
  orderItems,
  orderCaption,
  autoSeedOrderTable = false
}) => {
  const {
    comments,
    newComment,
    setNewComment,
    uploadedImages,
    setUploadedImages,
    commentUploading,
    replyingTo,
    setReplyingTo,
    messagesEndRef,
    viewportRef,
    showScrollBottom,
    setShowScrollBottom,
    cameraActive,
    recordingVideo,
    facingMode,
    toggleCameraFacing,
    videoRef,
    speechActive,
    audioRecording,
    commentFileInputRef,
    scrollToBottom,
    handleScroll,
    toggleSpeechRecognition,
    startCamera,
    stopCamera,
    capturePhoto,
    startVideoRecord,
    stopVideoRecord,
    startAudioRecord,
    stopAudioRecord,
    handleSend,
    handleFilesDirectUpload,
    recordingTime,
    speechLanguage,
    setSpeechLanguage,
    audioRecordingPaused,
    pauseAudioRecord,
    resumeAudioRecord,
    videoMicMuted,
    toggleVideoMic,
    refreshComments,
    toggleDiscardMessage,
    sendCustomMessage
  } = useChatController({
    conversationId: selectedChannel.id,
    currentUserId,
    fetchComments,
    onSendMessage,
    onFilesUpload,
    apiBaseUrl,
    tenantCode,
    userToken,
    organisationId,
    entityName,
    maxVideoDurationSeconds,
    resolveUrl,
    resolveConfig,
    initialScrollPosition: initialScrollPosition || (topSlot ? 'top' : 'bottom')
  });

  const [previewMediaUrl, setPreviewMediaUrl] = useState<string | null>(null);
  const [previewMediaType, setPreviewMediaType] = useState<ChatMediaType | null>(null);
  const [previewMediaName, setPreviewMediaName] = useState<string>('');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [activeMenuMsgId, setActiveMenuMsgId] = useState<string | null>(null);
  const [hoveredMsgId, setHoveredMsgId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [recomposingTableMsgId, setRecomposingTableMsgId] = useState<string | null>(null);
  const [draftTableData, setDraftTableData] = useState<TableData | null>(null);
  const [showInsertTableModal, setShowInsertTableModal] = useState<boolean>(false);
  const textareaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setActiveMenuMsgId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleCopyMessage = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMsgId(id);
    setActiveMenuMsgId(null);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleRecompose = (msg: any) => {
    setActiveMenuMsgId(null);
    setNewComment(msg.content);
    if (textareaRef.current) {
      textareaRef.current.innerText = msg.content;
      textareaRef.current.focus();
    }
  };

  const handleRecomposeTableSend = async (msg: any, updatedData: TableData) => {
    const newContent = replaceTableInContent(msg.content, updatedData);
    setRecomposingTableMsgId(null);
    if (sendCustomMessage) {
      await sendCustomMessage(newContent, msg.parent_comment_id, msg.images);
    }
  };

  const handleRecomposeTableCancel = () => {
    setRecomposingTableMsgId(null);
  };

  const getAbsoluteMediaUrl = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
      return url;
    }
    return resolveMediaUrl(url);
  };

  const handleToggleDiscard = (msgId: string, discard: boolean) => {
    if (onToggleDiscardMessage) {
      onToggleDiscardMessage(msgId, discard);
    } else if (toggleDiscardMessage) {
      toggleDiscardMessage(msgId, discard);
    }
  };

  const handleSubmitMessage = async (e?: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    if (draftTableData) {
      const tableHtml = tableDataToHtml(draftTableData);
      const textContent = newComment.trim();
      const combinedContent = textContent ? `${textContent}\n\n${tableHtml}` : tableHtml;
      const imagesToSend = [...uploadedImages];
      const parentReply = replyingTo;

      setDraftTableData(null);
      setNewComment('');
      setUploadedImages([]);
      setReplyingTo(null);

      if (sendCustomMessage) {
        await sendCustomMessage(combinedContent, parentReply?.id, imagesToSend);
      }
    } else {
      await handleSend(e);
    }
    setTimeout(() => {
      if (textareaRef.current) textareaRef.current.focus();
    }, 30);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFilesDirectUpload(files);
      setTimeout(() => {
        if (textareaRef.current) textareaRef.current.focus();
      }, 50);
    }
  };

  const activeTheme = theme || defaultTheme;

  return (
    <div
      tabIndex={0}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        fontFamily: activeTheme.fontFamily,
        position: 'relative'
      }}
    >
      {showHeader && (
        <ChatPanelHeaderDesktop
          selectedChannel={selectedChannel}
          refreshComments={refreshComments}
        />
      )}

      {topSlot && <div>{topSlot}</div>}

      {/* Messages list viewport */}
      <div
        ref={viewportRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-muted, white)'
        }}
      >
        {comments.length === 0 ? (
          <div style={{ margin: 'auto', color: 'var(--text-muted, gray)', fontSize: '0.85rem' }}>
            No messages in this chat. Type below to start the conversation.
          </div>
        ) : (
          comments.map(msg => {
            const isSystemMsg = Boolean(
              msg.metadata?.is_system_event ||
              (msg.created_by_id === 'system' && !msg.images?.length)
            );

            if (isSystemMsg) {
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    margin: '0.6rem 0',
                    textAlign: 'center'
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.35rem 0.85rem',
                      backgroundColor: 'var(--bg-muted, white)',
                      border: '1px solid var(--border-color, lightgray)',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary, gray)'
                    }}
                  >
                    <Info size={13} color="var(--primary, blue)" />
                    <span style={{ fontWeight: 600 }}>{msg.content}</span>
                  </div>
                </div>
              );
            }

            const senderId = msg.created_by?.id || msg.created_by_id || '';
            const localUid = currentUserId || (typeof localStorage !== 'undefined' ? (localStorage.getItem('erp_user_id') || localStorage.getItem('user_id') || '') : '');
            const isSelf = Boolean(
              (senderId && localUid && senderId === localUid) ||
              (senderId && currentUserId && senderId === currentUserId)
            );
            const name = msg.created_by?.name || msg.created_by?.display_name || 'User';
            const isDiscarded = Boolean(msg.metadata?.is_discarded);
            if (hideDiscarded && isDiscarded) return null;

            const parentMsg = msg.parent_comment || (msg.parent_comment_id ? comments.find(c => c.id === msg.parent_comment_id) : null);

            return (
              <ChatMessageBubble
                key={msg.id}
                msg={msg}
                isSelf={isSelf}
                name={name}
                isDiscarded={isDiscarded}
                activeTheme={activeTheme}
                hoveredMsgId={hoveredMsgId}
                setHoveredMsgId={setHoveredMsgId}
                activeMenuMsgId={activeMenuMsgId}
                setActiveMenuMsgId={setActiveMenuMsgId}
                copiedMsgId={copiedMsgId}
                setReplyingTo={setReplyingTo}
                handleToggleDiscard={handleToggleDiscard}
                handleCopyMessage={handleCopyMessage}
                handleRecompose={handleRecompose}
                recomposingTableMsgId={recomposingTableMsgId}
                handleRecomposeTableSend={handleRecomposeTableSend}
                handleRecomposeTableCancel={handleRecomposeTableCancel}
                getAbsoluteMediaUrl={getAbsoluteMediaUrl}
                setPreviewMediaUrl={setPreviewMediaUrl}
                setPreviewMediaType={setPreviewMediaType}
                setPreviewMediaName={setPreviewMediaName}
                parentMsg={parentMsg}
                isAdmin={isAdmin}
              />
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Scroll to Bottom button */}
      {showScrollBottom && (
        <button
          onClick={() => scrollToBottom()}
          style={{
            position: 'absolute',
            bottom: '80px',
            right: '24px',
            backgroundColor: 'var(--card-bg, white)',
            color: 'var(--text-secondary, gray)',
            border: '1px solid var(--border-color, lightgray)',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            zIndex: 10
          }}
        >
          <ArrowDown size={18} />
        </button>
      )}

      {/* Composer */}
      <ChatPanelComposer
        replyingTo={replyingTo}
        setReplyingTo={setReplyingTo}
        draftTableData={draftTableData}
        setDraftTableData={setDraftTableData}
        uploadedImages={uploadedImages}
        setUploadedImages={setUploadedImages}
        newComment={newComment}
        setNewComment={setNewComment}
        commentUploading={commentUploading}
        commentFileInputRef={commentFileInputRef}
        handleFilesDirectUpload={handleFilesDirectUpload}
        showAttachMenu={showAttachMenu}
        setShowAttachMenu={setShowAttachMenu}
        startCamera={startCamera}
        startVideoRecord={startVideoRecord}
        langMenuOpen={langMenuOpen}
        setLangMenuOpen={setLangMenuOpen}
        speechLanguage={speechLanguage}
        setSpeechLanguage={setSpeechLanguage}
        speechActive={speechActive}
        toggleSpeechRecognition={toggleSpeechRecognition}
        setShowInsertTableModal={setShowInsertTableModal}
        orderItems={orderItems}
        orderCaption={orderCaption}
        audioRecording={audioRecording}
        recordingTime={recordingTime}
        audioRecordingPaused={audioRecordingPaused}
        pauseAudioRecord={pauseAudioRecord}
        resumeAudioRecord={resumeAudioRecord}
        stopAudioRecord={stopAudioRecord}
        startAudioRecord={startAudioRecord}
        handleSend={handleSubmitMessage}
        activeTheme={activeTheme}
        textareaRef={textareaRef}
        handleInputText={(e) => setNewComment(e.currentTarget.innerText)}
        handleKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmitMessage(e);
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmitMessage(e);
        }}
      />

      {/* Camera Live Preview Overlay */}
      <ChatPanelCameraOverlay
        cameraActive={cameraActive}
        stopCamera={stopCamera}
        recordingVideo={recordingVideo}
        recordingTime={recordingTime}
        maxVideoDurationSeconds={maxVideoDurationSeconds}
        videoRef={videoRef}
        facingMode={facingMode}
        toggleCameraFacing={toggleCameraFacing}
        videoMicMuted={videoMicMuted}
        toggleVideoMic={toggleVideoMic}
        capturePhoto={capturePhoto}
        startVideoRecord={startVideoRecord}
        stopVideoRecord={stopVideoRecord}
      />

      {/* Insert Table Modal */}
      <InsertTableModal
        isOpen={showInsertTableModal}
        onClose={() => setShowInsertTableModal(false)}
        orderItems={orderItems}
        orderCaption={orderCaption}
        onInsert={(tableData) => {
          setDraftTableData(tableData);
          setShowInsertTableModal(false);
        }}
      />

      {/* Preview media modal overlay */}
      <ChatPanelMediaPreviewModal
        previewMediaUrl={previewMediaUrl}
        previewMediaType={previewMediaType}
        previewMediaName={previewMediaName}
        onClose={() => {
          setPreviewMediaUrl(null);
          setPreviewMediaType(null);
        }}
      />
    </div>
  );
};
