import React from 'react';
import { useParams, Navigate } from 'react-router-dom';

export const ChatRoomPageDesktop: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id || id === 'default' || id.startsWith('dm-')) {
    return <Navigate to="/" replace />;
  }

  if (id.startsWith('agent-') || id === 'stock') {
    const cleanId = id === 'stock' ? 'agent-stock' : id;
    return <Navigate to={`/?channel=${encodeURIComponent(cleanId)}`} replace />;
  }

  return <Navigate to={`/?channel=${encodeURIComponent(id)}`} replace />;
};
