import React from 'react';

export type QuickModalEntityType = 'organisation' | 'contact' | 'product' | 'variant';

export interface QuickModalBaseProps<TEntity = any, TFieldConfig = Record<string, boolean>> {
  isOpen: boolean;
  onClose: () => void;
  /** Pre-populated fields (e.g. { name: searchTerm } or { phone: searchTerm }) */
  initialValues?: Record<string, any>;
  /** Context locked by the caller (e.g. { role: 'customer' } or { role: 'supplier' }) */
  lockedContext?: Record<string, any>;
  /** Toggle optional fields on/off while backend-mandatory fields remain enforced */
  fieldConfig?: TFieldConfig;
  /** Named preset for common screens (e.g. 'invoice-b2b' | 'pos-walkin' | 'fast-voucher') */
  preset?: string;
  /** Optional override URL for navigating to the full creation form */
  fullFormUrl?: string;
  /** Called with newly created record; parent auto-selects it & refreshes dropdown cache */
  onSuccess: (created: TEntity) => void;
}

export type QuickModalRenderer<TEntity = any, TFieldConfig = Record<string, boolean>> = React.ComponentType<
  QuickModalBaseProps<TEntity, TFieldConfig> & Record<string, any>
>;

const quickModalRegistry: Partial<Record<QuickModalEntityType, QuickModalRenderer<any, any>>> = {};

/**
 * Registers a domain module's configurable Quick Create Modal (e.g. 'organisation', 'contact', 'product', 'variant')
 * so core-ui components like FastVoucher and ProductSelect can render them without circular package imports.
 */
export function registerQuickModalRenderer<TEntity = any, TFieldConfig = Record<string, boolean>>(
  entityType: QuickModalEntityType,
  renderer: QuickModalRenderer<TEntity, TFieldConfig>
): void {
  quickModalRegistry[entityType] = renderer;
}

/**
 * Retrieves the registered Quick Create Modal component for the given entity type, if any.
 */
export function getQuickModalRenderer(entityType: QuickModalEntityType): QuickModalRenderer<any, any> | null {
  return quickModalRegistry[entityType] || null;
}

export interface QuickEntityModalHostProps extends QuickModalBaseProps<any, any> {
  entityType: QuickModalEntityType;
  modalKey?: string;
  extraProps?: Record<string, any>;
}

/**
 * Renders the registered Quick Create Modal for `entityType` when open, keyed cleanly to avoid stale state.
 */
export const QuickEntityModalHost: React.FC<QuickEntityModalHostProps> = ({
  entityType,
  modalKey,
  extraProps,
  ...baseProps
}) => {
  if (!baseProps.isOpen) return null;
  const Renderer = getQuickModalRenderer(entityType);
  if (!Renderer) return null;

  const resolvedKey =
    modalKey ||
    `${entityType}-${String(baseProps.initialValues?.id || baseProps.initialValues?.product_id || baseProps.initialValues?.name || 'new')}`;

  return <Renderer key={resolvedKey} {...baseProps} {...(extraProps || {})} />;
};
