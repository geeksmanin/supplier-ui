# संवाद (Samwad) — WhatsApp-First Staff Operations & Collaboration Hub

## What This Is
**संवाद (Samwad)** is an enterprise mobile operations and team collaboration progressive web app (PWA + Capacitor Android application) designed specifically to replace fragmented external WhatsApp groups for warehouse, picking/packing, dispatch, and ground operations staff.

It uses a "Trojan Horse" adoption strategy: it replicates the **exact 100% WhatsApp visual look-and-feel** that staff already use daily, while embedding operational order processing, warehouse item packing, dispatch photo verification, team chats, and specialized **operational agents** directly into conversation threads.

---

## Current Milestone: Milestone 3 — Agent Stock: Meta-AI Style Stock & Ledger Hub

**Goal**: Deliver a pluggable Samwad Agent architecture and implement **Agent Stock** with verified Blue Tick badge, dual-tab WhatsApp room (`[ CHAT ]` and `[ STOCK & LEDGER ]`), and stock/ledger presentation imported cleanly from `@geeksman/inventory`.

### Key Capabilities
1. **Pluggable Samwad Agent Framework**: Agent interface (`SamwadAgent`), registry (`registerSamwadAgent`), and universal two-tab container (`AgentRoomPage`) native to `samwad-ui`.
2. **Meta-AI Look & Feel**: Pinned official conversation with Blue Tick in chat feed, Meta-AI style ring in top search bar (`Ask Stock Agent or Search...`), and Apple HIG translucent blue squircle avatar with stock glyph.
3. **Domain Component Isolation**: Presentation components for products, stock ledgers, and batches reside exclusively in `inventory-ui` (`@geeksman/inventory`) and are imported into Samwad.
4. **Drill-Down Navigation**: Slide-over WhatsApp view with back navigation, showing item header KPIs and 3 segmented pills: `[All Ledger Entries]`, `[Batch Stock]`, and `[Batch Entries]`.
5. **Real Ledger Movement & Chat Linkage**: Stock In / Stock Out posts real double-entry stock ledger vouchers (`POST /inventory/vouchers`) and attaches captured carton photos directly into **Samwad chat message metadata** (`type: "stock_voucher"`).
6. **Chat Assistant & Share Tools**: Conversational stock queries, quick-action suggestion chips, formatted WhatsApp message cards, and 1-tap "Share Stock Card to Chat".

---

## Evolution
- **Milestone 1**: Scaffolding, WhatsApp Design System, Staff Auth, and Chat Feed Filters (Completed 2026-09-28).
- **Milestone 2**: WhatsApp Chat Room, Voice Notes, Order Cards, Staff Directory, IndexedDB Outbox, and FCM Android APK (Completed 2026-09-28).
- **Milestone 3**: Agent Stock — Meta-AI Style Stock & Ledger Hub (Active).
