import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  RefreshCw, 
  Info, 
  X, 
  Send, 
  Paperclip, 
  CornerUpLeft, 
  CheckCheck, 
  Clock, 
  Tag, 
  Download, 
  FileText,
  Share2,
  ArrowRightLeft,
  Copy,
  User,
  Phone,
  Mail,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DocumentPreviewModal, Button, Select, apiClient, resolveMediaUrl } from '@geeksman/core-ui';
import { Ticket, Comment } from './types';
import { isImageUrl, getAbsoluteMediaUrl, formatStaffName } from './utils';
import { parseFormattedText, ChatPanelMobile } from '@geeksman/comments';

interface TicketChatMobileProps {
  selectedTicket: Ticket;
  setSelectedTicket: (t: Ticket | null) => void;
  currentUserId: string;
  comments: Comment[];
  newComment: string;
  setNewComment: (val: string) => void;
  uploadedImages: string[];
  setUploadedImages: (urls: string[]) => void;
  commentUploading: boolean;
  replyingTo: Comment | null;
  setReplyingTo: (c: Comment | null) => void;
  commentFileInputRef: React.RefObject<HTMLInputElement>;
  previewUrl: string | null;
  setPreviewUrl: (url: string | null) => void;
  previewTitle: string;
  setPreviewTitle: (title: string) => void;
  teams: any[];
  staffList: any[];
  handleUpdateStatus: (newStatus: string) => Promise<void>;
  handleAssign: (teamId: string | null, staffId: string | null, reason?: string) => Promise<void>;
  handleCommentFilesUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleAddComment: (e: React.FormEvent) => Promise<void>;
  fetchComments: (ticketId: string) => Promise<any[]>;
  retryComment?: (tempId: string) => Promise<void>;
}

const getFileName = (url: string) => {
  const decoded = decodeURIComponent(url);
  const name = decoded.substring(decoded.lastIndexOf('/') + 1);
  return name.split('?')[0];
};

const getMessageDateLabel = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
};

const groupCommentsByDate = (commentsList: any[]) => {
  const groups: { [key: string]: any[] } = {};
  commentsList.forEach(comment => {
    const label = getMessageDateLabel(comment.created_at);
    if (!groups[label]) {
      groups[label] = [];
    }
    groups[label].push(comment);
  });
  return groups;
};

const getStatusBadgeStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'open':
      return { color: '#1e40af', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' };
    case 'in_progress':
      return { color: '#b45309', backgroundColor: '#fef3c7', border: '1px solid #fde68a' };
    case 'resolved':
      return { color: '#15803d', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0' };
    default:
      return { color: '#4b5563', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb' };
  }
};

const getPastelColor = (str: string) => {
  const hash = str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const pastelColors = [
    { bg: '#e0f2fe', text: '#17375E' }, // light blue
    { bg: '#e6fffa', text: '#17375E' }, // mint
    { bg: '#f3e8ff', text: '#17375E' }, // lavender
    { bg: '#ffedd5', text: '#17375E' }  // peach
  ];
  return pastelColors[hash % pastelColors.length];
};

const getPriorityStyle = (priority: string) => {
  switch (priority?.toUpperCase()) {
    case 'HIGH':
      return { color: '#ef4444' };
    case 'MEDIUM':
      return { color: '#f59e0b' };
    default:
      return { color: '#10b981' };
  }
};

export const TicketChatMobile: React.FC<TicketChatMobileProps> = ({
  selectedTicket,
  setSelectedTicket,
  currentUserId,
  comments,
  newComment,
  setNewComment,
  uploadedImages,
  setUploadedImages,
  commentUploading,
  replyingTo,
  setReplyingTo,
  commentFileInputRef,
  previewUrl,
  setPreviewUrl,
  previewTitle,
  setPreviewTitle,
  teams,
  staffList,
  handleUpdateStatus,
  handleAssign,
  handleCommentFilesUpload,
  handleAddComment,
  fetchComments,
  retryComment
}) => {
  const navigate = useNavigate();
  const commentsContainerRef = useRef<HTMLDivElement>(null);
  const [unreadCommentsCount, setUnreadCommentsCount] = useState(0);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showInfoDrawer, setShowInfoDrawer] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [targetTeamId, setTargetTeamId] = useState<string | null>(null);
  const [targetStaffId, setTargetStaffId] = useState<string | null>(null);
  const [transferReason, setTransferReason] = useState('');
  const [targetTeamMemberIds, setTargetTeamMemberIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (targetTeamId) {
      const selectedTeam = teams.find(t => t.id === targetTeamId);
      const members = selectedTeam?.member_ids || selectedTeam?.member_user_ids;
      if (Array.isArray(members) && members.length > 0) {
        setTargetTeamMemberIds(members);
      } else {
        apiClient.get(`/hr/teams/${targetTeamId}`)
          .then(res => {
            const m = res.data?.data?.member_ids || res.data?.data?.team?.member_ids || [];
            setTargetTeamMemberIds(m);
          })
          .catch(() => {
            setTargetTeamMemberIds([]);
          });
      }
    } else {
      setTargetTeamMemberIds([]);
    }
  }, [targetTeamId, teams]);

  const transferStaffOptions = React.useMemo(() => {
    let list: any[] = [];
    if (!targetTeamId) {
      list = staffList;
    } else {
      const selectedTeam = teams.find(t => t.id === targetTeamId);
      const explicitMemberIds = (selectedTeam?.member_ids || selectedTeam?.member_user_ids || targetTeamMemberIds || []);
      list = staffList.filter(s =>
        s.team_id === targetTeamId ||
        (Array.isArray(explicitMemberIds) && (explicitMemberIds.includes(s.id) || (s.employee_id && explicitMemberIds.includes(s.employee_id))))
      );
    }

    const options = [
      { value: '', label: 'Unassigned (No Staff)' },
      ...list.map(s => ({
        value: s.id,
        label: formatStaffName(s, staffList)
      }))
    ];

    return options;
  }, [staffList, targetTeamId, teams, targetTeamMemberIds]);

  const handleShare = async () => {
    if (!selectedTicket) return;
    try {
      const shareUrl = `${window.location.origin}/#/tickets?ticketId=${selectedTicket.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const scrollToBottom = () => {
    if (commentsContainerRef.current) {
      commentsContainerRef.current.scrollTop = commentsContainerRef.current.scrollHeight;
      setUnreadCommentsCount(0);
      setIsAtBottom(true);
    }
  };

  const handleScroll = () => {
    if (commentsContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = commentsContainerRef.current;
      const atBottom = scrollHeight - scrollTop - clientHeight < 100;
      setIsAtBottom(atBottom);
      if (atBottom) {
        setUnreadCommentsCount(0);
      }
    }
  };

  useEffect(() => {
    if (!comments || comments.length === 0) return;
    const lastComment = comments[comments.length - 1];
    const senderId = lastComment.created_by?.id || lastComment.created_by_id || '';
    const isSelf = senderId && currentUserId && senderId === currentUserId;

    if (isSelf || isAtBottom) {
      setTimeout(scrollToBottom, 50);
    } else {
      setUnreadCommentsCount((prev) => prev + 1);
    }
  }, [comments]);

  useEffect(() => {
    setUnreadCommentsCount(0);
    setIsAtBottom(true);
    setTimeout(scrollToBottom, 100);
  }, [selectedTicket]);

  const commentsGrouped = groupCommentsByDate(comments);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      backgroundColor: '#F8FAFC',
      position: 'relative'
    }}>
      {/* Mobile Top App Bar for Chat Details (Static flex child) */}
      <div style={{
        height: '3.5rem',
        backgroundColor: '#17375E',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 0.5rem',
        boxSizing: 'border-box',
        flexShrink: 0,
        zIndex: 10,
        boxShadow: 'none',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
          <button
            onClick={() => setSelectedTicket(null)}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '8px', marginRight: '4px', display: 'flex', alignItems: 'center' }}
          >
            <ChevronLeft size={24} />
          </button>
          <div 
            onClick={() => setShowInfoDrawer(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1, cursor: 'pointer', minWidth: 0 }}
          >
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.85rem',
              border: '1.5px solid rgba(255,255,255,0.2)',
              flexShrink: 0
            }}>
              {(selectedTicket.title || 'TK').substring(0, 2).toUpperCase()}
            </div>
            <div style={{ textAlign: 'left', minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {(() => {
                  const isGeneric = !selectedTicket.title || selectedTicket.title === 'Support Chat' || selectedTicket.title === 'Org Account' || selectedTicket.title === 'Support';
                  return selectedTicket.subscription_name || (isGeneric ? (selectedTicket.owner_name || selectedTicket.caller_name || (typeof selectedTicket.created_by === 'object' && selectedTicket.created_by?.name)) : selectedTicket.title) || selectedTicket.title || 'Support';
                })()}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.7)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: selectedTicket.status === 'resolved' || selectedTicket.status === 'closed' ? '#94a3b8' : '#10b981'
                }} />
                {selectedTicket.ticket_number || `TKT-${selectedTicket.id.substring(0, 8).toUpperCase()}`} • {selectedTicket.status.toUpperCase()}
                {selectedTicket.payment_status && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '1px 5px',
                      borderRadius: '4px',
                      backgroundColor: (selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? '#dcfce7' : '#fee2e2',
                      color: (selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? '#15803d' : '#b91c1c',
                      border: (selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? '1px solid #bbf7d0' : '1px solid #fecaca',
                      fontSize: '0.65rem',
                      fontWeight: 800,
                    }}
                  >
                    {(selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? 'PAID' : 'UNPAID'}
                  </span>
                )}
                {(selectedTicket.reference_type === 'sales_order' || selectedTicket.reference_type === 'order') && selectedTicket.reference_id && (
                  <a
                    href={`/#/sales-orders/${selectedTicket.reference_id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      navigate(`/sales-orders/${selectedTicket.reference_id}`);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '2px',
                      padding: '1px 5px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    title={`Open Sales Order (Ref: #${selectedTicket.reference_id})`}
                  >
                    <ExternalLink size={10} />
                    #{selectedTicket.reference_id}
                  </a>
                )}
                {(selectedTicket.reference_type === 'enquiry' || selectedTicket.reference_type === 'sales_enquiry' || selectedTicket.reference_type === 'quotation' || selectedTicket.reference_type === 'sales_quotation') && selectedTicket.reference_id && (
                  <a
                    href={`/#/sales-quotations/${selectedTicket.reference_id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      navigate(`/sales-quotations/${selectedTicket.reference_id}`);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '2px',
                      padding: '1px 5px',
                      borderRadius: '4px',
                      backgroundColor: 'rgba(255, 255, 255, 0.25)',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.4)',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                    title={`Open Quotation (Ref: #${selectedTicket.reference_id})`}
                  >
                    <ExternalLink size={10} />
                    {selectedTicket.reference_type.includes('enquiry') ? 'ENQ' : 'QUOT'} #{selectedTicket.reference_id}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <button
            onClick={handleShare}
            style={{ background: 'none', border: 'none', color: copied ? '#10b981' : '#ffffff', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
            title={copied ? 'Link Copied!' : 'Share Ticket'}
          >
            <Share2 size={18} />
          </button>
          <button
            onClick={() => {
              if (selectedTicket) {
                navigate('/tickets/new', {
                  state: {
                    duplicateTicket: selectedTicket,
                  },
                });
              }
            }}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
            title="Duplicate Ticket"
          >
            <Copy size={18} />
          </button>
          <button
            onClick={() => setShowInfoDrawer(true)}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '4px' }}
            title="Ticket Info"
          >
            <Info size={20} />
          </button>
          <button
            onClick={() => fetchComments(selectedTicket.id)}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '4px' }}
            title="Refresh Chat"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Messages / Comments Scroll Area (Scrollable flex child) */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', minHeight: 0 }}>
        <ChatPanelMobile
          key={selectedTicket.id}
          selectedChannel={{
            id: selectedTicket.id,
            owner_name: selectedTicket.title
          }}
          currentUserId={currentUserId}
          fetchComments={async () => {
            const res = await fetchComments(selectedTicket.id);
            return (res || []) as any[];
          }}
          onSendMessage={async (content, parentId, files) => {
            const res = await apiClient.post(`/comments/comments`, {
              entity_name: 'ticket',
              entity_id: selectedTicket.id,
              content,
              parent_comment_id: parentId,
              images: files
            });
            fetchComments(selectedTicket.id);
            window.dispatchEvent(new CustomEvent('chat_refresh_trigger'));
            return res.data?.data || res.data || {} as any;
          }}
          onFilesUpload={async (files) => {
            const uploaded: any[] = [];
            for (const file of files) {
              const formData = new FormData();
              formData.append('file', file);
              formData.append('bucket', 'tickets');
              const res = await apiClient.post('/media/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
              });
              const data = res.data?.data || res.data;
              const url = data?.media_url || data?.relative_url || data?.url || data?.download_url || data?.upload_id || data?.uploadId || data?.filename;
              if (url) {
                uploaded.push({
                  url,
                  name: file.name || `image_${Date.now()}.png`,
                  size: file.size || 0,
                  type: file.type || 'image/png'
                });
              }
            }
            return uploaded;
          }}
          resolveUrl={(path) => {
            return resolveMediaUrl(path);
          }}
          showHeader={false}
        />
      </div>

      {/* Ticket Details Info Drawer sliding from Right */}
      <AnimatePresence>
        {showInfoDrawer && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInfoDrawer(false)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#000000',
                zIndex: 21000
              }}
            />
            {/* Bottom Banner Sliding Up */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 240 }}
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                width: '100%',
                maxHeight: '85vh',
                backgroundColor: '#ffffff',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
                zIndex: 22000,
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                overflow: 'hidden'
              }}
            >
              {/* Drag Handle Top Bar */}
              <div
                onClick={() => setShowInfoDrawer(false)}
                style={{
                  backgroundColor: '#0b2240',
                  paddingTop: '0.65rem',
                  paddingBottom: '0.25rem',
                  display: 'flex',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <div style={{ width: '40px', height: '4px', backgroundColor: 'rgba(255,255,255,0.35)', borderRadius: '9999px' }} />
              </div>

              {/* Drawer Header */}
              <div style={{
                padding: '0.75rem 1.25rem',
                backgroundColor: '#0b2240',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                flexShrink: 0
              }}>
                <span style={{ fontWeight: 800, fontSize: '1rem' }}>Ticket Details</span>
                <button
                  onClick={() => setShowInfoDrawer(false)}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Scrollable Content */}
              <div style={{
                padding: '1.25rem 1rem',
                overflowY: 'auto',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                textAlign: 'left'
              }}>
                {/* Meta details */}
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1e3a8a' }}>{selectedTicket.ticket_number || `TKT-${selectedTicket.id.substring(0, 8).toUpperCase()}`}</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900, margin: '0.15rem 0 0.5rem 0', color: '#1e293b' }}>
                    {selectedTicket.title}
                  </h3>
                  
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 900,
                      padding: '0.2rem 0.5rem',
                      borderRadius: '10px',
                      color: getStatusBadgeStyle(selectedTicket.status).color,
                      backgroundColor: getStatusBadgeStyle(selectedTicket.status).backgroundColor
                    }}>{selectedTicket.status.toUpperCase()}</span>

                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 900,
                      padding: '0.2rem 0.5rem',
                      borderRadius: '10px',
                      color: getPriorityStyle(selectedTicket.priority || 'MEDIUM').color,
                      backgroundColor: 'rgba(0,0,0,0.04)'
                    }}>{selectedTicket.priority || 'MEDIUM'} Priority</span>
                  </div>
                </div>

                {/* Description */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                  <h5 style={{ margin: '0 0 0.4rem 0', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>Description</h5>
                  <p style={{ margin: '0 0 1rem 0', fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>
                    {selectedTicket.description}
                  </p>

                  {selectedTicket.images && selectedTicket.images.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                      {selectedTicket.images.map((img: any, idx: number) => (
                        <div
                          onClick={(e) => {
                            e.preventDefault();
                            setPreviewUrl(resolveMediaUrl(img.url));
                            setPreviewTitle(getFileName(img.url) || 'Attachment');
                          }}
                          key={idx}
                          style={{ cursor: 'pointer', textDecoration: 'none' }}
                        >
                          {!isImageUrl(img.url) ? (
                            <div style={{
                              width: '80px',
                              height: '80px',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                              backgroundColor: '#f8fafc',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.65rem',
                              fontWeight: 'bold',
                              color: '#475569',
                              padding: '4px',
                              textAlign: 'center',
                              wordBreak: 'break-all',
                              boxSizing: 'border-box'
                            }}>
                              <span style={{ fontSize: '1.5rem', marginBottom: '2px' }}>📄</span>
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', width: '100%', whiteSpace: 'nowrap' }}>
                                {getFileName(img.url).substring(0, 10) || 'File'}
                              </span>
                            </div>
                          ) : (
                            <img
                              src={resolveMediaUrl(img.url)}
                              alt={`Attachment ${idx + 1}`}
                              style={{
                                width: '80px',
                                height: '80px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0'
                              }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* References */}
                {(selectedTicket.reference_type || selectedTicket.subscription_name) && (
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                    <h5 style={{ margin: '0 0 0.4rem 0', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>Reference</h5>
                    {selectedTicket.reference_type && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: selectedTicket.subscription_name ? '0.4rem' : '0' }}>
                        <span style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>
                          {selectedTicket.reference_type.replace('_', ' ')} ({selectedTicket.reference_id})
                        </span>
                        {(selectedTicket.reference_type === 'sales_order' || selectedTicket.reference_type === 'order') && selectedTicket.reference_id && (
                          <a
                            href={`/#/sales-orders/${selectedTicket.reference_id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/sales-orders/${selectedTicket.reference_id}`);
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              color: '#2563eb',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              textDecoration: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            Open Order <ExternalLink size={11} />
                          </a>
                        )}
                        {(selectedTicket.reference_type === 'enquiry' || selectedTicket.reference_type === 'sales_enquiry' || selectedTicket.reference_type === 'quotation' || selectedTicket.reference_type === 'sales_quotation') && selectedTicket.reference_id && (
                          <a
                            href={`/#/sales-quotations/${selectedTicket.reference_id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/sales-quotations/${selectedTicket.reference_id}`);
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                              color: '#7c3aed',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              textDecoration: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            Open Quotation <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    )}
                    {selectedTicket.subscription_name && (
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#1e293b', fontWeight: 700 }}>
                        {selectedTicket.subscription_name}
                      </p>
                    )}
                  </div>
                )}

                {/* Caller & Contact Person */}
                {(selectedTicket.caller_name || selectedTicket.caller_phone || selectedTicket.caller_email || selectedTicket.caller_designation) && (
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                    <h5 style={{ margin: '0 0 0.35rem 0', fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>Caller / Contact Person</h5>
                    {selectedTicket.caller_name && (
                      <div style={{ margin: 0, fontSize: '0.85rem', color: '#1e293b', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <User size={13} color="#2563eb" /> {selectedTicket.caller_name}
                        {selectedTicket.caller_designation && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 500, color: '#64748b' }}>
                            ({selectedTicket.caller_designation})
                          </span>
                        )}
                      </div>
                    )}
                    {selectedTicket.caller_phone && (
                      <div style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Phone size={12} color="#64748b" /> {selectedTicket.caller_phone}
                      </div>
                    )}
                    {selectedTicket.caller_email && (
                      <div style={{ margin: '0.2rem 0 0 0', fontSize: '0.75rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Mail size={12} color="#64748b" /> {selectedTicket.caller_email}
                      </div>
                    )}
                  </div>
                )}

                {/* Products */}
                {selectedTicket.metadata?.products && selectedTicket.metadata.products.length > 0 && (
                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                    <h5 style={{ margin: '0 0 0.4rem 0', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>Affected Products</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {selectedTicket.metadata.products.map((prod: any, idx: number) => (
                        <div key={idx} style={{
                          fontSize: '0.775rem',
                          backgroundColor: '#f8fafc',
                          padding: '0.4rem 0.6rem',
                          borderRadius: '6px',
                          border: '1px solid #e2e8f0',
                          color: '#334155'
                        }}>
                          <strong>{prod.product_name}</strong> <span style={{ color: '#64748b', fontSize: '0.675rem' }}>({prod.sku})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Assignments Controls */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Status</label>
                    <Select
                      value={selectedTicket.status}
                      onChange={(val) => handleUpdateStatus(String(val))}
                      options={[
                        { value: 'open', label: 'Open' },
                        { value: 'in_progress', label: 'In Progress' },
                        { value: 'resolved', label: 'Resolved' },
                        { value: 'closed', label: 'Closed' }
                      ]}
                      placeholder="Select Status"
                    />
                  </div>

                  {/* Normal Assignment Display & Transfer Button */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Assignment</span>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetTeamId(selectedTicket.assigned_team_id || '');
                          setTargetStaffId(selectedTicket.assigned_staff_id || '');
                          setTransferReason('');
                          setShowTransferModal(true);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          border: '1px solid #bfdbfe',
                          backgroundColor: '#eff6ff',
                          color: '#1d4ed8',
                          fontSize: '0.725rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        <ArrowRightLeft size={12} />
                        <span>Transfer</span>
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <div style={{ backgroundColor: '#f8fafc', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: '0.625rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Team</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1e293b', marginTop: '0.15rem', display: 'block', wordBreak: 'break-word' }}>
                          {selectedTicket.assigned_team_name || teams.find(t => t.id === selectedTicket.assigned_team_id)?.name || 'Unassigned'}
                        </span>
                      </div>
                      <div style={{ backgroundColor: '#f8fafc', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: '0.625rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Staff</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1e293b', marginTop: '0.15rem', display: 'block', wordBreak: 'break-word' }}>
                          {formatStaffName(selectedTicket.assigned_to?.name ? selectedTicket.assigned_to : (staffList.find(s => s.id === selectedTicket.assigned_staff_id) || selectedTicket.assigned_to))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Transfer Bottom Banner */}
      <AnimatePresence>
        {showTransferModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTransferModal(false)}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#0f172a',
                backdropFilter: 'blur(3px)',
                zIndex: 23000
              }}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                width: '100%',
                maxHeight: '85vh',
                backgroundColor: '#ffffff',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.2)',
                zIndex: 23001,
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                overflow: 'hidden',
                fontFamily: '"Outfit", "Inter", sans-serif'
              }}
            >
              {/* Drag Handle Top Bar */}
              <div
                onClick={() => setShowTransferModal(false)}
                style={{
                  backgroundColor: '#f8fafc',
                  paddingTop: '0.65rem',
                  paddingBottom: '0.35rem',
                  display: 'flex',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  borderBottom: '1px solid #f1f5f9'
                }}
              >
                <div style={{ width: '40px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '9999px' }} />
              </div>

              {/* Header */}
              <div style={{
                padding: '0.9rem 1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #e2e8f0',
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ArrowRightLeft size={18} color="#2563eb" />
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#1e293b' }}>Transfer Ticket</h3>
                </div>
                <button 
                  onClick={() => setShowTransferModal(false)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', fontSize: '1.2rem', padding: '4px' }}
                >
                  &times;
                </button>
              </div>

              {/* Form Body */}
              <div style={{ padding: '1.25rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569', lineHeight: 1.4 }}>
                  Transfer ticket to another team or staff member with an optional note.
                </p>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    Target Team
                  </label>
                  <Select
                    value={targetTeamId || ''}
                    onChange={(val) => {
                      const newTeamId = String(val) || null;
                      setTargetTeamId(newTeamId);
                      setTargetStaffId('');
                    }}
                    options={[
                      { value: '', label: 'Unassigned (No Team)' },
                      ...teams.map(t => ({ value: t.id, label: t.name }))
                    ]}
                    placeholder="Select Target Team"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    Target Staff Member
                  </label>
                  <Select
                    value={targetStaffId || ''}
                    onChange={(val) => setTargetStaffId(String(val) || null)}
                    options={transferStaffOptions}
                    placeholder={targetTeamId ? "Select Team Member" : "Select Target Staff"}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    Transfer Reason / Notes (Optional)
                  </label>
                  <textarea
                    value={transferReason}
                    onChange={(e) => setTransferReason(e.target.value)}
                    placeholder="Explain why this ticket is being transferred..."
                    rows={2}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '8px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '0.85rem',
                      outline: 'none',
                      fontFamily: 'inherit',
                      resize: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div style={{
                padding: '0.85rem 1.25rem',
                borderTop: '1px solid #f1f5f9',
                backgroundColor: '#f8fafc',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.5rem',
                flexShrink: 0
              }}>
                <Button 
                  variant="ghost" 
                  onClick={() => setShowTransferModal(false)}
                  style={{ borderRadius: '8px' }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="primary" 
                  onClick={async () => {
                    setShowTransferModal(false);
                    await handleAssign(targetTeamId, targetStaffId, transferReason.trim());
                  }}
                  style={{ borderRadius: '8px', backgroundColor: '#1a56db' }}
                >
                  Confirm Transfer
                </Button>
              </div>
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
