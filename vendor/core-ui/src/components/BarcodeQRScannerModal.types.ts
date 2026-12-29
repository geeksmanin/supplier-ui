export interface BarcodeQRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (data: any) => void;
  /** Optional custom API lookup URL (e.g. "/catalogue/variants") */
  lookupUrl?: string;
  /** Custom title for scanner */
  title?: string;
  /** Custom subtitle for scanner */
  subtitle?: string;
  /** Toggle whether to display hardware gun / manual text input field (default: true) */
  showTextInput?: boolean;
  /** Whether to render as an immersive full-screen scanner (default: true) */
  fullscreen?: boolean;
  /** Placeholder for manual text input */
  inputPlaceholder?: string;
  /** Label for manual text input */
  inputLabel?: string;
  /** Label for manual text input submit button (default: "Find") */
  inputSubmitLabel?: string;
  /** Auto-focus the manual/hardware gun input when modal opens (default: true) */
  autoFocusInput?: boolean;
  /** Start in continuous auto-scan mode instead of press-and-hold (default: false) */
  defaultContinuousScan?: boolean;
  /** Show the Hold / Auto scan control bar (default: true) */
  showHoldToScan?: boolean;
  /** Supported BarcodeDetector formats */
  formats?: string[];
  /** Optional custom parser to normalize/extract code from scanned payload */
  parseCode?: (rawText: string) => string;
  /** Show an image upload button to scan barcode/QR from an image file (default: false) */
  showImageUpload?: boolean;
  /** Optional custom image file decoder (falls back to BarcodeDetector + createImageBitmap if omitted) */
  scanImageFile?: (file: File) => Promise<string | null>;
  /** Optional fallback frame decoder when window.BarcodeDetector is unavailable */
  decodeVideoFrame?: (video: HTMLVideoElement) => Promise<string | null>;
}
