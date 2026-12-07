import React from 'react';
import type { SelectProps } from './Select.types';
import { useSelectController } from './useSelectController';
import { SelectDropdown, SelectSpinner } from './SelectDropdown';

export type { SelectOption, SelectAsyncConfig, SelectProps } from './Select.types';

if (typeof document !== 'undefined' && !document.getElementById('__select-keyframes__')) {
  const style = document.createElement('style');
  style.id = '__select-keyframes__';
  style.textContent = `@keyframes select-spin { to { transform: rotate(360deg); } }`;
  document.head.appendChild(style);
}

/** Searchable single/multi Select dropdown with optional async lookup and create action. */
export const Select: React.FC<SelectProps> = ({
  value,
  onChange,
  multi = false,
  options: staticOptions = [],
  async: asyncConfig,
  placeholder = 'Select...',
  style,
  disabled = false,
  leftIcon,
  renderOption,
  maxHeight = 260,
  noOptionsText = 'No options available',
  noMatchText = 'No matches found',
  onCreateOption,
  createOptionText,
  defaultOpen = false,
  onRefresh,
  onScanClick,
  hideDropdownSearch = false,
  clearable = false,
  dropdownStyle,
  onKeyDown,
}) => {
  const ctrl = useSelectController({
    value,
    onChange,
    multi,
    staticOptions,
    asyncConfig,
    defaultOpen,
    onCreateOption,
    onKeyDown,
  });
  const hasRefresh = ctrl.hasRefresh || Boolean(onRefresh);

  const renderTrigger = () => {
    if (multi) {
      if (ctrl.selectedValues.length === 0) {
        return <span style={{ color: 'var(--text-secondary, #9ca3af)', fontSize: 'inherit' }}>{placeholder}</span>;
      }
      return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', flex: 1, minWidth: 0, alignItems: 'center' }}>
          {ctrl.selectedValues.map((v) => (
            <span
              key={v}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                background: '#eff6ff',
                color: '#1e40af',
                border: '1px solid #dbeafe',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 600,
                lineHeight: '1.4',
                maxWidth: '100%',
                wordBreak: 'break-word',
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ctrl.getLabel(v)}</span>
              <span
                onClick={(e) => ctrl.removeChip(v, e)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  lineHeight: 1,
                  fontSize: '11px',
                  backgroundColor: 'rgba(0,0,0,0.06)',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#ef4444';
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.06)';
                  e.currentTarget.style.color = '#64748b';
                }}
                title="Remove"
              >
                ×
              </span>
            </span>
          ))}
        </div>
      );
    }

    return (
      <input
        ref={ctrl.inputRef}
        type="text"
        value={ctrl.isOpen ? ctrl.searchTerm : ctrl.selectedLabel}
        onChange={(e) => {
          ctrl.handleSearchChange(e.target.value);
          if (!ctrl.isOpen) ctrl.setIsOpen(true);
        }}
        onFocus={() => {
          if (!disabled) {
            ctrl.setIsFocused(true);
            ctrl.setIsOpen(true);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled && !ctrl.isOpen) ctrl.setIsOpen(true);
        }}
        placeholder={ctrl.isOpen && ctrl.selectedLabel ? ctrl.selectedLabel : placeholder}
        disabled={disabled}
        onKeyDown={(e) => {
          if (!ctrl.isOpen && onKeyDown) {
            onKeyDown(e);
          }
        }}
        style={{
          border: 'none',
          outline: 'none',
          background: 'transparent',
          width: '100%',
          fontSize: 'inherit',
          color: !ctrl.selectedValues[0] && !ctrl.isOpen ? 'var(--text-secondary, #9ca3af)' : 'var(--text-primary, #111827)',
          fontFamily: 'inherit',
          padding: 0,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
      />
    );
  };

  const customHeight = style?.height ? (typeof style.height === 'number' ? `${style.height}px` : style.height) : undefined;
  const triggerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    padding: customHeight ? '0.2rem 0.55rem' : (multi ? '0.35rem 0.65rem' : '0.6rem 0.75rem'),
    paddingLeft: leftIcon ? '2.75rem' : (customHeight ? '0.55rem' : (multi ? '0.65rem' : '0.75rem')),
    border: ctrl.isOpen || ctrl.isFocused ? '1px solid #4f46e5' : '1px solid #d1d5db',
    borderRadius: '6px',
    backgroundColor: disabled ? '#f3f4f6' : '#ffffff',
    fontSize: style?.fontSize || (customHeight ? '0.8rem' : '0.9rem'),
    cursor: disabled ? 'not-allowed' : 'pointer',
    userSelect: 'none' as const,
    boxSizing: 'border-box' as const,
    transition: 'all 0.15s ease',
    boxShadow: ctrl.isOpen || ctrl.isFocused ? '0 0 0 3px rgba(79, 70, 229, 0.25)' : 'none',
    minHeight: customHeight || '38px',
    maxHeight: multi ? '120px' : (customHeight || '38px'),
    overflowY: multi ? 'auto' : 'hidden',
    overflowX: 'hidden',
    whiteSpace: multi ? 'normal' : 'nowrap',
    outline: 'none',
  };

  return (
    <div ref={ctrl.containerRef} data-select-container="true" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '6px', width: '100%', minWidth: 0, boxSizing: 'border-box', ...style }}>
      <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
        {leftIcon && (
          <div
            style={{
              position: 'absolute',
              left: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 5,
            }}
          >
            {leftIcon}
          </div>
        )}

        <div
          className="select-trigger"
          onClick={() => !disabled && ctrl.setIsOpen((o) => !o)}
          tabIndex={disabled ? -1 : 0}
          onFocus={() => !disabled && ctrl.setIsFocused(true)}
          onBlur={() => ctrl.setIsFocused(false)}
          onKeyDown={(e) => {
            if (disabled) return;
            if (!ctrl.isOpen) {
              if (onKeyDown) {
                onKeyDown(e);
                if (e.defaultPrevented) return;
              }
              if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                ctrl.setIsOpen(true);
                e.preventDefault();
                e.stopPropagation();
              }
            } else {
              ctrl.handleKeyDown(e);
            }
          }}
          style={triggerStyle}
        >
          <div style={{ flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center' }}>{renderTrigger()}</div>
          {onRefresh && (
            <button
              type="button"
              onClick={async (e) => {
                e.stopPropagation();
                ctrl.setIsRefreshing(true);
                try {
                  await onRefresh();
                } finally {
                  ctrl.setIsRefreshing(false);
                }
              }}
              disabled={ctrl.isRefreshing}
              title="Refresh options"
              style={{
                flexShrink: 0,
                width: '24px',
                height: '24px',
                border: 'none',
                background: 'transparent',
                color: ctrl.isRefreshing ? '#10b981' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: ctrl.isRefreshing ? 'not-allowed' : 'pointer',
                marginRight: '2px',
                outline: 'none',
                padding: 0,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ animation: ctrl.isRefreshing ? 'select-spin 0.8s linear infinite' : 'none' }}>
                <path d="M23 4v6h-6" />
                <path d="M1 20v-6h6" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
            </button>
          )}
          {onScanClick && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onScanClick();
              }}
              title="Scan Barcode / QR Code"
              style={{
                flexShrink: 0,
                backgroundColor: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '6px',
                color: '#2563eb',
                cursor: 'pointer',
                padding: '0.2rem 0.5rem',
                marginRight: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.75rem',
                fontWeight: 700,
                outline: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="7" y1="7" x2="7" y2="17" />
                <line x1="10" y1="7" x2="10" y2="17" />
                <line x1="17" y1="7" x2="17" y2="17" />
              </svg>
              <span>Scan</span>
            </button>
          )}
          {clearable && !disabled && ctrl.selectedValues.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(multi ? [] : '');
                ctrl.setSearchTerm('');
              }}
              title="Clear selection"
              style={{
                flexShrink: 0,
                background: 'none',
                border: 'none',
                color: '#94a3b8',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                padding: '0 4px',
                marginRight: '2px',
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                outline: 'none',
              }}
            >
              ×
            </button>
          )}
          {ctrl.isLoading ? (
            <SelectSpinner />
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4b5563"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0, transform: ctrl.isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease' }}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          )}
        </div>

        {ctrl.isOpen && (
          <SelectDropdown
            multi={multi}
            hideDropdownSearch={hideDropdownSearch}
            isAsync={ctrl.isAsync}
            asyncConfig={asyncConfig}
            searchRef={ctrl.searchRef}
            listRef={ctrl.listRef}
            searchTerm={ctrl.searchTerm}
            onSearchChange={ctrl.handleSearchChange}
            onKeyDown={ctrl.handleKeyDown}
            hasRefresh={hasRefresh}
            onRefresh={onRefresh}
            isLoading={ctrl.isLoading}
            isRefreshing={ctrl.isRefreshing}
            setIsRefreshing={ctrl.setIsRefreshing}
            fetchAsync={ctrl.fetchAsync}
            maxHeight={maxHeight}
            dropdownStyle={dropdownStyle}
            fetchError={ctrl.fetchError}
            displayOptions={ctrl.displayOptions}
            staticOptionsCount={staticOptions.length}
            noOptionsText={noOptionsText}
            noMatchText={noMatchText}
            highlightedIndex={ctrl.highlightedIndex}
            isSelected={ctrl.isSelected}
            onSelect={ctrl.handleSelect}
            renderOption={renderOption}
            onCreateOption={onCreateOption}
            createOptionText={createOptionText}
            onClose={() => ctrl.setIsOpen(false)}
            selectedCount={ctrl.selectedValues.length}
            onClearAll={() => onChange([])}
          />
        )}
      </div>
    </div>
  );
};
