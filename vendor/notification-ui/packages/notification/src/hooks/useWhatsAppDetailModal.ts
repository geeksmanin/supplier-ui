import { useState } from 'react';
import { useToast } from '@geeksman/core-ui';
import { WhatsAppConnectionInfo, waApiGet, waApiPost } from '../components/WhatsAppIntegrationPage.desktop';
import { fileToBase64 } from '../utils/whatsappFile';

export interface UseWhatsAppDetailModalOptions {
  connection: WhatsAppConnectionInfo | null;
}

export function useWhatsAppDetailModal({ connection }: UseWhatsAppDetailModalOptions) {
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
  const [lastResult, setLastResult] = useState<string | null>(null);

  const fromPhone = connection ? (connection.phone_number || connection.connection_id) : '';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaName(file.name);
    const base64Str = await fileToBase64(file);
    setMediaBase64(base64Str);
  };

  const handleCheckNumber = async () => {
    if (!toPhone) {
      showToast('Please enter target phone number', 'error');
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
          d.is_on_whatsapp ? 'Number is active on WhatsApp' : 'Number not registered on WhatsApp',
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
      showToast('Please upload a file for image/PDF message', 'error');
      return;
    }

    setSending(true);
    setLastResult(null);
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

      if (resp.data) {
        setLastResult('Message dispatched successfully');
        showToast('WhatsApp message sent successfully', 'success');
        setText('');
        setMediaBase64('');
        setMediaName('');
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to send message';
      setLastResult(`Send Failed: ${errMsg}`);
      showToast(errMsg, 'error');
    } finally {
      setSending(false);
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
    fromPhone,
    handleFileChange,
    handleCheckNumber,
    handleSend,
  };
}
