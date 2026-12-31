---
phase: 13
title: Conversational Stock Assistant, Prompt Chips & Real Ledger Message Linkage
wave: 3
requirements:
  - CHAT-01
  - CHAT-02
  - CHAT-03
  - ACTION-01
  - META-01
  - META-02
  - META-03
---

# Phase 13 Plan: Conversational Stock Assistant, Prompt Chips & Real Ledger Message Linkage

## Objective
Implement the Chat tab conversational assistant inside Agent Stock in `samwad-ui` supporting natural language queries (item names/SKUs), quick-action suggestion chips (`Check item stock`, `Show low stock`, `Expiring batches`, `Consolidated summary`), rich WhatsApp message cards, 1-tap "Share Stock Card to Chat" into any Samwad chat or order thread, and unique header tools (Warehouse switcher, Stock filter toggles, Quick Voucher modal trigger). Link real Stock In / Stock Out vouchers to chat messages via `StockVoucherMessageMetadata` with proof photos.

## Proposed Changes

### 1. `StockChatTabContent` & Quick-Action Chips
- Create `src/agents/stock/StockChatTabContent.tsx`:
  - Horizontal scrolling bar of suggestion prompt chips (`Check item stock`, `Show low stock`, `Expiring batches`, `Consolidated summary`).
  - Query parser for natural language inputs (e.g. "stock paracetamol", "check stock of 500mg").
  - Response cards rendered in chat stream with live stock snapshots.

### 2. Real Ledger Operations & Photo Attachments (`StockActionDrawer`)
- Create `src/agents/stock/StockActionDrawer.tsx`:
  - WhatsApp bottom sheet for Stock In / Stock Out.
  - Inputs: Item, Batch, Warehouse, Quantity, Narration.
  - "📷 Attach Photos": Camera and gallery upload for carton labels and physical goods proof.
  - Submission executes `POST /inventory/vouchers`, posts voucher, and attaches photo URLs to Samwad chat message `metadata`.

### 3. `WhatsAppStockVoucherCard` & Lightbox
- Create `src/components/WhatsAppStockVoucherCard.tsx`:
  - Color-coded header: 🟢 Stock In / 🔴 Stock Out.
  - Item details, SKU, batch code, quantity change (`100 ➔ 150`), and narration.
  - Photo thumbnails: Tapping opens WhatsApp Image Lightbox with zoom/pan.
  - One-tap `[ 📄 View in Ledger ]`: Switches to Tab 2 and highlights voucher row.
  - One-tap `[ ↗️ Share to Team Chat ]`: Forwards voucher card to another thread.

### 4. Bi-directional Linkage in Ledger Drilldown
- In `ItemLedgerDrilldown`:
  - Check matching voucher numbers in Agent Stock message metadata.
  - If photos exist: Render 📷 **Photos indicator pill** opening Lightbox.
  - If chat discussion exists: Render 💬 **Jump to Chat icon**.

## Verification Criteria
1. Tapping quick prompt chips executes query and returns formatted stock card.
2. Posting Stock In/Out posts real ledger voucher and emits `WhatsAppStockVoucherCard` into message stream.
3. Attached photos render as zoomable thumbnails via Lightbox.
4. Tapping `[ View in Ledger ]` jumps to Tab 2 and highlights the transaction row.
5. Ledger rows with photos display 📷 badge opening Lightbox.
