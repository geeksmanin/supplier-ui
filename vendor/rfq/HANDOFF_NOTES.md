# Supplier Product Form Refactor — Handoff Notes
_Last updated: 2026-08-04_

---

## Build Status

The entire `erp-ui` monorepo builds successfully with zero TypeScript errors.

```
2393 modules transformed.
built in 2.95s
```

---

## What Was Done

### 1. Catalogue UI — Product Form Split (catalogue-ui)

Split the monolithic `ProductFormPage.tsx` into three files:

| File | Purpose |
|------|---------| 
| `packages/catalogue/src/components/ProductList/ProductFormPage.tsx` | Wrapper — detects screen width via `useMediaQuery`, delegates to desktop or mobile view. Exports shared `ProductFormPageProps` interface. |
| `packages/catalogue/src/components/ProductList/ProductFormPage.desktop.tsx` | Desktop layout — 2-column grid, sticky top action bar with breadcrumbs, 480px max input width. |
| `packages/catalogue/src/components/ProductList/ProductFormPage.mobile.tsx` | Mobile layout — single-column stack, sticky bottom action bar. |

**Key rule:** `ProductFormPageProps` is defined and exported from `ProductFormPage.tsx` and imported by both `.desktop.tsx` and `.mobile.tsx` — keeping props common.

---

### 2. RFQ UI — Supplier Product Form Refactor (rfq-ui)

#### Routing Changes — `src/register.ts`

Added two new dedicated full-width routes:
```ts
{ path: '/purchase/supplier-products/new', component: SupplierProductForm }
{ path: '/purchase/supplier-products/:id/edit', component: SupplierProductForm }
```

#### List Changes — `src/components/SupplierProductList.tsx`

- Removed the old inline sidebar drawer form (entire sidebar/backdrop JSX deleted).
- `openCreate` now navigates to `/purchase/supplier-products/new?...` (URL params preserved).
- `openEdit(product)` now navigates to `/purchase/supplier-products/${product.id}/edit?...`.
- Added **Import** button that opens `<ImportWizard>` with `entityType="rfq"`.
- Added `isImportOpen` state variable.
- Action buttons area now shows: `[Import] [+ Create Supplier Product]`
- Dead code cleaned up: removed stale `Packing`, `Variant`, `EMPTY_VARIANT`, `EMPTY_FORM`, `FieldLabel`, `inputStyle`, `backdropStyle`, `sidebarStyle`.

#### New Form Wrapper — `src/components/SupplierProductForm.tsx`

This is the **parent state-owner** component. It:
- Reads `:id` param from URL to distinguish create vs edit.
- Fetches `/contacts/suppliers` for supplier dropdown options.
- Fetches `/catalogue/brands`, `/catalogue/categories`, `/catalogue/attributes` for master taxonomy dropdowns.
- On edit mode, fetches `/rfq/vendor-products/:id` to pre-fill fields.
- Manages all form state: `name`, `description`, `brandName`, `category`, `isActive`, `selectedVendor`, `variants`.
- Manages attribute variant combination generator logic.
- Manages inline "Add Custom Attribute" flow (calls `POST /catalogue/attributes`).
- Implements browser `beforeunload` dirty-state protection.
- **[NEW] IndexedDB draft auto-save** via `useFormDraft` (create mode only, debounced 500ms).
- **[NEW] Clear Form** with `ConfirmModal` confirmation → wipes state + clears IndexedDB draft.
- **[NEW] Row flash highlight** on success — extracts `savedId` from response and appends `highlightedId` to return URL.
- On save: calls `POST /rfq/vendor-products` (create) or `PUT /rfq/vendor-products/:id` (update).
- On success: navigates back to `/purchase/supplier-products` preserving list URL params + `highlightedId`.
- Delegates render to `<SupplierProductFormDesktop>` or `<SupplierProductFormMobile>` via `useMediaQuery`.
- Renders `<ConfirmModal>` for Clear Form confirmation at root level.

Exported interface **`SupplierProductFormProps`** is shared across desktop and mobile views, including all draft props.

#### Desktop View — `src/components/SupplierProductForm.desktop.tsx`

Layout:
- Sticky top header: breadcrumbs + `[Cancel] [Clear Form] [Save Product]` buttons.
  - "Clear Form" is a ghost/red button, only visible in create mode.
- Scrollable content area with card sections.
- **DraftBanner** rendered at the top of the scrollable area (create mode, when draft detected).
- **Card 1 — Supplier & Product Details**: 2-column grid.
- **Attribute Variant Generator Card** (visible when Multiple Variants ON).
- **Card 2 — Product SKUs & Pricing**: variant rows.

#### Mobile View — `src/components/SupplierProductForm.mobile.tsx`

- Single-column layout.
- **DraftBanner** at top of scrollable content.
- Fixed sticky bottom bar: `[Clear] [Cancel] [Save Product]`
  - "Clear" is a plain red text link, only in create mode.

---

### 3. Core UI — Common Draft Infrastructure (core-ui)

All draft logic lives in `core-ui` and is **reusable across all forms**.

#### `src/utils/draftStore.ts` (existing, unchanged)
- `saveFormDraft<T>(key, data)` — writes to IndexedDB `GeeksmanErpFormDrafts/drafts`.
- `getFormDraft<T>(key)` — reads from IndexedDB.
- `clearFormDraft(key)` — deletes entry from IndexedDB.

#### `src/hooks/useFormDraft.ts` (upgraded)
```ts
useFormDraft<T>({
  formKey: string;
  formData: T;       // snapshot; auto-saved with 500ms debounce
  isEdit: boolean;   // disables everything in edit mode
  enabled?: boolean;
  onRestore: (data: T) => void;
  onClear?: () => void;
})
```
Returns:
| Field | Type | Description |
|-------|------|-------------|
| `hasDraft` | `boolean` | True when stored draft detected |
| `draftTime` | `string \| null` | Time draft was last saved |
| `handleRestoreDraft` | `() => void` | Restore draft + hide banner |
| `handleDismissDraft` | `() => void` | Hide banner, keep draft in DB |
| `handleClearDraft` | `() => Promise<void>` | Wipe from IndexedDB |
| `draftRestored` | `boolean` | **@deprecated** alias for `hasDraft` |
| `discardDraft` | `fn` | **@deprecated** alias for `handleClearDraft` |
| `clearSavedDraft` | `fn` | **@deprecated** alias for `handleClearDraft` |

#### `src/components/DraftBanner.tsx` (new)
```tsx
<DraftBanner
  draftTime={string | null}
  onRestore={() => void}   // optional — if omitted, no Restore button shown
  onDiscard={() => void}   // required
/>
```
Amber/yellow banner with slide-in animation. Shows "📋 Unsaved draft detected (last saved at HH:MM:SS). Restore it?" with Dismiss and Restore Draft buttons.

---

## Design Decisions

| Decision | Rationale |
|----------|-----------|
| Draft only in **create mode** | In edit mode the server is truth; auto-saving causes confusion. |
| `DraftBanner.onRestore` optional | Backward compat with contacts-ui which uses old banner without restore flow. |
| Legacy aliases in `UseFormDraftReturn` | `draftRestored`, `discardDraft`, `clearSavedDraft` kept to avoid breaking contacts-ui, org form pages. |
| `ConfirmModal` for Clear Form | Prevents accidental wipes — uses `variant="danger"`. |
| Draft NOT cleared on Cancel | User leaving and returning should still find their draft. |
| `highlightedId` appended on save success | Row flash highlight in list view requires the newly saved record ID. |
| `DraftBanner` in separate `.tsx` | JSX cannot live inside a `.ts` file — TypeScript rejects it. |

---

## Files Changed

### `core-ui`
- `src/utils/draftStore.ts` — unchanged (already complete)
- `src/hooks/useFormDraft.ts` — UPGRADED (explicit restore flow, legacy aliases, DraftBanner re-export)
- `src/components/DraftBanner.tsx` — NEW (JSX DraftBanner extracted from hook file)
- `src/index.ts` — MODIFIED (added type exports for UseFormDraftReturn, DraftBannerProps, DraftBannerComponent alias)

### `rfq-ui`
- `src/register.ts` — MODIFIED (added new routes)
- `src/components/SupplierProductList.tsx` — MODIFIED (removed sidebar, added Import button, dead code cleaned)
- `src/components/SupplierProductForm.tsx` — REWRITTEN (state owner + draft wiring + ConfirmModal)
- `src/components/SupplierProductForm.desktop.tsx` — MODIFIED (Clear Form button, DraftBanner)
- `src/components/SupplierProductForm.mobile.tsx` — MODIFIED (Clear text link, DraftBanner)

### `catalogue-ui`
- `packages/catalogue/src/components/ProductList/ProductFormPage.tsx` — MODIFIED (wrapper + exports `ProductFormPageProps`)
- `packages/catalogue/src/components/ProductList/ProductFormPage.desktop.tsx` — NEW
- `packages/catalogue/src/components/ProductList/ProductFormPage.mobile.tsx` — NEW

---

## How to Use Draft in Other Forms

Any form in any module can now plug in draft auto-save with ~10 lines:

```tsx
import { useFormDraft, DraftBanner } from '@geeksman/core-ui';

// Inside your component:
const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
  formKey: 'my-form-create',   // unique key per form
  formData: formSnapshot,      // your current form state object
  isEdit,
  onRestore: (data) => {
    setName(data.name);
    // ...restore all fields
  },
});

// In JSX (create mode only):
{hasDraft && !isEdit && (
  <DraftBanner
    draftTime={draftTime}
    onRestore={handleRestoreDraft}
    onDiscard={handleDismissDraft}
  />
)}

// On save success:
await handleClearDraft();

// For Clear Form button — show ConfirmModal then:
await handleClearDraft();
resetFormToDefaults();
```

---

## Backend API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `GET /contacts/suppliers?limit=100` | Supplier dropdown |
| `GET /catalogue/brands?limit=100` | Brand master list |
| `GET /catalogue/categories?limit=100` | Category master list |
| `GET /catalogue/attributes?limit=100` | Attribute master list |
| `POST /catalogue/attributes` | Create custom attribute inline |
| `GET /catalogue/attributes/:id` | Fetch newly created attribute with values |
| `GET /rfq/vendor-products/:id` | Load product for editing |
| `POST /rfq/vendor-products` | Create new vendor product |
| `PUT /rfq/vendor-products/:id` | Update existing vendor product |
