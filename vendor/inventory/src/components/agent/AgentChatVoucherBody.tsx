import React from 'react';
import { Camera, ChevronLeft, ChevronRight, BarChart2 } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { streamStyles } from './AgentChatStream.styles';
import type { ParsedChatMessageCard } from '../../utils/agentChatMessageParser';
import type { AgentChatMessage } from './AgentChatStream.types';

interface AgentChatVoucherBodyProps {
  msg: AgentChatMessage;
  parsed: ParsedChatMessageCard;
  isMobile: boolean;
  hideProductHeader?: boolean;
  selectedProduct?: any;
  onZoomPhoto?: (url: string, allPhotos?: string[], index?: number) => void;
  onOpenProductDrilldown?: (variantId: string | number, name?: string, sku?: string, unit?: string) => void;
}

const scrollContainer = (el: HTMLElement, selector: string, delta: number) => {
  const col =
    (el.closest('div[style*="flex-direction: column"]') || el.parentElement?.parentElement?.parentElement)?.querySelector(
      selector,
    );
  if (col) col.scrollBy({ left: delta, behavior: 'smooth' });
};

export const AgentChatVoucherBody: React.FC<AgentChatVoucherBodyProps> = ({
  msg,
  parsed,
  isMobile,
  hideProductHeader,
  selectedProduct,
  onZoomPhoto,
  onOpenProductDrilldown,
}) => {
  const {
    meta,
    photos,
    balancePhotos,
    photoRemarks,
    textContent,
    hasTextMovementDetails,
    variantId,
    isInward,
    isOutward,
    isTransfer,
    qty,
    unit,
    itemName,
    batch,
    runningBal,
    refNumber,
    resolvedNarration,
  } = parsed;

  return (
    <div style={{ borderTop: textContent && !hasTextMovementDetails ? '1px solid rgba(0,0,0,0.06)' : 'none', paddingTop: textContent && !hasTextMovementDetails ? 8 : 0, display: 'flex', flexDirection: 'column', gap: 4, fontSize: isMobile ? 11.5 : 12, color: '#475569' }}>
      {isTransfer && (
        <div style={streamStyles.voucherHeaderRow}>
          <span style={{ fontWeight: 700, color: '#0284C7' }}>STOCK TRANSFER</span>
        </div>
      )}

      {!hideProductHeader && !selectedProduct && (itemName || msg.item_name || meta?.item_name) && (
        <div style={streamStyles.itemHeaderRow}>
          <span style={streamStyles.itemHeaderText}>{itemName || msg.item_name || meta?.item_name}</span>
          {variantId && onOpenProductDrilldown && (
            <button
              type="button"
              onClick={() => {
                const resolvedName = itemName || msg.item_name || meta?.item_name || msg.content?.match(/of\s+([^(]+)(?:\s*\(Batch|$)/i)?.[1]?.trim();
                onOpenProductDrilldown(variantId, resolvedName, (msg as any).sku_code || meta?.sku_code, (msg as any).unit_name || meta?.unit_name);
              }}
              style={streamStyles.ledgerLinkBtn}
            >
              <BarChart2 size={isMobile ? 11 : 12} />
              <span>Ledger</span>
            </button>
          )}
        </div>
      )}

      {(qty !== undefined && qty !== null || (runningBal !== undefined && runningBal !== null)) && (
        <div style={streamStyles.runningMetaLine}>
          <div style={isInward ? streamStyles.unifiedRunningBoxInward : isOutward ? streamStyles.unifiedRunningBoxOutward : streamStyles.unifiedRunningBoxTransfer}>
            {qty !== undefined && qty !== null && (
              <span style={isInward ? streamStyles.movePillInward : isOutward ? streamStyles.movePillOutward : streamStyles.movePillTransfer}>
                {isInward ? '🟢 +' : isOutward ? '🔴 -' : '🔄 ➔ '}
                {Number(qty).toLocaleString()}
                {!runningBal && runningBal !== 0 && <span style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginLeft: 2.5 }}>{unit}</span>}
              </span>
            )}
            {qty !== undefined && qty !== null && runningBal !== undefined && runningBal !== null && (
              <span style={{ color: '#CBD5E1', fontSize: 13, userSelect: 'none' }}>•</span>
            )}
            {runningBal !== undefined && runningBal !== null && (
              <span style={streamStyles.runningBalTag}>
                <span>Bal:</span>
                <strong style={{ color: '#0F172A', fontWeight: 700 }}>{Number(runningBal).toLocaleString()}</strong>
                <span style={{ fontSize: 11, fontWeight: 500, color: '#64748B', marginLeft: 2 }}>{unit}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {((photos && photos.length > 0) || (balancePhotos && balancePhotos.length > 0)) && (
        <div style={streamStyles.dualProofContainer}>
          {photos && photos.length > 0 && (
            <div style={streamStyles.dualProofColumn}>
              <div style={streamStyles.proofHeaderPhotos}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Camera size={12} color="#64748B" />
                  <span>📸 Photos ({photos.length})</span>
                </div>
                {photos.length > 2 && (
                  <div style={streamStyles.carouselScrollHint}>
                    <button type="button" onClick={(e) => scrollContainer(e.currentTarget, '.voucher-photos-scroll', -140)} style={streamStyles.carouselArrowBtn} title="Scroll left"><ChevronLeft size={11} /></button>
                    <button type="button" onClick={(e) => scrollContainer(e.currentTarget, '.voucher-photos-scroll', 140)} style={streamStyles.carouselArrowBtn} title="Scroll right"><ChevronRight size={11} /></button>
                  </div>
                )}
              </div>
              <div className="voucher-photos-scroll" style={streamStyles.voucherPhotosCol}>
                {photos.map((pUrl, pIdx) => {
                  const remark = photoRemarks[pUrl] || photoRemarks[String(pIdx)];
                  return (
                    <div key={pIdx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                      <div style={streamStyles.voucherPhotoThumbWrap} onClick={() => onZoomPhoto && onZoomPhoto(pUrl, photos, pIdx)} title={`Click to view photo ${pIdx + 1} of ${photos.length}${remark ? `: ${remark}` : ''}`}>
                        <Camera size={22} color="#8696A0" style={streamStyles.cameraCenter} />
                        <img src={resolveMediaUrl(pUrl)} alt={`Proof ${pIdx + 1}`} style={streamStyles.photoThumbImg} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                      </div>
                      {remark && <span style={streamStyles.photoRemarkBadge} title={remark}>{remark}</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {photos && photos.length > 0 && balancePhotos && balancePhotos.length > 0 && <div style={streamStyles.dualProofDivider} />}
          {balancePhotos && balancePhotos.length > 0 && (
            <div style={streamStyles.dualProofColumn}>
              <div style={streamStyles.proofHeaderBalance}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Camera size={12} color="#008069" />
                  <span>📸 Balance ({balancePhotos.length})</span>
                </div>
                {balancePhotos.length > 2 && (
                  <div style={streamStyles.carouselScrollHint}>
                    <button type="button" onClick={(e) => scrollContainer(e.currentTarget, '.voucher-balance-photos-scroll', -140)} style={streamStyles.carouselArrowBalBtn} title="Scroll left"><ChevronLeft size={11} /></button>
                    <button type="button" onClick={(e) => scrollContainer(e.currentTarget, '.voucher-balance-photos-scroll', 140)} style={streamStyles.carouselArrowBalBtn} title="Scroll right"><ChevronRight size={11} /></button>
                  </div>
                )}
              </div>
              <div className="voucher-balance-photos-scroll" style={streamStyles.voucherPhotosCol}>
                {balancePhotos.map((pUrl, pIdx) => (
                  <div key={pIdx} style={streamStyles.runningBalThumbWrap} onClick={() => onZoomPhoto && onZoomPhoto(pUrl, balancePhotos, pIdx)} title={`Click to view balance stock photo ${pIdx + 1} of ${balancePhotos.length}`}>
                    <Camera size={18} color="#8696A0" style={streamStyles.cameraCenter} />
                    <img src={resolveMediaUrl(pUrl)} alt={`Balance Proof ${pIdx + 1}`} style={streamStyles.photoThumbImg} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {batch && batch !== 'DEFAULT' && (
        <div style={streamStyles.batchTagWrap}>
          <span style={streamStyles.batchTag}>Batch: {batch}</span>
        </div>
      )}

      {(refNumber || resolvedNarration) && (
        <div style={streamStyles.refNarrationRow}>
          {refNumber && (
            <div style={streamStyles.refRow}>
              <span style={streamStyles.refLabel}>Ref:</span>
              <span style={streamStyles.refValueBadge}>{refNumber}</span>
            </div>
          )}
          {refNumber && resolvedNarration && <span style={streamStyles.runningDot}>•</span>}
          {resolvedNarration && (
            <div style={streamStyles.narrationRow}>
              <span style={streamStyles.narrationLabel}>Note:</span>
              <span style={streamStyles.narrationBadge}>{resolvedNarration}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
