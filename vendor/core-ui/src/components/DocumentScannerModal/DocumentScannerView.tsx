import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Sparkles, X, Zap, ZapOff } from 'lucide-react';
import {
  areQuadsStable,
  DEFAULT_DOCUMENT_QUAD,
  detectDocumentQuad,
  drawQuadOverlay,
  loadImageFileToCanvas,
  QuadPoints,
  renderPagePreviewUrl,
  ScanFilterMode,
  warpAndEnhanceDocument,
} from './documentScannerUtils';
import { scannerStyles as styles } from './DocumentScannerModal.styles';
import { ScannedPage, DocumentScannerReviewPane } from './DocumentScannerReviewPane';

export interface DocumentScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (files: File[]) => void;
  maxPages?: number;
}

export const DocumentScannerView: React.FC<DocumentScannerModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  maxPages = 10,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const detectCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pageCounterRef = useRef(0);

  const [viewMode, setViewMode] = useState<'camera' | 'review'>('camera');
  const [autoCapture, setAutoCapture] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanningLock, setIsScanningLock] = useState(false);

  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [adjustingCorners, setAdjustingCorners] = useState(false);
  const [draggingCornerIdx, setDraggingCornerIdx] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const detectedQuadRef = useRef<QuadPoints | null>(null);
  const stableSinceRef = useRef<number | null>(null);
  const prevStableQuadRef = useRef<QuadPoints | null>(null);
  const autoCapturedCooldownRef = useRef<number>(0);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setTorchOn(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setPages((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        return [];
      });
      setViewMode('camera');
      setAdjustingCorners(false);
      setCameraError(null);
      setActivePageIndex(0);
    }
  }, [isOpen, stopCamera]);

  const addCapturedCanvas = useCallback(
    async (sourceCanvas: HTMLCanvasElement, initialQuad: QuadPoints | null) => {
      const quad = initialQuad || DEFAULT_DOCUMENT_QUAD;
      const filter: ScanFilterMode = 'color';
      const previewUrl = await renderPagePreviewUrl(sourceCanvas, quad, filter);
      pageCounterRef.current += 1;
      const newPage: ScannedPage = {
        id: `scan-page-${pageCounterRef.current}`,
        sourceCanvas,
        quad,
        filter,
        previewUrl,
      };
      setPages((prev) => {
        const next = [...prev, newPage];
        setActivePageIndex(next.length - 1);
        return next;
      });
      setViewMode('review');
      setAdjustingCorners(false);
    },
    []
  );

  const captureFromVideo = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const quad = detectedQuadRef.current;
    stopCamera();
    await addCapturedCanvas(canvas, quad);
  }, [addCapturedCanvas, stopCamera]);

  useEffect(() => {
    if (!isOpen || viewMode !== 'camera') {
      stopCamera();
      return;
    }
    let cancelled = false;
    setCameraError(null);

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API is unavailable in this browser. Import an invoice photo below.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        const track = stream.getVideoTracks()[0];
        const caps = track?.getCapabilities?.() as { torch?: boolean } | undefined;
        setTorchSupported(Boolean(caps?.torch));
      } catch (err) {
        if (!cancelled) {
          setCameraError(
            err instanceof Error
              ? `Camera unavailable (${err.message}). Import an invoice photo using the gallery button below.`
              : 'Camera unavailable. Import an invoice photo using the gallery button below.'
          );
        }
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, viewMode, stopCamera]);

  useEffect(() => {
    if (!isOpen || viewMode !== 'camera' || cameraError) return;
    let rafId = 0;
    let lastDetectMs = 0;

    const tick = (now: number) => {
      const video = videoRef.current;
      const overlay = overlayCanvasRef.current;
      if (video && overlay && video.readyState >= 2 && video.videoWidth > 0) {
        const rect = overlay.getBoundingClientRect();
        if (overlay.width !== Math.round(rect.width) || overlay.height !== Math.round(rect.height)) {
          overlay.width = Math.max(1, Math.round(rect.width));
          overlay.height = Math.max(1, Math.round(rect.height));
        }

        if (now - lastDetectMs >= 110) {
          lastDetectMs = now;
          if (!detectCanvasRef.current) detectCanvasRef.current = document.createElement('canvas');
          const dCanvas = detectCanvasRef.current;
          const dw = 180;
          const dh = Math.max(90, Math.round((video.videoHeight / video.videoWidth) * dw));
          if (dCanvas.width !== dw || dCanvas.height !== dh) {
            dCanvas.width = dw;
            dCanvas.height = dh;
          }
          const dCtx = dCanvas.getContext('2d', { willReadFrequently: true });
          if (dCtx) {
            dCtx.drawImage(video, 0, 0, dw, dh);
            const quad = detectDocumentQuad(dCtx.getImageData(0, 0, dw, dh));
            detectedQuadRef.current = quad;

            if (quad && autoCapture && now > autoCapturedCooldownRef.current) {
              if (prevStableQuadRef.current && areQuadsStable(prevStableQuadRef.current, quad)) {
                if (stableSinceRef.current === null) stableSinceRef.current = now;
                setIsScanningLock(true);
                if (now - stableSinceRef.current >= 900) {
                  autoCapturedCooldownRef.current = now + 2000;
                  stableSinceRef.current = null;
                  setIsScanningLock(false);
                  void captureFromVideo();
                  return;
                }
              } else {
                prevStableQuadRef.current = quad;
                stableSinceRef.current = now;
                setIsScanningLock(true);
              }
            } else {
              stableSinceRef.current = null;
              prevStableQuadRef.current = null;
              setIsScanningLock(false);
            }
          }
        }

        drawQuadOverlay(overlay, detectedQuadRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, viewMode, cameraError, autoCapture, captureFromVideo]);

  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {
      // Ignore unsupported torch constraint
    }
  };

  const handleGalleryImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const loaded = await loadImageFileToCanvas(file);
    if (!loaded) return;
    stopCamera();
    await addCapturedCanvas(loaded.canvas, loaded.detected);
  };

  const activePage = pages[activePageIndex] || null;

  const handleChangeFilter = async (newFilter: ScanFilterMode) => {
    if (!activePage || activePage.filter === newFilter) return;
    const newUrl = await renderPagePreviewUrl(activePage.sourceCanvas, activePage.quad, newFilter);
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== activePageIndex) return p;
        URL.revokeObjectURL(p.previewUrl);
        return { ...p, filter: newFilter, previewUrl: newUrl };
      })
    );
  };

  const handleApplyCornerAdjust = async () => {
    if (!activePage) return;
    const newUrl = await renderPagePreviewUrl(activePage.sourceCanvas, activePage.quad, activePage.filter);
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== activePageIndex) return p;
        URL.revokeObjectURL(p.previewUrl);
        return { ...p, previewUrl: newUrl };
      })
    );
    setAdjustingCorners(false);
  };

  const handleCornerDrag = (clientX: number, clientY: number, container: HTMLElement | null) => {
    if (draggingCornerIdx === null || !container || !activePage) return;
    const rect = container.getBoundingClientRect();
    const nx = Math.max(0.01, Math.min(0.99, (clientX - rect.left) / rect.width));
    const ny = Math.max(0.01, Math.min(0.99, (clientY - rect.top) / rect.height));
    setPages((prev) =>
      prev.map((p, idx) => {
        if (idx !== activePageIndex) return p;
        const nextQuad: QuadPoints = [...p.quad] as QuadPoints;
        nextQuad[draggingCornerIdx] = { x: nx, y: ny };
        return { ...p, quad: nextQuad };
      })
    );
  };

  const handleDeletePage = (idxToDelete: number) => {
    setPages((prev) => {
      const target = prev[idxToDelete];
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((_, idx) => idx !== idxToDelete);
      if (next.length === 0) {
        setViewMode('camera');
        setActivePageIndex(0);
      } else {
        setActivePageIndex(Math.min(activePageIndex, next.length - 1));
      }
      return next;
    });
  };

  const handleSendScannedPages = async () => {
    if (pages.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      const files: File[] = [];
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const outCanvas = warpAndEnhanceDocument(page.sourceCanvas, page.quad, page.filter);
        const blob = await new Promise<Blob | null>((resolve) =>
          outCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
        );
        if (blob) {
          files.push(new File([blob], `invoice-scan-${Date.now()}-${i + 1}.jpg`, { type: 'image/jpeg' }));
        }
      }
      if (files.length > 0) onComplete(files);
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div data-testid="doc-scanner-modal" style={styles.backdrop}>
      <input
        ref={galleryInputRef}
        data-testid="doc-scanner-gallery-input"
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleGalleryImport}
      />

      {viewMode === 'camera' ? (
        <div style={styles.cameraContainer}>
          <div style={styles.topBar}>
            <button type="button" onClick={onClose} style={styles.iconBtn} aria-label="Close scanner">
              <X size={22} color="#ffffff" />
            </button>
            <span style={styles.headerTitle}>Document Scanner</span>
            <div style={styles.topRightActions}>
              {torchSupported && (
                <button type="button" onClick={handleToggleTorch} style={styles.iconBtn} aria-label="Toggle flash">
                  {torchOn ? <Zap size={20} color="#facc15" /> : <ZapOff size={20} color="#ffffff" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAutoCapture((v) => !v)}
                style={{ ...styles.modePill, backgroundColor: autoCapture ? '#2563eb' : 'rgba(255,255,255,0.18)' }}
              >
                <Sparkles size={14} color="#ffffff" />
                <span>{autoCapture ? 'Auto' : 'Manual'}</span>
              </button>
            </div>
          </div>

          <div style={styles.viewfinderWrap}>
            {cameraError ? (
              <div style={styles.errorState}>
                <p style={styles.errorText}>{cameraError}</p>
                <button type="button" onClick={() => galleryInputRef.current?.click()} style={styles.importFallbackBtn}>
                  <ImagePlus size={18} />
                  <span>Import Invoice Photo</span>
                </button>
              </div>
            ) : (
              <>
                <video ref={videoRef} playsInline muted autoPlay style={styles.videoEl} />
                <canvas ref={overlayCanvasRef} style={styles.overlayCanvas} />
                {isScanningLock && autoCapture && (
                  <div style={styles.scanningPill}>
                    <span>Scanning...</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div style={styles.bottomBar}>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              style={styles.secondaryRoundBtn}
              aria-label="Import from gallery"
              title="Import from gallery"
            >
              <ImagePlus size={22} color="#ffffff" />
            </button>

            <button
              type="button"
              data-testid="doc-scanner-shutter-btn"
              onClick={() => void captureFromVideo()}
              disabled={Boolean(cameraError)}
              style={{ ...styles.shutterBtn, opacity: cameraError ? 0.4 : 1 }}
              aria-label="Capture document"
            >
              <div style={styles.shutterInner} />
            </button>

            {pages.length > 0 ? (
              <button type="button" onClick={() => setViewMode('review')} style={styles.reviewCountBtn}>
                <span>Done ({pages.length})</span>
              </button>
            ) : (
              <div style={{ width: 48 }} />
            )}
          </div>
        </div>
      ) : (
        <DocumentScannerReviewPane
          pages={pages}
          activePageIndex={activePageIndex}
          adjustingCorners={adjustingCorners}
          isExporting={isExporting}
          maxPages={maxPages}
          onClose={onClose}
          onSelectPage={(idx) => {
            setActivePageIndex(idx);
            setAdjustingCorners(false);
          }}
          onToggleAdjustCorners={() => setAdjustingCorners((prev) => !prev)}
          onCornerDragStart={(idx) => setDraggingCornerIdx(idx)}
          onCornerDragMove={handleCornerDrag}
          onCornerDragEnd={() => setDraggingCornerIdx(null)}
          onApplyCornerAdjust={() => void handleApplyCornerAdjust()}
          onChangeFilter={(mode) => void handleChangeFilter(mode)}
          onDeletePage={handleDeletePage}
          onAddPage={() => setViewMode('camera')}
          onSend={() => void handleSendScannedPages()}
        />
      )}
    </div>
  );
};
