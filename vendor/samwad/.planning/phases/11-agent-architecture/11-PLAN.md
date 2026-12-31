---
phase: 11
title: Samwad Agent Architecture, Registry & WhatsApp Two-Tab Room Container
wave: 1
requirements:
  - AGENT-01
  - AGENT-02
  - AGENT-03
  - AGENT-04
---

# Phase 11 Plan: Samwad Agent Architecture, Registry & WhatsApp Two-Tab Room Container

## Objective
Establish the pluggable Samwad Agent framework inside `samwad-ui`. Build the TypeScript agent definitions, registry, verified Blue Tick badge, Meta-AI search bar trigger, pinned conversation entry, and the universal two-tab WhatsApp room container (`[ CHAT ]` and `[ STOCK & LEDGER ]`) with responsive desktop and mobile split layouts.

## Proposed Changes

### 1. `src/agents/types.ts` & `src/agents/registry.ts`
- Create `src/agents/types.ts`:
  - `SamwadAgent`: Primary agent contract (`id`, `slug`, `name`, `subtitle`, `description`, `avatarIcon`, `avatarBg`, `isVerified`, `isPinned`, `tabs`, `headerActions`, `quickPrompts`, `customMessageCardRenderer`).
  - `SamwadAgentTab`: Tab definition (`id`, `label`, `component`, `badgeCount`).
  - `SamwadAgentAction`: Header action item (`id`, `label`, `icon`, `action`).
  - `SamwadAgentQuickPrompt`: Interactive prompt chip (`id`, `label`, `prompt`, `autoSend`).
  - `SamwadAgentContext`: Context passed into tabs and header actions (`agentId`, `tenantCode`, `businessCode`, `navigate`, `showToast`, `activeLocationId`).
- Create `src/agents/registry.ts`:
  - Module-level singleton agent map (`Map<string, SamwadAgent>`).
  - `registerSamwadAgent(agent: SamwadAgent)`: Registers or updates an agent.
  - `getSamwadAgent(idOrSlug: string)`: Resolves an agent by id or slug.
  - `getAllSamwadAgents()`: Returns all registered agents sorted by priority/pinned status.
  - `useSamwadAgents()`: React hook for reactive subscription to agent registry changes.

### 2. Verified Blue Tick & Apple HIG Visual Identity
- Create `src/components/VerifiedBlueTick.tsx`:
  - Pixel-perfect verified blue badge (`#007AFF` / `#1D9BF0`) with white checkmark.
  - Configurable `size` (default: 16px).
- Create `src/components/AgentAvatar.tsx`:
  - Minimalist Apple HIG translucent blue squircle background (`rgba(0, 122, 255, 0.12)`).
  - Clean stock cube / agent glyph.
  - Verified Blue Tick badge overlaid at the bottom-right corner.

### 3. Universal Two-Tab WhatsApp Room Container
- Create `src/pages/AgentRoomPage.tsx`:
  - Dispatches to `AgentRoomDesktop` or `AgentRoomMobile` based on `useMediaQuery('(min-width: 768px)')`.
  - Resolves agent from `getSamwadAgent(id)`. If not found, falls back gracefully.
- Create `src/pages/AgentRoomMobile.tsx`:
  - WhatsApp Header: Back button (`ArrowLeft`), `AgentAvatar`, Agent Title with `VerifiedBlueTick`, Subtitle ("Verified Assistant" / "online"), and 3-dot overflow menu executing `agent.headerActions`.
  - Classic WhatsApp Underline Tabs: Sticky sub-header with `[ CHAT ]` and second dynamic tab (e.g. `[ STOCK & LEDGER ]`), featuring animated emerald indicator line (`#00A884` / `#25D366`).
  - Smooth tab swipe / switch between Chat and Domain Tab views.
- Create `src/pages/AgentRoomDesktop.tsx`:
  - WhatsApp Web split-screen support: left conversation list + right agent two-tab room with underline switcher.

### 4. Feed & Search Bar Integration
- Update `src/pages/Home.mobile.tsx` & `src/pages/Home.desktop.tsx`:
  - Top Search Bar: Render iridescent Meta-AI gradient ring icon. Placeholder updated to `"Ask Stock Agent or Search..."`. Clicking the ring opens Agent Stock.
  - Conversation List: Pin Agent Stock at the top of the chat list with `VerifiedBlueTick` badge and latest snippet.

### 5. Routing & Module Registration
- Update `src/register.ts` and `src/App.tsx`:
  - Register `/samwad/agent/:agentId` and `/chat/agent-:agentId`.
  - Ensure deep linking and command palette search work seamlessly.

## Verification Criteria
1. `VerifiedBlueTick` renders crisply next to Agent Stock title and avatar across chat list, search bar, and room header.
2. Tapping Agent Stock opens `AgentRoomMobile` / `AgentRoomDesktop` showing classic WhatsApp underline tabs (`[ CHAT ]` and `[ STOCK & LEDGER ]`).
3. Switching tabs transitions cleanly between the conversation stream and the domain tab view.
4. Header 3-dot menu displays agent's custom `headerActions`.
5. TypeScript compilation (`tsc --noEmit`) passes with 0 errors.
