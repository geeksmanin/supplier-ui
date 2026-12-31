---
phase: 12
title: inventory-ui Stock & Ledger Tab Components & Drill-Down Views
wave: 2
requirements:
  - STOCK-01
  - STOCK-02
  - STOCK-03
  - STOCK-04
---

# Phase 12 Plan: `inventory-ui` Stock & Ledger Tab Components & Drill-Down Views

## Objective
Build the WhatsApp-authentic domain stock and ledger components inside `inventory-ui` (`@geeksman/inventory`) without leaking Samwad chat internals. Build `StockTabContent` with live product stock badges (In Stock, Low Stock, Out of Stock), location filtering, and the WhatsApp slide-over drill-down view (`ItemLedgerDrilldown`) featuring item KPIs and segmented pills for `[All Ledger Entries]`, `[Batch Stock]`, and `[Batch Entries]`. Export components and agent config helper for Samwad.

## Proposed Changes

### 1. `StockTabContent` in `inventory-ui`
- Create `inventory-ui/src/components/agent/StockTabContent.tsx`:
  - WhatsApp search bar: Filter catalog products by name, SKU, or barcode.
  - Location / Warehouse badge indicator showing active warehouse with quick change.
  - Product List Cards: Clean, stacked WhatsApp rows showing Product Name, Variant, SKU, and live stock badge (`In Stock` 🟢, `Low Stock` 🟡, `Out of Stock` 🔴).
  - Tapping a product opens `ItemLedgerDrilldown`.

### 2. WhatsApp Slide-Over `ItemLedgerDrilldown` View
- Create `inventory-ui/src/components/agent/ItemLedgerDrilldown.tsx`:
  - Header: Back button (`<`), Product Name, SKU, and close icon.
  - Summary KPI Header: Available, On-Hand, Damaged, and Reserved quantities.
  - Three Segmented WhatsApp Pills:
    1. `[All Ledger Entries]`: Complete chronological ledger statement with vouchers, dates, IN/OUT movement directions, and balances.
    2. `[Batch Stock]`: Live batch-wise stock breakdown (Batch Code, Mfg Date, Expiry Date, Available Qty).
    3. `[Batch Entries]`: Chronological ledger entries filtered to the selected batch.

### 3. Agent Export Bundle in `inventory-ui`
- Export `StockTabContent`, `ItemLedgerDrilldown`, and `stockAgentConfig` from `inventory-ui/src/index.ts`.
- Ensure zero hard dependencies on Samwad chat internals.

## Verification Criteria
1. Products list loads real variants and live stock levels from `/inventory/stocks`.
2. Tapping a product slides open `ItemLedgerDrilldown` with back navigation.
3. Segmented pills toggle smoothly between All Entries, Batch Stock, and Batch Entries.
4. Clean export from `@geeksman/inventory` for pluggable consumption.
