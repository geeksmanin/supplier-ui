import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
  /** optional extra data available in renderOption */
  meta?: Record<string, unknown>;
}

export interface SelectAsyncConfig {
  /**
   * Base URL to query.  The search term is appended as a query parameter.
   * Example: "/api/v1/products"
   */
  url: string;
  /** Query-string key for the search term.  Defaults to "search". */
  searchParam?: string;
  /** Additional static query params merged on every request. */
  params?: Record<string, string | number>;
  /**
   * Debounce delay (ms) before a network request fires.
   * Defaults to 300 ms.
   */
  debounceMs?: number;
  /**
   * Transform the raw API response into SelectOption[].
   * Called with the full response body.
   */
  transform: (data: unknown) => SelectOption[];
  /**
   * Minimum search term length before a request is sent.
   * Defaults to 0 (load immediately on open).
   */
  minSearchLength?: number;
}

export interface SelectProps {
  value: string | string[];
  onChange: (value: any, option?: SelectOption) => void;
  /** Allow selecting multiple values. */
  multi?: boolean;

  /** Static list of options — used when NOT in async mode. */
  options?: SelectOption[];
  /**
   * When provided, the component fetches options from the backend.
   * The `options` prop is ignored while async mode is active.
   */
  async?: SelectAsyncConfig;

  placeholder?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  /** Custom renderer for each option row. */
  renderOption?: (option: SelectOption, isSelected: boolean, isHighlighted?: boolean) => React.ReactNode;
  /** Max dropdown height in pixels. Defaults to 260. */
  maxHeight?: number;
  /** Text shown when no options exist. */
  noOptionsText?: string;
  /** Text shown when no search results match. */
  noMatchText?: string;
  /** Callback fired when the user clicks the custom create option button. */
  onCreateOption?: (searchTerm: string) => void;
  /** Custom label for the create option button. Defaults to 'Create new'. */
  createOptionText?: string | ((searchTerm: string) => string);
  /** Whether the dropdown should open automatically on mount. */
  defaultOpen?: boolean;
  /** Optional callback to refresh the options (for static list refresh buttons). */
  onRefresh?: () => void;
  /** When provided, shows a Scan button on the trigger that opens a barcode/QR scanner. */
  onScanClick?: () => void;
  /** Hide the search input inside the dropdown panel. */
  hideDropdownSearch?: boolean;
  /** Show a clear (×) button when a value is selected. */
  clearable?: boolean;
  /** Custom styles for the dropdown popover menu (e.g. zIndex, minWidth). */
  dropdownStyle?: React.CSSProperties;
  /** Custom keydown listener forwarded from the trigger/input. */
  onKeyDown?: (e: React.KeyboardEvent<any>) => void;
}
