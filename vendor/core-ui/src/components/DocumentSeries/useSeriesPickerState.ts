import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { DocumentSeries } from '../../services/documentSeriesService';

export function useSeriesPickerState(
  isOpen: boolean,
  seriesList: DocumentSeries[],
  selectedSeriesCode?: string,
  onSelect?: (series: DocumentSeries) => void,
  onClose?: () => void
) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return seriesList;
    return seriesList.filter(
      (s) =>
        s.series_code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.prefix.toLowerCase().includes(q) ||
        s.next_preview.toLowerCase().includes(q)
    );
  }, [seriesList, query]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const idx = seriesList.findIndex((s) => s.series_code === selectedSeriesCode);
    setActiveIndex(idx >= 0 ? idx : 0);
    const timer = setTimeout(() => {
      searchRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, [isOpen, seriesList, selectedSeriesCode]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const chosen = filtered[activeIndex];
        if (chosen && onSelect) {
          onSelect(chosen);
          onClose?.();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose?.();
      }
    },
    [filtered, activeIndex, onSelect, onClose]
  );

  return {
    query,
    setQuery,
    activeIndex,
    setActiveIndex,
    filtered,
    searchRef,
    handleKeyDown,
  };
}
