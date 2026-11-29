import React, { useCallback, useEffect, useState } from 'react';
import { apiClient, Button, ImageUpload, useClipboardImageUpload, registerNotificationConsumer } from '@geeksman/core-ui';
import { commentsClient } from '../../api/commentsClient';
import type { Comment, CreateCommentPayload } from '../../types/comment';

export interface CommentThreadProps {
  entityName: string;
  entityId: string;
  title?: string;
}

const panelStyle: React.CSSProperties = {
  marginTop: '1.5rem',
  backgroundColor: 'var(--bg-secondary)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius-lg)',
  padding: '1.5rem',
  boxShadow: 'var(--shadow-sm)',
};

const replyIndent: React.CSSProperties = {
  marginLeft: '1.25rem',
  paddingLeft: '1rem',
  borderLeft: '2px solid var(--border-color)',
  marginTop: '0.75rem',
};

interface CommentItemProps {
  comment: Comment;
  entityName: string;
  entityId: string;
  depth?: number;
  onReplyPosted: () => void;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  entityName,
  entityId,
  depth = 0,
  onReplyPosted,
}) => {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyImageUrls, setReplyImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [replyError, setReplyError] = useState('');

  const { handlePaste: handleReplyPaste, uploading: uploadingReplyPaste } = useClipboardImageUpload({
    folder: 'comments',
    maxFiles: 3,
    onUploaded: (url) => setReplyImageUrls((prev) => [...prev, url]),
  });

  const submitReply = async () => {
    if (!replyText.trim() && !replyImageUrls.length) return;
    setSubmitting(true);
    setReplyError('');
    try {
      const payload: CreateCommentPayload = {
        entity_name: entityName,
        entity_id: entityId,
        parent_comment_id: comment.id,
        content: replyText.trim(),
        images: replyImageUrls.length ? replyImageUrls.map((url) => ({ url })) : undefined,
      };
      await commentsClient.post('/comments', payload);
      setReplyText('');
      setReplyImageUrls([]);
      setShowReply(false);
      onReplyPosted();
    } catch (err: any) {
      setReplyError(err.response?.data?.message || err.message || 'Failed to post reply');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={depth > 0 ? replyIndent : undefined}>
      <div style={{ fontSize: '0.875rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600 }}>{comment.created_by?.name || 'Unknown'}</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
            {comment.created_at ? new Date(comment.created_at).toLocaleString() : ''}
          </span>
        </div>
        <p style={{ margin: '0.35rem 0 0.5rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{comment.content}</p>
        {comment.images?.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            {comment.images.map((img, i) => (
              <a key={i} href={img.url} target="_blank" rel="noreferrer">
                <img
                  src={img.url}
                  alt={`Attachment ${i + 1}`}
                  style={{
                    width: '72px',
                    height: '72px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                  }}
                />
              </a>
            ))}
          </div>
        ) : null}
        {depth < 2 ? (
          <Button variant="ghost" onClick={() => setShowReply((v) => !v)} style={{ padding: '0.25rem 0', fontSize: '0.8rem' }}>
            {showReply ? 'Cancel reply' : 'Reply'}
          </Button>
        ) : null}
      </div>

      {showReply ? (
        <div style={{ marginTop: '0.5rem' }}>
          {uploadingReplyPaste ? (
            <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>
              Uploading pasted screenshot…
            </div>
          ) : null}
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onPaste={handleReplyPaste}
            rows={2}
            placeholder="Write a reply… (paste screenshots directly)"
            style={{
              width: '100%',
              padding: '0.625rem 0.875rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              fontSize: '0.875rem',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              marginBottom: '0.5rem',
            }}
          />
          <ImageUpload
            folder="comments"
            label="Attachments (optional)"
            value={replyImageUrls}
            onChange={setReplyImageUrls}
            multiple
            maxFiles={3}
          />
          {replyError ? (
            <div style={{ color: 'var(--danger)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{replyError}</div>
          ) : null}
          <Button onClick={submitReply} isLoading={submitting} disabled={!replyText.trim() && !replyImageUrls.length}>
            Post reply
          </Button>
        </div>
      ) : null}

      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          entityName={entityName}
          entityId={entityId}
          depth={depth + 1}
          onReplyPosted={onReplyPosted}
        />
      ))}
    </div>
  );
};

export const CommentThread: React.FC<CommentThreadProps> = ({
  entityName,
  entityId,
  title = 'Comments',
}) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [content, setContent] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const { handlePaste, uploading: uploadingPaste } = useClipboardImageUpload({
    folder: 'comments',
    maxFiles: 3,
    onUploaded: (url) => setImageUrls((prev) => [...prev, url]),
  });

  const fetchComments = useCallback(async () => {
    if (!entityId) return;
    setLoading(true);
    setError('');
    try {
      const res = await commentsClient.get('/comments', {
        params: { entity_name: entityName, entity_id: entityId },
      });
      setComments(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [entityName, entityId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  useEffect(() => {
    const handleNotification = (detail: any) => {
      if (detail && detail.link && detail.link.includes(entityId)) {
        fetchComments();
      }
    };
    return registerNotificationConsumer('*', handleNotification);
  }, [entityId, fetchComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrls.length) return;
    setSubmitting(true);
    setError('');
    try {
      const payload: CreateCommentPayload = {
        entity_name: entityName,
        entity_id: entityId,
        content: content.trim(),
        images: imageUrls.length ? imageUrls.map((url) => ({ url })) : undefined,
      };
      await commentsClient.post('/comments', payload);
      setContent('');
      setImageUrls([]);
      await fetchComments();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={panelStyle}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1rem', fontFamily: 'Outfit, sans-serif' }}>{title}</h2>

      {error && !loading ? (
        <div style={{ padding: '0.75rem', marginBottom: '1rem', backgroundColor: '#fef2f2', color: 'var(--danger)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={{ marginBottom: '1.25rem' }}>
        {uploadingPaste ? (
          <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginBottom: '0.375rem' }}>
            Uploading pasted screenshot…
          </div>
        ) : null}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onPaste={handlePaste}
          rows={3}
          placeholder="Add a comment… (paste screenshots directly)"
          style={{
            width: '100%',
            padding: '0.625rem 0.875rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            fontSize: '0.875rem',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            marginBottom: '0.75rem',
          }}
        />
        <ImageUpload
          folder="comments"
          label="Attachments (optional)"
          value={imageUrls}
          onChange={setImageUrls}
          multiple
          maxFiles={3}
        />
        <Button type="submit" isLoading={submitting} disabled={!content.trim() && !imageUrls.length}>
          Post comment
        </Button>
      </form>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading comments…</div>
      ) : comments.length === 0 ? (
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No comments yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              entityName={entityName}
              entityId={entityId}
              onReplyPosted={fetchComments}
            />
          ))}
        </div>
      )}
    </div>
  );
};
