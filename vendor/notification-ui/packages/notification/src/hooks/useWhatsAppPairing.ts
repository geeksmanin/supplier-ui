import { useState, useEffect, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import { waApiGet, waApiPost } from '../api/whatsappApi';

export interface UseWhatsAppPairingParams {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialPhone?: string;
  initialPairing?: boolean;
}

export interface WhatsAppPairingViewProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
  setPhone: (val: string) => void;
  qrBase64: string;
  loading: boolean;
  pairingStatus: string;
  isDisclaimerAccepted: boolean;
  setIsDisclaimerAccepted: (val: boolean) => void;
  startPairing: () => Promise<void>;
}

export const useWhatsAppPairing = ({
  isOpen,
  onClose,
  onSuccess,
  initialPhone,
  initialPairing,
}: UseWhatsAppPairingParams): WhatsAppPairingViewProps => {
  const { showToast } = useToast();
  const [phone, setPhone] = useState<string>(initialPhone || '');
  const [qrBase64, setQrBase64] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [pairingStatus, setPairingStatus] = useState<string>(initialPairing ? 'PAIRING' : 'INIT');
  const [isDisclaimerAccepted, setIsDisclaimerAccepted] = useState<boolean>(true);
  const isFetchingQR = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      if (initialPhone) {
        setPhone(initialPhone);
      }
      if (initialPairing || initialPhone) {
        setPairingStatus('PAIRING');
        setIsDisclaimerAccepted(true);
      } else {
        setPairingStatus('INIT');
      }
    }
  }, [isOpen, initialPhone, initialPairing]);

  const startPairing = async () => {
    setLoading(true);
    try {
      await waApiPost(`/whatsapp/connect?phone=${encodeURIComponent(phone)}`);
      setPairingStatus('PAIRING');
    } catch {
      showToast('Failed to start pairing', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || pairingStatus !== 'PAIRING') return;

    const checkStatus = async () => {
      try {
        const url = phone ? `/whatsapp/status?phone=${encodeURIComponent(phone)}` : '/whatsapp/status';
        const resp = await waApiGet(url);
        const d = resp.data?.data || resp.data;
        if (d?.is_connected || d?.status === 'CONNECTED') {
          showToast('Device paired successfully!', 'success');
          onSuccess();
          onClose();
        }
      } catch {
        // ignore transient poll error
      }
    };

    const fetchQR = async () => {
      if (isFetchingQR.current) return;
      isFetchingQR.current = true;
      try {
        const url = phone ? `/whatsapp/qr?phone=${encodeURIComponent(phone)}` : '/whatsapp/qr';
        const resp = await waApiGet(url);
        if (resp.data) {
          const d = resp.data.data || resp.data;
          if (d.qr_code_base64) {
            setQrBase64(d.qr_code_base64);
          }
          if (d.status === 'CONNECTED' || d.is_connected) {
            showToast('Device paired successfully!', 'success');
            onSuccess();
            onClose();
          }
        }
      } catch {
        // ignore transient poll error
      } finally {
        isFetchingQR.current = false;
      }
    };

    void fetchQR();
    const statusInterval = setInterval(checkStatus, 3000);
    const qrRefreshInterval = setInterval(fetchQR, 20000);

    return () => {
      clearInterval(statusInterval);
      clearInterval(qrRefreshInterval);
    };
  }, [isOpen, pairingStatus, phone, onClose, onSuccess, showToast]);

  return {
    isOpen,
    onClose,
    phone,
    setPhone,
    qrBase64,
    loading,
    pairingStatus,
    isDisclaimerAccepted,
    setIsDisclaimerAccepted,
    startPairing,
  };
};
