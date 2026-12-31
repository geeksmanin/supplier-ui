---
phase: 4
title: WhatsApp Chat Room & Interactive Message Stream
wave: 1
requirements:
  - CHAT-01
  - CHAT-02
  - CHAT-03
  - CHAT-04
  - CHAT-05
  - CHAT-06
  - CHAT-07
---

# Phase 4 Plan: WhatsApp Chat Room & Interactive Message Stream

## Objective
Build and integrate an authentic WhatsApp chat room experience with beige doodle wallpaper, left/right bubble tails, delivery status checkmarks (🕒, ✓, ✓✓, ✓✓ blue), date separator pills, emoji reactions, and reply banners. Components will be built in `@geeksman/comments` as reusable common modules, and integrated into `samwad-ui` routes (`/chat/:id`).

## Proposed Changes

### 1. `@geeksman/comments` (Reusable Common Components)
- Create `packages/comments/src/components/whatsapp/WhatsAppMessageBubble.tsx`:
  - Speech bubble tails (SVG polygon on incoming top-left and outgoing top-right).
  - Outgoing bubble: `#D9FDD3`, incoming bubble: `#FFFFFF`.
  - Timestamp and delivery ticks (Clock 🕒, single tick ✓, double grey ✓✓, double blue ✓✓ `#53BDEB`).
  - Reaction badge display at bottom-right of bubble.
- Create `packages/comments/src/components/whatsapp/WhatsAppDatePill.tsx`:
  - WhatsApp date badge ("TODAY", "YESTERDAY", "28 September 2026") centered.
- Create `packages/comments/src/components/whatsapp/WhatsAppReactionsPopover.tsx`:
  - Quick emoji reactions (👍, ❤️, 😂, 😮, 😢, 🙏) + add emoji button.
- Create `packages/comments/src/components/whatsapp/WhatsAppReplyBanner.tsx`:
  - Quote bar with left colored vertical border, original sender, text snippet, and dismiss button.
- Create `packages/comments/src/components/whatsapp/WhatsAppChatRoom.tsx`:
  - Header: Back button, circular avatar, contact/group name, active status/subtitle, voice call, video call, 3-dot overflow menu.
  - Wallpaper: Beige doodle background `#EFEAE2`.
  - Message stream with automatic scroll to bottom.
  - Bottom input bar: emoji button, attachment clip button, auto-expanding text input, camera shortcut, and mic/send button.
- Export all components in `packages/comments/src/index.ts`.

### 2. `samwad-ui` (App Integration)
- Add route `/chat/:id` and `/orders/:id` in `src/App.tsx`.
- Wire `Home.tsx` conversation clicks to navigate to `/chat/${channel.id}`.
- Run `npm run vendor` to sync changes from `comments-ui` into `samwad-ui/vendor/comments`.
- Verify compilation with `npm run build`.

## Verification Plan
1. Compile check: `npm run build` in `samwad-ui` with zero TypeScript errors.
2. Visual check: Navigate to `/` -> Click an order or direct chat -> Verify WhatsApp chat room renders with authentic wallpaper, header, bubbles with tails, checkmark ticks, and input bar.
3. Interactive check: Type a message, send, verify bubble appends with clock 🕒 and updates to checkmark ✓✓.
