import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Smile,
  Mic,
  Send,
  Camera,
  Search,
  ChevronsDown,
  Table as TableIcon,
  Type,
  Maximize2,
  Minimize2,
  X
} from 'lucide-react';
import { WhatsAppChatRoomProps } from './WhatsAppChatRoom.types';
import { WhatsAppMessageBubble, WhatsAppMessageProps } from './WhatsAppMessageBubble';
import { buildReplyStats, scrollToAndFlashMessage } from './messageBubbleHelpers';
import { useChatSearch } from './useChatSearch';
import { useWhatsAppReplyState } from './useWhatsAppReplyState';
import { WhatsAppChatSearchBar } from './WhatsAppChatSearchBar';
import { WhatsAppDatePill } from './WhatsAppDatePill';
import { isSameDay, formatDateDivider, getMessageDate } from '../../utils/dateUtils';
import { WhatsAppReplyBanner } from './WhatsAppReplyBanner';
import { WhatsAppAttachmentMenu } from './WhatsAppAttachmentMenu';
import { WhatsAppVoiceRecordingBar, WhatsAppMicButton } from './WhatsAppVoiceRecorder';
import { useAudio } from '../../hooks/useAudio';
import { WhatsAppEmojiPicker } from './WhatsAppEmojiPicker';
import { WhatsAppFormattingToolbar, applyFormattingToEditor, insertEmojiToEditor, htmlToWhatsAppMarkdown } from './WhatsAppFormattingToolbar';
import { applyCleanedPasteToTextarea } from './WhatsAppFormattingToolbar.utils';
import { parseFormattedText } from '../../utils/textParser';
import { focusEditorAndPlaceCaretAtEnd } from '../../utils/editorFocusUtils';
import { useWhatsAppComposeDraft } from '../../hooks/useWhatsAppComposeDraft';
import { WhatsAppRichInput } from './WhatsAppRichInput';
import { styles } from './WhatsAppChatRoom.mobile.styles';
import { CameraCaptureModal, DocumentScannerModal, ImageLightboxModal, WhatsAppImageLightbox, tryNativeCapacitorDocScan } from '@geeksman/core-ui';
import { WhatsAppGroupInfoMobile } from './WhatsAppGroupInfo.mobile';
import { WhatsAppOrderInfoMobile } from './WhatsAppOrderInfo.mobile';
import { WhatsAppTicketTransferModalMobile } from './WhatsAppTicketTransferModal.mobile';
import { InsertTableModal } from '../table/InsertTableModal';
import { ChatTableEditor } from '../table/ChatTableEditor';
import { tableDataToHtml, isTableContent, replaceTableInContent, detectAndParseClipboardTable } from '../../utils/tableHtmlConverter';
import { TableData } from '../../types/table';
import { createOrderItemsTableData } from '../../utils/orderTableUtils';
import { uploadMediaFile } from '../../utils/uploadUtils';
import { usePrependScrollAnchor } from '../../hooks/usePrependScrollAnchor';

export const WhatsAppChatRoomMobile: React.FC<WhatsAppChatRoomProps> = ({
  channelId,
  title,
  subtitle = 'online',
  avatarText = 'WA',
  avatarIcon,
  avatarBg = '#E0F2FE',
  isGroup = false,
  isOrder = false,
  messages,
  currentUserId,
  onBack,
  onSendMessage,
  onSendVoiceNote,
  onSendImage,
  onSendImages,
  onSendDocument,
  onAttachOptionClick,
  onCallClick,
  customCardComponent,
  groupDescription,
  members = [],
  createdAt,
  onAddMember,
  onAddParticipants,
  onRemoveMember,
  onSelectMember,
  onExitGroup,
  isAdmin = false,
  canDeleteGroup,
  onUpdateGroupInfo,
  onUploadGroupIcon,
  groupSettings,
  onUpdateGroupSettings,
  onDeleteGroup,
  onDeleteChat,
  onDeleteChatForMe,
  onClearChat,
  onDeleteMessage,
  onForwardMessage,
  onToggleDiscardMessage,
  onRetryMessage,
  orderCode,
  customerName,
  orderStatus,
  totalAmount,
  shippingAddress,
  orderDate,
  orderItems = [],
  onUpdatePackedQty,
  onMarkPacked,
  onAttachPhoto,
  ticketId,
  ticketTitle,
  currentAssigneeName,
  currentBranchCode,
  currentBranchName,
  branches,
  staffList,
  onTransferTicket,
  onRefreshStaff,
  isRefreshingStaff,
  onSearchStaff,
  menuActions,
  onHeaderClick,
  enableImageEditor = true,
  enableDocumentViewer = true,
  autoFocus = false,
  onSearchMessages,
  onEnsureMessageVisible,
  replyRequest,
  onReplyQuoteFallback,
}) => {
  const chatSearch = useChatSearch({
    channelId,
    messages,
    onSearchMessages,
    onEnsureMessageVisible,
  });
  const {
    inputText,
    setInputText,
    draftTableData,
    setDraftTableData,
    clearDraft,
  } = useWhatsAppComposeDraft(channelId, currentUserId);
  const handleScrolledUpForReply = useCallback(() => {
    userHasScrolledUpRef.current = true;
    setShowScrollBottom(true);
  }, []);
  const { replyingTo, setReplyingTo, handleReplyQuoteClick } = useWhatsAppReplyState({
    replyRequest,
    onReplyQuoteFallback,
    onScrolledUp: handleScrolledUpForReply,
  });
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
  const {
    isRecordingVoice,
    startVoiceRecording,
    cancelVoiceRecording,
    sendVoiceRecording,
    recorder,
  } = useAudio({
    onSendVoiceNote,
    onSendMessage,
    onSendImage,
    replyToMsgId: replyingTo?.id,
    folder: 'samwad_audio',
  });
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [isOrderInfoOpen, setIsOrderInfoOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    url: string;
    caption?: string;
    isComposing?: boolean;
    file?: File;
    images?: Array<{ id: string; url: string; file?: File; caption?: string }>;
    initialIndex?: number;
  }>({
    isOpen: false,
    url: ''
  });
  const [recomposingTableMsgId, setRecomposingTableMsgId] = useState<string | null>(null);
  const isRecomposingRef = useRef<boolean>(false);
  isRecomposingRef.current = Boolean(recomposingTableMsgId);
  const [isComposerExpanded, setIsComposerExpanded] = useState<boolean>(false);
  const [showInsertTableModal, setShowInsertTableModal] = useState<boolean>(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [isDocScannerOpen, setIsDocScannerOpen] = useState<boolean>(false);

  const textInputRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatStreamRef = useRef<HTMLDivElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [unreadBelowCount, setUnreadBelowCount] = useState<number>(0);
  const isInitialMountRef = useRef(true);
  const userHasScrolledUpRef = useRef(false);
  const prevMessagesCountRef = useRef<number>(messages.length);
  const { captureScrollSnapshot, wasPrependRef } = usePrependScrollAnchor(chatStreamRef, messages, channelId);

  const scrollToBottom = useCallback((smooth = false) => {
    const el = chatStreamRef.current;
    if (el) {
      if (smooth) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      } else {
        el.scrollTop = el.scrollHeight;
      }
    }
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const handleStreamScroll = () => {
    const el = chatStreamRef.current;
    if (!el) return;
    captureScrollSnapshot();
    const { scrollTop, scrollHeight, clientHeight } = el;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    // Show scroll-to-bottom button when user has scrolled up by more than 80px
    const isScrolledUp = distanceFromBottom > 80;
    userHasScrolledUpRef.current = isScrolledUp;
    setShowScrollBottom(isScrolledUp);
  };

  const replyStats = useMemo(() => buildReplyStats(messages), [messages]);
  const replyCycleIdxRef = useRef<Record<string, number>>({});
  const isReplyTrackingEnabled = Boolean(isGroup && groupSettings?.track_reply_status);

  const handleReplyCountClick = useCallback((parentMsgId: string) => {
    const replyIds = replyStats.replyIdsByParent.get(String(parentMsgId));
    if (!replyIds || replyIds.length === 0) return;
    const prevIdx = replyCycleIdxRef.current[parentMsgId] ?? -1;
    const nextIdx = (prevIdx + 1) % replyIds.length;
    replyCycleIdxRef.current[parentMsgId] = nextIdx;
    if (scrollToAndFlashMessage(replyIds[nextIdx])) {
      userHasScrolledUpRef.current = true;
      setShowScrollBottom(true);
    }
  }, [replyStats]);

  // Dynamically listen to visualViewport resize when virtual keyboard opens on mobile
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;

    const handleResize = () => {
      setViewportHeight(vv.height);
      setTimeout(() => {
        if (!userHasScrolledUpRef.current && !isRecomposingRef.current) {
          scrollToBottom(true);
        }
        handleStreamScroll();
      }, 50);
    };

    vv.addEventListener('resize', handleResize);
    vv.addEventListener('scroll', handleResize);

    return () => {
      vv.removeEventListener('resize', handleResize);
      vv.removeEventListener('scroll', handleResize);
    };
  }, [scrollToBottom]);

  // When opening a chat or switching channels, automatically scroll to the bottom immediately
  useEffect(() => {
    userHasScrolledUpRef.current = false;
    setUnreadBelowCount(0);
    prevMessagesCountRef.current = messages.length;
    isInitialMountRef.current = true;

    // Instant initial snap to bottom (no animation delay)
    scrollToBottom(false);

    // Multi-tick frames to ensure layout, bubble rendering, and font settlement stay pinned at the bottom
    const raf = requestAnimationFrame(() => scrollToBottom(false));
    const t1 = setTimeout(() => scrollToBottom(false), 50);
    const t2 = setTimeout(() => scrollToBottom(false), 150);
    const t3 = setTimeout(() => scrollToBottom(false), 300);
    const t4 = setTimeout(() => {
      scrollToBottom(false);
      isInitialMountRef.current = false;
    }, 600);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [channelId, scrollToBottom]);

  // Auto-focus message input box when opening a chat, switching channels, or clicking a group
  useEffect(() => {
    if (autoFocus === false) return;

    const focusInput = () => {
      focusEditorAndPlaceCaretAtEnd(textInputRef.current);
    };

    focusInput();
    const raf = requestAnimationFrame(focusInput);
    const t = setTimeout(focusInput, 50);

    const handleFocusEvent = () => {
      focusInput();
    };

    window.addEventListener('samwad_focus_message_input', handleFocusEvent);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
      window.removeEventListener('samwad_focus_message_input', handleFocusEvent);
    };
  }, [channelId, autoFocus]);

  // Auto-focus compose input when user clicks Reply
  useEffect(() => {
    if (replyingTo) {
      focusEditorAndPlaceCaretAtEnd(textInputRef.current);
      const t = setTimeout(() => {
        focusEditorAndPlaceCaretAtEnd(textInputRef.current);
      }, 50);
      return () => clearTimeout(t);
    }
  }, [replyingTo]);

  // Auto-scroll when messages change (initial load arriving, or new message sent/received)
  useEffect(() => {
    const prevCount = prevMessagesCountRef.current;
    prevMessagesCountRef.current = messages.length;

    if (wasPrependRef.current) {
      wasPrependRef.current = false;
      return;
    }

    if (userHasScrolledUpRef.current || isRecomposingRef.current) {
      if (messages.length > prevCount) {
        setUnreadBelowCount((c) => c + (messages.length - prevCount));
      }
      return;
    }

    setUnreadBelowCount(0);
    const smooth = !isInitialMountRef.current;
    scrollToBottom(smooth);
    const timer = setTimeout(() => {
      if (!userHasScrolledUpRef.current && !isRecomposingRef.current) {
        scrollToBottom(smooth);
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [messages.length, scrollToBottom]);

  // Keep pinned to bottom when images or other media finish loading in the chat stream
  useEffect(() => {
    const el = chatStreamRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    let prevScrollHeight = el.scrollHeight;
    const ro = new ResizeObserver(() => {
      if (el.scrollHeight !== prevScrollHeight) {
        prevScrollHeight = el.scrollHeight;
        if (!userHasScrolledUpRef.current && !isRecomposingRef.current) {
          scrollToBottom(false);
        }
      }
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, [scrollToBottom]);

  const [manualToolbarOpen, setManualToolbarOpen] = useState<boolean>(false);
  const [hasTextSelection, setHasTextSelection] = useState<boolean>(false);
  const isNativeApp = typeof (window as any).Capacitor !== 'undefined' &&
    typeof (window as any).Capacitor.isNativePlatform === 'function' &&
    (window as any).Capacitor.isNativePlatform();
  const isToolbarVisible = manualToolbarOpen || (isNativeApp ? hasTextSelection : false);

  const isSubmittingRef = useRef<boolean>(false);

  const handleSend = (e?: React.FormEvent, overrideText?: string) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSubmittingRef.current) return;

    const currentText = overrideText !== undefined ? overrideText : inputText;

    if (draftTableData) {
      isSubmittingRef.current = true;
      setTimeout(() => { isSubmittingRef.current = false; }, 600);
      const tableHtml = tableDataToHtml(draftTableData);
      const fullContent = currentText.trim()
        ? `${currentText.trim()}\n\n${tableHtml}`
        : tableHtml;
      onSendMessage(fullContent, replyingTo?.id);
      clearDraft();
      if (textInputRef.current) textInputRef.current.innerHTML = '';
      setManualToolbarOpen(false);
      setHasTextSelection(false);
      setReplyingTo(null);
      if (textInputRef.current && document.activeElement !== textInputRef.current) {
        textInputRef.current.focus({ preventScroll: true });
      }
      return;
    }

    if (!currentText.trim()) return;
    isSubmittingRef.current = true;
    setTimeout(() => { isSubmittingRef.current = false; }, 600);
    onSendMessage(currentText.trim(), replyingTo?.id);
    clearDraft();
    if (textInputRef.current) textInputRef.current.innerHTML = '';
    setManualToolbarOpen(false);
    setHasTextSelection(false);
    setReplyingTo(null);
    if (textInputRef.current && document.activeElement !== textInputRef.current) {
      textInputRef.current.focus({ preventScroll: true });
    }
  };

  const handleRecompose = (msg: WhatsAppMessageProps) => {
    // Recompose both tables and text messages in-place directly within the message bubble
    setRecomposingTableMsgId(msg.id);
  };

  const handleRecomposeSend = (msg: WhatsAppMessageProps, updated: string | TableData, photos?: string[]) => {
    setRecomposingTableMsgId(null);
    const textContent = typeof updated === 'string'
      ? updated.trim()
      : replaceTableInContent(msg.content || '', updated).trim();

    if (photos && photos.length > 0) {
      if (onSendImage) {
        onSendImage(photos[0], textContent, msg.id, undefined, photos);
      } else {
        onSendMessage(textContent ? `📷 ${textContent}\n${photos[0]}` : photos[0], msg.id);
      }
    } else if (textContent) {
      onSendMessage(textContent, msg.id);
    }
  };

  const handleRecomposeCancel = () => {
    setRecomposingTableMsgId(null);
  };

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Open in-app CameraCaptureModal across all mobile devices
  const handleCameraClick = () => {
    setIsCameraModalOpen(true);
  };

  const handleScannedFiles = (files: File[]) => {
    if (files.length === 0) return;
    if (enableImageEditor === false) {
      files.forEach((f) => handleImageFileSelected(f));
      return;
    }
    const baseTs = Date.now();
    const mapped = files.map((file, idx) => ({
      id: `scan-${baseTs}-${idx}`,
      url: URL.createObjectURL(file),
      file,
      caption: '',
    }));
    setLightboxState((prev) => {
      if (prev.isOpen && prev.isComposing) {
        return {
          ...prev,
          url: mapped[mapped.length - 1].url,
          file: mapped[mapped.length - 1].file,
          images: [...(prev.images || []), ...mapped],
        };
      }
      return {
        isOpen: true,
        url: mapped[0].url,
        caption: '',
        isComposing: true,
        file: mapped[0].file,
        images: mapped,
      };
    });
  };

  const handleScanDocClick = async () => {
    const nativeFiles = await tryNativeCapacitorDocScan(10);
    if (nativeFiles !== null) {
      if (nativeFiles.length > 0) {
        handleScannedFiles(nativeFiles);
      }
      return;
    }
    setIsDocScannerOpen(true);
  };

  const handleSelectEmoji = (emoji: string) => {
    insertEmojiToEditor(textInputRef.current, emoji, setInputText);
  };

  const handleUploadGenericDoc = async (file: File) => {
    let docUrl = '';
    try {
      docUrl = await uploadMediaFile(file, 'samwad_docs');
    } catch (err) {
      console.error('Failed to upload document:', err);
    }
    const sizeKb = Math.round(file.size / 1024);
    const docName = file.name;
    const caption = `📎 Document: ${docName}${sizeKb ? ` (${sizeKb} KB)` : ''}`;
    if (onSendDocument) {
      onSendDocument(docUrl, docName, replyingTo?.id, file);
    } else if (onSendImage) {
      onSendImage(docUrl, caption, replyingTo?.id, file);
    } else {
      const text = docUrl ? `${caption}\n${docUrl}` : caption;
      onSendMessage(text, replyingTo?.id);
    }
  };

  const handleCloseLightbox = useCallback(() => {
    setLightboxState({ isOpen: false, url: '' });
  }, []);

  const handleImageFilesSelected = (files: File[]) => {
    if (files.length === 0) return;
    if (files.length === 1) {
      handleImageFileSelected(files[0]);
      return;
    }

    if (enableImageEditor === false) {
      files.forEach((file) => {
        uploadMediaFile(file, 'samwad')
          .then((uploaded) => {
            const finalUrl = uploaded || URL.createObjectURL(file);
            if (onSendImage) {
              onSendImage(finalUrl, '', replyingTo?.id, file);
            } else {
              onSendMessage(finalUrl, replyingTo?.id);
            }
          })
          .catch((err) => {
            console.error('Failed to upload image directly:', err);
          });
      });
      return;
    }

    const items = files.map((f, i) => ({
      id: `img-${Date.now()}-${i}`,
      url: URL.createObjectURL(f),
      file: f,
      caption: '',
    }));

    setLightboxState({
      isOpen: true,
      url: items[0].url,
      caption: '',
      isComposing: true,
      file: items[0].file,
      images: items,
    });
  };

  const handleImageFileSelected = (file: File) => {
    if (enableImageEditor === false) {
      uploadMediaFile(file, 'samwad')
        .then((uploaded) => {
          const finalUrl = uploaded || URL.createObjectURL(file);
          if (onSendImage) {
            onSendImage(finalUrl, '', replyingTo?.id, file);
          } else {
            onSendMessage(finalUrl, replyingTo?.id);
          }
        })
        .catch((err) => {
          console.error('Failed to upload image directly:', err);
        });
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setLightboxState({
      isOpen: true,
      url: previewUrl,
      caption: '',
      isComposing: true,
      file,
      images: [
        {
          id: `img-${Date.now()}-0`,
          url: previewUrl,
          file,
          caption: '',
        },
      ],
    });
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // 1. Files / Screenshots / Image paste
    const files = e.clipboardData?.files;
    if (files && files.length > 0) {
      const imageFiles: File[] = [];
      const docFiles: File[] = [];
      Array.from(files).forEach((f) => {
        if (f.type.startsWith('image/')) imageFiles.push(f);
        else docFiles.push(f);
      });

      if (imageFiles.length > 0) {
        e.preventDefault();
        handleImageFilesSelected(imageFiles);
        return;
      } else if (docFiles.length > 0) {
        e.preventDefault();
        handleUploadGenericDoc(docFiles[0]);
        return;
      }
    }

    // 2. Table paste (Excel/Sheets HTML, TSV, Markdown)
    const tableData = detectAndParseClipboardTable(e.clipboardData);
    if (tableData) {
      e.preventDefault();
      setDraftTableData(tableData);
      return;
    }

    // 3. Normal text paste
  };

  // Process captured/selected photo
  const handleFileCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleImageFilesSelected(files);
    }
    e.target.value = '';
  };

  // Process document upload
  const handleDocSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadGenericDoc(file);
    }
    e.target.value = '';
  };

  const handleSelectAttachment = (optionId: string) => {
    if (optionId === 'camera') {
      handleCameraClick();
    } else if (optionId === 'scan_document') {
      void handleScanDocClick();
    } else if (optionId === 'photos' || optionId === 'gallery') {
      galleryInputRef.current?.click();
    } else if (optionId === 'document') {
      docInputRef.current?.click();
    } else if (optionId === 'voice_note') {
      startVoiceRecording(true);
    } else if (optionId === 'order_table') {
      if (orderItems && orderItems.length > 0) {
        setDraftTableData(createOrderItemsTableData(orderItems as any, orderCode ? `Order #${orderCode} Items` : 'Order Items & Quantities'));
      } else {
        setShowInsertTableModal(true);
      }
    } else if (optionId === 'insert_table' || optionId === 'table') {
      setShowInsertTableModal(true);
    } else if (onAttachOptionClick) {
      onAttachOptionClick(optionId);
    }
  };

  const isTicketChannel = Boolean(
    channelId?.startsWith('tkt-') ||
    channelId?.startsWith('ticket-') ||
    ticketId
  );

  const isOrderChannel = Boolean(
    isOrder ||
    channelId?.startsWith('ord-') ||
    isTicketChannel ||
    (orderItems && orderItems.length > 0) ||
    avatarText === '📦'
  );

  const handleHeaderClick = () => {
    if (onHeaderClick) {
      onHeaderClick();
      return;
    }
    if (isGroup) {
      setIsGroupInfoOpen(true);
    } else if (isOrderChannel) {
      setIsOrderInfoOpen(true);
    }
  };

  return (
    <div
      style={{
        ...styles.roomContainer,
        height: viewportHeight ? `${viewportHeight}px` : '100dvh',
        maxHeight: viewportHeight ? `${viewportHeight}px` : '100dvh'
      }}
    >
      {/* Hidden Real Device File & Camera Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileCapture}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileCapture}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
        style={{ display: 'none' }}
        onChange={handleDocSelect}
      />

      {/* 1. Mobile Emerald App Bar */}
      <header style={styles.header}>
        <div
          style={{ ...styles.headerLeft, cursor: (isGroup || isOrderChannel) ? 'pointer' : 'default' }}
          onClick={handleHeaderClick}
        >
          <button
            style={styles.backBtn}
            onClick={(e) => {
              e.stopPropagation();
              onBack();
            }}
            type="button"
            aria-label="Back"
          >
            <ArrowLeft size={22} color="#ffffff" />
          </button>

          <div
            style={{ ...styles.avatar, backgroundColor: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {avatarIcon ? (
              avatarIcon
            ) : typeof avatarText === 'object' && avatarText !== null ? (
              avatarText
            ) : (
              <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#334155' }}>
                {avatarText}
              </span>
            )}
          </div>

          <div
            style={styles.titleContainer}
          >
            <div style={styles.headerTitle}>{title}</div>
            <div style={styles.headerSubtitle}>{subtitle}</div>
          </div>
        </div>

        <div style={styles.headerActions}>
          <button
            style={styles.iconBtn}
            type="button"
            title="Search in chat"
            aria-label="Search in chat"
            data-testid="chat-search-btn"
            onClick={chatSearch.toggleSearch}
          >
            <Search size={20} color="#ffffff" />
          </button>
          <div style={{ position: 'relative' }}>
            <button
              style={styles.iconBtn}
              type="button"
              aria-label="More"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <MoreVertical size={20} color="#ffffff" />
            </button>
            {menuOpen && (
              <div style={styles.menuDropdown} onClick={() => setMenuOpen(false)}>
                {isGroup && (
                  <button
                    style={styles.menuItem}
                    onClick={() => {
                      setMenuOpen(false);
                      setIsGroupInfoOpen(true);
                    }}
                  >
                    Group info
                  </button>
                )}
                {isOrderChannel && (
                  <button
                    style={styles.menuItem}
                    onClick={() => {
                      setMenuOpen(false);
                      setIsOrderInfoOpen(true);
                    }}
                  >
                    Order details & team
                  </button>
                )}
                {(isTicketChannel || onTransferTicket) && (
                  <button
                    style={styles.menuItem}
                    onClick={() => {
                      setMenuOpen(false);
                      setIsTransferModalOpen(true);
                    }}
                  >
                    Transfer ticket
                  </button>
                )}
                {menuActions && menuActions.map((action) => (
                  <button
                    key={action.id}
                    style={{
                      ...styles.menuItem,
                      color: action.variant === 'danger' ? '#EF4444' : undefined,
                    }}
                    onClick={() => {
                      setMenuOpen(false);
                      action.onClick();
                    }}
                  >
                    {action.icon}
                    <span>{action.label}</span>
                  </button>
                ))}
                {isGroup ? (
                  <>
                    {onClearChat && (isAdmin || groupSettings?.allow_member_clear_chat) && (
                      <button
                        style={styles.menuItem}
                        onClick={() => {
                          setMenuOpen(false);
                          if (onClearChat) onClearChat();
                        }}
                      >
                        Clear chat
                      </button>
                    )}
                    {onExitGroup && (
                      <button
                        style={styles.menuItem}
                        onClick={() => {
                          setMenuOpen(false);
                          if (onExitGroup) onExitGroup();
                        }}
                      >
                        Exit group
                      </button>
                    )}
                    {isAdmin && onDeleteGroup && (
                      <button
                        style={{ ...styles.menuItem, color: '#EA4335' }}
                        onClick={() => {
                          setMenuOpen(false);
                          if (onDeleteGroup) onDeleteGroup();
                        }}
                      >
                        Delete group
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    {onClearChat && (
                      <button
                        style={styles.menuItem}
                        onClick={() => {
                          setMenuOpen(false);
                          if (onClearChat) onClearChat();
                        }}
                      >
                        Clear chat
                      </button>
                    )}
                    {onDeleteChatForMe && (
                      <button
                        style={styles.menuItem}
                        onClick={() => {
                          setMenuOpen(false);
                          if (onDeleteChatForMe) onDeleteChatForMe();
                        }}
                      >
                        Delete for me
                      </button>
                    )}
                    {onDeleteChat && (
                      <button
                        style={{ ...styles.menuItem, color: '#EA4335' }}
                        onClick={() => {
                          setMenuOpen(false);
                          if (onDeleteChat) onDeleteChat();
                        }}
                      >
                        Delete chat
                      </button>
                    )}
                    <button
                      style={styles.menuItem}
                      onClick={() => {
                        setMenuOpen(false);
                        if (onBack) onBack();
                      }}
                    >
                      Close chat
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {chatSearch.isSearchOpen && (
        <WhatsAppChatSearchBar
          variant="mobile"
          searchQuery={chatSearch.searchQuery}
          isSearching={chatSearch.isSearching}
          matchCount={chatSearch.matches.length}
          activeMatchIndex={chatSearch.activeMatchIndex}
          onChangeQuery={chatSearch.setSearchQuery}
          onNext={chatSearch.goNext}
          onPrev={chatSearch.goPrev}
          onClose={chatSearch.closeSearch}
        />
      )}

      {/* WhatsApp Ticket Transfer Drawer */}
      {(isTicketChannel || onTransferTicket) && (
        <WhatsAppTicketTransferModalMobile
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
          ticketId={ticketId || channelId.replace('tkt-', '').replace('ticket-', '')}
          ticketTitle={ticketTitle || title}
          currentAssigneeName={currentAssigneeName}
          currentBranchCode={currentBranchCode}
          currentBranchName={currentBranchName}
          branches={branches}
          staffList={staffList || members}
          onTransfer={async (newStaffId, reason, branchCode) => {
            if (onTransferTicket) {
              await onTransferTicket(newStaffId, reason, branchCode);
            }
          }}
        />
      )}

      {/* WhatsApp Group Info Drawer */}
      {isGroup && (
        <WhatsAppGroupInfoMobile
          isOpen={isGroupInfoOpen}
          onClose={() => setIsGroupInfoOpen(false)}
          groupId={channelId}
          groupTitle={title}
          groupDescription={groupDescription}
          groupAvatarText={avatarText}
          groupAvatarBg={avatarBg}
          groupAvatarIcon={avatarIcon}
          createdAt={createdAt}
          members={members}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          canDeleteGroup={canDeleteGroup}
          onUpdateGroupInfo={onUpdateGroupInfo}
          onUploadGroupIcon={onUploadGroupIcon}
          groupSettings={groupSettings}
          onUpdateGroupSettings={onUpdateGroupSettings}
          staffList={staffList}
          onAddMember={onAddMember}
          onAddParticipants={onAddParticipants}
          onRemoveMember={onRemoveMember}
          onSelectMember={(m) => {
            setIsGroupInfoOpen(false);
            if (onSelectMember) onSelectMember(m);
          }}
          onExitGroup={() => {
            setIsGroupInfoOpen(false);
            if (onExitGroup) onExitGroup();
          }}
          onDeleteGroup={onDeleteGroup ? () => {
            setIsGroupInfoOpen(false);
            onDeleteGroup();
          } : undefined}
          onDeleteChatForMe={onDeleteChatForMe ? () => {
            setIsGroupInfoOpen(false);
            onDeleteChatForMe();
          } : undefined}
          onClearChat={onClearChat ? () => {
            setIsGroupInfoOpen(false);
            onClearChat();
          } : undefined}
          onRefreshStaff={onRefreshStaff}
          isRefreshingStaff={isRefreshingStaff}
          onSearchStaff={onSearchStaff}
        />
      )}

      {/* WhatsApp Order Info Drawer */}
      {isOrderChannel && (
        <WhatsAppOrderInfoMobile
          isOpen={isOrderInfoOpen}
          onClose={() => setIsOrderInfoOpen(false)}
          orderId={channelId.replace('ord-', '')}
          orderCode={orderCode || (title.includes('•') ? title.split('•')[0].trim() : title)}
          customerName={customerName || (title.includes('•') ? title.split('•')[1].trim() : 'Direct Customer')}
          status={orderStatus || 'picking'}
          totalAmount={totalAmount}
          orderDate={orderDate}
          shippingAddress={shippingAddress}
          items={orderItems}
          participants={members}
          currentUserId={currentUserId}
          onUpdatePackedQty={onUpdatePackedQty}
          onMarkPacked={onMarkPacked}
          onAttachPhoto={onAttachPhoto}
          onSelectParticipant={(p) => {
            setIsOrderInfoOpen(false);
            if (onSelectMember) onSelectMember(p);
          }}
        />
      )}

      {/* 2. Message Stream Container with Beige Doodle Wallpaper */}
      <div ref={chatStreamRef} onScroll={handleStreamScroll} style={styles.chatStream} className="wa-doodle-bg">
        {/* Embedded Card */}
        {customCardComponent && (
          <div style={styles.customCardWrapper}>
            {customCardComponent}
          </div>
        )}

        {messages.map((msg, idx) => {
          const msgDate = getMessageDate(msg);
          const prevMsg = idx > 0 ? messages[idx - 1] : null;
          const prevDate = prevMsg ? getMessageDate(prevMsg) : null;
          const showDateDivider = Boolean(msgDate && (!prevDate || !isSameDay(msgDate, prevDate)));
          const dateDividerText = showDateDivider && msgDate ? formatDateDivider(msgDate) : '';

          const isMsgSelf = msg.isSelf || (currentUserId && msg.senderId === currentUserId);
          const canDeleteMsg = isAdmin || (isMsgSelf && (isGroup ? (groupSettings?.allow_member_message_delete ?? false) : true));
          const isMsgDiscarded = Boolean(msg.isDiscarded || (msg as any).is_discarded || (msg as any).metadata?.is_discarded);
          const discardedBy = msg.discardedBy || (msg as any).discarded_by || (msg as any).metadata?.discarded_by;
          const canDiscardMsg = isAdmin || isMsgSelf;
          return (
            <React.Fragment key={msg.id}>
              {showDateDivider && dateDividerText && (
                <WhatsAppDatePill date={dateDividerText} />
              )}
              <WhatsAppMessageBubble
                {...msg}
                isDiscarded={isMsgDiscarded}
                discardedBy={discardedBy}
                canDiscard={canDiscardMsg}
                onToggleDiscard={onToggleDiscardMessage}
                isGroup={isGroup}
                trackReplyStatus={isReplyTrackingEnabled}
                replyCount={replyStats.getEffectiveReplyCount(msg)}
                onReplyCountClick={handleReplyCountClick}
                isRecomposing={recomposingTableMsgId === msg.id}
                canDelete={canDeleteMsg}
                onDelete={onDeleteMessage}
                onForward={onForwardMessage}
                onRetry={onRetryMessage}
                onReply={(m) => setReplyingTo(m)}
                onReplyQuoteClick={handleReplyQuoteClick}
                onRecompose={handleRecompose}
                onRecomposeSend={handleRecomposeSend}
                onRecomposeCancel={handleRecomposeCancel}
                onImageClick={(url, caption, images) => {
                  const items = images && images.length > 0
                    ? images.map((img, idx) => ({ id: `img-view-${idx}`, url: img.url, caption: img.caption || caption }))
                    : undefined;
                  const initialIdx = items ? items.findIndex((it) => it.url === url) : 0;
                  setLightboxState({
                    isOpen: true,
                    url,
                    caption,
                    isComposing: false,
                    images: items,
                    initialIndex: initialIdx >= 0 ? initialIdx : 0,
                  });
                }}
              />
            </React.Fragment>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Scroll Nav: Scroll to Bottom (Matching WhatsApp circular style) */}
      {showScrollBottom && (
        <div style={styles.floatingNavContainer}>
          <button
            style={styles.floatingNavBtn}
            onClick={() => {
              userHasScrolledUpRef.current = false;
              setShowScrollBottom(false);
              setUnreadBelowCount(0);
              scrollToBottom(true);
            }}
            title="Scroll to bottom"
            type="button"
            aria-label="Scroll to bottom"
          >
            <ChevronsDown size={18} color="#8696A0" strokeWidth={2.2} />
            {unreadBelowCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  backgroundColor: '#25D366',
                  color: '#FFFFFF',
                  borderRadius: 10,
                  minWidth: 18,
                  height: 18,
                  padding: '0 4px',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }}
              >
                {unreadBelowCount > 99 ? '99+' : unreadBelowCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* 3. Reply Quote Preview Banner */}
      {replyingTo && (
        <WhatsAppReplyBanner
          senderName={replyingTo.senderName}
          snippet={replyingTo.content}
          mediaUrl={replyingTo.mediaUrl}
          mediaType={replyingTo.mediaType}
          onCancel={() => setReplyingTo(null)}
        />
      )}

      {/* 4. 4-Column Attachment Clip Menu Popover */}
      <WhatsAppAttachmentMenu
        isOpen={attachmentMenuOpen}
        onClose={() => setAttachmentMenuOpen(false)}
        onSelectOption={handleSelectAttachment}
      />

      {/* 4b. Posted Photo Viewer (same as Stock Cards) */}
      <ImageLightboxModal
        isOpen={lightboxState.isOpen && !lightboxState.isComposing}
        src={lightboxState.url}
        alt={lightboxState.caption || 'Photo'}
        images={lightboxState.images?.map((i) => i.url)}
        initialIndex={lightboxState.initialIndex ?? 0}
        onClose={handleCloseLightbox}
      />

      {/* 5. Image Lightbox / Composer */}
      <WhatsAppImageLightbox
        isOpen={lightboxState.isOpen && lightboxState.isComposing}
        imageUrl={lightboxState.url}
        caption={lightboxState.caption}
        isComposing={lightboxState.isComposing}
        file={lightboxState.file}
        images={lightboxState.images}
        initialIndex={lightboxState.initialIndex}
        onClose={handleCloseLightbox}
        onAddMoreImages={(newFiles) => {
          const newItems = newFiles.map((f, i) => ({
            id: `img-${Date.now()}-${i}`,
            url: URL.createObjectURL(f),
            file: f,
            caption: '',
          }));
          setLightboxState((prev) => ({
            ...prev,
            images: [...(prev.images || []), ...newItems],
          }));
        }}
        onRequestCamera={() => setIsCameraModalOpen(true)}
        onRequestDocScanner={() => { void handleScanDocClick(); }}
        formatCaption={parseFormattedText}
        onPasteText={applyCleanedPasteToTextarea}
        onSendMultipleImages={(items) => {
          const replyId = replyingTo?.id;
          setReplyingTo(null);
          setLightboxState({ isOpen: false, url: '' });

          if (onSendImages) {
            onSendImages(items, replyId);
          } else {
            // Upload all photos in parallel and dispatch as a single message with photos bundle
            const uploadPromises = items.map(async (item) => {
              if (item.file) {
                try {
                  const uploaded = await uploadMediaFile(item.file, 'samwad');
                  return uploaded || item.url;
                } catch (err) {
                  console.warn('Upload fallback to data URL:', err);
                  return item.url;
                }
              }
              return item.url;
            });

            Promise.all(uploadPromises).then((uploadedUrls) => {
              const primaryUrl = uploadedUrls[0] || '';
              const unifiedCaption = items[0]?.caption || '';
              if (onSendImage) {
                const alreadyUploaded = Boolean(primaryUrl && !primaryUrl.startsWith('blob:') && !primaryUrl.startsWith('data:'));
                onSendImage(primaryUrl, unifiedCaption, replyId, alreadyUploaded ? undefined : items[0]?.file, uploadedUrls);
              } else {
                onSendMessage(unifiedCaption ? `📷 ${unifiedCaption}\n${primaryUrl}` : primaryUrl, replyId);
              }
            });
          }
        }}
        onSendWithCaption={(caption, editedFile, editedUrl) => {
          const previewUrl = editedUrl || lightboxState.url;
          const imageFile = editedFile || lightboxState.file;
          const replyId = replyingTo?.id;
          setReplyingTo(null);
          setLightboxState({ isOpen: false, url: '' });

          if (onSendImage) {
            onSendImage(previewUrl, caption, replyId, imageFile);
          } else {
            if (imageFile) {
              uploadMediaFile(imageFile, 'samwad')
                .then((uploaded) => {
                  const finalUrl = uploaded || previewUrl;
                  onSendMessage(caption ? `📷 ${caption}\n${finalUrl}` : finalUrl, replyId);
                })
                .catch((err) => {
                  console.warn('Upload fallback to data URL:', err);
                  onSendMessage(caption ? `📷 ${caption}\n${previewUrl}` : previewUrl, replyId);
                });
            } else {
              onSendMessage(caption ? `📷 ${caption}\n${previewUrl}` : previewUrl, replyId);
            }
          }
        }}
      />

      {/* 5b. Mobile Live Camera Capture Viewfinder */}
      {isCameraModalOpen && (
        <CameraCaptureModal
          isOpen={isCameraModalOpen}
          enableEditor={false}
          onClose={() => setIsCameraModalOpen(false)}
          onCapture={(file) => {
            setIsCameraModalOpen(false);
            if (lightboxState.isOpen && lightboxState.isComposing) {
              const previewUrl = URL.createObjectURL(file);
              const newItem = {
                id: `img-${Date.now()}-${lightboxState.images?.length || 1}`,
                url: previewUrl,
                file,
                caption: '',
              };
              setLightboxState((prev) => ({
                ...prev,
                url: previewUrl,
                file,
                images: [...(prev.images || []), newItem],
              }));
            } else {
              handleImageFileSelected(file);
            }
          }}
        />
      )}

      {/* 5c. Mobile Hybrid Document Scanner (Color Invoice Scan) */}
      {isDocScannerOpen && (
        <DocumentScannerModal
          isOpen={isDocScannerOpen}
          onClose={() => setIsDocScannerOpen(false)}
          onComplete={(files) => {
            setIsDocScannerOpen(false);
            handleScannedFiles(files);
          }}
        />
      )}

      {/* Draft Table Preview */}
      {draftTableData && (
        <div style={styles.draftTableContainer}>
          <div style={styles.draftTableHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <TableIcon size={16} color="#008069" />
              <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#008069' }}>
                Table Attached ({draftTableData.rows.length} rows)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDraftTableData(null)}
              style={styles.draftTableCloseBtn}
              title="Remove Table"
            >
              <X size={16} color="#54656F" />
            </button>
          </div>
          <div style={{ maxHeight: '240px', overflowY: 'auto' }}>
            <ChatTableEditor
              initialData={draftTableData}
              mode="composer"
              theme="whatsapp"
              onChange={setDraftTableData}
              onRemove={() => setDraftTableData(null)}
            />
          </div>
        </div>
      )}

      {/* 6. Mobile Bottom Input Row or Audio Recorder Bar */}
      <footer style={styles.inputBar}>
        {showEmojiPicker && (
          <WhatsAppEmojiPicker
            onSelectEmoji={handleSelectEmoji}
            onClose={() => setShowEmojiPicker(false)}
            isMobile={true}
          />
        )}
        <div style={styles.formContainer}>
          {/* Scoped style to guarantee zero inner vertical boundary lines and maintain clean outer pill */}
          <style>{`
            .wa-mobile-input-box {
              border: 1px solid #E9EDEF !important;
              transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
            }
            .wa-mobile-input-box:focus-within {
              border-color: #00a884 !important;
              box-shadow: 0 0 0 2px rgba(0, 168, 132, 0.22) !important;
            }
            .wa-mobile-input-box input, .wa-mobile-input-box textarea,
            .wa-mobile-input-box input:focus, .wa-mobile-input-box textarea:focus,
            .wa-mobile-input-box input:focus-visible,
            .wa-mobile-input-box input:hover,
            .wa-mobile-input-box input:active,
            .wa-mobile-input-box input.bare-input,
            .wa-mobile-input-box input.bare-input:focus,
            .wa-mobile-input-box input.bare-input:focus-visible,
            .wa-mobile-input-box input[data-bare-input],
            .wa-mobile-input-box input[data-bare-input]:focus,
            .wa-mobile-input-box button:not(.wa-floating-paste-pill):not(.wa-clip-btn):not(.wa-format-btn),
            .wa-mobile-input-box button:not(.wa-floating-paste-pill):not(.wa-clip-btn):not(.wa-format-btn):focus,
            .wa-mobile-input-box button:not(.wa-floating-paste-pill):not(.wa-clip-btn):not(.wa-format-btn):focus-visible,
            .wa-mobile-input-box button:not(.wa-floating-paste-pill):not(.wa-clip-btn):not(.wa-format-btn):hover {
              border: 0 !important;
              border-style: none !important;
              border-color: transparent !important;
              border-left: none !important;
              border-right: none !important;
              border-top: none !important;
              border-bottom: none !important;
              outline: 0 !important;
              outline-style: none !important;
              box-shadow: none !important;
              -webkit-box-shadow: none !important;
              background-color: transparent !important;
              -webkit-appearance: none !important;
              appearance: none !important;
            }
            .wa-mobile-input-box button.wa-floating-paste-pill {
              background-color: #1f2c34 !important;
              color: #ffffff !important;
              border: 1px solid rgba(255, 255, 255, 0.2) !important;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35) !important;
            }
          `}</style>

          {isRecordingVoice ? (
            <WhatsAppVoiceRecordingBar
              isRecording={isRecordingVoice}
              recorder={recorder}
              onCancel={cancelVoiceRecording}
              onSend={sendVoiceRecording}
            />
          ) : (
            <form onSubmit={handleSend} style={{ display: 'flex', flex: 1, minWidth: 0, alignItems: 'flex-end' }}>
              <div
                style={{
                  ...styles.inputBox,
                  ...(isComposerExpanded ? { minHeight: '180px', maxHeight: '65vh', borderRadius: '16px', alignItems: 'stretch', flexDirection: 'column' } : {})
                }}
                className={`inputBox bounding-box wa-mobile-input-box ${isComposerExpanded ? 'wa-mobile-input-box-expanded' : ''}`}
                data-bounding-box="true"
              >
                {isComposerExpanded && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '4px 6px 6px 6px',
                      borderBottom: '1px solid #E9EDEF',
                      marginBottom: '4px'
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#008069' }}>
                      📝 Extended Composer
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsComposerExpanded(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        background: 'rgba(0, 128, 105, 0.1)',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '2px 8px',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#008069',
                        cursor: 'pointer'
                      }}
                      title="Collapse compose box"
                      aria-label="Collapse compose box"
                    >
                      <Minimize2 size={13} />
                      <span>Collapse</span>
                    </button>
                  </div>
                )}
                <WhatsAppFormattingToolbar
                  isOpen={isToolbarVisible}
                  showClipboardActions={true}
                  editorRef={textInputRef}
                  onApplyFormat={(type) => {
                    applyFormattingToEditor(type, textInputRef.current, setInputText);
                  }}
                  onToggleExpand={() => setIsComposerExpanded((prev) => !prev)}
                  isExpanded={isComposerExpanded}
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 8px)',
                    left: '4px'
                  }}
                />
                <button
                  style={{
                    ...styles.innerIconBtn,
                    color: showEmojiPicker ? '#008069' : '#667781',
                  }}
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  type="button"
                  aria-label="Emoji"
                  title="Emoji"
                >
                  <Smile size={22} />
                </button>

                <WhatsAppRichInput
                  key={channelId}
                  ref={textInputRef}
                  autoFocus={autoFocus !== false}
                  value={inputText}
                  isExpanded={isComposerExpanded}
                  onChange={(val) => {
                    setInputText(val);
                  }}
                  placeholder="Type a message"
                  onSelectionChange={setHasTextSelection}
                  onPaste={handlePaste as any}
                  style={{
                    ...styles.textInput,
                    ...(isComposerExpanded ? { minHeight: '180px', maxHeight: '65vh', overflowY: 'auto' } : {})
                  }}
                />

                <button
                  style={{
                    ...styles.innerIconBtn,
                    color: draftTableData ? '#008069' : '#667781'
                  }}
                  onClick={() => setShowInsertTableModal(true)}
                  type="button"
                  aria-label="Insert Table"
                  title="Insert Table"
                >
                  <TableIcon size={19} />
                </button>

                <button
                  style={{
                    ...styles.innerIconBtn,
                    color: isToolbarVisible ? '#008069' : '#667781',
                    backgroundColor: isToolbarVisible ? 'rgba(0, 128, 105, 0.12)' : 'transparent',
                    borderRadius: '4px'
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setManualToolbarOpen((prev) => !prev);
                    if (textInputRef.current && document.activeElement !== textInputRef.current) {
                      textInputRef.current.focus({ preventScroll: true });
                    }
                  }}
                  type="button"
                  aria-label="Format text"
                  title="Formatting"
                >
                  <Type size={19} />
                </button>

                <button
                  style={styles.innerIconBtn}
                  onClick={() => setAttachmentMenuOpen(!attachmentMenuOpen)}
                  type="button"
                  aria-label="Attach"
                >
                  <Paperclip size={20} color="#667781" style={{ transform: 'rotate(45deg)' }} />
                </button>

                {!inputText.trim() && !draftTableData && (
                  <button
                    style={styles.innerIconBtn}
                    onClick={handleCameraClick}
                    type="button"
                    aria-label="Camera"
                  >
                    <Camera size={21} color="#667781" />
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Send or Voice Record FAB */}
          {(!isRecordingVoice && (inputText.trim() || draftTableData)) ? (
            <button
              style={styles.sendFab}
              type="button"
              aria-label="Send"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleSend}
            >
              <Send size={18} color="#ffffff" style={{ marginLeft: '2px' }} />
            </button>
          ) : (
            <WhatsAppMicButton
              recorder={recorder}
              isMobile={true}
            />
          )}
        </div>
      </footer>

      {/* 7. Insert Table Modal */}
      <InsertTableModal
        isOpen={showInsertTableModal}
        onClose={() => setShowInsertTableModal(false)}
        onInsert={(data) => {
          setDraftTableData(data);
          setShowInsertTableModal(false);
        }}
        orderItems={orderItems as any}
        orderCaption={orderCode ? `Order #${orderCode} Items` : 'Order Items & Quantities'}
      />
    </div>
  );
};

