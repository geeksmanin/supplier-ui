import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppVersion, clearCurrentUser } from '@geeksman/core-ui';
import { loginCustomer } from '@geeksman/contacts';

export interface PortalLoginViewProps {
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  error: string | null;
  versionModalOpen: boolean;
  setVersionModalOpen: (open: boolean) => void;
  versionData: any;
  copied: boolean;
  showVersionInfo: () => void;
  handleCopy: () => void;
  handleLogin: (e: React.FormEvent) => void;
}

export function usePortalLogin(): PortalLoginViewProps {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const {
    backendVersion,
    modalOpen: versionModalOpen,
    setModalOpen: setVersionModalOpen,
  } = useAppVersion();

  const versionData = backendVersion || {
    commit_hash: 'dev',
    commit_message: 'Local development build (API offline)',
    deployed_at: new Date().toISOString(),
  };

  const showVersionInfo = useCallback(() => {
    setVersionModalOpen(true);
  }, [setVersionModalOpen]);

  const handleCopy = useCallback(() => {
    if (versionData?.commit_hash) {
      navigator.clipboard.writeText(versionData.commit_hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [versionData]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        showVersionInfo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showVersionInfo]);

  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError(null);

      try {
        const responseData = await loginCustomer({ email, password });
        const token = responseData?.token || localStorage.getItem('token');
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
          clearCurrentUser();
          localStorage.removeItem('token');
          setError(
            'Access denied: Only accounts with the SUPPLIER or VENDOR role can access this portal.'
          );
          return;
        }

        navigate('/dashboard');
      } catch (err: any) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Invalid credentials or login failed.'
        );
      } finally {
        setLoading(false);
      }
    },
    [email, password, navigate]
  );

  return {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    versionModalOpen,
    setVersionModalOpen,
    versionData,
    copied,
    showVersionInfo,
    handleCopy,
    handleLogin,
  };
}
