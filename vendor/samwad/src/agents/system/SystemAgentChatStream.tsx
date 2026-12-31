import React, { useState } from 'react';
import { ActiveCardType, SystemChatItem } from './types';
import { resolveSystemCommand } from './utils/resolveSystemCommand';
import { renderFormattedText } from './utils/renderFormattedText';
import { useSystemSettings } from './hooks/useSystemSettings';
import { useDatabaseExplorer } from './hooks/useDatabaseExplorer';
import { useMediaCacheExplorer } from './hooks/useMediaCacheExplorer';
import { useSystemStreamAutoScroll } from './hooks/useSystemStreamAutoScroll';
import { SystemAgentActionChips } from './components/SystemAgentActionChips';
import { SystemAgentComposer } from './components/SystemAgentComposer';
import { SystemAgentCardSwitch, SystemAgentFullscreenPane } from './components/SystemAgentCardSwitch';
import { getAgentDottedWallpaperStyle } from '../../utils/agentWallpaper';

interface SystemAgentChatStreamProps {
  onBack?: () => void;
  isMobile?: boolean;
}

export const SystemAgentChatStream: React.FC<SystemAgentChatStreamProps> = ({ isMobile = false }) => {
  const {
    currentUser, tenantCode, activeBranch, availableBranches, isMultiBranch, handleBranchSwitch,
    settings, updateSettings, resetDefaults, userBio, setUserBio, isBioSaving, saveUserBio,
    isCheckingUpdate, checkForUpdates, agentsList, toggleAgent, handleLogout,
  } = useSystemSettings();
  const {
    entries: dbEntries, isLoading: isDbLoading, refresh: refreshDbExplorer,
    queryResult, isQuerying, inspectTable, runSql,
  } = useDatabaseExplorer();
  const {
    currentFolder: mediaCurrentFolder, setCurrentFolder: setMediaCurrentFolder,
    showRecents: mediaShowRecents, openRecents: openMediaRecents,
    folders: mediaFolders, items: mediaItems, stats: mediaStats,
    search: mediaSearch, setSearch: setMediaSearch,
    sortBy: mediaSortBy, setSortBy: setMediaSortBy,
    sortDir: mediaSortDir,
    setSortDir: setMediaSortDir,
    isLoading: isMediaLoading,
    isLoadingMore: isMediaLoadingMore,
    hasMore: mediaHasMore,
    refresh: refreshMediaExplorer,
    loadMore: loadMoreMedia,
    removeItem: removeMediaItem,
    clearAll: clearAllMedia,
  } = useMediaCacheExplorer();

  const [inputText, setInputText] = useState('');
  const [activeCard, setActiveCard] = useState<ActiveCardType>('branch');
  const [fullScreenCard, setFullScreenCard] = useState<'database' | 'media' | null>(null);
  const [history, setHistory] = useState<SystemChatItem[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: "👋 Welcome to **Samvad Assistant**!\n\nI am your unified System Operations & Settings concierge. Manage your operating branch, appearance typography, user bio, app updates, and operational assistants directly in this conversational stream.",
      timestamp: 'Just now',
    },
  ]);
  const { scheduleScrollTo, registerItemRef } = useSystemStreamAutoScroll(history.length, Boolean(fullScreenCard));

  const onSelectBranch = (code: string) => {
    const branchName = handleBranchSwitch(code);
    const msgId = `msg-branch-${Date.now()}`;
    scheduleScrollTo(msgId);
    setHistory((prev) => [
      ...prev,
      {
        id: msgId,
        sender: 'assistant',
        text: `✅ Operating branch successfully updated to **${branchName}** (\`${code}\`). All live vouchers and stock queries will now be routed through this branch.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const onSaveBioAction = async () => {
    const success = await saveUserBio();
    if (success) {
      const msgId = `msg-bio-${Date.now()}`;
      scheduleScrollTo(msgId);
      setHistory((prev) => [
        ...prev,
        {
          id: msgId,
          sender: 'assistant',
          text: `📝 Your profile bio has been updated to:\n_"${userBio.trim()}"_`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  const appVersion =
    typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__.replace('samvad-', '') : 'v1.0.0';

  const onCheckUpdatesAction = async () => {
    const success = await checkForUpdates();
    if (success) {
      const msgId = `msg-update-${Date.now()}`;
      scheduleScrollTo(msgId);
      setHistory((prev) => [
        ...prev,
        {
          id: msgId,
          sender: 'assistant',
          text: `🚀 **Update Check Complete**\n\nYour app is running the latest build (**${appVersion}**). Service worker cache is synchronized and all local assets are up-to-date.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  };

  const onSelectChipCard = (card: ActiveCardType, title: string) => {
    setActiveCard(card);
    const msgId = `act-${Date.now()}`;
    scheduleScrollTo(msgId);
    setHistory((prev) => [
      ...prev,
      {
        id: msgId,
        sender: 'assistant',
        text: title,
        cardType: card,
        timestamp: 'Now',
      },
    ]);
  };

  const handleCommandSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = inputText.trim();
    if (!query) return;

    const now = Date.now();
    const userMsg: SystemChatItem = {
      id: `usr-${now}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const { card: replyCard, text: replyText } = resolveSystemCommand(query);
    if (replyCard === 'database') {
      refreshDbExplorer();
    }

    const replyId = `asst-${now}`;
    scheduleScrollTo(replyId);
    setActiveCard(replyCard);
    setHistory((prev) => [
      ...prev,
      userMsg,
      {
        id: replyId,
        sender: 'assistant',
        text: replyText,
        cardType: replyCard,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setInputText('');
  };

  const sharedCardProps = {
    isMultiBranch,
    availableBranches,
    activeBranch,
    tenantCode,
    onSelectBranch,
    settings,
    updateSettings,
    resetDefaults,
    currentUser,
    userBio,
    setUserBio,
    onSaveBio: onSaveBioAction,
    isBioSaving,
    isCheckingUpdate,
    onCheckUpdates: onCheckUpdatesAction,
    dbEntries,
    isDbLoading,
    refreshDbExplorer,
    queryResult,
    isQuerying,
    inspectTable,
    runSql,
    mediaCurrentFolder,
    onNavigateMediaFolder: setMediaCurrentFolder,
    mediaShowRecents,
    onOpenMediaRecents: openMediaRecents,
    mediaFolders,
    mediaItems,
    mediaStats,
    mediaSearch,
    setMediaSearch,
    mediaSortBy,
    mediaSortDir,
    onChangeMediaSort: (f: typeof mediaSortBy, d: typeof mediaSortDir) => {
      setMediaSortBy(f);
      setMediaSortDir(d);
    },
    isMediaLoading,
    isMediaLoadingMore,
    mediaHasMore,
    refreshMediaExplorer: () => refreshMediaExplorer(),
    loadMoreMedia,
    removeMediaItem,
    clearAllMedia,
    agentsList,
    toggleAgent,
    handleLogout,
  };

  return (
    <div
      data-testid="system-agent-chat-stream"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        ...getAgentDottedWallpaperStyle('agent-system'),
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {fullScreenCard ? (
        <SystemAgentFullscreenPane
          cardType={fullScreenCard}
          {...sharedCardProps}
          onToggleFullScreen={() => setFullScreenCard(null)}
        />
      ) : (
      <>
      {/* Stream Messages Body */}
      <div
        data-testid="system-agent-scroll-body"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ textAlign: 'center', margin: '4px 0 10px' }}>
          <span
            style={{
              backgroundColor: '#FFFFFF',
              color: '#54656F',
              fontSize: '0.72rem',
              fontWeight: 600,
              padding: '3px 10px',
              borderRadius: 8,
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
            }}
          >
            Today
          </span>
        </div>

        {history.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} ref={(el) => registerItemRef(msg.id, el)} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', width: '100%', scrollMarginTop: 12 }}>
              <div
                style={{
                  maxWidth: isMobile ? '92%' : '680px',
                  backgroundColor: isUser ? '#D9FDD3' : '#FFFFFF',
                  color: '#111B21',
                  borderRadius: isUser ? '10px 0px 10px 10px' : '0px 10px 10px 10px',
                  padding: '8px 12px 6px',
                  boxShadow: '0 1px 2px rgba(11, 20, 26, 0.12)',
                  fontSize: '0.86rem',
                  lineHeight: '1.4',
                  whiteSpace: 'pre-wrap',
                }}
              >
                <div>{renderFormattedText(msg.text)}</div>
                <div
                  style={{
                    fontSize: '0.68rem',
                    color: '#667781',
                    textAlign: 'right',
                    marginTop: 4,
                  }}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.id === 'msg-welcome' && (
                <SystemAgentActionChips
                  activeCard={activeCard}
                  onSelectCard={onSelectChipCard}
                />
              )}
              {msg.cardType && (
                <div
                  data-testid={`system-assistant-card-${msg.cardType}`}
                  style={{
                    maxWidth: isMobile ? '96%' : msg.cardType === 'database' || msg.cardType === 'media' ? '920px' : '680px',
                    width: '100%',
                    marginTop: 8,
                    borderRadius: 12,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    padding: 14,
                    boxSizing: 'border-box',
                  }}
                >
                  <SystemAgentCardSwitch
                    cardType={msg.cardType}
                    {...sharedCardProps}
                    isFullScreen={false}
                    onToggleFullScreen={
                      msg.cardType === 'database' || msg.cardType === 'media'
                        ? () => setFullScreenCard(msg.cardType as 'database' | 'media')
                        : undefined
                    }
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Composer Input Bar */}
      <SystemAgentComposer
        inputText={inputText}
        onChangeInput={setInputText}
        onSubmit={handleCommandSubmit}
      />
      </>
      )}
    </div>
  );
};
