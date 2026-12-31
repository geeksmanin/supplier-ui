import { useState } from 'react';
import { loginWithCredentials } from '../../api/auth';

export function useTicketingLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = async (tenantCode: string, email: string, password: string) => {
    setLoading(true);
    setError('');

    try {
      if (!tenantCode || !email || !password) {
        throw new Error('Please fill in all fields');
      }

      const data = await loginWithCredentials({
        tenant_code: tenantCode,
        email,
        password,
      });

      if (data?.access_token) {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user_email', data.email || email);
        localStorage.setItem('tenant_code', data.tenant_code || tenantCode);
        localStorage.setItem('user_id', data.user_id || '');
        localStorage.setItem('user_name', data.name || '');
        window.location.hash = '#/tickets';
      } else {
        throw new Error('Invalid login response');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Authentication failed. Verify credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, setError, login };
}
