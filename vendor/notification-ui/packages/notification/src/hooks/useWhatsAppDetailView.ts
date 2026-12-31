import { useState, useEffect, useCallback } from 'react';
import { useToast, formatWhatsAppTime } from '@geeksman/core-ui';
import { WhatsAppConnectionInfo, waApiGet, waApiPost } from '../components/WhatsAppIntegrationPage.desktop';
import { fileToBase64 } from '../utils/whatsappFile';

export const SAMPLE_WHATSAPP_TEMPLATES = [
  {
    title: 'Order Confirmed',
    text: 'Hello! Your order #ORD-9842 has been verified and processed for packing. Expected shipping within 24 hours. Thank you!',
  },
  {
    title: 'Dispatch Alert',
    text: 'Great news! Your package has been handed over to courier partner. Tracking ID: TRK-9821102. Live updates available in your portal.',
  },
  {
    title: 'Payment Receipt',
    text: 'We have received your payment of INR 4,500.00 against Invoice #INV-2026-081. Receipt copy has been archived to your profile.',
  },
];

export interface UseWhatsAppDetailViewOptions {
  connection: WhatsAppConnectionInfo;
  onDisconnect: (id: string) => Promise<void>;
  onReconnect: (id: string) => Promise<void>;
}

export function useWhatsAppDetailView({
  connection,
  onDisconnect,
  onReconnect,
}: UseWhatsAppDetailViewOptions) {
  const { showToast } = useToast();
  const [toPhone, setToPhone] = useState<string>('');
  const [text, setText] = useState<string>('');
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'pdf'>('text');
  const [mediaBase64, setMediaBase64] = useState<string>('');
  const [mediaName, setMediaName] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(false);
  const [checkResult, setCheckResult] = useState<{ checked: boolean; exists?: boolean } | null>(null);
  const [lastResult, setLastResult] = useState<{ status: 'success' | 'error'; timestamp: string; payload: string } | null>(null);
  const [reconnecting, setReconnecting] = useState<boolean>(false);
  const [disconnecting, setDisconnecting] = useState<boolean>(false);
  const [isPairingOpen, setIsPairingOpen] = useState<boolean>(false);
  const [pingLatency, setPingLatency] = useState<number | null>(null);
  const [pinging, setPinging] = useState<boolean>(false);
  const [totalDispatches, setTotalDispatches] = useState<number | null>(null);

  const isConnected = connection.status === 'CONNECTED';
  const fromPhone = connection.phone_number || connection.connection_id;

  const loadConnectionMetrics = useCallback(async () => {
    try {
      const resp = await waApiGet(`/whatsapp/messages?page=1&limit=1&connection_id=${encodeURIComponent(connection.connection_id)}`);
      const d = resp.data?.data || resp.data;
      if (typeof d?.total === 'number') {
        setTotalDispatches(d.total);
      }
    } catch {
      // Non-blocking telemetry
    }
  }, [connection.connection_id]);

  useEffect(() => {
    void loadConnectionMetrics();
  }, [loadConnectionMetrics]);

  const handlePingTest = async () => {
    setPinging(true);
    const start = performance.now();
    try {
      await waApiGet('/whatsapp/status');
      const latency = Math.round(performance.now() - start);
      setPingLatency(latency);
      showToast(`Gateway heartbeat healthy • Ping: ${latency}ms`, 'success');
    } catch {
      showToast('Gateway heartbeat failed or socket unreachable', 'error');
      setPingLatency(null);
    } finally {
      setPinging(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaName(file.name);
    const base64Str = await fileToBase64(file);
    setMediaBase64(base64Str);
  };

  const handleCheckNumber = async () => {
    if (!toPhone) {
      showToast('Please enter recipient phone number', 'error');
      return;
    }
    setChecking(true);
    setCheckResult(null);
    try {
      const resp = await waApiGet(`/whatsapp/check?phone=${encodeURIComponent(toPhone)}&from=${encodeURIComponent(fromPhone)}`);
      const d = resp.data.data || resp.data;
      if (d) {
        setCheckResult({ checked: true, exists: d.is_on_whatsapp });
        showToast(
          d.is_on_whatsapp ? 'Number is verified on WhatsApp directory' : 'Number not registered on WhatsApp',
          d.is_on_whatsapp ? 'success' : 'error'
        );
      }
    } catch {
      showToast('Failed to check WhatsApp directory', 'error');
    } finally {
      setChecking(false);
    }
  };

  const handleSend = async () => {
    if (!toPhone) {
      showToast('Recipient phone number is required', 'error');
      return;
    }
    if (mediaType === 'text' && !text) {
      showToast('Message text cannot be empty', 'error');
      return;
    }
    if (mediaType !== 'text' && !mediaBase64) {
      showToast('Please upload a file for media message', 'error');
      return;
    }

    setSending(true);
    try {
      const resp = await waApiPost('/whatsapp/send', {
        from: fromPhone,
        to: toPhone,
        text,
        media_type: mediaType === 'text' ? '' : mediaType,
        media_base64: mediaBase64,
        media_name: mediaName,
        caption,
      });
      const data = resp.data.data || resp.data;
      setLastResult({
        status: 'success',
        timestamp: formatWhatsAppTime(new Date()),
        payload: JSON.stringify(data, null, 2),
      });
      showToast('WhatsApp message dispatched successfully!', 'success');
      setText('');
      setMediaBase64('');
      setMediaName('');
      void loadConnectionMetrics();
    } catch (err: any) {
      const errMsg = err?.response?.data?.error || err?.message || 'Failed to send WhatsApp message';
      setLastResult({
        status: 'error',
        timestamp: formatWhatsAppTime(new Date()),
        payload: errMsg,
      });
      showToast(errMsg, 'error');
    } finally {
      setSending(false);
    }
  };

  const handleReconnectClick = async () => {
    setReconnecting(true);
    try {
      await onReconnect(connection.connection_id);
    } catch {
      showToast('Session could not reconnect automatically. Opening QR Code...', 'error');
      setIsPairingOpen(true);
    } finally {
      setReconnecting(false);
    }
  };

  const handleDisconnectClick = async () => {
    setDisconnecting(true);
    try {
      await onDisconnect(connection.connection_id);
    } finally {
      setDisconnecting(false);
    }
  };

  return {
    toPhone,
    setToPhone,
    text,
    setText,
    mediaType,
    setMediaType,
    mediaName,
    caption,
    setCaption,
    sending,
    checking,
    checkResult,
    lastResult,
    setLastResult,
    reconnecting,
    disconnecting,
    isPairingOpen,
    setIsPairingOpen,
    pingLatency,
    pinging,
    totalDispatches,
    isConnected,
    handlePingTest,
    handleFileChange,
    handleCheckNumber,
    handleSend,
    handleReconnectClick,
    handleDisconnectClick,
  };
}
