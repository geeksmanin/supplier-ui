export type OnboardingStage =
  | 'ask-tax-type'
  | 'ask-gstin'
  | 'ask-captcha'
  | 'ask-pan'
  | 'prefilled-card';

export type TaxTypeChoice = 'gst' | 'pan' | 'manual';

export interface CreateOrgChatWizardProps {
  stage: OnboardingStage;
  gstin: string;
  pan: string;
  captchaBase64: string;
  captchaInput: string;
  loadingCaptcha: boolean;
  submittingGstDetails: boolean;
  gstErrorMsg?: string;
  onSelectTaxType: (type: TaxTypeChoice) => void;
  onGstinChange: (val: string) => void;
  onSubmitGstin: () => void;
  onPanChange: (val: string) => void;
  onSubmitPan: (panVal: string) => void;
  onCaptchaInputChange: (val: string) => void;
  onRefreshCaptcha: () => void;
  onVerifyCaptcha: () => void;
  onBackToTaxType: () => void;
  onBackToGstin: () => void;
  onCancel?: () => void;
}
