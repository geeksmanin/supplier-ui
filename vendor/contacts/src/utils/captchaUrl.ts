import { useState, useEffect } from 'react';

export function useCaptchaImageUrl(captchaData?: string): string {
  const [url, setUrl] = useState<string>('');

  useEffect(() => {
    if (!captchaData) {
      setUrl('');
      return;
    }
    if (captchaData.startsWith('blob:') || captchaData.startsWith('http') || captchaData.startsWith('/')) {
      setUrl(captchaData);
      return;
    }
    try {
      const binary = window.atob(captchaData);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const objectUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      setUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } catch {
      setUrl('');
    }
  }, [captchaData]);

  return url;
}
