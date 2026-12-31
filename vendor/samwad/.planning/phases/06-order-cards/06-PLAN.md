---
phase: 6
title: Operational Order Cards & Mobile Warehouse Picking/Packing
wave: 1
requirements:
  - OPS-01
  - OPS-02
  - OPS-03
  - OPS-04
  - OPS-05
  - OPS-06
---

# Phase 6 Plan: Operational Order Cards & Mobile Warehouse Picking/Packing

## Objective
Embed interactive order cards inside order chat threads, with clean desktop and mobile separation (`WhatsAppOrderCard.mobile.tsx` and `WhatsAppOrderCard.desktop.tsx`). On mobile, items stack with Product Name on top, 2 columns below for Ordered Qty vs Packed Qty with tap-to-increment steppers, live packing progress bar, and zero rates/prices.

## Proposed Changes

### 1. `@geeksman/comments` (Common Reusable Components)
- Create `packages/comments/src/components/whatsapp/WhatsAppOrderCard.types.ts`:
  - `OrderLineItem`: `id`, `productName`, `sku`, `orderedQty`, `packedQty`, `uom`.
  - `WhatsAppOrderCardProps`: `orderId`, `customerName`, `status`, `items`, `onUpdatePackedQty`, `onMarkPacked`, `onAttachPhoto`.
- Create `packages/comments/src/components/whatsapp/WhatsAppOrderCard.mobile.tsx`:
  - Stacked 2-column mobile card:
    - Top line: Prominent `productName` with SKU badge.
    - 2-column attribute row:
      - Col 1: Ordered Qty (Blue background `#EFF6FF`, border `#BFDBFE`, text `#1D4ED8`).
      - Col 2: Packed Qty (Emerald Green background `#ECFDF5`, border `#A7F3D0`, live stepper `[-] [N] [+]` and checkmark when complete).
    - Rate/Amount stripped out.
  - Overall progress bar: `X of Y items packed` with progress fill.
  - Quick action buttons: "Mark Packed" & "Attach Carton Photo".
- Create `packages/comments/src/components/whatsapp/WhatsAppOrderCard.desktop.tsx`:
  - Desktop presentation with responsive column grid and summary analytics.
- Create `packages/comments/src/components/whatsapp/WhatsAppOrderCard.tsx`:
  - Wrapper using `useMediaQuery('(min-width: 768px)')`.
- Export from `packages/comments/src/index.ts`.

### 2. Integration in `samwad-ui`
- In `ChatRoomPage.tsx`: When viewing an order channel (`id.startsWith('ord-')`), pass `<WhatsAppOrderCard />` as `customCardComponent` to `WhatsAppChatRoom`.
- Sync vendor to `samwad-ui`.
- Verify compilation with `npm run build`.
