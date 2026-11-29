import React from 'react';

export interface OfficialGstVerificationBoxProps {
  gstin: string;
  onGstinChange: (val: string) => void;
  captchaBase64?: string;
  captchaInput: string;
  onCaptchaInputChange: (val: string) => void;
  loadingCaptcha: boolean;
  submittingGstDetails: boolean;
  gstVerified?: boolean;
  gstErrorMsg?: string;
  onRefreshCaptcha: () => void;
  onVerify: () => void;
  disabled?: boolean;
  variant?: 'card' | 'embedded' | 'headerBar' | 'sideBySide';
  title?: string;
  subtitle?: string;
}
