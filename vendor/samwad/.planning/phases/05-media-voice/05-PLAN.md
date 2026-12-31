---
phase: 5
title: Media, Voice Notes & 4-Column Clip Attachment Drawer
wave: 1
requirements:
  - MEDIA-01
  - MEDIA-02
  - MEDIA-03
  - MEDIA-04
  - MEDIA-05
---

# Phase 5 Plan: Media, Voice Notes & 4-Column Clip Attachment Drawer

## Objective
Deliver rich media capture, audio recording, and attachment menus matching WhatsApp mobile. Components will be built in `@geeksman/comments` as reusable common modules and wired into `WhatsAppChatRoom`.

## Proposed Changes

### 1. `@geeksman/comments` (Common Components)
- `WhatsAppAttachmentMenu.tsx`:
  - 4-column WhatsApp clip menu grid with vibrant circle icons and labels:
    - 📄 Document (`#5F66CD`)
    - 📷 Camera (`#D3396D`)
    - 🖼️ Gallery (`#AC44CF`)
    - 🎵 Audio (`#E25F38`)
    - 📋 Order Table (`#008069`)
    - 🎤 Quick Voice Note (`#088586`)
  - Smooth slide-up transition from above the input bar.
- `WhatsAppVoiceRecorder.tsx`:
  - Active audio recording state with pulsing red dot, timer (`00:03`), and `< Slide to cancel` lock.
  - Interactive audio message waveform player with play/pause button, progress scrubber, and speed cycle button (`1x`, `1.5x`, `2x`).
- `WhatsAppImageLightbox.tsx`:
  - Fullscreen photo viewer with pinch/tap zoom and caption input bar for sending images.
- Connect these components into `WhatsAppChatRoom.tsx`.
- Export from `packages/comments/src/index.ts`.

### 2. Integration & Verification
- Sync vendor to `samwad-ui`.
- Verify build with `npm run build`.
- Test voice recording and attachment popover in `ChatRoomPage.tsx`.
