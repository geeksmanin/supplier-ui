export { CommentThread } from './components/CommentThread/CommentThread';
export type { CommentThreadProps } from './components/CommentThread/CommentThread';
export { ChatHub } from './components/ChatHub';
export { FloatingChatDrawer } from './components/FloatingChatDrawer';
export { SupportChatDrawer } from './components/SupportChatDrawer';
export type { SupportChatDrawerProps } from './components/SupportChatDrawer';
export { commentsClient } from './api/commentsClient';
export { registerCommentsModule } from './register';
export type { Comment, CreateCommentPayload, CommentImage, CommentUser } from './types/comment';
export { ChatPanelDesktop } from './components/ChatPanelDesktop';
export type { ChatTheme, ChatPanelDesktopProps, ChatPanelProps, ChatMessage, ChatChannel } from './components/ChatPanelDesktop';
export { ChatPanelMobile } from './components/ChatPanelMobile';
export type { ChatPanelMobileProps } from './components/ChatPanelMobile';
export { useChatController, fetchCommentsApi, sendMessageApi } from './hooks/useChatController';
export type { UseChatControllerProps, ChatApiConfig } from './hooks/useChatController';
export { ChatList } from './components/ChatList';
export type { ChatListProps, ChatListItem } from './components/ChatList';
export { parseFormattedText, cleanSnippetText, parseMessageDate, getParticipantColor, WHATSAPP_PARTICIPANT_COLORS } from './utils/textParser';
export {
  openConversationDB,
  saveCachedConversations,
  upsertCachedConversation,
  getCachedConversations,
  getCachedConversationById,
  deleteCachedConversation,
  saveCachedMessages,
  insertCachedMessage,
  getCachedMessages,
  subscribeToDB,
  emitDBMutation,
} from './utils/conversationStore';
export type {
  DBConversation,
  DBMessage,
  DBMutationType,
  DBMutationEvent,
} from './utils/conversationStore';
export { useConversationHub } from './hooks/useConversationHub';
export type { ConversationHubConfig } from './hooks/useConversationHub';
export { useLiveMessages } from './hooks/useLiveMessages';
export { useStaffComments } from './hooks/useStaffComments';
export type { PostTicketCommentPayload } from './hooks/useStaffComments';
export { useAudio, useVoiceRecorder, useAudioPlayer, formatAudioTimer, formatRecordingTimer } from './hooks/useAudio';
export { useWhatsAppComposeDraft } from './hooks/useWhatsAppComposeDraft';
export type { ComposeDraftPayload } from './hooks/useWhatsAppComposeDraft';
export type {
  UseAudioOptions,
  UseAudioReturn,
  UseVoiceRecorderOptions,
  UseVoiceRecorderReturn,
  UseAudioPlayerOptions,
  UseAudioPlayerReturn,
} from './hooks/useAudio';

// Table components and utilities
export { ChatTableView } from './components/table/ChatTableView';
export type { ChatTableViewProps } from './components/table/ChatTableView';
export { ChatTableEditor } from './components/table/ChatTableEditor';
export type { ChatTableEditorProps } from './components/table/ChatTableEditor';
export { InsertTableModal } from './components/table/InsertTableModal';
export type { InsertTableModalProps } from './components/table/InsertTableModal';
export { TABLE_PRESETS, ORDER_ITEMS_PRESET } from './components/table/OrderTablePresets';
export type { TablePreset } from './components/table/OrderTablePresets';
export {
  tableDataToHtml,
  htmlToTableData,
  isTableContent,
  parseMessageBlocks,
  replaceTableInContent,
  parseTsvToTableData,
  parseMarkdownTableToTableData,
  detectAndParseClipboardTable,
} from './utils/tableHtmlConverter';
export {
  createOrderItemsTableData,
  createOrderItemsTableHtml,
} from './utils/orderTableUtils';
export type { OrderItemLine } from './utils/orderTableUtils';
export type { TableColumn, TableRow, TableData, TableBlock } from './types/table';

// WhatsApp UI Components
export { WhatsAppChatRoom } from './components/whatsapp/WhatsAppChatRoom';
export type { WhatsAppChatRoomProps } from './components/whatsapp/WhatsAppChatRoom';
export type { WhatsAppChatMenuAction } from './components/whatsapp/WhatsAppChatRoom.types';
export { WhatsAppMessageBubble } from './components/whatsapp/WhatsAppMessageBubble';
export type { WhatsAppMessageProps } from './components/whatsapp/WhatsAppMessageBubble';
export { WhatsAppDatePill } from './components/whatsapp/WhatsAppDatePill';
export { WhatsAppReactionsPopover } from './components/whatsapp/WhatsAppReactionsPopover';
export { WhatsAppReplyBanner } from './components/whatsapp/WhatsAppReplyBanner';
export { WhatsAppAttachmentMenu } from './components/whatsapp/WhatsAppAttachmentMenu';
export type { WhatsAppAttachmentMenuProps } from './components/whatsapp/WhatsAppAttachmentMenu';
export { WhatsAppVoiceRecordingBar, WhatsAppAudioPlayer, WhatsAppMicButton } from './components/whatsapp/WhatsAppVoiceRecorder';
export type { WhatsAppVoiceRecordingBarProps, WhatsAppAudioPlayerProps, WhatsAppMicButtonProps } from './components/whatsapp/WhatsAppVoiceRecorder';
export { WhatsAppImageLightbox } from './components/whatsapp/WhatsAppImageLightbox';
export type { WhatsAppImageLightboxProps } from './components/whatsapp/WhatsAppImageLightbox';
export { WhatsAppOrderCard, WhatsAppOrderCardMobile, WhatsAppOrderCardDesktop } from './components/whatsapp/WhatsAppOrderCard';
export type { WhatsAppOrderCardProps, OrderLineItem } from './components/whatsapp/WhatsAppOrderCard.types';
export { WhatsAppDirectory, WhatsAppDirectoryMobile, WhatsAppDirectoryDesktop } from './components/whatsapp/WhatsAppDirectory';
export type { WhatsAppDirectoryProps, StaffMember } from './components/whatsapp/WhatsAppDirectory.types';
export { WhatsAppCreateGroupModal, WhatsAppCreateGroupModalMobile, WhatsAppCreateGroupModalDesktop } from './components/whatsapp/WhatsAppCreateGroupModal';
export type { WhatsAppCreateGroupModalProps } from './components/whatsapp/WhatsAppCreateGroupModal.types';
export { WhatsAppGroupInfo, WhatsAppGroupInfoMobile, WhatsAppGroupInfoDesktop } from './components/whatsapp/WhatsAppGroupInfo';
export type { WhatsAppGroupInfoProps, GroupMemberItem } from './components/whatsapp/WhatsAppGroupInfo.types';
export {
  WhatsAppGroupIconPickerModal,
  PRESET_GROUP_ICONS,
  PRESET_GROUP_COLORS,
  isImageAvatarUrl,
} from './components/whatsapp/WhatsAppGroupIconPicker';
export type { WhatsAppGroupIconPickerModalProps } from './components/whatsapp/WhatsAppGroupIconPicker';
export { WhatsAppOrderInfo, WhatsAppOrderInfoMobile, WhatsAppOrderInfoDesktop } from './components/whatsapp/WhatsAppOrderInfo';
export type { WhatsAppOrderInfoProps } from './components/whatsapp/WhatsAppOrderInfo.types';
export { WhatsAppTicketTransferModal, WhatsAppTicketTransferModalMobile, WhatsAppTicketTransferModalDesktop } from './components/whatsapp/WhatsAppTicketTransferModal';
export type { WhatsAppTicketTransferProps, TransferStaffItem } from './components/whatsapp/WhatsAppTicketTransferModal.types';
export { WhatsAppEmojiPicker } from './components/whatsapp/WhatsAppEmojiPicker';
export type { WhatsAppEmojiPickerProps } from './components/whatsapp/WhatsAppEmojiPicker';
export { WhatsAppFormattingToolbar, applyFormattingToTextarea, applyFormattingToEditor, htmlToWhatsAppMarkdown, whatsAppMarkdownToHtml, insertEmojiToEditor, autoFormatMarkdownOnInput } from './components/whatsapp/WhatsAppFormattingToolbar';
export type { WhatsAppFormattingToolbarProps, FormattingType } from './components/whatsapp/WhatsAppFormattingToolbar';
export { WhatsAppRichInput } from './components/whatsapp/WhatsAppRichInput';
export type { WhatsAppRichInputProps } from './components/whatsapp/WhatsAppRichInput';
export { getDocTheme, getDocumentExtension, isDocumentFile } from '@geeksman/core-ui';
export type { DocTheme, DocumentCategory } from '@geeksman/core-ui';
export { useCustomerComments } from './hooks/useCustomerComments';
export type { CustomerComment } from './hooks/useCustomerComments';
export { parseDate, isSameDay, formatDateDivider, getMessageDate } from './utils/dateUtils';


