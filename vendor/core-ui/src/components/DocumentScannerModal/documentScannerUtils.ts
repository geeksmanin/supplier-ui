export interface Point2D {
  x: number;
  y: number;
}

/** Normalized [0..1] corners: [topLeft, topRight, bottomRight, bottomLeft] */
export type QuadPoints = [Point2D, Point2D, Point2D, Point2D];

export type ScanFilterMode = 'color' | 'original' | 'bw';

export const DEFAULT_DOCUMENT_QUAD: QuadPoints = [
  { x: 0.08, y: 0.1 },
  { x: 0.92, y: 0.1 },
  { x: 0.92, y: 0.9 },
  { x: 0.08, y: 0.9 },
];

/**
 * Lightweight pure-JS Sobel gradient + extreme-corner document detector.
 * Designed to run on a downscaled preview frame (~160-240px) in <4ms.
 */
export function detectDocumentQuad(imageData: ImageData): QuadPoints | null {
  const { width, height, data } = imageData;
  if (width < 32 || height < 32) return null;

  const len = width * height;
  const gray = new Uint8Array(len);
  for (let i = 0, p = 0; i < len; i++, p += 4) {
    gray[i] = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
  }

  const edges = new Uint8Array(len);
  let sumMag = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    const rowOffset = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = rowOffset + x;
      const gx =
        -gray[idx - width - 1] +
        gray[idx - width + 1] -
        2 * gray[idx - 1] +
        2 * gray[idx + 1] -
        gray[idx + width - 1] +
        gray[idx + width + 1];
      const gy =
        -gray[idx - width - 1] -
        2 * gray[idx - width] -
        gray[idx - width + 1] +
        gray[idx + width - 1] +
        2 * gray[idx + width] +
        gray[idx + width + 1];
      const mag = Math.min(255, (Math.abs(gx) + Math.abs(gy)) >> 2);
      edges[idx] = mag;
      sumMag += mag;
      count++;
    }
  }

  const meanMag = count > 0 ? sumMag / count : 0;
  const threshold = Math.max(28, meanMag * 2.4);

  // Find extreme corners among strong edge pixels, ignoring outer 2px border
  let tlScore = Infinity;
  let trScore = -Infinity;
  let brScore = -Infinity;
  let blScore = -Infinity;

  let tl: Point2D | null = null;
  let tr: Point2D | null = null;
  let br: Point2D | null = null;
  let bl: Point2D | null = null;
  let edgeCount = 0;

  for (let y = 3; y < height - 3; y++) {
    const rowOffset = y * width;
    for (let x = 3; x < width - 3; x++) {
      if (edges[rowOffset + x] < threshold) continue;
      edgeCount++;
      const sum = x + y;
      const diff = x - y;
      if (sum < tlScore) {
        tlScore = sum;
        tl = { x, y };
      }
      if (diff > trScore) {
        trScore = diff;
        tr = { x, y };
      }
      if (sum > brScore) {
        brScore = sum;
        br = { x, y };
      }
      if (-diff > blScore) {
        blScore = -diff;
        bl = { x, y };
      }
    }
  }

  if (!tl || !tr || !br || !bl || edgeCount < 25) return null;

  const quad: QuadPoints = [
    { x: tl.x / width, y: tl.y / height },
    { x: tr.x / width, y: tr.y / height },
    { x: br.x / width, y: br.y / height },
    { x: bl.x / width, y: bl.y / height },
  ];

  // Validate quad area (shoelace formula) is between 15% and 92% of the frame
  const area = computeQuadArea(quad);
  if (area < 0.15 || area > 0.92) return null;

  // Validate non-degenerate convex ordering
  if (quad[1].x - quad[0].x < 0.18 || quad[2].x - quad[3].x < 0.18) return null;
  if (quad[3].y - quad[0].y < 0.18 || quad[2].y - quad[1].y < 0.18) return null;

  return quad;
}

function computeQuadArea(q: QuadPoints): number {
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    sum += q[i].x * q[j].y - q[j].x * q[i].y;
  }
  return Math.abs(sum) * 0.5;
}

export function areQuadsStable(a: QuadPoints, b: QuadPoints, maxDelta = 0.035): boolean {
  for (let i = 0; i < 4; i++) {
    if (Math.abs(a[i].x - b[i].x) > maxDelta || Math.abs(a[i].y - b[i].y) > maxDelta) {
      return false;
    }
  }
  return true;
}

/**
 * Solves 3x3 homography mapping destination rectangle (0,0)-(dstW,dstH)
 * to source quad points in pixel coordinates.
 */
function computeHomography(
  dstW: number,
  dstH: number,
  src: [Point2D, Point2D, Point2D, Point2D]
): number[] {
  const dst: [Point2D, Point2D, Point2D, Point2D] = [
    { x: 0, y: 0 },
    { x: dstW, y: 0 },
    { x: dstW, y: dstH },
    { x: 0, y: dstH },
  ];

  // Build 8x9 augmented matrix for Ah = b
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const sx = dst[i].x;
    const sy = dst[i].y;
    const dx = src[i].x;
    const dy = src[i].y;
    A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy, dx]);
    A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy, dy]);
  }

  // Gaussian elimination with partial pivoting
  for (let col = 0; col < 8; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < 8; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivotRow][col])) {
        pivotRow = row;
      }
    }
    const tmp = A[col];
    A[col] = A[pivotRow];
    A[pivotRow] = tmp;

    const pivot = A[col][col];
    if (Math.abs(pivot) < 1e-10) continue;

    for (let j = col; j < 9; j++) {
      A[col][j] /= pivot;
    }
    for (let row = 0; row < 8; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < 9; j++) {
        A[row][j] -= factor * A[col][j];
      }
    }
  }

  return [
    A[0][8],
    A[1][8],
    A[2][8],
    A[3][8],
    A[4][8],
    A[5][8],
    A[6][8],
    A[7][8],
    1,
  ];
}

/**
 * Warps the quadrilateral region from sourceCanvas into a straightened document
 * and applies Color Scan / Original / B&W enhancement.
 */
export function warpAndEnhanceDocument(
  sourceCanvas: HTMLCanvasElement,
  quad: QuadPoints,
  mode: ScanFilterMode = 'color'
): HTMLCanvasElement {
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;

  const srcPts: [Point2D, Point2D, Point2D, Point2D] = [
    { x: quad[0].x * srcW, y: quad[0].y * srcH },
    { x: quad[1].x * srcW, y: quad[1].y * srcH },
    { x: quad[2].x * srcW, y: quad[2].y * srcH },
    { x: quad[3].x * srcW, y: quad[3].y * srcH },
  ];

  const topW = Math.hypot(srcPts[1].x - srcPts[0].x, srcPts[1].y - srcPts[0].y);
  const botW = Math.hypot(srcPts[2].x - srcPts[3].x, srcPts[2].y - srcPts[3].y);
  const leftH = Math.hypot(srcPts[3].x - srcPts[0].x, srcPts[3].y - srcPts[0].y);
  const rightH = Math.hypot(srcPts[2].x - srcPts[1].x, srcPts[2].y - srcPts[1].y);

  let dstW = Math.max(16, Math.round(Math.max(topW, botW)));
  let dstH = Math.max(16, Math.round(Math.max(leftH, rightH)));

  const maxDim = 1600;
  if (dstW > maxDim || dstH > maxDim) {
    const scale = maxDim / Math.max(dstW, dstH);
    dstW = Math.max(16, Math.round(dstW * scale));
    dstH = Math.max(16, Math.round(dstH * scale));
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = dstW;
  outCanvas.height = dstH;

  const srcCtx = sourceCanvas.getContext('2d');
  const outCtx = outCanvas.getContext('2d');
  if (!srcCtx || !outCtx) return outCanvas;

  const srcImg = srcCtx.getImageData(0, 0, srcW, srcH);
  const srcData = srcImg.data;
  const outImg = outCtx.createImageData(dstW, dstH);
  const outData = outImg.data;

  const H = computeHomography(dstW, dstH, srcPts);

  for (let y = 0; y < dstH; y++) {
    for (let x = 0; x < dstW; x++) {
      const denom = H[6] * x + H[7] * y + H[8];
      const sx = (H[0] * x + H[1] * y + H[2]) / denom;
      const sy = (H[3] * x + H[4] * y + H[5]) / denom;

      const x0 = Math.max(0, Math.min(srcW - 1, Math.floor(sx)));
      const y0 = Math.max(0, Math.min(srcH - 1, Math.floor(sy)));
      const x1 = Math.min(srcW - 1, x0 + 1);
      const y1 = Math.min(srcH - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const outIdx = (y * dstW + x) * 4;
      outData[outIdx] =
        srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
      outData[outIdx + 1] =
        srcData[i00 + 1] * w00 +
        srcData[i10 + 1] * w10 +
        srcData[i01 + 1] * w01 +
        srcData[i11 + 1] * w11;
      outData[outIdx + 2] =
        srcData[i00 + 2] * w00 +
        srcData[i10 + 2] * w10 +
        srcData[i01 + 2] * w01 +
        srcData[i11 + 2] * w11;
      outData[outIdx + 3] = 255;
    }
  }

  if (mode !== 'original') {
    applyDocumentFilter(outData, mode);
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

/**
 * Enhances invoice/document readability:
 * - 'color': Brightens paper background while preserving color ink, stamps, and QR codes.
 * - 'bw': High-contrast grayscale document scan.
 */
function applyDocumentFilter(data: Uint8ClampedArray, mode: 'color' | 'bw'): void {
  // Sample luminance histogram to find adaptive white point (92nd percentile) & black point
  const hist = new Uint32Array(256);
  const pixelCount = data.length >> 2;
  const step = Math.max(1, Math.floor(pixelCount / 16000));
  let sampled = 0;

  for (let i = 0; i < data.length; i += step * 4) {
    const lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    hist[lum]++;
    sampled++;
  }

  let whitePt = 225;
  let acc = 0;
  const targetWhite = Math.floor(sampled * 0.9);
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= targetWhite) {
      whitePt = Math.max(145, Math.min(250, v));
      break;
    }
  }

  const blackPt = 28;
  const range = Math.max(40, whitePt - blackPt);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    if (mode === 'bw') {
      const lum = (r * 77 + g * 150 + b * 29) >> 8;
      let norm = ((lum - blackPt) / range) * 255;
      // Gentle S-curve for crisp text
      norm = norm > 185 ? 255 : Math.max(0, Math.min(255, norm * 1.05));
      data[i] = norm;
      data[i + 1] = norm;
      data[i + 2] = norm;
    } else {
      // Color Scan: stretch luminance toward clean paper white while keeping color ratios
      const lum = Math.max(1, (r * 77 + g * 150 + b * 29) / 256);
      const targetLum = Math.max(0, Math.min(255, ((lum - blackPt * 0.6) / range) * 255));
      const gain = targetLum / lum;
      // Slight saturation boost (1.12x) so stamps & blue ink pop cleanly on brightened paper
      const nr = r * gain;
      const ng = g * gain;
      const nb = b * gain;
      const avg = (nr + ng + nb) / 3;
      data[i] = Math.max(0, Math.min(255, avg + (nr - avg) * 1.12));
      data[i + 1] = Math.max(0, Math.min(255, avg + (ng - avg) * 1.12));
      data[i + 2] = Math.max(0, Math.min(255, avg + (nb - avg) * 1.12));
    }
  }
}

export function drawQuadOverlay(overlay: HTMLCanvasElement, quad: QuadPoints | null): void {
  const oCtx = overlay.getContext('2d');
  if (!oCtx) return;
  oCtx.clearRect(0, 0, overlay.width, overlay.height);
  if (!quad) return;
  const pts = quad.map((p) => ({ x: p.x * overlay.width, y: p.y * overlay.height }));
  oCtx.beginPath();
  oCtx.moveTo(pts[0].x, pts[0].y);
  oCtx.lineTo(pts[1].x, pts[1].y);
  oCtx.lineTo(pts[2].x, pts[2].y);
  oCtx.lineTo(pts[3].x, pts[3].y);
  oCtx.closePath();
  oCtx.fillStyle = 'rgba(59, 130, 246, 0.14)';
  oCtx.fill();
  oCtx.lineWidth = 3;
  oCtx.strokeStyle = '#3b82f6';
  oCtx.stroke();
  for (const pt of pts) {
    oCtx.beginPath();
    oCtx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
    oCtx.fillStyle = '#3b82f6';
    oCtx.fill();
    oCtx.lineWidth = 2;
    oCtx.strokeStyle = '#ffffff';
    oCtx.stroke();
  }
}

export function renderPagePreviewUrl(
  sourceCanvas: HTMLCanvasElement,
  quad: QuadPoints,
  filter: ScanFilterMode
): Promise<string> {
  return new Promise((resolve) => {
    const outCanvas = warpAndEnhanceDocument(sourceCanvas, quad, filter);
    outCanvas.toBlob(
      (blob) => resolve(blob ? URL.createObjectURL(blob) : outCanvas.toDataURL('image/jpeg', 0.92)),
      'image/jpeg',
      0.92
    );
  });
}

export function loadImageFileToCanvas(
  file: File
): Promise<{ canvas: HTMLCanvasElement; detected: QuadPoints | null } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dCanvas = document.createElement('canvas');
      dCanvas.width = 200;
      dCanvas.height = Math.max(100, Math.round((canvas.height / canvas.width) * 200));
      const dCtx = dCanvas.getContext('2d');
      const detected = dCtx
        ? (dCtx.drawImage(canvas, 0, 0, dCanvas.width, dCanvas.height),
          detectDocumentQuad(dCtx.getImageData(0, 0, dCanvas.width, dCanvas.height)))
        : null;
      resolve({ canvas, detected });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
}

export interface NativeScanPage {
  base64: string;
  mimeType: string;
  name?: string;
}

export interface NativeScanResult {
  pages?: NativeScanPage[];
  cancelled?: boolean;
}

/**
 * Invokes the native Android Google ML Kit Document Scanner plugin when running
 * inside Capacitor APK. Returns:
 * - File[] when native scan succeeded
 * - [] when user cancelled native scanner
 * - null when native plugin is unavailable (caller should open Web Canvas scanner)
 */
export async function tryNativeCapacitorDocScan(pageLimit = 10): Promise<File[] | null> {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        SamvadDocScanner?: {
          scanDocument: (opts: { pageLimit: number }) => Promise<NativeScanResult>;
        };
      };
    };
  }).Capacitor;

  if (!cap?.isNativePlatform?.() || !cap?.Plugins?.SamvadDocScanner?.scanDocument) {
    return null;
  }

  try {
    const result = await cap.Plugins.SamvadDocScanner.scanDocument({ pageLimit });
    if (result?.cancelled) {
      return [];
    }
    const pages = result?.pages || [];
    const files: File[] = [];
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      if (!p?.base64) continue;
      const byteString = atob(p.base64);
      const bytes = new Uint8Array(byteString.length);
      for (let j = 0; j < byteString.length; j++) {
        bytes[j] = byteString.charCodeAt(j);
      }
      const mimeType = p.mimeType || 'image/jpeg';
      const ext = mimeType.includes('png') ? 'png' : 'jpg';
      const fileName = p.name || `invoice-scan-${Date.now()}-${i + 1}.${ext}`;
      files.push(new File([bytes], fileName, { type: mimeType }));
    }
    return files;
  } catch (err) {
    console.warn('[SamvadDocScanner] Native ML Kit unavailable, falling back to Web scanner:', err);
    return null;
  }
}
