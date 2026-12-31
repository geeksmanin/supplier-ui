import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAuthToken } from '@geeksman/core-ui';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = getAuthToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const payloadBase64 = token.split('.')[1];
    const decoded = JSON.parse(atob(payloadBase64));

    const roles = decoded.roles || decoded.role || [];
    const roleList = (Array.isArray(roles) ? roles : [roles]).map((r: string) => r.toLowerCase());
    const isCustomer = roleList.some((r: string) => r === 'customer');

    if (isCustomer) {
      console.warn('Access denied: Customers cannot access Samwad Staff Operations.');
      return <Navigate to="/login" replace />;
    }
  } catch (err) {
    console.error('Failed to parse auth token:', err);
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
