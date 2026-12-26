import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppVersion, useShortcutAction } from '@geeksman/core-ui';
import { useContactsAuth } from '@geeksman/contacts';

export function useSupplierLogin() {
  const navigate = useNavigate();
  const { loginVendor } = useContactsAuth();
  const { backendVersion } = useAppVersion();

  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [versionData, setVersionData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showVersionInfo = () => {
    setVersionData(
      backendVersion || {
        commit_hash: 'dev',
        commit_message: 'Local development build',
        deployed_at: new Date().toISOString(),
      }
    );
    setVersionModalOpen(true);
  };

  const handleCopy = () => {
    if (versionData?.commit_hash) {
      navigator.clipboard.writeText(versionData.commit_hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  useShortcutAction('global.version_info.show', showVersionInfo, {
    scope: 'global',
    defaultShortcut: 'mod+shift+v',
    label: 'Show Version Info',
    category: 'Developer',
    allowInInput: true,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await loginVendor({ email, password });
      const token = result?.token;
      const user = result?.user;

      if (!token) {
        throw new Error('No authentication token returned from server');
      }

      const payloadBase64 = token.split('.')[1];
      const decoded = JSON.parse(atob(payloadBase64));
      const roles = decoded.roles || decoded.role || [];
      const roleList = Array.isArray(roles) ? roles : [roles];
      const isSupplier = roleList.some(
        (r: string) => r.toUpperCase() === 'SUPPLIER' || r.toUpperCase() === 'VENDOR'
      );

      if (!isSupplier) {
        setError('Access denied: Only accounts with the SUPPLIER or VENDOR role can access this portal.');
        setLoading(false);
        return;
      }

      localStorage.setItem('token', token);
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data?.error || err.message || 'Invalid credentials or login failed.');
    } finally {
      setLoading(false);
    }
  };

  return {
    versionModalOpen,
    setVersionModalOpen,
    versionData,
    copied,
    showVersionInfo,
    handleCopy,
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    handleLogin,
  };
}
