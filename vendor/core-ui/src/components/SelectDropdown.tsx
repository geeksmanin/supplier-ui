import React from 'react';
import type { SelectAsyncConfig, SelectOption } from './Select.types';

export const SelectSpinner: React.FC = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--primary, #6d28d9)"
    strokeWidth="2.5"
    strokeLinecap="round"
    style={{ animation: 'select-spin 0.7s linear infinite', display: 'block' }}
  >
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

export interface SelectDropdownProps {
  multi: boolean;
  hideDropdownSearch: boolean;
  isAsync: boolean;
  asyncConfig?: SelectAsyncConfig;
  searchRef: React.RefObject<HTMLInputElement | null>;
  listRef: React.RefObject<HTMLDivElement | null>;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onKeyDown: (e: React.KeyboardEvent<any>) => void;
  hasRefresh: boolean;
  onRefresh?: () => void;
  isLoading: boolean;
  isRefreshing: boolean;
  setIsRefreshing: React.Dispatch<React.SetStateAction<boolean>>;
  fetchAsync: (term: string) => void;
  maxHeight: number;
  dropdownStyle?: React.CSSProperties;
  fetchError: string | null;
  displayOptions: SelectOption[];
  staticOptionsCount: number;
  noOptionsText: string;
  noMatchText: string;
  highlightedIndex: number;
  isSelected: (val: string) => boolean;
  onSelect: (val: string) => void;
  renderOption?: (option: SelectOption, isSelected: boolean, isHighlighted?: boolean) => React.ReactNode;
  onCreateOption?: (searchTerm: string) => void;
  createOptionText?: string | ((searchTerm: string) => string);
  onClose: () => void;
  selectedCount: number;
  onClearAll: () => void;
}

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
  multi,
  hideDropdownSearch,
  isAsync,
  asyncConfig,
  searchRef,
  listRef,
  searchTerm,
  onSearchChange,
  onKeyDown,
  hasRefresh,
  onRefresh,
  isLoading,
  isRefreshing,
  setIsRefreshing,
  fetchAsync,
  maxHeight,
  dropdownStyle,
  fetchError,
  displayOptions,
  staticOptionsCount,
  noOptionsText,
  noMatchText,
  highlightedIndex,
  isSelected,
  onSelect,
  renderOption,
  onCreateOption,
  createOptionText,
  onClose,
  selectedCount,
  onClearAll,
}) => (
  <div
    data-select-dropdown="true"
    style={{
      position: 'absolute',
      top: 'calc(100% + 4px)',
      left: 0,
      width: '100%',
      minWidth: '100%',
      boxSizing: 'border-box',
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '10px',
      boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
      zIndex: 99999,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      ...dropdownStyle,
    }}
  >
    {multi && !hideDropdownSearch && (
      <div
        style={{
          padding: '8px',
          borderBottom: '1px solid #f1f5f9',
          backgroundColor: '#ffffff',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ position: 'relative' }}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#9ca3af"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={searchRef}
            type="text"
            placeholder={isAsync && asyncConfig?.minSearchLength ? `Type ${asyncConfig.minSearchLength}+ chars…` : 'Search…'}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
            style={{
              width: '100%',
              padding: hasRefresh ? '0.42rem 2.8rem 0.42rem 2rem' : '0.42rem 0.6rem 0.42rem 2rem',
              fontSize: '0.82rem',
              border: '1.5px solid #e2e8f0',
              borderRadius: '7px',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'all 0.15s ease',
              color: '#1e293b',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--primary, #6d28d9)')}
            onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
          />
          {hasRefresh && (
            <button
              type="button"
              onClick={async (e) => {
                e.stopPropagation();
                e.preventDefault();
                if (isAsync) {
                  fetchAsync(searchTerm);
                }
                if (onRefresh) {
                  setIsRefreshing(true);
                  try {
                    await onRefresh();
                  } finally {
                    setIsRefreshing(false);
                  }
                }
              }}
              disabled={isLoading || isRefreshing}
              style={{
                position: 'absolute',
                right: '6px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: isLoading || isRefreshing ? '#ecfdf5' : '#f8fafc',
                border: '1px solid',
                borderColor: isLoading || isRefreshing ? '#10b981' : '#cbd5e1',
                cursor: isLoading || isRefreshing ? 'not-allowed' : 'pointer',
                width: '26px',
                height: '26px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isLoading || isRefreshing ? '#10b981' : '#475569',
                transition: 'all 0.15s ease',
                outline: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              }}
              title="Refresh options"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ animation: isLoading || isRefreshing ? 'select-spin 1s linear infinite' : 'none' }}
              >
                <path d="M23 4v6h-6" />
                <path d="M1 20v-6h6" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
            </button>
          )}
          {isLoading && (
            <div style={{ position: 'absolute', right: hasRefresh ? '32px' : '9px', top: '50%', transform: 'translateY(-50%)' }}>
              <SelectSpinner />
            </div>
          )}
        </div>
      </div>
    )}

    <div ref={listRef} style={{ maxHeight: `${maxHeight}px`, overflowY: 'auto', padding: '4px' }}>
      {fetchError ? (
        <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#ef4444', textAlign: 'center' }}>
          ⚠ {fetchError}
        </div>
      ) : isLoading && displayOptions.length === 0 ? (
        <div style={{ padding: '1rem', fontSize: '0.85rem', color: '#9ca3af', textAlign: 'center' }}>
          Loading…
        </div>
      ) : displayOptions.length === 0 ? (
        <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#9ca3af', textAlign: 'center' }}>
          {isAsync && searchTerm.length < (asyncConfig?.minSearchLength ?? 0)
            ? `Type at least ${asyncConfig?.minSearchLength} character(s) to search`
            : staticOptionsCount > 0 || isAsync
            ? noMatchText
            : noOptionsText}
        </div>
      ) : (
        displayOptions.map((opt, index) => {
          const sel = isSelected(opt.value);
          const isHighlighted = index === highlightedIndex;
          return (
            <div
              key={`${opt.value}-${index}`}
              onMouseDown={(e) => {
                e.preventDefault();
              }}
              onClick={() => onSelect(opt.value)}
              style={{
                padding: '0.5rem 0.75rem',
                fontSize: '0.9rem',
                color: sel || isHighlighted ? 'var(--primary, #6d28d9)' : 'var(--text-primary, #111827)',
                fontWeight: sel || isHighlighted ? 600 : 400,
                backgroundColor: sel ? '#ede9fe' : isHighlighted ? '#f5f3ff' : 'transparent',
                border: sel ? '1.5px solid var(--primary, #6d28d9)' : isHighlighted ? '1.5px solid #c4b5fd' : '1.5px solid transparent',
                boxShadow: isHighlighted ? '0 0 0 1px #c4b5fd, 0 2px 6px rgba(109, 40, 217, 0.12)' : 'none',
                borderRadius: '7px',
                cursor: 'pointer',
                userSelect: 'none',
                transition: 'all 0.1s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
              onMouseEnter={(e) => {
                if (!sel && !isHighlighted) e.currentTarget.style.backgroundColor = '#f5f3ff';
              }}
              onMouseLeave={(e) => {
                if (!sel && !isHighlighted) e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {renderOption ? renderOption(opt, sel, isHighlighted) : <span>{opt.label}</span>}
              {multi && (
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    border: sel ? '2px solid var(--primary, #6d28d9)' : '1.5px solid #d1d5db',
                    backgroundColor: sel ? 'var(--primary, #6d28d9)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.15s ease',
                  }}
                >
                  {sel && (
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="2 6 5 9 10 3" />
                    </svg>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>

    {onCreateOption && (
      <div
        onClick={() => {
          onCreateOption(searchTerm);
          onClose();
        }}
        style={{
          padding: '8px 12px',
          borderTop: '1px solid #f1f5f9',
          backgroundColor: highlightedIndex === displayOptions.length ? '#f5f3ff' : '#ffffff',
          fontSize: '0.85rem',
          color: 'var(--primary, #6d28d9)',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          userSelect: 'none',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f5f3ff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#ffffff';
        }}
      >
        <span>+ {typeof createOptionText === 'function' ? createOptionText(searchTerm) : createOptionText || 'Create new'}</span>
      </div>
    )}

    {multi && selectedCount > 0 && (
      <div
        style={{
          padding: '6px 10px',
          borderTop: '1px solid #f1f5f9',
          backgroundColor: '#fafafa',
          fontSize: '0.75rem',
          color: '#6b7280',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{selectedCount} selected</span>
        <span onClick={onClearAll} style={{ color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}>
          Clear all
        </span>
      </div>
    )}
  </div>
);
