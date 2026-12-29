import React from 'react';
import { Check, Crop, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { QuadPoints, ScanFilterMode } from './documentScannerUtils';
import { scannerStyles as styles } from './DocumentScannerModal.styles';

export interface ScannedPage {
  id: string;
  sourceCanvas: HTMLCanvasElement;
  quad: QuadPoints;
  filter: ScanFilterMode;
  previewUrl: string;
}

interface DocumentScannerReviewPaneProps {
  pages: ScannedPage[];
  activePageIndex: number;
  adjustingCorners: boolean;
  isExporting: boolean;
  maxPages: number;
  onClose: () => void;
  onSelectPage: (index: number) => void;
  onToggleAdjustCorners: () => void;
  onCornerDragStart: (cornerIdx: number) => void;
  onCornerDragMove: (clientX: number, clientY: number, container: HTMLElement | null) => void;
  onCornerDragEnd: () => void;
  onApplyCornerAdjust: () => void;
  onChangeFilter: (mode: ScanFilterMode) => void;
  onDeletePage: (index: number) => void;
  onAddPage: () => void;
  onSend: () => void;
}

export const DocumentScannerReviewPane: React.FC<DocumentScannerReviewPaneProps> = ({
  pages,
  activePageIndex,
  adjustingCorners,
  isExporting,
  maxPages,
  onClose,
  onSelectPage,
  onToggleAdjustCorners,
  onCornerDragStart,
  onCornerDragMove,
  onCornerDragEnd,
  onApplyCornerAdjust,
  onChangeFilter,
  onDeletePage,
  onAddPage,
  onSend,
}) => {
  const activePage = pages[activePageIndex] || null;

  return (
    <div style={styles.cameraContainer}>
      <div style={styles.topBar}>
        <button type="button" onClick={onClose} style={styles.iconBtn} aria-label="Close scanner">
          <X size={22} color="#ffffff" />
        </button>
        <span style={styles.headerTitle}>
          Scan Preview ({activePageIndex + 1}/{pages.length})
        </span>
        <button
          type="button"
          onClick={onToggleAdjustCorners}
          style={{
            ...styles.modePill,
            backgroundColor: adjustingCorners ? '#2563eb' : 'rgba(255,255,255,0.18)',
          }}
        >
          <Crop size={14} color="#ffffff" />
          <span>{adjustingCorners ? 'Editing' : 'Crop'}</span>
        </button>
      </div>

      <div style={styles.reviewBody}>
        {activePage && adjustingCorners ? (
          <div
            style={styles.cornerEditorStage}
            onMouseMove={(e) => onCornerDragMove(e.clientX, e.clientY, e.currentTarget)}
            onMouseUp={onCornerDragEnd}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) onCornerDragMove(t.clientX, t.clientY, e.currentTarget);
            }}
            onTouchEnd={onCornerDragEnd}
          >
            <img
              src={activePage.sourceCanvas.toDataURL('image/jpeg', 0.85)}
              alt="Adjust scan corners"
              style={styles.previewImg}
            />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={styles.cornerSvg}>
              <polygon
                points={activePage.quad.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                fill="rgba(59, 130, 246, 0.16)"
                stroke="#3b82f6"
                strokeWidth="0.7"
              />
            </svg>
            {activePage.quad.map((pt, idx) => (
              <button
                key={`corner-${idx}`}
                type="button"
                aria-label={`Corner ${idx + 1}`}
                onMouseDown={() => onCornerDragStart(idx)}
                onTouchStart={() => onCornerDragStart(idx)}
                style={{
                  ...styles.cornerHandle,
                  left: `${pt.x * 100}%`,
                  top: `${pt.y * 100}%`,
                }}
              />
            ))}
          </div>
        ) : activePage ? (
          <img
            data-testid="doc-scanner-preview"
            src={activePage.previewUrl}
            alt={`Scanned page ${activePageIndex + 1}`}
            style={styles.previewImg}
          />
        ) : null}
      </div>

      {pages.length > 1 && (
        <div style={styles.thumbStrip}>
          {pages.map((p, idx) => (
            <div
              key={p.id}
              onClick={() => onSelectPage(idx)}
              style={{
                ...styles.thumbItem,
                borderColor: idx === activePageIndex ? '#3b82f6' : 'rgba(255,255,255,0.2)',
              }}
            >
              <img src={p.previewUrl} alt={`Page ${idx + 1}`} style={styles.thumbImg} />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeletePage(idx);
                }}
                style={styles.thumbDeleteBtn}
                aria-label={`Remove page ${idx + 1}`}
              >
                <Trash2 size={12} color="#ffffff" />
              </button>
            </div>
          ))}
        </div>
      )}

      {!adjustingCorners && activePage && (
        <div style={styles.filterBar}>
          {(
            [
              { id: 'color', label: 'Color Scan' },
              { id: 'original', label: 'Original' },
              { id: 'bw', label: 'B&W' },
            ] as { id: ScanFilterMode; label: string }[]
          ).map((f) => {
            const isActive = activePage.filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                data-testid={`doc-scanner-filter-${f.id}`}
                data-active={isActive ? 'true' : 'false'}
                onClick={() => onChangeFilter(f.id)}
                style={{
                  ...styles.filterPill,
                  backgroundColor: isActive ? '#008069' : 'rgba(255,255,255,0.14)',
                  borderColor: isActive ? '#34d399' : 'transparent',
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}

      <div style={styles.bottomBar}>
        {adjustingCorners ? (
          <button type="button" onClick={onApplyCornerAdjust} style={styles.primaryActionBtn}>
            <Check size={18} />
            <span>Apply Crop</span>
          </button>
        ) : (
          <>
            <button type="button" onClick={() => onDeletePage(activePageIndex)} style={styles.secondaryActionBtn}>
              <RotateCcw size={16} />
              <span>Retake</span>
            </button>
            {pages.length < maxPages && (
              <button type="button" onClick={onAddPage} style={styles.secondaryActionBtn}>
                <Plus size={16} />
                <span>Add Page</span>
              </button>
            )}
            <button
              type="button"
              data-testid="doc-scanner-send-btn"
              disabled={isExporting || pages.length === 0}
              onClick={onSend}
              style={styles.primaryActionBtn}
            >
              <Check size={18} />
              <span>{isExporting ? 'Preparing...' : `Use Scan (${pages.length})`}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
