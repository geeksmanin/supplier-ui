import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Send, 
  Paperclip, 
  Tag, 
  CornerUpLeft, 
  RotateCw, 
  CheckCheck,
  Info,
  X,
  Share2,
  ArrowLeft,
  Eraser,
  Trash2,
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
import { parseFormattedText, ChatPanelDesktop } from '@geeksman/comments';

interface TicketChatDesktopProps {
  selectedTicket: Ticket | null;
  currentUserId: string;
  comments: Comment[];
  activities: any[];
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
  canReassign?: boolean;
  handleCommentFilesUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleAddComment: (e: React.FormEvent) => Promise<void>;
  fetchComments: (ticketId: string) => Promise<any[]>;
  retryComment?: (tempId: string) => Promise<void>;
  onCloseChat?: () => void;
  handleDeleteTicket?: (ticketId: string) => Promise<void>;
  handleClearTicketHistory?: (ticketId: string) => Promise<void>;
}

const getFileName = (url: string) => {
  if (!url) return '';
  const decoded = decodeURIComponent(url);
  const name = decoded.substring(decoded.lastIndexOf('/') + 1);
  return name.split('?')[0];
};

const getPastelColor = (str: string) => {
  const hash = str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const pastelColors = [
    { bg: '#e0f2fe', text: '#17375E' }, // light blue
    { bg: '#e6fffa', text: '#17375E' }, // mint
    { bg: '#f3e8ff', text: '#17375E' }, // lavender
    { bg: '#fee2e2', text: '#17375E' }, // light red
    { bg: '#fef3c7', text: '#17375E' }, // amber
  ];
  return pastelColors[hash % pastelColors.length];
};

export const TicketChatDesktop: React.FC<TicketChatDesktopProps> = ({
  selectedTicket,
  currentUserId,
  comments,
  activities,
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
  canReassign,
  handleCommentFilesUpload,
  handleAddComment,
  fetchComments,
  retryComment,
  onCloseChat,
  handleDeleteTicket,
  handleClearTicketHistory,
}) => {
  const navigate = useNavigate();
  const [activePanelTab, setActivePanelTab] = useState<'info' | 'activities'>('info');
  const [teamMemberIds, setTeamMemberIds] = useState<string[]>([]);
  const [chatAction, setChatAction] = useState<'clear' | 'delete' | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  useEffect(() => {
    if (selectedTicket?.assigned_team_id) {
      apiClient.get(`/hr/teams/${selectedTicket.assigned_team_id}`)
        .then(res => {
          const members = res.data?.data?.member_ids || [];
          setTeamMemberIds(members);
        })
        .catch(err => {
          console.error('Failed to fetch team members:', err);
          setTeamMemberIds([]);
        });
    } else {
      setTeamMemberIds([]);
    }
  }, [selectedTicket?.assigned_team_id]);

  const [showTransferModal, setShowTransferModal] = useState(false);
  const [targetTeamId, setTargetTeamId] = useState<string | null>(null);
  const [targetStaffId, setTargetStaffId] = useState<string | null>(null);
  const [transferReason, setTransferReason] = useState('');
  const [targetTeamMemberIds, setTargetTeamMemberIds] = useState<string[]>([]);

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

  const filteredStaffList = React.useMemo(() => {
    if (!selectedTicket?.assigned_team_id || teamMemberIds.length === 0) {
      return staffList;
    }
    const filtered = staffList.filter(s => teamMemberIds.includes(s.id));
    return filtered.length > 0 ? filtered : staffList;
  }, [staffList, selectedTicket?.assigned_team_id, teamMemberIds]);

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

  const parseDetails = (detailsStr: string) => {
    try {
      return JSON.parse(detailsStr);
    } catch (e) {
      return {};
    }
  };

  const feedItems = React.useMemo(() => {
    const items: Array<
      | { type: 'comment'; data: Comment; date: Date }
      | { type: 'activity'; data: any; date: Date }
    > = [];

    (comments || []).forEach((c) => {
      items.push({ type: 'comment', data: c, date: new Date(c.created_at) });
    });

    (activities || []).forEach((act) => {
      items.push({ type: 'activity', data: act, date: new Date(act.created_at) });
    });

    return items.sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [comments, activities]);

  const commentsContainerRef = useRef<HTMLDivElement>(null);
  const [unreadCommentsCount, setUnreadCommentsCount] = useState(0);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showDetailsPanel, setShowDetailsPanel] = useState(true);
  const [copied, setCopied] = useState(false);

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

  return (
    <div style={{
      backgroundColor: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: 0,
      boxShadow: 'none',
      textAlign: 'left',
      overflow: 'hidden'
    }}>
      {selectedTicket ? (
        <div style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden' }}>
          
          {/* LEFT AREA: Chat Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, height: '100%' }}>
            
            {/* Top Header Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem 1.5rem',
              borderBottom: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              flexShrink: 0
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                {onCloseChat && (
                  <button
                    type="button"
                    onClick={onCloseChat}
                    style={{
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      color: '#475569',
                      padding: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      marginRight: '0.25rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    title="Back to list"
                  >
                    <ArrowLeft size={18} />
                  </button>
                )}
                <span style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', lineHeight: 1 }}>💬</span>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ 
                    fontSize: '0.95rem', 
                    fontWeight: 800, 
                    color: '#1e293b',
                    fontFamily: '"Outfit", "Inter", sans-serif',
                    letterSpacing: '0.025em'
                  }}>
                    {(() => {
                      const isGeneric = !selectedTicket.title || selectedTicket.title === 'Support Chat' || selectedTicket.title === 'Org Account' || selectedTicket.title === 'Support';
                      return selectedTicket.subscription_name || (isGeneric ? (selectedTicket.owner_name || selectedTicket.caller_name || (typeof selectedTicket.created_by === 'object' && selectedTicket.created_by?.name)) : selectedTicket.title) || selectedTicket.title || 'Support';
                    })()}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                      {selectedTicket.ticket_number || `TKT-${selectedTicket.id.substring(0, 8).toUpperCase()}`}
                    </span>
                    {selectedTicket.payment_status && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '0.12rem 0.45rem',
                          borderRadius: '5px',
                          backgroundColor: (selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? '#dcfce7' : '#fee2e2',
                          color: (selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? '#15803d' : '#b91c1c',
                          border: (selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? '1px solid #bbf7d0' : '1px solid #fecaca',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        💳 {(selectedTicket.payment_status.toLowerCase() === 'paid' || selectedTicket.payment_status.toLowerCase() === 'success') ? 'Paid' : 'Unpaid'}
                      </span>
                    )}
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
                          gap: '0.3rem',
                          padding: '0.12rem 0.45rem',
                          borderRadius: '5px',
                          backgroundColor: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #bfdbfe',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.15s'
                        }}
                        title={`Open Sales Order (Ref: #${selectedTicket.reference_id})`}
                      >
                        <ExternalLink size={11} />
                        Order Ref #{selectedTicket.reference_id}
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
                          gap: '0.3rem',
                          padding: '0.12rem 0.45rem',
                          borderRadius: '5px',
                          backgroundColor: '#f5f3ff',
                          color: '#7c3aed',
                          border: '1px solid #ddd6fe',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.15s'
                        }}
                        title={`Open Quotation (Ref: #${selectedTicket.reference_id})`}
                      >
                        <ExternalLink size={11} />
                        {selectedTicket.reference_type.includes('enquiry') ? 'Enquiry' : 'Quotation'} Ref #{selectedTicket.reference_id}
                      </a>
                    )}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={handleShare}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'none', border: 'none',
                    color: copied ? '#10b981' : '#475569', cursor: 'pointer',
                    padding: '6px', borderRadius: '50%',
                    backgroundColor: copied ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                    transition: 'all 0.2s',
                  }}
                  title={copied ? 'Link Copied!' : 'Share Ticket'}
                >
                  <Share2 size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedTicket) {
                      navigate('/tickets/new', {
                        state: {
                          duplicateTicket: selectedTicket,
                        },
                      });
                    }
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'none', border: 'none',
                    color: '#475569', cursor: 'pointer',
                    padding: '6px', borderRadius: '50%',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.04)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  title="Duplicate Ticket"
                >
                  <Copy size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDetailsPanel(!showDetailsPanel)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'none', border: 'none',
                    color: showDetailsPanel ? '#1a56db' : '#475569', cursor: 'pointer',
                    padding: '6px', borderRadius: '50%',
                    backgroundColor: showDetailsPanel ? 'rgba(26, 86, 219, 0.08)' : 'transparent',
                    transition: 'all 0.2s',
                  }}
                  title="Toggle Ticket Details"
                >
                  <Info size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => fetchComments(selectedTicket.id)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'none', border: 'none', color: '#475569', cursor: 'pointer',
                    padding: '6px', borderRadius: '50%', transition: 'background-color 0.2s',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.04)')}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  title="Refresh Chat"
                >
                  <RotateCw size={16} />
                </button>

                {/* Divider */}
                <div style={{ width: '1px', height: '18px', backgroundColor: '#e2e8f0', margin: '0 2px' }} />

                {/* Clear Chat History */}
                {handleClearTicketHistory && (
                  <button
                    type="button"
                    onClick={() => setChatAction('clear')}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'none', border: 'none', color: '#f59e0b', cursor: 'pointer',
                      padding: '6px', borderRadius: '50%', transition: 'background-color 0.2s',
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.08)')}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    title="Clear Chat History"
                  >
                    <Eraser size={16} />
                  </button>
                )}

                {/* Delete Ticket */}
                {handleDeleteTicket && (
                  <button
                    type="button"
                    onClick={() => setChatAction('delete')}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer',
                      padding: '6px', borderRadius: '50%', transition: 'background-color 0.2s',
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)')}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    title="Delete Ticket"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Conversation Messages */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', minHeight: 0 }}>
              <ChatPanelDesktop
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
          </div>

          {/* RIGHT COLUMN: Ticket Details Inline Panel (desktop only — no overlay/drawer) */}
          <AnimatePresence>
            {showDetailsPanel && selectedTicket && (
              <motion.div
                key="details-panel"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 300, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                style={{
                  width: 300,
                  minWidth: 300,
                  maxWidth: 300,
                  height: '100%',
                  borderLeft: '1px solid #e5e7eb',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  fontFamily: '"Outfit", "Inter", sans-serif',
                  flexShrink: 0
                }}
              >
                {/* Panel Header */}
                <div style={{
                  padding: '0.9rem 1rem',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid #e2e8f0',
                  flexShrink: 0
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 900, color: '#1e293b' }}>Ticket Details</span>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#2563eb',
                      backgroundColor: '#eff6ff',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '6px',
                      border: '1px solid #bfdbfe'
                    }}>
                      {selectedTicket.ticket_number || `TKT-${selectedTicket.id.substring(0, 8).toUpperCase()}`}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowDetailsPanel(false)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Close Details"
                  >
                    <X size={18} />
                  </button>
                </div>


              {/* Tab Bar */}
              <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', padding: '0 1.5rem', backgroundColor: '#ffffff', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setActivePanelTab('info')}
                  style={{
                    padding: '0.65rem 1rem',
                    border: 'none',
                    background: 'none',
                    fontWeight: activePanelTab === 'info' ? 800 : 600,
                    color: activePanelTab === 'info' ? '#1a56db' : '#64748b',
                    borderBottom: activePanelTab === 'info' ? '2.5px solid #1a56db' : '2.5px solid transparent',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  Info & Assignment
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanelTab('activities')}
                  style={{
                    padding: '0.65rem 1rem',
                    border: 'none',
                    background: 'none',
                    fontWeight: activePanelTab === 'activities' ? 800 : 600,
                    color: activePanelTab === 'activities' ? '#1a56db' : '#64748b',
                    borderBottom: activePanelTab === 'activities' ? '2.5px solid #1a56db' : '2.5px solid transparent',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  Activity Log ({activities?.length || 0})
                </button>
              </div>

              {/* Scrollable Content Body */}
              <div style={{
                padding: '1.25rem 1.5rem',
                overflowY: 'auto',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                backgroundColor: '#ffffff'
              }}>
                {activePanelTab === 'info' ? (
                  <>
                    {/* Status Section */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Status:</span>
                        <div style={{ minWidth: '150px' }}>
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
                      </div>

                      {selectedTicket.priority && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Priority:</span>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            padding: '0.2rem 0.6rem',
                            borderRadius: '6px',
                            backgroundColor: selectedTicket.priority === 'HIGH' || selectedTicket.priority === 'URGENT' ? '#fef2f2' : '#f0fdf4',
                            color: selectedTicket.priority === 'HIGH' || selectedTicket.priority === 'URGENT' ? '#b91c1c' : '#15803d',
                            border: `1px solid ${selectedTicket.priority === 'HIGH' || selectedTicket.priority === 'URGENT' ? '#fecaca' : '#bbf7d0'}`
                          }}>
                            {selectedTicket.priority}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Raised By Section */}
                    <div style={{
                      backgroundColor: '#f8fafc',
                      border: '1.5px dashed #cbd5e1',
                      padding: '0.85rem 1rem',
                      borderRadius: '12px',
                      textAlign: 'left'
                    }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '0.35rem' }}>Raised By</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b', display: 'block' }}>
                        {selectedTicket.created_by?.name || selectedTicket.created_by?.username || 'Customer'}
                      </span>
                      {selectedTicket.subscription_name && (
                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, display: 'block', marginTop: '0.15rem' }}>
                          Org: {selectedTicket.subscription_name}
                        </span>
                      )}
                      {(selectedTicket.caller_name || selectedTicket.caller_phone || selectedTicket.caller_email || selectedTicket.caller_designation) && (
                        <div style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed #cbd5e1' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>
                            Caller / Contact Person
                          </span>
                          {selectedTicket.caller_name && (
                            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <User size={13} color="#2563eb" /> {selectedTicket.caller_name}
                              {selectedTicket.caller_designation && (
                                <span style={{ fontSize: '0.72rem', fontWeight: 500, color: '#64748b' }}>
                                  ({selectedTicket.caller_designation})
                                </span>
                              )}
                            </div>
                          )}
                          {selectedTicket.caller_phone && (
                            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Phone size={12} color="#64748b" /> {selectedTicket.caller_phone}
                            </div>
                          )}
                          {selectedTicket.caller_email && (
                            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Mail size={12} color="#64748b" /> {selectedTicket.caller_email}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Description Section */}
                    {selectedTicket.description && (
                      <div style={{ textAlign: 'left' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '0.35rem' }}>Description</span>
                        <p style={{
                          fontSize: '0.85rem',
                          color: '#334155',
                          margin: 0,
                          backgroundColor: '#f8fafc',
                          padding: '0.85rem',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          maxHeight: '140px',
                          overflowY: 'auto',
                          whiteSpace: 'pre-wrap',
                          lineHeight: 1.4
                        }}>
                          {selectedTicket.description}
                        </p>
                      </div>
                    )}

                    {/* Attachment Images */}
                    {selectedTicket.images && selectedTicket.images.length > 0 && (
                      <div style={{ textAlign: 'left' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>Attachments</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {selectedTicket.images.map((img, idx) => (
                            <div
                              key={idx}
                              onClick={() => {
                                setPreviewUrl(resolveMediaUrl(img.url));
                                setPreviewTitle(`Attachment ${idx + 1}`);
                              }}
                              style={{ cursor: 'pointer', transition: 'transform 0.15s ease' }}
                              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                              onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                            >
                              {isImageUrl(img.url) ? (
                                <img
                                  src={resolveMediaUrl(img.url)}
                                  alt={`Attachment ${idx + 1}`}
                                  style={{
                                    width: '76px',
                                    height: '76px',
                                    objectFit: 'cover',
                                    borderRadius: '8px',
                                    border: '1px solid #e5e7eb'
                                  }}
                                />
                              ) : (
                                <div style={{
                                  width: '76px',
                                  height: '76px',
                                  borderRadius: '8px',
                                  border: '1px solid #e5e7eb',
                                  backgroundColor: '#f1f5f9',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: '4px',
                                  boxSizing: 'border-box'
                                }}>
                                  <Paperclip size={18} color="#64748b" style={{ marginBottom: '4px' }} />
                                  <span style={{
                                    fontSize: '0.55rem',
                                    color: '#475569',
                                    textAlign: 'center',
                                    wordBreak: 'break-all',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    lineHeight: '1.2'
                                  }}>
                                    {getFileName(img.url)}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Assignment Information & Transfer */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px dashed #e2e8f0', paddingTop: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Assignment</span>
                        {canReassign && (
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
                              gap: '0.35rem',
                              padding: '0.3rem 0.75rem',
                              borderRadius: '6px',
                              border: '1px solid #bfdbfe',
                              backgroundColor: '#eff6ff',
                              color: '#1d4ed8',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            <ArrowRightLeft size={13} />
                            <span>Transfer Ticket</span>
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div style={{ backgroundColor: '#f8fafc', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Assigned Team</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b', marginTop: '0.2rem', display: 'block', wordBreak: 'break-word' }}>
                            {selectedTicket.assigned_team_name || teams.find(t => t.id === selectedTicket.assigned_team_id)?.name || 'Unassigned'}
                          </span>
                        </div>
                        <div style={{ backgroundColor: '#f8fafc', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Assigned Staff</span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b', marginTop: '0.2rem', display: 'block', wordBreak: 'break-word' }}>
                            {formatStaffName(selectedTicket.assigned_to?.name ? selectedTicket.assigned_to : (staffList.find(s => s.id === selectedTicket.assigned_staff_id) || selectedTicket.assigned_to))}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Reference */}
                    {selectedTicket.reference_type && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: '#6b7280', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Tag size={12} />
                          Reference: <strong style={{ color: '#111827' }}>{selectedTicket.reference_type.replace('_', ' ')} ({selectedTicket.reference_id})</strong>
                        </div>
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
                              gap: '0.25rem',
                              color: '#2563eb',
                              fontWeight: 700,
                              textDecoration: 'none',
                              fontSize: '0.75rem',
                              cursor: 'pointer'
                            }}
                            title="Open Sales Order"
                          >
                            View Order <ExternalLink size={12} />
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
                              gap: '0.25rem',
                              color: '#7c3aed',
                              fontWeight: 700,
                              textDecoration: 'none',
                              fontSize: '0.75rem',
                              cursor: 'pointer'
                            }}
                            title="Open Quotation"
                          >
                            View Quotation <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
                    {(activities || []).map((act, i) => {
                      const date = new Date(act.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
                      let detailsObj: any = {};
                      try {
                        detailsObj = typeof act.details === 'string' ? JSON.parse(act.details) : act.details;
                      } catch (e) {}

                      return (
                        <div key={act.id || i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1e293b' }}>
                              {act.event_type.replace('_', ' ').toUpperCase()}
                            </span>
                            <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>{date}</span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                            <strong>Actor:</strong> {act.actor_name} ({act.actor_type})
                          </div>
                          {detailsObj.reason && (
                            <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', marginTop: '0.15rem' }}>
                              Reason: {detailsObj.reason}
                            </div>
                          )}
                          {detailsObj.status && (
                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                              Status: {detailsObj.status}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {(!activities || activities.length === 0) && (
                      <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#64748b', padding: '1rem 0' }}>
                        No activities logged yet.
                      </div>
                    )}
                  </div>
                )}
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          opacity: 0.5,
          padding: '4rem',
          gap: '1rem'
        }}>
          <span style={{ fontSize: '3rem' }}>💬</span>
          <div style={{ fontWeight: 800, color: '#475569' }}>Select a ticket to view conversation details</div>
        </div>
      )}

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
                zIndex: 10000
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
                margin: '0 auto',
                maxWidth: '540px',
                width: '100%',
                maxHeight: '85vh',
                backgroundColor: '#ffffff',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                boxShadow: '0 -15px 35px rgba(0, 0, 0, 0.22)',
                border: '1px solid #e2e8f0',
                borderBottom: 'none',
                zIndex: 10001,
                display: 'flex',
                flexDirection: 'column',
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
                <div style={{ width: '42px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '9999px' }} />
              </div>

              {/* Header */}
              <div style={{
                padding: '0.9rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #e2e8f0',
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ArrowRightLeft size={18} color="#2563eb" />
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>Transfer Ticket</h3>
                </div>
                <button 
                  onClick={() => setShowTransferModal(false)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', fontSize: '1.2rem', padding: '4px' }}
                >
                  &times;
                </button>
              </div>

              {/* Form Content */}
              <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>
                  Transfer this ticket to another team or staff member. Provide an optional transfer note for the new assignee.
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
                    placeholder="Explain why this ticket is being transferred (e.g., Escalation to L2, Shift handoff)..."
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1.5px solid #cbd5e1',
                      fontSize: '0.875rem',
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
                padding: '0.9rem 1.5rem',
                borderTop: '1px solid #f1f5f9',
                backgroundColor: '#f8fafc',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.75rem',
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

      {/* Clear / Delete Confirmation Modal */}
      {chatAction && selectedTicket && (
        <div style={{
          position: 'fixed', inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            width: '100%', maxWidth: '420px',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.18)',
            display: 'flex', flexDirection: 'column', gap: '1.25rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '50%',
                backgroundColor: chatAction === 'clear' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                color: chatAction === 'clear' ? '#d97706' : '#dc2626',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {chatAction === 'clear' ? <Eraser size={20} /> : <Trash2 size={20} />}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#1e293b' }}>
                  {chatAction === 'clear' ? 'Clear Chat History?' : 'Delete Ticket?'}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: chatAction === 'clear' ? '#d97706' : '#dc2626', fontWeight: 600 }}>
                  {selectedTicket.ticket_number || `TKT-${selectedTicket.id.substring(0, 8).toUpperCase()}`}
                </p>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>
              {chatAction === 'clear'
                ? 'This will permanently erase all chat messages for this ticket. The ticket itself will remain open and intact.'
                : 'This will permanently delete this ticket, all its chat messages, and related data. This action cannot be undone.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setChatAction(null)}
                style={{
                  padding: '0.6rem 1.2rem', borderRadius: '8px',
                  border: '1px solid #cbd5e1', background: '#ffffff',
                  color: '#475569', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  try {
                    if (chatAction === 'clear' && handleClearTicketHistory) {
                      await handleClearTicketHistory(selectedTicket.id);
                    } else if (chatAction === 'delete' && handleDeleteTicket) {
                      await handleDeleteTicket(selectedTicket.id);
                    }
                    setChatAction(null);
                  } finally {
                    setActionLoading(false);
                  }
                }}
                style={{
                  padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none',
                  background: chatAction === 'clear' ? '#d97706' : '#dc2626',
                  color: '#ffffff', fontSize: '0.85rem', fontWeight: 700,
                  cursor: actionLoading ? 'not-allowed' : 'pointer'
                }}
              >
                {actionLoading
                  ? 'Processing…'
                  : chatAction === 'clear'
                    ? 'Yes, Clear Messages'
                    : 'Yes, Delete Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
