import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, RefreshCw, FileText, Share2, Camera, Clock, Check, CheckCheck } from 'lucide-react';
import { StockVoucherMetadata, deduplicatePhotoUrls, formatCardTimestamp, resolveItemUnit } from '@geeksman/inventory';
import { resolveMediaUrl, getCurrentUser, ImageLightboxModal, CameraIcon } from '@geeksman/core-ui';
import '../agents/stock/StockChat.css';

interface WhatsAppStockVoucherCardProps {
  metadata: StockVoucherMetadata;
  hideProductHeader?: boolean;
  onViewInLedger?: (variantId: string | number, voucherNumber: string) => void;
  onShareToChat?: (metadata: StockVoucherMetadata) => void;
  senderName?: string;
  senderAvatar?: string | null;
  timestamp?: string | number | Date;
  unitName?: string;
}

const cardSenderRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 6,
  padding: '8px 12px 6px 12px',
  borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
};

const senderAvatarWrapStyle: React.CSSProperties = {
  width: 22,
  height: 22,
  borderRadius: '50%',
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#FFFFFF',
  fontSize: 10,
  fontWeight: 700,
  flexShrink: 0,
};

const senderAvatarImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const cardFooterTimeStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#8696A0',
  fontWeight: 500,
  whiteSpace: 'nowrap',
  display: 'flex',
  justifyContent: 'flex-end',
  padding: '0 14px 8px 14px',
};

export const WhatsAppStockVoucherCard: React.FC<WhatsAppStockVoucherCardProps> = ({
  metadata,
  hideProductHeader = false,
  onViewInLedger,
  onShareToChat,
  senderName,
  senderAvatar,
  timestamp,
  unitName,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const op = String(metadata.operation || '').toUpperCase();
  const isInward = op === 'STOCK_IN';
  const isOutward = op === 'STOCK_OUT';
  const isTransfer = op === 'STOCK_TRANSFER';

  const cardAlignClass = isInward ? 'align-left' : isOutward ? 'align-right' : 'align-center';
  const headerClass = isTransfer ? 'transfer' : isInward ? 'in' : 'out';

  const currentUsr = getCurrentUser();
  const recordedBy = (metadata as any)?.recorded_by || (metadata as any)?.user_name || '';
  const resolvedSenderName = senderName || recordedBy || currentUsr?.userName || 'Agent Stock';
  const isSelf = Boolean(
    (recordedBy && currentUsr?.userName && recordedBy.toLowerCase() === currentUsr.userName.toLowerCase()) ||
    (senderName && currentUsr?.userName && senderName.toLowerCase() === currentUsr.userName.toLowerCase()) ||
    !recordedBy
  );
  const resolvedAvatar = senderAvatar || (isSelf ? (localStorage.getItem('user_avatar') || localStorage.getItem('avatar_url') || null) : null);
  const cardTimestamp = timestamp || metadata.timestamp || (metadata as any).transaction_date || (metadata as any).created_at;
  const formattedTime = cardTimestamp ? formatCardTimestamp(cardTimestamp) : '';
  const initials = (resolvedSenderName || 'U').slice(0, 2).toUpperCase();

  const resolvedUnit = metadata.unit_name && metadata.unit_name.toLowerCase() !== 'units'
    ? metadata.unit_name
    : (unitName && unitName.toLowerCase() !== 'units')
      ? unitName
      : metadata.unit && metadata.unit.toLowerCase() !== 'units'
        ? metadata.unit
        : resolveItemUnit(metadata);

  return (
    <div className={`stock-voucher-card ${cardAlignClass}`}>
      {/* Top Sender Header: DP + Name + Relative Timestamp */}
      <div style={cardSenderRowStyle}>
        <div
          style={{
            ...senderAvatarWrapStyle,
            backgroundColor: isInward ? '#008069' : '#0284C7',
          }}
        >
          {resolvedAvatar ? (
            <img
              src={resolveMediaUrl(resolvedAvatar)}
              alt=""
              style={senderAvatarImgStyle}
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: isInward ? '#008069' : '#0284C7',
            lineHeight: 1.2,
          }}
        >
          {resolvedSenderName}
        </span>
        {(metadata.location_name || (metadata as any).destination_location_name) && (
          <span style={{
            fontSize: 11,
            color: '#8696A0',
            marginLeft: 4,
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            lineHeight: 1.3,
            maxWidth: '100%',
          }}>
            • 📍 {isTransfer && (metadata as any).destination_location_name ? `${metadata.location_name || 'Source'} ➔ ${(metadata as any).destination_location_name}` : (metadata.location_name || (metadata as any).destination_location_name)}
          </span>
        )}
      </div>

      {/* Operation Header */}
      {isTransfer ? (
        <div className={`stock-voucher-header ${headerClass}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <RefreshCw size={17} />
            <span>STOCK TRANSFER</span>
          </div>
          {metadata.status === 'pending' || metadata.voucher_number === 'PENDING...' ? (
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 8,
                backgroundColor: '#FEF3C7',
                color: '#92400E',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
              }}
            >
              <Clock size={11} strokeWidth={2.4} /> Uploading...
            </span>
          ) : metadata.voucher_number ? (
            <span style={{ fontSize: 11, opacity: 0.9, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CheckCheck size={14} color="#34D399" strokeWidth={2.4} />
              {metadata.voucher_number}
            </span>
          ) : null}
        </div>
      ) : metadata.voucher_number ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 10px 0 10px', fontSize: 11, color: '#8696A0' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CheckCheck size={14} color="#008069" strokeWidth={2.4} />
            {metadata.voucher_number}
          </span>
        </div>
      ) : null}

      {/* Card Body */}
      <div className="stock-voucher-body">
        {(() => {
          const resolvedItemName = metadata.item_name || (metadata as any).product_name || (metadata as any).variant_name || (metadata as any).name || '';
          return (!hideProductHeader && resolvedItemName) ? <div className="stock-voucher-item-name">{resolvedItemName}</div> : null;
        })()}

        {/* Side-by-Side Stock Movement & Balance Metric Tiles */}
        {(() => {
          const resolvedRunningBal = metadata.running_balance !== undefined && metadata.running_balance !== null
            ? metadata.running_balance
            : (metadata as any).new_stock !== undefined && (metadata as any).new_stock !== null
              ? (metadata as any).new_stock
              : (metadata as any).balance;

          return (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: resolvedRunningBal !== undefined && resolvedRunningBal !== null ? '1fr 1fr' : '1fr',
                gap: 8,
                marginTop: 4,
                marginBottom: 2,
              }}
            >
              {/* Stock Movement Metric */}
              <div
                style={{
                  backgroundColor: isInward ? 'rgba(27, 94, 32, 0.08)' : isOutward ? 'rgba(198, 40, 40, 0.08)' : 'rgba(3, 105, 161, 0.08)',
                  borderRadius: 8,
                  padding: '6px 10px',
                  border: `1px solid ${isInward ? 'rgba(27, 94, 32, 0.2)' : isOutward ? 'rgba(198, 40, 40, 0.2)' : 'rgba(3, 105, 161, 0.2)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 38,
                }}
              >
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: isTransfer ? '#0369a1' : isInward ? '#1b5e20' : '#c62828',
                  }}
                >
                  {isTransfer ? `${metadata.quantity}` : isInward ? `+${metadata.quantity}` : `-${metadata.quantity}`} {resolvedUnit}
                </span>
              </div>

              {/* Balance Metric */}
              {resolvedRunningBal !== undefined && resolvedRunningBal !== null && (
                <div
                  style={{
                    backgroundColor: 'rgba(248, 250, 252, 0.9)',
                    borderRadius: 8,
                    padding: '6px 10px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', color: '#64748B' }}>
                    Balance Stock
                  </span>
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    {Number(resolvedRunningBal).toLocaleString()} {resolvedUnit}
                  </span>
                </div>
              )}
            </div>
          );
        })()}

        {isTransfer ? (
          <div className="stock-voucher-detail-row" style={{ backgroundColor: '#f0f9ff', padding: '6px 8px', borderRadius: 6, margin: '2px 0' }}>
            <span><strong>From:</strong> {metadata.location_name || metadata.location_id || 'Storage'}</span>
            <span style={{ color: '#0284c7', fontWeight: 700 }}>➔</span>
            <span><strong>To:</strong> {(metadata as any).destination_location_name || (metadata as any).destination_location_id || 'Destination'}</span>
          </div>
        ) : (
          (Boolean(metadata.batch_code && metadata.batch_code !== 'DEFAULT') || Boolean(!hideProductHeader && metadata.sku_code)) ? (
            <div className="stock-voucher-detail-row" style={{ marginTop: 2 }}>
              {metadata.batch_code && metadata.batch_code !== 'DEFAULT' && (
                <span>Batch: <strong>{metadata.batch_code}</strong></span>
              )}
              {!hideProductHeader && metadata.sku_code && <span>SKU: {metadata.sku_code}</span>}
            </div>
          ) : null
        )}

        {/* Ref and Narration Side-by-Side with slightly larger font */}
        {(Boolean(metadata.reference_number || (metadata as any).reference) || Boolean(metadata.narration)) && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              gap: 8,
              fontSize: 12.5,
              marginTop: 4,
              padding: '4px 6px',
              backgroundColor: '#F8FAFC',
              borderRadius: 6,
              border: '1px solid #E2E8F0',
            }}
          >
            {Boolean(metadata.reference_number || (metadata as any).reference) && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#334155' }}>
                <span style={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Ref:</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>
                  {metadata.reference_number || (metadata as any).reference}
                </span>
              </div>
            )}
            {metadata.narration && (
              <div style={{ color: '#475569', fontStyle: 'italic', fontSize: 12.5, flex: 1, minWidth: 120 }}>
                &ldquo;{metadata.narration}&rdquo;
              </div>
            )}
          </div>
        )}

        {/* Photo Proof Grid */}
        {(() => {
          const uniquePhotos = deduplicatePhotoUrls(metadata.photos);
          if (uniquePhotos.length === 0) return null;
          return (
            <div>
              <div style={{ fontSize: 11, color: '#667781', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <Camera size={12} />
                <span>Inspection &amp; Goods Proof ({uniquePhotos.length})</span>
              </div>
              <div className="stock-voucher-photos-grid">
                {uniquePhotos.map((photoUrl, idx) => (
                  <img
                    key={idx}
                    src={resolveMediaUrl(photoUrl)}
                    alt={`Proof ${idx + 1}`}
                    className="stock-voucher-photo-thumb"
                    onClick={() => setSelectedPhoto(photoUrl)}
                  />
                ))}
              </div>
            </div>
          );
        })()}

        {/* Balance Stock Photo Proof Grid */}
        {(() => {
          const uniqueBalancePhotos = deduplicatePhotoUrls((metadata as any).balance_photos || (metadata as any).balance_stock_proof);
          if (uniqueBalancePhotos.length === 0) return null;
          return (
            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 11, color: '#008069', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Camera size={12} color="#008069" />
                <span>📸 Balance Stock Proof ({uniqueBalancePhotos.length})</span>
              </div>
              <div className="stock-voucher-photos-grid">
                {uniqueBalancePhotos.map((photoUrl, idx) => (
                  <img
                    key={idx}
                    src={resolveMediaUrl(photoUrl)}
                    alt={`Balance Proof ${idx + 1}`}
                    className="stock-voucher-photo-thumb"
                    style={{ border: '1.5px solid #008069' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<CameraIcon width="64" height="64" stroke="%23008069" />';
                    }}
                    onClick={() => setSelectedPhoto(photoUrl)}
                  />
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Card Actions Footer */}
      <div className="stock-voucher-footer">
        {onViewInLedger ? (
          <button
            type="button"
            className="stock-voucher-action-btn"
            onClick={() => onViewInLedger(metadata.variant_id, metadata.voucher_number)}
          >
            <FileText size={14} /> View in Ledger
          </button>
        ) : <div />}

        {onShareToChat && (
          <button
            type="button"
            className="stock-voucher-action-btn"
            onClick={() => onShareToChat(metadata)}
          >
            <Share2 size={14} /> Share
          </button>
        )}
      </div>

      {formattedTime && (
        <div style={cardFooterTimeStyle}>{formattedTime}</div>
      )}

      {/* Lightbox Modal with Native Touch Gestures */}
      <ImageLightboxModal
        isOpen={Boolean(selectedPhoto)}
        src={selectedPhoto || ''}
        alt="Inspection Goods Proof"
        onClose={() => setSelectedPhoto(null)}
      />
    </div>
  );
};
