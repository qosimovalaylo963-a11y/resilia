# RESILIA — Claude Pro / Claude Code Build Guide

This repository already contains **29 verified foundation, core, data, engine, store, and modal files** built strictly against `RESILIA_Build_Pack.md` Section 3 (Global Technical Contract).

## Non-Negotiable Rules (from Section 3)
1. **Single Source of Truth**: `RESILIA_Build_Pack.md` Section 3 is binding. Never rename or alter existing types in `src/types/game.ts`, constants in `src/config/constants.ts`, or event payloads in `src/core/eventBus.ts`.
2. **Strict TypeScript**: `strict: true`, zero `any`, zero `@ts-ignore`, zero unused locals/params, named exports ONLY under `src/` (only `vite.config.ts` uses `export default`).
3. **Purity Boundaries**: `src/engine/**`, `src/data/**`, `src/config/**`, `src/utils/**`, `src/types/**` must NEVER import React, Zustand, `eventBus`, `window`, `document`, or `localStorage`.
4. **Verify Every Phase**: Run `npm run typecheck` after each phase, `npm run verify` after Phase 2, and `npm run build` at the end.

## Already Completed & Contract-Verified (29 files)
- **Foundation (Phase 1 — 100% Complete)**:
  `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/favicon.svg`, `src/vite-env.d.ts`, `src/styles/tokens.css`, `src/styles/global.css`, `src/types/game.ts`, `src/config/constants.ts`, `src/utils/helpers.ts`, `src/core/eventBus.ts`, `src/core/saveSystem.ts`
- **Data & Engine (Partial Phase 2 — 9 files done)**:
  `src/data/materials.ts`, `src/data/disasters.ts`, `src/engine/structural.ts`, `src/engine/resources.ts`, `src/engine/population.ts`, `src/engine/environment.ts`, `src/engine/economy.ts`, `src/engine/cpi.ts`, `src/engine/disasters.ts`
- **Store, Charts & Modals (Partial Phase 3 — 7 files done)**:
  `src/store/slices/disasterSlice.ts`, `src/components/ui/MiniChart.tsx`, `src/components/game/DisasterEffects.tsx`, `src/components/modals/ScienceInspector.tsx`, `src/components/modals/DisasterWarningModal.tsx`, `src/components/modals/DisasterReportModal.tsx`, `src/components/modals/StatsDashboard.tsx`

## Remaining Build Order for Claude Pro
Follow `RESILIA_Build_Pack.md` Section 4 prompts in this exact order:

1. **Finish Phase 2A — Remaining Data & Campaign (`src/data/*`)**:
   `buildings.ts`, `scenarios.ts`, `intro.ts`, `mascotScript.ts`, `achievements.ts`, `knowledge.ts`, `campaign/stage01_outbreak.ts` .. `stage07_balancedCity.ts`, `campaign/index.ts`
2. **Finish Phase 2B — Remaining Engine + Verification (`src/engine/*`, `scripts/*`)**:
   `world.ts`, `placement.ts`, `networks.ts`, `simulation.ts`, `objectives.ts`, `advisor.ts`, `layers.ts`, `scripts/verifyCampaign.ts`
   → Run `npm install && npm run typecheck && npm run verify`
3. **Finish Phase 3A — Audio, Store Slices & Hooks**:
   `audio/audioManager.ts`, `store/slices/metaSlice.ts`, `citySlice.ts`, `sessionSlice.ts`, `mascotSlice.ts`, `store/useGameStore.ts`, `hooks/useGameLoop.ts`, `hooks/useGameEvent.ts`
   → Run `npm run typecheck`
4. **Finish Phase 3B — Isometric Render, UI Primitives, Mascot, HUD & Modals**:
   `render/iso.ts`, `terrainArt.tsx`, `buildingArt.tsx`, `components/ui/primitives.tsx`, `components/mascot/*`, `components/game/LayerOverlay.tsx`, `IsoMap.tsx`, `components/hud/*`, `components/modals/BuildingDesigner.tsx`, `SettingsModal.tsx`, `JournalModal.tsx`
   → Run `npm run typecheck`
5. **Finish Phase 4 — Screens & App Wiring**:
   `screens/*` (all 8 screens), `core/gameDirector.ts`, `App.tsx`, `main.tsx`
   → Run `npm run typecheck && npm run verify && npm run build`
