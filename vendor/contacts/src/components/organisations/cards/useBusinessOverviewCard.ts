import React, { useState, useEffect, useRef } from 'react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import type { BusinessOverviewCardProps } from './types';

export function useBusinessOverviewCard({
  data,
  onUpdate,
  onSetPrimary,
}: BusinessOverviewCardProps) {
  const { updateBusinessOverview, setPrimaryBusiness, loading } = useBusinessProfileAgent();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(data.name || '');
  const [tradeName, setTradeName] = useState(data.trade_name || '');
  const [copied, setCopied] = useState(false);

  const prevIdRef = useRef(data?.id);
  useEffect(() => {
    if (prevIdRef.current !== data?.id) {
      prevIdRef.current = data?.id;
      setName(data.name || '');
      setTradeName(data.trade_name || '');
    }
  }, [data]);

  const handleSave = async () => {
    if (!data.id || !name.trim()) return;
    const res = await updateBusinessOverview(data.id, {
      name: name.trim(),
      trade_name: tradeName.trim() || name.trim(),
    });
    if (res && onUpdate) {
      onUpdate({ ...data, name: name.trim(), trade_name: tradeName.trim() });
    }
    setIsEditing(false);
  };

  const handleSetPrimary = async () => {
    if (!data.id) return;
    const ok = await setPrimaryBusiness(data.id);
    if (ok && onSetPrimary) {
      onSetPrimary(data.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleCopy = () => {
    const text = data.trade_name || data.name;
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return {
    loading,
    isEditing,
    setIsEditing,
    name,
    setName,
    tradeName,
    setTradeName,
    copied,
    handleSave,
    handleSetPrimary,
    handleKeyDown,
    handleCopy,
  };
}

export type UseBusinessOverviewCardReturn = ReturnType<typeof useBusinessOverviewCard>;
