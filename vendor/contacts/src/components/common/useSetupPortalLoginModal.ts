import { useState } from 'react';
import { extractCredentialErrorMessage, PortalLoginTarget } from '../../utils/portalCredentials';

export interface SetupPortalLoginModalProps {
  person: PortalLoginTarget | null;
  onClose: () => void;
  onSaveCredentials: (
    personId: string,
    payload: { email?: string; phone?: string; password: string }
  ) => Promise<void>;
}

export function useSetupPortalLoginModal({
  person,
  onClose,
  onSaveCredentials,
}: SetupPortalLoginModalProps) {
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const canSubmit = Boolean(person?.hasIdentifier) && password.trim().length >= 6 && !saving && !successMsg;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person) return;
    if (!person.hasIdentifier) {
      setErrorMsg('Either an email address or a mobile/phone number is required to setup portal login.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    void (async () => {
      setSaving(true);
      setErrorMsg('');
      setSuccessMsg('');
      try {
        await onSaveCredentials(person.id, {
          ...(person.email ? { email: person.email } : {}),
          ...(person.phone ? { phone: person.phone } : {}),
          password: password.trim(),
        });
        setSuccessMsg('Credentials updated successfully!');
        window.setTimeout(() => onClose(), 600);
      } catch (err: any) {
        setErrorMsg(extractCredentialErrorMessage(err));
      } finally {
        setSaving(false);
      }
    })();
  };

  return {
    password,
    setPassword,
    saving,
    errorMsg,
    successMsg,
    canSubmit,
    handleSubmit,
  };
}
