# Roadmap: संवाद (Samwad)

## Milestone 1: Foundation & WhatsApp Shell (Completed)
- [x] **Phase 1: Project Scaffolding & WhatsApp Design System** - Vite, TS, Capacitor, vendor-sync, theme tokens.
- [x] **Phase 2: Staff Authentication & Session Engine** - Login with `/users/login`, customer rejection guard, localStorage persistence.
- [x] **Phase 3: WhatsApp Home Feed & Filter Architecture** - Top app bar, `All`/`Unread`/`Orders`/`Groups` filter pills, chat feed items, 4-tab bottom nav.
- [x] **FCM Linkage**: `google-services.json` integrated for package `com.geeksmanos.samvad`.

---

## Milestone 2: Complete WhatsApp Operations Suite

### Phase 4: WhatsApp Chat Room & Interactive Message Stream
**Goal**: Deliver an authentic WhatsApp chat interface with doodle wallpaper, bubble tails, read receipts, emoji reactions, and reply banners.
- **Requirements**: `CHAT-01`, `CHAT-02`, `CHAT-03`, `CHAT-04`, `CHAT-05`, `CHAT-06`, `CHAT-07`
- **Deliverables**:
  - `ChatRoom.tsx`: Full-screen chat room with header (avatar, title, subtitle, call buttons, 3-dot menu).
  - WhatsApp beige doodle wallpaper container (`#EFEAE2`).
  - Left/right message bubbles with authentic SVG tails and timestamp.
  - Delivery ticks: Clock 🕒, Single tick ✓, Double grey tick ✓✓, Double blue tick ✓✓ (`#53BDEB`).
  - Centered date separator pills ("TODAY", "YESTERDAY").
  - Message action bar: Reactions popover (👍 ❤️ 😂 😮 😢 🙏), reply quote banner, and delete options.
- **Success Criteria**:
  1. Opening any conversation renders authentic WhatsApp wallpaper and bubbled messages.
  2. Tapping or hovering a message reveals reaction emojis and reply preview bar.
  3. Delivery checkmarks reflect status visually matching WhatsApp down to the pixel.

### Phase 5: Media, Voice Notes & 4-Column Clip Attachment Drawer
**Goal**: Deliver media capture, audio recording, and attachment menus matching WhatsApp mobile.
- **Requirements**: `MEDIA-01`, `MEDIA-02`, `MEDIA-03`, `MEDIA-04`, `MEDIA-05`
- **Deliverables**:
  - 4-column clip popover menu (Document, Camera, Gallery, Audio, Order Table, Voice Note, Location).
  - Voice Note recorder with mic hold, recording timer, and slide-to-cancel interaction.
  - Inline audio waveform player with scrubber and playback speed multiplier (`1x`, `1.5x`, `2x`).
  - Image lightbox with zoom and photo caption bar before sending.
- **Success Criteria**:
  1. Tapping the clip icon opens a 4-column color-coded icon grid.
  2. Recording a voice note displays live duration and can be cancelled with a slide gesture.
  3. Audio playback plays smoothly with interactive seekbar and speed controls.

### Phase 6: Operational Order Cards & Mobile Warehouse Picking/Packing
**Goal**: Embed interactive mobile order cards inside order chat threads, optimizing ground warehouse picking and packing.
- **Requirements**: `OPS-01`, `OPS-02`, `OPS-03`, `OPS-04`, `OPS-05`, `OPS-06`
- **Deliverables**:
  - Order channel thread route (`/orders/:orderId` and `/chat/:channelId`).
  - Stacked 2-column mobile order card:
    - Top line: Prominent `Product Name` (no rate or price columns).
    - Bottom row: `Ordered Qty` (Blue badge) vs `Packed Qty` (Emerald Green badge with `[-] [N] [+]` steppers and live checkmark).
  - Live order packing progress bar (e.g., `8/12 items packed • 66%`).
  - "Mark Order Packed" primary action button broadcasting status to the channel.
  - Camera shortcut to snap carton dispatch photos and attach them directly to the thread.
- **Success Criteria**:
  1. Zero rates or prices appear in warehouse order views.
  2. Warehouse staff can tap `[+]` or `[-]` to update packed quantities with instant visual checkmarks.
  3. Marking order packed updates the status badge and dispatches carton proof photos.

### Phase 7: Staff Directory, 1-on-1 Messaging & Custom Operational Groups
**Goal**: Allow staff to discover colleagues, start direct private chats, and create custom operational groups.
- **Requirements**: `TEAM-01`, `TEAM-02`, `TEAM-03`, `TEAM-04`
- **Deliverables**:
  - Staff Directory view in bottom navigation tab (`Directory`).
  - Employee list cards with branch badges, phone numbers, and online/last-seen indicators.
  - 1-on-1 private messaging channel creation.
  - Create Operational Group modal (group title, avatar icon, member selector chips).
  - Group Info screen (members, roles, shared media & files).
- **Success Criteria**:
  1. Staff can search the directory and start a 1-on-1 DM in one tap.
  2. Custom groups (e.g. *Night Shift Picking*) can be created with selected members and appear in the feed.

### Phase 8: Offline-First IndexedDB Store & Outbox Sync Queue
**Goal**: Enable complete offline usability so warehouse workers can read orders and compose messages in connectivity dead zones.
- **Requirements**: `OFFLINE-01`, `OFFLINE-02`, `OFFLINE-03`
- **Deliverables**:
  - IndexedDB storage engine for caching channels, messages, and order items.
  - Instant application cold boot from local IndexedDB cache without network delay.
  - Offline message Outbox queue: messages composed offline display a Clock 🕒 icon.
  - Reactive sync listener that drains the outbox queue when internet connectivity resumes.
- **Success Criteria**:
  1. App reloads instantly in offline mode with full message history visible.
  2. Offline messages show clock icon and send automatically when returning online.

### Phase 9: Settings, Staff Profile & WhatsApp Call UI
**Goal**: Provide profile customization, notification preferences, and a simulated WhatsApp calling interface.
- **Requirements**: `PROFILE-01`, `PROFILE-02`, `PROFILE-03`, `PROFILE-04`
- **Deliverables**:
  - Settings view with Staff Profile (name, phone, branch, status bio e.g. "Available at Dock 2").
  - Notification controls (sound, vibration, notification channel).
  - Calls tab in bottom navigation with call history logs (incoming, outgoing, missed with red arrow).
  - Full-screen WhatsApp audio/video calling overlay with timer, mute, speaker, and end-call buttons.
- **Success Criteria**:
  1. Staff can update their profile bio and branch details.
  2. Tapping call on any staff member opens the full-screen WhatsApp call interface.

### Phase 10: Production FCM Push Alerts & Standalone Android APK
**Goal**: Complete end-to-end FCM push notification reception and build standalone production Android APK.
- **Requirements**: `NATIVE-01`, `NATIVE-02`, `NATIVE-03`, `NATIVE-04`
- **Deliverables**:
  - Device token registration with backend `/notification/devices/register` under `com.geeksmanos.samvad`.
  - Push notification notification receiver with custom sounds (`geeksman_alerts`, `geeksman_chat`).
  - Push notification tap deep linking directly to target order or chat channel.
  - Standalone Android APK build script (`scripts/build-apk.sh`) utilizing Docker.
- **Success Criteria**:
  1. Push notification triggers high-priority heads-up banner on Android devices.
  2. Tapping the push notification opens the specific order chat immediately.
  3. `scripts/build-apk.sh` produces `samwad-release.apk` with zero errors.

---

## Milestone 2 Progress
| Phase | Title | Requirements | Status | Completed |
|---|---|---|---|---|
| **Phase 4** | WhatsApp Chat Room & Interactive Stream | `CHAT-01` to `CHAT-07` | Pending | - |
| **Phase 5** | Media, Voice Notes & Clip Drawer | `MEDIA-01` to `MEDIA-05` | Pending | - |
| **Phase 6** | Operational Order Cards & Picking/Packing | `OPS-01` to `OPS-06` | Pending | - |
| **Phase 7** | Staff Directory & Custom Groups | `TEAM-01` to `TEAM-04` | Pending | - |
| **Phase 8** | Offline-First IndexedDB & Outbox | `OFFLINE-01` to `OFFLINE-03` | Pending | - |
| **Phase 9** | Settings, Profile & Call Experience | `PROFILE-01` to `PROFILE-04` | Pending | - |
| **Phase 10** | Production FCM Alerts & Android APK | `NATIVE-01` to `NATIVE-04` | Pending | - |

---

## Milestone 3: Agent Stock — Meta-AI Style Stock & Ledger Hub (Phases 11–14)

### Phase 11: Samwad Agent Architecture, Registry & WhatsApp Two-Tab Room Container
**Goal**: Build the pluggable Agent framework within `samwad-ui` (`SamwadAgent` interface, registry, and `useSamwadAgents`), design the verified Blue Tick badge (`VerifiedBlueTick`) with Apple HIG translucent blue squircle avatar and stock glyph, pin Agent Stock in the conversation list, add the Meta AI style ring in the top search bar, and construct the universal WhatsApp Two-Tab Room container (`AgentRoomPage`, `AgentRoomMobile`, `AgentRoomDesktop`) with classic WhatsApp underline tabs (`[ CHAT ]` and `[ STOCK & LEDGER ]`).
- **Requirements**: `AGENT-01`, `AGENT-02`, `AGENT-03`, `AGENT-04`
- **Deliverables**:
  - `src/agents/types.ts`: `SamwadAgent`, `SamwadAgentTab`, `SamwadAgentAction`, `SamwadAgentQuickPrompt`.
  - `src/agents/registry.ts`: `registerSamwadAgent`, `getSamwadAgent`, `useSamwadAgents`.
  - `src/components/VerifiedBlueTick.tsx`: Reusable verified blue checkmark badge.
  - `src/pages/AgentRoomPage.tsx`, `AgentRoomMobile.tsx`, `AgentRoomDesktop.tsx`: Two-tab WhatsApp container with smooth swipe, underline tab indicator, and header actions menu.
  - Search bar integration: Iridescent Meta-AI ring + "Ask Stock Agent or Search..." placeholder.
  - Pinned conversation row at top of Home conversation feed.

---

### Phase 12: `inventory-ui` Stock & Ledger Tab Components & Drill-Down Views
**Goal**: Develop the WhatsApp-authentic domain stock and ledger components inside `inventory-ui` (`@geeksman/inventory`) without leaking Samwad UI dependencies: `StockTabContent` with live product stock badges (In Stock, Low Stock, Out of Stock), location filtering, and the WhatsApp slide-over drill-down view (`ItemLedgerDrilldown`) featuring item KPIs and segmented pills for `[All Ledger Entries]`, `[Batch Stock]`, and `[Batch Entries]`. Export components and agent config helper for Samwad.
- **Requirements**: `STOCK-01`, `STOCK-02`, `STOCK-03`, `STOCK-04`
- **Deliverables**:
  - `StockTabContent`: WhatsApp-styled searchable product catalog with live stock level badges.
  - `ItemLedgerDrilldown`: Full slide-over view with `< [Item Name]` header, Available/On-Hand KPIs, and segmented pills.
  - `[All Ledger Entries]`: Complete chronological ledger statement with IN/OUT directions, voucher refs, dates, and balance snapshots.
  - `[Batch Stock]`: Live batch-wise stock breakdown (Batch Code, Mfg Date, Expiry Date, Qty).
  - `[Batch Entries]`: Ledger entries filtered per batch.
  - Export `stockAgentConfig` bundle from `@geeksman/inventory`.

---

### Phase 13: Conversational Stock Assistant, Prompt Chips & Real Ledger Message Linkage
**Goal**: Implement the Chat tab conversational assistant inside Agent Stock in `samwad-ui` supporting natural language queries (item names/SKUs), quick-action suggestion chips (`Check item stock`, `Show low stock`, `Expiring batches`, `Consolidated summary`), rich WhatsApp message cards, 1-tap "Share Stock Card to Chat" into any Samwad chat or order thread, and unique header tools (Warehouse switcher, Stock filter toggles, Quick Voucher modal trigger). Link real Stock In / Stock Out vouchers to chat messages via `StockVoucherMessageMetadata` with proof photos.
- **Requirements**: `CHAT-01`, `CHAT-02`, `CHAT-03`, `ACTION-01`, `META-01`, `META-02`, `META-03`
- **Deliverables**:
  - `StockChatTabContent`: Chat stream with interactive quick-action chips.
  - `WhatsAppStockVoucherCard`: Rich message card rendering stock movement, carton photo thumbnails, and `[ View in Ledger ]` jump action.
  - Photo attachment & upload integration during stock movements.
  - In `ItemLedgerDrilldown`: 📷 Photo indicator pills and 💬 Chat jump icons on matching ledger rows.
  - "Share Stock Card to Chat" forward action to other team/order threads.
  - Header actions menu: Location switcher, stock filter toggles, quick adjustment voucher modal.

---

### Phase 14: Cross-Repo Vendor Synchronization, Verification & Quality Gate
**Goal**: Update `vendor-sync.cjs` in `samwad-ui` to sync `@geeksman/inventory` into `vendor/inventory`, verify clean TypeScript compilation (`tsc --noEmit`), verify Vite builds (`npm run build`), test responsive interactions across Desktop split view and Mobile touch views, and execute the mandatory Senior Code Review audit (AGENTS.md Rule 11) to achieve an `APPROVED` verdict.
- **Requirements**: `INTEG-01`, `INTEG-02`, `VERIF-01`
- **Deliverables**:
  - Updated `vendor-sync.cjs` in `samwad-ui` copying `@geeksman/inventory`.
  - Clean local build (`npm run build` with 0 TypeScript/bundler errors).
  - Full desktop & mobile UI audit.
  - Senior Code Review Report with `APPROVED` verdict.

---

## Milestone 3 Progress
| Phase | Title | Requirements | Status | Completed |
|---|---|---|---|---|
| **Phase 11** | Samwad Agent Architecture & Two-Tab WhatsApp Container | `AGENT-01` to `AGENT-04` | Ready | - |
| **Phase 12** | `inventory-ui` Stock & Ledger Tab Components & Drill-Down Views | `STOCK-01` to `STOCK-04` | Pending | - |
| **Phase 13** | Conversational Stock Assistant & Real Ledger Linkage | `CHAT-01` to `CHAT-03`, `ACTION-01`, `META-01` to `META-03` | Pending | - |
| **Phase 14** | Cross-Repo Vendor Sync, Verification & Quality Gate | `INTEG-01`, `INTEG-02`, `VERIF-01` | Pending | - |
