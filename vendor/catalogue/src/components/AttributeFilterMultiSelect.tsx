import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AttributeFilterMultiSelectProps } from './ProductVariantMatrixModal.types';

export const AttributeFilterMultiSelect: React.FC<AttributeFilterMultiSelectProps> = ({
  name,
  options,
  selectedValues,
  onChange,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  const availableOptions = useMemo(() => options.filter((o) => o.isAvailable), [options]);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase().trim();
    return options.filter((o) => String(o.value).toLowerCase().includes(q));
  }, [options, search]);

  const handleToggleOption = (val: string, isAvailable: boolean) => {
    if (!isAvailable) return;
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter((v) => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const isFiltered = selectedValues.length > 0;

  return (
    <div ref={containerRef} className="matrix-filter-dropdown-wrap">
      <button
        type="button"
        onClick={() => setIsDropdownOpen((prev) => !prev)}
        className={`matrix-filter-btn ${isFiltered ? 'active' : ''}`}
      >
        <span>{isFiltered ? `${name}: ${selectedValues.length} selected` : `All ${name}`}</span>
        <span className="matrix-filter-arrow">{isDropdownOpen ? '▲' : '▼'}</span>
        {isFiltered && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
            title={`Clear ${name} filter`}
            className="matrix-filter-clear-btn"
          >
            ✕
          </span>
        )}
      </button>

      {isDropdownOpen && (
        <div className="matrix-filter-popover">
          <div className="matrix-filter-popover-header">
            <span className="matrix-filter-popover-title">
              {name} ({availableOptions.length} available)
            </span>
            <div className="matrix-filter-actions">
              <button
                type="button"
                onClick={() => onChange(Array.from(new Set([...selectedValues, ...availableOptions.map((o) => o.value)])))}
                className="matrix-action-link primary"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => onChange([])}
                className="matrix-action-link"
              >
                Clear
              </button>
            </div>
          </div>

          {options.length > 5 && (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${name}...`}
              className="matrix-filter-search-input"
              autoFocus
            />
          )}

          <div className="matrix-filter-options-list">
            {filteredOptions.length === 0 ? (
              <div className="matrix-filter-empty">No options match</div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selectedValues.includes(opt.value);
                const disabled = !opt.isAvailable;
                return (
                  <label
                    key={opt.value}
                    onClick={(e) => {
                      if (disabled) e.preventDefault();
                    }}
                    className={`matrix-filter-option-row ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={disabled}
                      onChange={() => handleToggleOption(opt.value, opt.isAvailable)}
                    />
                    <span className="matrix-option-text">{opt.value}</span>
                    <span className="matrix-option-count">({opt.count})</span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
