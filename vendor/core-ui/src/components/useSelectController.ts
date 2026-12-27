import React, { useState, useRef, useEffect, useCallback } from 'react';
import { fetchSelectOptions } from '../api/selectService';
import type { SelectAsyncConfig, SelectOption } from './Select.types';
import { useShortcutAction, useShortcutScope } from '../shortcuts';

export interface UseSelectControllerParams {
  value: string | string[];
  onChange: (value: any, option?: SelectOption) => void;
  multi: boolean;
  staticOptions: SelectOption[];
  asyncConfig?: SelectAsyncConfig;
  defaultOpen: boolean;
  onCreateOption?: (searchTerm: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<any>) => void;
}

/** Manages Select state, async searches, keyboard navigation, and click-outside dismissal. */
export function useSelectController({
  value,
  onChange,
  multi,
  staticOptions,
  asyncConfig,
  defaultOpen,
  onCreateOption,
  onKeyDown,
}: UseSelectControllerParams) {
  const isAsync = Boolean(asyncConfig);
  const hasRefresh = isAsync;
  const selectedValues: string[] = Array.isArray(value) ? value : value ? [value] : [];

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);
  const [asyncOptions, setAsyncOptions] = useState<SelectOption[]>([]);
  const [asyncCache, setAsyncCache] = useState<Record<string, SelectOption>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortController = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const displayOptions: SelectOption[] = isAsync
    ? (searchTerm.trim()
        ? asyncOptions
        : (asyncOptions.length > 0 ? asyncOptions : staticOptions))
    : (searchTerm.trim()
        ? staticOptions.filter((opt) =>
            String(opt?.label || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            String(opt?.value || '').toLowerCase().includes(searchTerm.toLowerCase())
          )
        : staticOptions);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [displayOptions.length, searchTerm, isOpen]);

  useEffect(() => {
    if (highlightedIndex < 0 || !listRef.current) return;
    const container = listRef.current;
    const children = container.children;
    if (highlightedIndex < children.length) {
      const child = children[highlightedIndex] as HTMLElement;
      if (!child) return;
      const containerTop = container.scrollTop;
      const containerBottom = containerTop + container.clientHeight;
      const childTop = child.offsetTop;
      const childBottom = childTop + child.clientHeight;

      if (childTop < containerTop) {
        container.scrollTop = childTop;
      } else if (childBottom > containerBottom) {
        container.scrollTop = childBottom - container.clientHeight;
      }
    }
  }, [highlightedIndex]);

  const isSelected = (val: string) => selectedValues.includes(val);

  const handleSelect = (val: string) => {
    const found = displayOptions.find((o) => o.value === val);
    if (found) {
      setAsyncCache((prev) => ({ ...prev, [val]: found }));
    }
    if (multi) {
      const next = isSelected(val)
        ? selectedValues.filter((v) => v !== val)
        : [...selectedValues, val];
      onChange(next, found);
    } else {
      onChange(val, found);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<any>) => {
    if (onKeyDown) {
      onKeyDown(e);
      if (e.defaultPrevented) return;
    }
    if (!isOpen) return;

    const hasCreateNew = Boolean(onCreateOption);
    const totalCount = displayOptions.length + (hasCreateNew ? 1 : 0);

    if (e.key === 'ArrowDown') {
      setHighlightedIndex((prev) => (prev < totalCount - 1 ? prev + 1 : 0));
      e.preventDefault();
      e.stopPropagation();
    } else if (e.key === 'ArrowUp') {
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : totalCount - 1));
      e.preventDefault();
      e.stopPropagation();
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < displayOptions.length) {
        handleSelect(displayOptions[highlightedIndex].value);
        e.preventDefault();
        e.stopPropagation();
      } else if (hasCreateNew && highlightedIndex === displayOptions.length && onCreateOption) {
        onCreateOption(searchTerm);
        setIsOpen(false);
        e.preventDefault();
        e.stopPropagation();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const isSelectFocused = useCallback(() => {
    const activeEl = document.activeElement;
    return Boolean(
      isOpen &&
        (containerRef.current?.contains(activeEl) ||
          activeEl === searchRef.current ||
          activeEl?.closest('[data-select-dropdown]'))
    );
  }, [isOpen]);

  useShortcutScope('dropdown:select', isOpen);

  const hasCreateNew = Boolean(onCreateOption);
  const totalCount = displayOptions.length + (hasCreateNew ? 1 : 0);

  useShortcutAction(
    'dropdown.select.next',
    () => {
      if (!isSelectFocused()) return false;
      setHighlightedIndex((prev) => (prev < totalCount - 1 ? prev + 1 : 0));
    },
    {
      scope: 'dropdown:select',
      defaultShortcut: 'arrowdown',
      label: 'Next Option',
      allowInInput: true,
      allowRepeat: true,
      enabled: isOpen,
    }
  );

  useShortcutAction(
    'dropdown.select.prev',
    () => {
      if (!isSelectFocused()) return false;
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : totalCount - 1));
    },
    {
      scope: 'dropdown:select',
      defaultShortcut: 'arrowup',
      label: 'Previous Option',
      allowInInput: true,
      allowRepeat: true,
      enabled: isOpen,
    }
  );

  useShortcutAction(
    'dropdown.select.confirm',
    () => {
      if (!isSelectFocused()) return false;
      setHighlightedIndex((currentHighlight) => {
        if (currentHighlight >= 0 && currentHighlight < displayOptions.length) {
          const selectedValue = displayOptions[currentHighlight].value;
          queueMicrotask(() => {
            handleSelect(selectedValue);
          });
        } else if (hasCreateNew && currentHighlight === displayOptions.length && onCreateOption) {
          queueMicrotask(() => {
            onCreateOption(searchTerm);
            setIsOpen(false);
          });
        }
        return currentHighlight;
      });
    },
    {
      scope: 'dropdown:select',
      defaultShortcut: 'enter',
      label: 'Select Option',
      allowInInput: true,
      enabled: isOpen,
    }
  );

  useShortcutAction(
    'dropdown.select.close',
    () => {
      if (!isSelectFocused()) return false;
      setIsOpen(false);
    },
    {
      scope: 'dropdown:select',
      defaultShortcut: 'escape',
      label: 'Close Dropdown',
      allowInInput: true,
      enabled: isOpen,
    }
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;

      const isInsideContainer = containerRef.current?.contains(target);
      const isInsideDropdown = Boolean(
        (target as HTMLElement).closest?.('[data-select-dropdown]')
      );

      if (!isInsideContainer && !isInsideDropdown) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
    };
  }, [isOpen]);

  const fetchAsync = useCallback(
    async (term: string) => {
      if (!asyncConfig) return;
      const minLen = asyncConfig.minSearchLength ?? 0;
      if (term.length < minLen) {
        setAsyncOptions([]);
        return;
      }

      abortController.current?.abort();
      const ctrl = new AbortController();
      abortController.current = ctrl;

      setIsLoading(true);
      setFetchError(null);

      try {
        const transformed = await fetchSelectOptions({
          asyncConfig,
          searchTerm: term,
          signal: ctrl.signal,
        });
        setAsyncOptions(transformed);
        setAsyncCache((prev) => {
          const next = { ...prev };
          (transformed || []).forEach((o: SelectOption) => {
            if (o && o.value) next[o.value] = o;
          });
          return next;
        });
      } catch (err: unknown) {
        if (err instanceof Error && (err.name === 'AbortError' || err.name === 'CanceledError' || (err as any)?.code === 'ERR_CANCELED')) return;
        setFetchError('Failed to load options');
      } finally {
        setIsLoading(false);
      }
    },
    [asyncConfig]
  );

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      if (!isAsync) return;
      abortController.current?.abort();
      setAsyncOptions([]);
      setIsLoading(false);
      setFetchError(null);
      return;
    }

    const focusTimer = setTimeout(() => {
      if (!multi) {
        inputRef.current?.focus();
      } else {
        searchRef.current?.focus();
      }
    }, 50);

    if (isAsync && (asyncConfig?.minSearchLength ?? 0) === 0) {
      fetchAsync('');
    }
    return () => clearTimeout(focusTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    if (!isAsync) return;
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    const delay = asyncConfig?.debounceMs ?? 300;
    debounceTimer.current = setTimeout(() => fetchAsync(term), delay);
  };

  const removeChip = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selectedValues.filter((v) => v !== val));
  };

  const allKnownOptions = [...asyncOptions, ...staticOptions, ...Object.values(asyncCache)];
  const getLabel = (val: string) =>
    allKnownOptions.find((o) => o.value === val)?.label ?? val;

  const selectedLabel =
    (staticOptions.find((o) => o.value === selectedValues[0]) ||
      asyncOptions.find((o) => o.value === selectedValues[0]) ||
      asyncCache[selectedValues[0]])?.label ??
    (selectedValues[0] ? getLabel(selectedValues[0]) : '');

  return {
    isAsync,
    hasRefresh,
    selectedValues,
    selectedLabel,
    isOpen,
    setIsOpen,
    searchTerm,
    setSearchTerm,
    highlightedIndex,
    isFocused,
    setIsFocused,
    isLoading,
    isRefreshing,
    setIsRefreshing,
    fetchError,
    displayOptions,
    containerRef,
    searchRef,
    inputRef,
    listRef,
    isSelected,
    handleSelect,
    handleKeyDown,
    handleSearchChange,
    fetchAsync,
    removeChip,
    getLabel,
  };
}
