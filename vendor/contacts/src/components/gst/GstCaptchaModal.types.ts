import { OfficialGstTaxpayerDetails } from '../../services/gstService';

export interface GstCaptchaModalProps {
  isOpen?: boolean;
  gstin: string;
  onClose: () => void;
  onSuccess?: (details: OfficialGstTaxpayerDetails) => void;

  // Controlled Mode (used by CreateOrganisationCard.desktop & .mobile)
  captchaData?: { captcha: string; cookies: string } | null;
  onRefresh?: () => void;
  onVerify?: (captchaText: string) => void;
  refreshing?: boolean;
  verifying?: boolean;
}

