import React, { useState, useRef, useEffect } from 'react';
import { ArrowDown, Info, RefreshCw } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { useChatController } from '../hooks/useChatController';
import { ChatPanelMobileProps, defaultTheme, ChatMediaType, ChatTheme } from './ChatPanel.types';
import { TableData } from '../types/table';
import { replaceTableInContent, tableDataToHtml } from '../utils/tableHtmlConverter';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatPanelComposer } from './ChatPanelComposer';
import { ChatPanelCameraOverlay } from './ChatPanelCameraOverlay';
import { ChatPanelMediaPreviewModal } from './ChatPanelMediaPreviewModal';
import { InsertTableModal } from './table/InsertTableModal';

const defaultMobileTheme: ChatTheme = {
  primaryColor: 'var(--primary, teal)',
  bubbleSelfBg: 'rgba(16, 185, 129, 0.15)',
  bubbleSelfText: 'var(--text-primary, black)',
  bubbleOtherBg: 'var(--card-bg, white)',
  bubbleOtherText: 'var(--text-primary, black)',
  bubbleSelfBorder: 'none',
  bubbleOtherBorder: 'none',
  fontFamily: '"Outfit", "Inter", sans-serif'
};

export const ChatPanelMobile: React.FC<ChatPanelMobileProps> = ({
  selectedChannel,
  currentUserId,
  fetchComments,
  onSendMessage,
  onFilesUpload,
  onToggleDiscardMessage,
  isAdmin = false,
  showHeader = true,
  theme = defaultMobileTheme,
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

  const [visualHeight, setVisualHeight] = useState<number | null>(null);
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
    const vv = window.visualViewport;
    if (!vv) return;

    let lastHeight = vv.height;
    setVisualHeight(vv.height);

    const onVisualResize = () => {
      if (Math.abs(vv.height - lastHeight) > 50) {
        lastHeight = vv.height;
        setVisualHeight(vv.height);
      }
    };

    vv.addEventListener('resize', onVisualResize);
    return () => {
      vv.removeEventListener('resize', onVisualResize);
    };
  }, []);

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

  const activeTheme = theme || defaultMobileTheme;

  return (
    <div
      tabIndex={0}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: visualHeight ? `${visualHeight}px` : '100%',
        maxHeight: '100%',
        width: '100%',
        overflow: 'hidden',
        fontFamily: activeTheme.fontFamily,
        position: 'relative',
        backgroundColor: 'var(--bg-muted, beige)'
      }}
    >
      {showHeader && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderBottom: '1px solid var(--border-color, lightgray)',
            backgroundColor: 'var(--card-bg, white)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                fontSize: '0.95rem',
                fontWeight: 800,
                color: 'var(--text-primary, black)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {selectedChannel.owner_name || 'Support Chat'}
            </h3>
            <span
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-secondary, gray)',
                fontWeight: 600,
                marginTop: '0.05rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {selectedChannel.created_by?.name || 'Customer User'}
            </span>
          </div>
          <button
            type="button"
            onClick={refreshComments}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary, gray)',
              cursor: 'pointer',
              padding: '0.4rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              outline: 'none'
            }}
            title="Refresh chat"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      )}

      {topSlot && <div>{topSlot}</div>}

      {/* Messages list viewport */}
      <div
        ref={viewportRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          overscrollBehaviorY: 'contain',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
          padding: '0.75rem 0.85rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          position: 'relative',
          backgroundColor: 'var(--bg-muted, beige)'
        }}
      >
        {comments.length === 0 ? (
          <div style={{ margin: 'auto', color: 'var(--text-muted, gray)', fontSize: '0.8rem' }}>
            No messages. Type below to start.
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
                    margin: '0.5rem 0',
                    textAlign: 'center'
                  }}
                >
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.3rem 0.75rem',
                      backgroundColor: 'var(--bg-muted, white)',
                      border: '1px solid var(--border-color, lightgray)',
                      borderRadius: '9999px',
                      fontSize: '0.72rem',
                      color: 'var(--text-secondary, gray)'
                    }}
                  >
                    <Info size={12} color="var(--primary, blue)" />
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
            bottom: '75px',
            right: '18px',
            backgroundColor: 'var(--card-bg, white)',
            color: 'var(--text-secondary, gray)',
            border: '1px solid var(--border-color, lightgray)',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            cursor: 'pointer',
            zIndex: 10
          }}
        >
          <ArrowDown size={16} />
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
