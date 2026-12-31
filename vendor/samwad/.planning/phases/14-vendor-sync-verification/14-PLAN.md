---
phase: 14
title: Cross-Repo Vendor Synchronization, Desktop/Mobile Verification & Quality Gate
wave: 4
requirements:
  - INTEG-01
  - INTEG-02
  - VERIF-01
---

# Phase 14 Plan: Cross-Repo Vendor Synchronization, Desktop/Mobile Verification & Quality Gate

## Objective
Update `vendor-sync.cjs` in `samwad-ui` to sync `@geeksman/inventory` into `vendor/inventory`, verify clean TypeScript compilation (`tsc --noEmit`), verify Vite builds (`npm run build`), test responsive interactions across Desktop split view and Mobile touch views, and execute the mandatory Senior Code Review audit (AGENTS.md Rule 11) to achieve an `APPROVED` verdict.

## Proposed Changes

### 1. Peer Vendor Synchronization
- Update `samwad-ui/scripts/vendor-sync.cjs` to include `inventory` source (`inventory-ui`) syncing into `vendor/inventory`.
- Update `package.json` in `samwad-ui` with `"@geeksman/inventory": "file:./vendor/inventory"`.
- Run `npm run vendor` and ensure all dependencies resolve without conflicts.

### 2. Build & Type Checking Verification
- Execute `npm run build` in `samwad-ui` ensuring 0 TypeScript errors and successful production artifact generation.
- Execute build in `inventory-ui` to verify clean exports.

### 3. Responsive Desktop & Mobile Touch Audit
- Verify desktop split view: left conversation list + right Agent Stock room.
- Verify mobile single-pane view: slide navigation, back button, full-width touch targets.
- Verify WhatsApp aesthetics: emerald header, beige wallpaper, font sizes, squircle curvature.

### 4. Senior Code Review Audit Gate (AGENTS.md Rule 11)
- Audit all files against the 6 review pillars.
- Issue Senior Code Review Report with `APPROVED` verdict.

## Verification Criteria
1. `npm run vendor` succeeds cleanly.
2. `npm run build` passes with 0 errors.
3. Mobile and Desktop views render authentically in browser.
4. Senior Code Review report issued with `APPROVED` verdict.
