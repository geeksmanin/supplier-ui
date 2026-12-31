import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Info, RefreshCw } from 'lucide-react';
import { DocumentPreviewModal } from '@geeksman/core-ui';
import { CustomerTicketForm } from '@geeksman/ticketing';
import { ChatPanelMobile } from '@geeksman/comments';
import { TicketList } from './TicketList';
import { TicketDetail } from './TicketDetail';
import { theme } from '../../theme/tokens';

export const TicketsViewMobile: React.FC<any> = (props) => {
  const {
    selectedTicket,
    cachedTicket,
    visualHeight,
    showModal,
    setShowModal,
    showInfoDrawer,
    setShowInfoDrawer,
    previewUrl,
    setPreviewUrl,
    previewTitle,
    customFetchComments,
    customOnSendMessage,
    handleBack,
    onRefreshChat,
  } = props;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: cachedTicket
        ? (visualHeight ? `${visualHeight}px` : '100dvh')
        : (visualHeight ? `${visualHeight - 56}px` : 'calc(100dvh - 56px)'),
      maxHeight: visualHeight ? `${visualHeight}px` : '100dvh',
      width: '100%',
      maxWidth: '100vw',
      backgroundColor: theme.colors.bgMain,
      fontFamily: '"Outfit", "Inter", sans-serif',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {cachedTicket && (
        <div style={{
          padding: '0.85rem 1rem',
          backgroundColor: theme.colors.chatHeaderBg,
          color: theme.colors.bgCard,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          zIndex: 100,
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
            <button
              onClick={handleBack}
              style={{ background: 'none', border: 'none', color: theme.colors.bgCard, cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
            >
              <ChevronLeft size={24} />
            </button>
            <div style={{ textAlign: 'left', minWidth: 0 }}>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: theme.colors.bgCard }}>
                {cachedTicket.subject}
              </h3>
              <span style={{ fontSize: '0.675rem', color: theme.colors.textMuted, fontWeight: 700 }}>
                {cachedTicket.ticket_number}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <button
              onClick={() => setShowInfoDrawer(true)}
              style={{ background: 'none', border: 'none', color: theme.colors.bgCard, cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
            >
              <Info size={20} />
            </button>
            <button
              onClick={onRefreshChat}
              style={{ background: 'none', border: 'none', color: theme.colors.bgCard, cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
              title="Refresh Chat"
            >
              <RefreshCw
                size={18}
                style={{
                  animation: props.loadingComments ? 'spin 1s linear infinite' : 'none',
                }}
              />
            </button>
          </div>
        </div>
      )}

      <div style={{ flex: 1, position: 'relative', minHeight: 0, overflow: 'hidden', width: '100%' }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          transform: selectedTicket ? 'translateX(-100%)' : 'translateX(0%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: 'transform',
          overflow: 'hidden',
        }}>
          <TicketList {...props} />
        </div>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          transform: selectedTicket ? 'translateX(0%)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: 'transform',
          overflow: 'hidden',
          backgroundColor: theme.colors.chatBg,
          backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.03) 1px, transparent 0)',
          backgroundSize: '16px 16px',
        }}>
          {cachedTicket && (
            <ChatPanelMobile
              selectedChannel={{
                id: cachedTicket.id,
                owner_name: cachedTicket.owner_name,
                created_by: {
                  name: cachedTicket.created_by?.name || 'Customer User',
                  email: cachedTicket.created_by?.email || '',
                },
              }}
              currentUserId={props.currentUserId}
              showHeader={false}
              apiBaseUrl={props.apiBaseUrl}
              tenantCode={props.tenantCode}
              userToken={props.userToken}
              organisationId={props.organisationId}
              entityName="ticket"
              hideDiscarded={true}
              fetchComments={customFetchComments}
              onSendMessage={customOnSendMessage}
              resolveConfig={() => ({
                apiBaseUrl: props.apiBaseUrl,
                tenantCode: props.tenantCode,
                userToken: props.userToken,
                organisationId: props.organisationId,
              })}
            />
          )}
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.3)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              zIndex: 20000,
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                backgroundColor: theme.colors.bgCard,
                borderTopLeftRadius: '1.5rem',
                borderTopRightRadius: '1.5rem',
                boxSizing: 'border-box',
                maxHeight: '85%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }}
            >
              <CustomerTicketForm {...props} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInfoDrawer && selectedTicket && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInfoDrawer(false)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.4)',
                zIndex: 30000,
              }}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                width: '80%',
                maxWidth: '300px',
                backgroundColor: theme.colors.bgCard,
                boxShadow: '-4px 0 12px rgba(0,0,0,0.1)',
                zIndex: 30001,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <TicketDetail {...props} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <DocumentPreviewModal
        isOpen={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        url={previewUrl}
        title={previewTitle}
      />
    </div>
  );
};
