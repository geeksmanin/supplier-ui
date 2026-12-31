# Requirements: Milestone 3 — Agent Stock: Meta-AI Style Stock & Ledger Hub

> Generated: 2026-10-22  
> Milestone: Milestone 3 — Agent Stock (Phases 11–14)  
> Status: Active

## Active Requirements

### AGENT — Pluggable Agent Architecture & WhatsApp Meta-AI Shell (`samwad-ui`)
- [ ] **AGENT-01**: Define strongly-typed `SamwadAgent` interface, registry (`registerSamwadAgent`, `getSamwadAgent`, `getAllSamwadAgents`), and reactive hook (`useSamwadAgents`) in `samwad-ui`.
- [ ] **AGENT-02**: Implement verified Blue Tick badge (`VerifiedBlueTick`) and Apple HIG translucent blue squircle avatar with stock glyph, rendered in chat lists, search results, and agent room header.
- [ ] **AGENT-03**: Render Agent Stock as a pinned official conversation at top of conversation feed and embed Meta AI style iridescent ring in top search bar (`Ask Stock Agent or Search...`).
- [ ] **AGENT-04**: Build universal WhatsApp Two-Tab Room Container (`AgentRoomPage`, `AgentRoomMobile`, `AgentRoomDesktop`) with classic WhatsApp underline tabs (`[ CHAT ]` and `[ STOCK & LEDGER ]`), maintaining seamless mobile back navigation and desktop split layout.

### STOCK — Stock & Ledger Domain Components (`inventory-ui`)
- [ ] **STOCK-01**: Build WhatsApp-authentic `StockTabContent` in `inventory-ui` displaying searchable product/variant list with live stock level badges (In Stock, Low Stock, Out of Stock) and warehouse filtering.
- [ ] **STOCK-02**: Implement WhatsApp slide-over drill-down view (`ItemLedgerDrilldown`) with back navigation, showing item header KPIs (Available, On-Hand, Damaged, Reserved).
- [ ] **STOCK-03**: Implement three segmented drill-down sub-views:
  - `[All Ledger Entries]`: Full chronological inventory transaction statement with voucher codes, dates, and IN/OUT directions.
  - `[Batch Stock]`: Live batch-wise stock breakdown (Batch Code, Mfg Date, Expiry Date, Available Qty).
  - `[Batch Entries]`: Ledger transactions filtered by selected batch.
- [ ] **STOCK-04**: Package and export domain stock components and configuration helper (`stockAgentConfig`) from `@geeksman/inventory` for pluggable consumption by Samwad.

### CHAT & ACTION — Intelligent Chat Assistant & Header Tools (`samwad-ui`)
- [ ] **CHAT-01**: Implement conversational Stock Assistant in the Chat tab handling item search queries and returning rich WhatsApp message cards.
- [ ] **CHAT-02**: Provide interactive quick-action suggestion chips (`Check item stock`, `Show low stock`, `Expiring batches`, `Consolidated summary`) for one-tap execution.
- [ ] **CHAT-03**: Implement "Share Stock Card to Chat" action allowing ground staff to share a live product stock snapshot directly into any Samwad chat or order thread.
- [ ] **ACTION-01**: Provide unique Agent Header Actions menu:
  - Warehouse / Location switcher (filter by specific branch/warehouse or consolidated view).
  - Stock Filter toggles (All, Low Stock / Reorder Level, Out of Stock, Expiring Batches).
  - Quick Stock Adjustment / Voucher modal trigger (`QuickStockVoucherModal`).

### LEDGER-CHAT — Real Ledger Operations & Message Metadata Linkage
- [ ] **META-01**: Create `StockVoucherMessageMetadata` schema to capture voucher reference (`voucher_number`, `voucher_id`, `action`, `quantity`, `balance_after`, `narration`, `photo_urls`) directly inside Samwad message metadata.
- [ ] **META-02**: Implement `WhatsAppStockVoucherCard` bubble inside `samwad-ui` rendering transaction status, photo thumbnails, and `[ View in Ledger ]` jump action.
- [ ] **META-03**: Link ledger rows in `ItemLedgerDrilldown` to show **📷 Photo indicator pills** (opening Lightbox) and **💬 Chat jump icons** when a matching voucher message exists.

### INTEG & VERIF — Monorepo Sync, Builds & Senior Code Review
- [ ] **INTEG-01**: Update `vendor-sync.cjs` in `samwad-ui` to sync `@geeksman/inventory` into `samwad-ui/vendor/inventory`, ensuring complete peer vendor parity.
- [ ] **INTEG-02**: Verify clean TypeScript compilation (`tsc --noEmit`), Vite build (`npm run build`), and mobile PWA responsiveness in `samwad-ui`.
- [ ] **VERIF-01**: Execute Senior Code Review audit gate (AGENTS.md Rule 11) and generate comprehensive report with `APPROVED` verdict.

---

## Traceability

| REQ-ID | Phase | Description |
|--------|-------|-------------|
| AGENT-01, AGENT-02, AGENT-03, AGENT-04 | Phase 11 | Samwad Agent Architecture, Registry & Two-Tab WhatsApp Container |
| STOCK-01, STOCK-02, STOCK-03, STOCK-04 | Phase 12 | `inventory-ui` Stock & Ledger Tab Components & Drill-Down Views |
| CHAT-01, CHAT-02, CHAT-03, ACTION-01 | Phase 13 | Conversational Intelligent Stock Assistant, Prompt Chips & Share-to-Chat |
| META-01, META-02, META-03 | Phase 13 | Real Ledger Operations, Photo Attachments & Message Metadata Linkage |
| INTEG-01, INTEG-02, VERIF-01 | Phase 14 | Cross-Repo Vendor Synchronization, Desktop/Mobile Verification & Quality Gate |
