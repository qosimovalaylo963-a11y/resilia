# RESILIA — Production Build Pack
**Hackathon architecture, global contract, and per-file AI build prompts**
Source: "THE AIM" project overview (Smart City Simulator / RESILIA / CitySprout specs, Uzbek technical spec, scientific formula pack).

---

## How to use this pack

1. Read Sections 1–3 once as a team. **Section 3 (Global Technical Contract) is binding**: every file must obey it exactly.
2. To generate a file, open a fresh AI coding chat and paste, in this order:
   - **(a)** the whole of Section 3 (the contract), then
   - **(b)** that file's *Build Prompt* block from Section 4.
   Every build prompt assumes the contract is pasted above it. Never paste a build prompt alone.
3. Build files in the order given in Section 5. Run that phase's sanity checks before moving on.
4. If an AI coder's output conflicts with the contract, the contract wins. Fix the file; never change the contract to fit one file.

File IDs (F01–F89) are used for cross-references throughout.

---

## 1. Tech Stack & High-Level Architecture

### 1.1 Stack decision

The overview proposes three different stacks (Unity/C#, Python/FastAPI/PostgreSQL, and React + TypeScript). For a hackathon, the most reliable is the browser stack named in both the Uzbek spec and the CitySprout spec. It needs no install, works on any laptop or tablet, has one language, and can be shared by URL.

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript 5 (strict) | One language for engine and UI; the compiler catches integration drift |
| UI | React 18 | Panels, HUD, menus, modals |
| Build | Vite 5 | Zero-config dev server and production build |
| State | Zustand 4 (slice pattern) | One central store with typed slices and no boilerplate |
| World rendering | SVG isometric 2.5D (hand-rolled, procedural art) | Per-tile hit-testing for free, no asset pipeline, crisp at any zoom |
| Charts | Hand-rolled SVG (`MiniChart`) | No chart dependency |
| Audio | Web Audio API synthesis + `speechSynthesis` TTS | No audio files to source or license |
| Persistence | `localStorage` | No backend needed |
| Engine verification | `tsx` script (`npm run verify`) | Headless proof that every campaign stage is solvable |

**Runtime dependencies:** `react`, `react-dom`, `zustand`. **Dev:** `typescript`, `vite`, `@vitejs/plugin-react`, `@types/react`, `@types/react-dom`, `@types/node`, `tsx`.

### 1.2 Scope decisions (what we build vs. defer)

The overview itself says not to build all 12 features for the hackathon. This pack builds the **complete gameplay loop**: story intro → nickname → menu → mandatory 7-stage campaign with the mascot → unlocked sandbox with a two-village trade-off, random and player-caused disasters.

**Built (fully playable):**
- Cinematic intro (scripted animated scenes with narration, letterbox and skip; the "Call of Duty-style" entrance), nickname entry, main menu with logo top-left and a campaign-first guide.
- **Pip**, the eco-bot mascot, drawn from the reference image (green helmet, leaf sprout, mini turbine, solar-panel wings, cyan eyes). The CitySprout section calls Pip a bird; the reference picture is a robot, so the robot wins. Pip handles tutorial, contextual reactions, "What should I do? / Why? / Explain building / Hint", 2 hints per stage, and optional text-to-speech.
- **Campaign (7 stages, mandatory):** 1 Outbreak (hospital range), 2 Lights Out (energy and renewables), 3 Thirsty Town (water balance and recycling), 4 Bridge the River (network connectivity), 5 Rising Waters (flood and levees), 6 Shaking Ground (materials and earthquake engineering), 7 The Balanced City (integrated CPI test).
- **Sandbox (unlocked after the campaign):** a choice between **Meadowbrook** (low environmental cost, low hazard, small budget) and **Stonecliff Coast** (big budget, but hard terrain, higher hazards, baseline pollution and fewer workers). Plus Creative or Survival, random disasters, **player-caused (induced) disasters** (smog, blackout, drought), Disaster Lab, Environment Lab, Time Machine snapshots and compare, and loans.
- 21 buildable building types plus the town hall, 6 materials, the **Building Designer** (material, floors, roof, windows, reinforcement, side-by-side comparison), and the **Scientific Inspector** with real formulas (W = mg, σ = F/A, factor of safety, E = P×H×η, P = ½ρAv³Cp, V = P×A×C, life-cycle cost).
- Simulation: road networks, priority power and water allocation, population, happiness index, coverage, pollution field, runoff, carbon, economy, deterioration, and the **City Performance Index** (20/20/15/15/15/15).
- Disaster lifecycle: warning → 4-option preparation decision → impact animation → scientific report → recovery → CPI before / after / recovered.
- 10 visualization layers, a rule-based AI City Advisor ("show me where"), knowledge journal, 17 achievements, settings and accessibility, autosave, undo.

**Deferred (listed as future, not built):** true 3D/Unity, LLM-backed advisor, research tree (unlocks come from campaign progression instead), real-world city maps, multiplayer and teacher mode, AI-generated infrastructure, the 120-stage CitySprout campaign, and day/night or seasonal cycles. The data model (command-style store actions, IDs on every entity, JSON-serializable state) keeps these possible later.

### 1.3 Data flow

```
 User input (pointer/keyboard on IsoMap, HUD buttons, modals)
        │  calls typed store actions only — components never mutate state
        ▼
 Zustand store (5 slices: meta, city, session, disaster, mascot)
        │  calls pure engine functions with the current CityState
        ▼
 Engine (pure TS, no React, no store): placement → networks → resources
   → population → environment → economy → CPI;  runTick() advances a day;
   disasters.ts computes hazard × vulnerability damage;  objectives.ts scores
        │  returns a NEW CityState / results (immutable updates)
        ▼
 Store sets state + emits typed events on eventBus
        │                                   │
        ▼                                   ▼
 React UI re-renders via selectors   gameDirector (glue): Pip reactions, sfx,
 (IsoMap SVG, HUD, modals)           achievements, tutorial advance, autosave
```

**Invariants:**
- The engine is deterministic and pure, given a seeded RNG.
- `city.stats` is always the result of `recomputeCity(city)` after every mutation.
- Only store actions emit events.
- Only `gameDirector` reacts to events with cross-cutting side effects.

---

## 2. Complete Directory & File Tree

```
resilia/
├── package.json                         F01
├── tsconfig.json                        F02
├── vite.config.ts                       F03
├── index.html                           F04
├── public/
│   └── favicon.svg                      F05
├── scripts/
│   └── verifyCampaign.ts                F89
└── src/
    ├── main.tsx                         F06
    ├── App.tsx                          F07
    ├── vite-env.d.ts                    F08
    ├── styles/
    │   ├── tokens.css                   F09
    │   └── global.css                   F10
    ├── types/
    │   └── game.ts                      F11
    ├── config/
    │   └── constants.ts                 F12
    ├── utils/
    │   └── helpers.ts                   F13
    ├── core/
    │   ├── eventBus.ts                  F14
    │   ├── saveSystem.ts                F15
    │   └── gameDirector.ts              F16
    ├── data/
    │   ├── buildings.ts                 F17
    │   ├── materials.ts                 F18
    │   ├── disasters.ts                 F19
    │   ├── scenarios.ts                 F20
    │   ├── intro.ts                     F21
    │   ├── mascotScript.ts              F22
    │   ├── achievements.ts              F23
    │   ├── knowledge.ts                 F24
    │   └── campaign/
    │       ├── index.ts                 F25
    │       ├── stage01_outbreak.ts      F26
    │       ├── stage02_lightsOut.ts     F27
    │       ├── stage03_thirstyTown.ts   F28
    │       ├── stage04_bridgeRiver.ts   F29
    │       ├── stage05_risingWaters.ts  F30
    │       ├── stage06_shakingGround.ts F31
    │       └── stage07_balancedCity.ts  F32
    ├── engine/
    │   ├── world.ts                     F33
    │   ├── placement.ts                 F34
    │   ├── structural.ts                F35
    │   ├── networks.ts                  F36
    │   ├── resources.ts                 F37
    │   ├── population.ts                F38
    │   ├── environment.ts               F39
    │   ├── economy.ts                   F40
    │   ├── cpi.ts                       F41
    │   ├── disasters.ts                 F42
    │   ├── simulation.ts                F43
    │   ├── objectives.ts                F44
    │   ├── advisor.ts                   F45
    │   └── layers.ts                    F46
    ├── store/
    │   ├── slices/
    │   │   ├── metaSlice.ts             F47
    │   │   ├── citySlice.ts             F48
    │   │   ├── sessionSlice.ts          F49
    │   │   ├── disasterSlice.ts         F50
    │   │   └── mascotSlice.ts           F51
    │   └── useGameStore.ts              F52
    ├── hooks/
    │   ├── useGameLoop.ts               F53
    │   └── useGameEvent.ts              F54
    ├── audio/
    │   └── audioManager.ts              F55
    ├── render/
    │   ├── iso.ts                       F56
    │   ├── terrainArt.tsx               F57
    │   └── buildingArt.tsx              F58
    ├── components/
    │   ├── ui/
    │   │   ├── primitives.tsx           F59
    │   │   └── MiniChart.tsx            F60
    │   ├── game/
    │   │   ├── IsoMap.tsx               F61
    │   │   ├── LayerOverlay.tsx         F62
    │   │   └── DisasterEffects.tsx      F63
    │   ├── mascot/
    │   │   ├── PipAvatar.tsx            F64
    │   │   ├── PipAssistant.tsx         F65
    │   │   └── TutorialOverlay.tsx      F66
    │   ├── hud/
    │   │   ├── TopBar.tsx               F67
    │   │   ├── BuildCatalogue.tsx       F68
    │   │   ├── InfoPanel.tsx            F69
    │   │   ├── BottomBar.tsx            F70
    │   │   ├── ObjectivePanel.tsx       F71
    │   │   ├── AdvisorPanel.tsx         F72
    │   │   └── SandboxLab.tsx           F73
    │   └── modals/
    │       ├── BuildingDesigner.tsx     F74
    │       ├── ScienceInspector.tsx     F75
    │       ├── DisasterWarningModal.tsx F76
    │       ├── DisasterReportModal.tsx  F77
    │       ├── StatsDashboard.tsx       F78
    │       ├── SettingsModal.tsx        F79
    │       └── JournalModal.tsx         F80
    └── screens/
        ├── IntroCinematic.tsx           F81
        ├── NicknameScreen.tsx           F82
        ├── MainMenu.tsx                 F83
        ├── CampaignMap.tsx              F84
        ├── StageBriefing.tsx            F85
        ├── GameScreen.tsx               F86
        ├── StageResult.tsx              F87
        └── SandboxSetup.tsx             F88
```

All art is procedural SVG and all audio is synthesized, so there is no `assets/` folder and nothing can go missing. `public/` contains only the favicon. Import alias: `@/` → `src/`.

---

## 3. Global Technical Contract (Single Source of Truth)

> **Paste this entire section above every build prompt.** Identifiers, keys, event names, numbers, and signatures here are final. Do not rename, re-type, or add parameters.

### 3.0 Project-wide coding rules (apply to every file)

- **R1 Completeness.** Write the entire file from line 1 to the last line. No `TODO`, `FIXME`, `...`, "rest omitted", stub bodies, placeholder strings like "lorem", or "implement later". Every exported symbol is fully implemented.
- **R2 Strict TypeScript.** `strict: true`. No `any` (use `unknown` and narrow). No `@ts-ignore`. No non-null `!` unless the value is provably present (comment why). No undeclared identifiers. No unused imports or variables.
- **R3 Imports.** Use the `@/` alias for everything under `src/` (for example `import { BUILDINGS } from '@/data/buildings'`). Only named exports, except React screen and component files, which use a named export **and** have no default export. Never import from a file that is not listed in the file's "Dependencies".
- **R4 Purity boundaries.**
  - `src/engine/**`, `src/data/**`, `src/config/**`, `src/utils/**` and `src/types/**` must not import React, the store, the event bus, `window`, `document` or `localStorage`.
  - Engine functions never mutate their inputs. They return new objects; use spread or `structuredClone`.
  - Only store actions call `eventBus.emit` (exception: the `ui:click` event from the `Button` primitive).
- **R5 Error handling.**
  - Engine functions never throw on bad input; they return safe defaults (0, empty arrays, `null`) and clamp numbers to the documented ranges.
  - User-facing failures return a result object with a friendly `message`. The store surfaces it via Pip or a toast; never `alert()`.
  - Save data is validated; corrupt data falls back to defaults with one `console.warn('[RESILIA] …')`. No other console output in production paths.
- **R6 Numbers.** Clamp every ratio to `[0,1]` and every score to its documented range. Guard every division (`denominator <= 0 → documented fallback`). Round money to integers with `Math.round`. Never store `Infinity` or `NaN` (creative mode uses `unlimitedMoney: true`).
- **R7 Styling.** Use only CSS variables from `tokens.css` and classes from `global.css` (prefix `rs-`), plus local `style={{…}}` objects for component-specific layout. No CSS frameworks, no CSS-in-JS libraries, no new global stylesheet files.
- **R8 Accessibility.**
  - Every interactive element is a `<button>`, `<input>` or has `role` and `tabIndex`.
  - Icon-only buttons have `aria-label`. Modals trap focus and close on `Esc`.
  - Respect `settings.reducedMotion`: no shake, particle or parallax animation when it is on.
- **R9 Performance.** Wrap tile and building SVG components in `React.memo`. Subscribe to the store with narrow selectors (`useGameStore(s => s.city?.money)`). Never subscribe to the whole store object.
- **R10 Text.** All player-facing copy is plain, friendly English for ages 11+. It explains the *why*, never shames, and labels simplified models as "educational approximation".

### 3.1 Naming conventions

- Files: React components `PascalCase.tsx`; modules `camelCase.ts`. Exported React components `PascalCase`; functions `camelCase`; constants `UPPER_SNAKE_CASE`; types and interfaces `PascalCase`.
- IDs: building and material IDs are `snake_case` string literals (below). Unique runtime IDs come from `makeId(prefix)` in F13 (`b_…` buildings, `d_…` disasters, `t_…` toasts, `m_…` mascot messages, `s_…` snapshots, `c_…` cities).
- Event names are `domain:verb` (see 3.7).
- CSS classes are `rs-<block>` and `rs-<block>--<modifier>`. Tutorial anchors use the `data-tutorial-id` values listed in 3.9.

### 3.2 Shared types — exact content of `src/types/game.ts` (F11)

```ts
// ===== src/types/game.ts — RESILIA shared contract. Do not edit without team agreement. =====

// ---------- Primitives ----------
export interface Coord { x: number; y: number }
export type TerrainType = 'grass' | 'forest' | 'water' | 'sand' | 'rock' | 'wetland';
export type Elevation = 0 | 1 | 2 | 3;
export type Rotation = 0 | 1 | 2 | 3;
export type SimSpeed = 0 | 1 | 2 | 3;

// ---------- World ----------
export interface Tile { x: number; y: number; terrain: TerrainType; elevation: Elevation; buildingUid: string | null }
/** tiles[y * width + x] */
export interface GridState { width: number; height: number; tiles: Tile[] }
export type MarkerKind = 'sick' | 'target' | 'danger' | 'suggest';
export interface TileMarker { x: number; y: number; kind: MarkerKind; label: string }
export interface MapSpec {
  width: number;
  height: number;
  /** One string per row, length === width, chars from TERRAIN_CHARS */
  terrain: string[];
  /** Optional rows of '0'..'3'; omitted means all 0 */
  elevation?: string[];
  /** Optional rows of LAYOUT_CHARS ('.' = empty); parsed into locked preplaced buildings */
  layout?: string[];
  /** Key `${x},${y}` → design override for the layout building at that tile */
  designs?: Record<string, Partial<BuildingDesign>>;
  markers?: TileMarker[];
}
export interface PreplacedBuilding { type: BuildingTypeId; x: number; y: number; design?: Partial<BuildingDesign>; locked: boolean }

// ---------- Buildings & materials ----------
export type BuildingCategory =
  | 'transport' | 'residential' | 'commercial' | 'industrial' | 'health' | 'education'
  | 'safety' | 'energy' | 'water' | 'environment' | 'waste' | 'resilience' | 'civic';
export type BuildingTypeId =
  | 'road' | 'bridge' | 'town_hall' | 'house' | 'apartment' | 'shop' | 'factory'
  | 'hospital' | 'school' | 'fire_station' | 'solar_farm' | 'wind_turbine' | 'gas_plant'
  | 'battery_storage' | 'water_tower' | 'water_treatment' | 'park' | 'tree_grove'
  | 'recycling_center' | 'levee' | 'emergency_shelter' | 'sensor_hub';
export type ServiceType = 'health' | 'education' | 'safety' | 'green' | 'waste' | 'flood' | 'warning';
export type EnergySource = 'solar' | 'wind' | 'gas' | 'battery';
export type MaterialId = 'timber' | 'bamboo' | 'concrete' | 'steel' | 'aluminum' | 'recycled_composite';
export type RoofType = 'standard' | 'solar' | 'green';
export type WindowType = 'standard' | 'efficient';
export interface BuildingDesign { material: MaterialId; floors: number; roof: RoofType; windows: WindowType; reinforced: boolean }

export interface BuildingDef {
  id: BuildingTypeId; name: string; category: BuildingCategory; icon: string;
  description: string; funFact: string;
  baseCost: number;            // credits at default design on flat grass
  upkeep: number;              // credits/day
  powerDemand: number;         // kW average at default floors
  powerCapacity: number;       // kW: solar = peak capacity, wind = rated cap, gas = constant output; 0 otherwise
  energySource: EnergySource | null;
  waterDemand: number;         // m³/day (residential: per-resident demand is computed instead; keep 0)
  waterSupply: number;         // m³/day
  waterStorage: number;        // m³ storage capacity
  recycleShare: number;        // 0..1 share of city water demand recycled (treatment only)
  housing: number;             // residents at default floors
  jobs: number;
  income: number;              // credits/day when operational
  pollution: number;           // pollution units (negative = cleans air)
  service: ServiceType | null;
  serviceRadius: number;       // tiles, Euclidean
  needsRoad: boolean; needsPower: boolean; needsWater: boolean;
  requiresAdjacentWater: boolean;
  isRoadLike: boolean;         // road & bridge: forms the road network
  allowedTerrain: TerrainType[];
  designable: boolean; defaultFloors: number; maxFloors: number;
  allowedMaterials: MaterialId[]; defaultMaterial: MaterialId;
  isEssential: boolean; buildable: boolean; removable: boolean;
  floorHeightPx: number; bodyColor: string; roofColor: string;
}

export interface MaterialDef {
  id: MaterialId; name: string; icon: string; description: string;
  // game-balance values (documented educational approximations)
  costFactor: number; strength: number; ductility: number; durability: number; carbonIndex: number;
  // reference physical values (used by the Scientific Inspector)
  densityKgM3: number; compressiveStrengthMPa: number; youngsModulusGPa: number;
  embodiedCarbonKgPerKg: number; structuralVolumeFactor: number;
  fireResistance: number; maintenanceFactor: number; recyclability: number; maxFloors: number; color: string;
}

export type BuildingStatus = 'active' | 'damaged' | 'destroyed';
export interface PlacedBuilding {
  uid: string; type: BuildingTypeId; x: number; y: number; rotation: Rotation;
  design: BuildingDesign;
  condition: number;           // 0..100
  status: BuildingStatus;      // destroyed ⇔ condition <= 0; damaged ⇔ 0 < condition < 60
  cost: number;                // total credits paid (incl. redesigns)
  builtDay: number; locked: boolean; playerBuilt: boolean;
}
export interface BuildingRuntime {
  uid: string; roadConnected: boolean; powered: boolean; watered: boolean; operational: boolean;
  efficiency: number;          // 0..1
  quakeResistance: number; floodResistance: number; fireResistance: number;
  floodplain: boolean; leveeProtected: boolean;
  powerDemandKw: number; powerSupplyKw: number; waterDemandM3: number; housing: number; pollution: number;
}

// ---------- Placement ----------
export type PlacementFailReason =
  | 'out_of_bounds' | 'occupied' | 'terrain' | 'needs_water_adjacent'
  | 'insufficient_funds' | 'not_available' | 'too_steep';
export interface PlacementPreview {
  quakeResistance: number; floodResistance: number; powerDemandKw: number; powerSupplyKw: number;
  housing: number; jobs: number; pollution: number; carbonTonnes: number; floodplain: boolean;
}
export interface PlacementResult {
  ok: boolean; reason: PlacementFailReason | null; message: string; cost: number;
  warnings: string[]; preview: PlacementPreview;
}

// ---------- Environment & stats ----------
export interface EnvironmentState { temperatureC: number; rainfallMm: number; sunHours: number; windSpeedMs: number }
export interface TemporaryEffect {
  id: string; source: DisasterType; daysLeft: number;
  temperatureDelta: number; rainfallMultiplier: number;
  powerSupplyMultiplier: number; waterSupplyMultiplier: number; happinessDelta: number;
}
export interface PowerStats {
  supplyKw: number; demandKw: number; renewableKw: number; satisfaction: number;
  renewableShare: number; surplusKw: number; batteryKwh: number; redundancyRatio: number;
}
export interface WaterStats {
  supplyM3: number; demandM3: number; recycledM3: number; harvestedM3: number;
  storageM3: number; storageCapacityM3: number; satisfaction: number; recycledShare: number;
}
export interface HappinessBreakdown {
  employment: number; health: number; safety: number; housing: number; green: number;
  pollutionPenalty: number; effects: number;
}
export interface PopulationStats {
  population: number; capacity: number; workforce: number; jobs: number; employmentRate: number;
  happiness: number; breakdown: HappinessBreakdown;
  healthCoverage: number; educationCoverage: number; safetyCoverage: number; greenAccess: number;
  shelterCapacity: number;
}
export interface EnvironmentStats {
  airQuality: number; pollutionTotal: number; greenSpacePct: number; runoffCoefficient: number;
  carbonTonnesPerDay: number; carbonPerCapitaKg: number; recyclingRate: number; heatIndexC: number;
}
export interface EconomyStats {
  taxIncome: number; businessIncome: number; revenue: number;
  upkeepCost: number; loanInterest: number; expenses: number; balance: number;
}
export type CPIClass = 'Excellent' | 'Very good' | 'Good' | 'Moderate' | 'Poor' | 'Critical';
export interface CPIBreakdown {
  environmental: number; resilience: number; economic: number; wellbeing: number;
  efficiency: number; preparedness: number; total: number; classification: CPIClass;
}
export interface CityStats {
  power: PowerStats; water: WaterStats; population: PopulationStats;
  environment: EnvironmentStats; economy: EconomyStats; cpi: CPIBreakdown;
  runtime: Record<string, BuildingRuntime>;
  pollutionField: number[];       // per tile, same indexing as grid.tiles, 0..∞ (layer normalizes)
  essentialTotal: number; essentialOperational: number;
}
export interface HistoryPoint {
  day: number; cpi: number; money: number; population: number;
  powerSat: number; waterSat: number; airQuality: number; happiness: number;
}
export interface ScenarioModifiers {
  taxMultiplier: number; terrainCostMultiplier: number; hazardFrequency: number;
  hazardWeights: Partial<Record<DisasterType, number>>;
  immigrationMultiplier: number; baselinePollution: number; windBonusMs: number;
}
export interface CityCounters {
  lowAirDays: number; lowPowerDays: number; dryDays: number; treesCleared: number;
  lastDisasterDay: number; disastersSurvived: number;
}
export interface CityState {
  id: string; name: string; grid: GridState; buildings: Record<string, PlacedBuilding>;
  money: number; unlimitedMoney: boolean; loan: number; day: number;
  population: number; waterStorage: number;
  environment: EnvironmentState; effects: TemporaryEffect[];
  modifiers: ScenarioModifiers; counters: CityCounters; markers: TileMarker[];
  availableBuildings: BuildingTypeId[]; availableMaterials: MaterialId[];
  stats: CityStats; history: HistoryPoint[]; disasterLog: DisasterReport[];
}
export interface CreateCityParams {
  id: string; name: string; grid: GridState; preplaced: PreplacedBuilding[];
  money: number; unlimitedMoney: boolean; environment: EnvironmentState; modifiers: ScenarioModifiers;
  availableBuildings: BuildingTypeId[]; availableMaterials: MaterialId[]; markers: TileMarker[];
}
export interface RecomputeOptions { instantPopulation?: boolean }
export type TickEventKind = 'bankrupt_warning' | 'power_shortage' | 'water_shortage' | 'population_milestone' | 'building_worn';
export interface TickEvent { kind: TickEventKind; message: string; value: number }

// ---------- Disasters ----------
export type DisasterType = 'earthquake' | 'flood' | 'wildfire' | 'heatwave' | 'drought' | 'blackout' | 'smog';
export type DisasterOrigin = 'scripted' | 'random' | 'induced' | 'lab';
export type DisasterPhase = 'warning' | 'impact' | 'report' | 'recovery';
export type PrepDecision = 'reinforce' | 'protect_services' | 'evacuate' | 'save_money';
export interface DisasterDef {
  id: DisasterType; name: string; icon: string; category: 'natural' | 'human';
  description: string; science: string; formula: string;
  defaultIntensity: number; durationDays: number; warningBaseDays: number;
  resistanceKey: 'quake' | 'flood' | 'fire' | null;
  effect: { temperatureDelta: number; rainfallMultiplier: number; powerSupplyMultiplier: number; waterSupplyMultiplier: number; happinessDelta: number };
  color: string;
}
export interface BuildingDamage {
  uid: string; type: BuildingTypeId; x: number; y: number;
  conditionBefore: number; conditionAfter: number; hazard: number; resistance: number; damage: number;
  outcome: 'unharmed' | 'damaged' | 'destroyed'; explanation: string;
}
export interface DisasterReport {
  id: string; type: DisasterType; origin: DisasterOrigin; intensity: number; day: number;
  decision: PrepDecision | null; cpiBefore: number; cpiAfter: number; cpiRecovered: number | null;
  damages: BuildingDamage[]; buildingsDamaged: number; buildingsDestroyed: number; damagePct: number;
  affectedResidents: number; financialLoss: number; essentialBefore: number; essentialAfter: number;
  serviceAvailabilityPct: number; estimatedRecoveryDays: number; recoveryEfficiencyPct: number;
  lessons: string[]; scienceNote: string;
}
export interface ActiveDisaster {
  id: string; type: DisasterType; origin: DisasterOrigin; intensity: number; phase: DisasterPhase;
  warningDaysLeft: number; decision: PrepDecision | null; decisionCost: number;
  epicenter: Coord; startedDay: number; cpiBefore: number; reason: string;
  report: DisasterReport | null; impactStartedAt: number;
}

// ---------- Campaign, objectives, mascot ----------
export type StageId =
  | 'stage01_outbreak' | 'stage02_lights_out' | 'stage03_thirsty_town' | 'stage04_bridge_river'
  | 'stage05_rising_waters' | 'stage06_shaking_ground' | 'stage07_balanced_city';
export type LayerId =
  | 'none' | 'power' | 'water' | 'pollution' | 'happiness' | 'health' | 'education'
  | 'safety' | 'flood_risk' | 'quake_risk';
export type ObjectiveSpec =
  | { kind: 'build'; building: BuildingTypeId; count: number }
  | { kind: 'coverage'; service: 'health' | 'education' | 'safety'; minPct: number }
  | { kind: 'power'; minSatisfaction: number }
  | { kind: 'renewable'; minShare: number }
  | { kind: 'water'; minSatisfaction: number; sustainDays: number }
  | { kind: 'recycledWater'; minShare: number }
  | { kind: 'connected' }
  | { kind: 'population'; min: number }
  | { kind: 'housing'; min: number }
  | { kind: 'happiness'; min: number }
  | { kind: 'budget'; minMoney: number }
  | { kind: 'cpi'; min: number }
  | { kind: 'airQuality'; min: number }
  | { kind: 'maxPlayerRoads'; max: number }
  | { kind: 'resistance'; building: BuildingTypeId; hazard: 'earthquake' | 'flood'; min: number }
  | { kind: 'floodProtected'; minPct: number }
  | { kind: 'maxCarbon'; maxTonnes: number }
  | { kind: 'usedLayer'; layer: LayerId }
  | { kind: 'surviveDisaster'; disaster: DisasterType; maxDestroyed: number };
export interface ObjectiveDef { id: string; label: string; optional: boolean; spec: ObjectiveSpec }
export interface ObjectiveStatus { id: string; label: string; optional: boolean; done: boolean; progress: number; detail: string }
export interface ObjectiveContext { city: CityState; counters: Record<string, number>; reports: DisasterReport[] }

export type MascotMood = 'idle' | 'happy' | 'thinking' | 'explaining' | 'concerned' | 'excited' | 'celebrating' | 'surprised';
export interface MascotLine { text: string; mood: MascotMood; highlight?: string | null }
export type TutorialTrigger =
  | { event: 'next' }
  | { event: 'catalogueSelect'; building?: BuildingTypeId }
  | { event: 'placed'; building?: BuildingTypeId }
  | { event: 'selected' }
  | { event: 'layer'; layer?: LayerId }
  | { event: 'checkTown' }
  | { event: 'speed' }
  | { event: 'designerConfirm' };
export interface TutorialStep { id: string; text: string; mood: MascotMood; highlight: string | null; advanceOn: TutorialTrigger }
export interface StageHint { text: string; tiles: Coord[] }
export interface ScriptedDisaster {
  type: DisasterType; intensity: number;
  trigger: 'onStart' | 'afterObjectives' | 'onDay';
  afterObjectives: string[]; day: number; warningDays: number; epicenter: Coord;
}
export interface StageDef {
  id: StageId; number: number; title: string; subtitle: string; topic: string; icon: string;
  story: string; problem: string;
  briefing: MascotLine[];
  map: MapSpec;
  startingMoney: number;
  availableBuildings: BuildingTypeId[];
  availableMaterials: MaterialId[];
  environment: EnvironmentState;
  timeMode: 'paused' | 'running';
  objectives: ObjectiveDef[];
  hints: [StageHint, StageHint];
  tutorial: TutorialStep[];
  scriptedDisaster: ScriptedDisaster | null;
  successLines: MascotLine[];
  lesson: { title: string; summary: string; formula: string | null; topics: KnowledgeTopicId[] };
  reward: { credits: number; unlocks: BuildingTypeId[]; achievement: AchievementId | null };
}
export type ScenarioId = 'meadowbrook' | 'stonecliff';
export interface TerrainProfile {
  river: boolean; coast: 'none' | 'east'; hilliness: number; forestDensity: number;
  rockiness: number; wetlandChance: number; lakeCount: number;
}
export interface ScenarioDef {
  id: ScenarioId; name: string; tagline: string; description: string; icon: string;
  width: number; height: number; seed: number; terrain: TerrainProfile;
  startingMoney: number; environment: EnvironmentState; modifiers: ScenarioModifiers;
  pros: string[]; cons: string[]; opportunityCost: string; hazards: DisasterType[];
}

// ---------- Profile, progress, knowledge, save ----------
export type AchievementId =
  | 'first_building' | 'first_road' | 'bridge_builder' | 'healthy_community' | 'energy_explorer'
  | 'water_expert' | 'connector' | 'flood_guardian' | 'quake_engineer' | 'master_planner'
  | 'three_stars' | 'sandbox_pioneer' | 'green_city' | 'disaster_survivor' | 'growing_city'
  | 'scientist' | 'zero_debt';
export interface AchievementDef { id: AchievementId; title: string; description: string; icon: string }
export type KnowledgeTopicId =
  | 'service_coverage' | 'energy_balance' | 'solar_power' | 'wind_power' | 'water_balance'
  | 'water_recycling' | 'road_networks' | 'bridges' | 'flood_runoff' | 'levees'
  | 'earthquake_resistance' | 'material_properties' | 'factor_of_safety' | 'carbon_footprint'
  | 'city_budget' | 'happiness_index' | 'cpi' | 'disaster_lifecycle' | 'urban_heat' | 'pollution';
export interface KnowledgeTopic {
  id: KnowledgeTopicId; title: string;
  category: 'Engineering' | 'Energy' | 'Water' | 'Environment' | 'Economics' | 'Society' | 'Disasters';
  icon: string; summary: string; formula: string | null;
  variables: { symbol: string; meaning: string; unit: string }[];
  example: string; realWorld: string; gameSimplification: string;
}
export interface PlayerProfile { nickname: string; createdAt: number; introSeen: boolean; tutorialDone: boolean }
export interface StageProgress { completed: boolean; stars: number; bestCpi: number; attempts: number }
export interface CampaignProgress {
  stages: Record<StageId, StageProgress>; campaignComplete: boolean;
  bonusCredits: number; unlockedBuildings: BuildingTypeId[];
}
export interface Settings {
  musicOn: boolean; musicVolume: number; sfxOn: boolean; sfxVolume: number;
  mascotVoice: boolean; mascotAnimations: boolean; reducedMotion: boolean;
  largeText: boolean; colorblindPatterns: boolean; showGrid: boolean; autosave: boolean;
}
export interface CitySnapshot { id: string; label: string; createdAt: number; city: CityState }
export type GameMode = 'campaign' | 'sandbox';
export type SandboxMode = 'creative' | 'survival';
export interface SandboxSave { scenarioId: ScenarioId; sandboxMode: SandboxMode; randomDisasters: boolean; city: CityState; savedAt: number }
export interface SaveData {
  version: 1; profile: PlayerProfile | null; settings: Settings; campaign: CampaignProgress;
  achievements: Partial<Record<AchievementId, number>>; journal: KnowledgeTopicId[];
  sandbox: SandboxSave | null; snapshots: CitySnapshot[]; inspectorOpens: number;
}

// ---------- UI & session ----------
export type ScreenId =
  | 'intro' | 'nickname' | 'mainMenu' | 'campaignMap' | 'stageBriefing' | 'game' | 'stageResult' | 'sandboxSetup';
export type ModalId = 'settings' | 'journal' | 'designer' | 'inspector' | 'stats';
export type ToolMode = 'select' | 'build' | 'bulldoze' | 'repair';
export type ToastTone = 'info' | 'success' | 'warning' | 'danger';
export interface Toast { id: string; text: string; tone: ToastTone; icon: string; createdAt: number }
export interface SessionState {
  mode: GameMode; stageId: StageId | null; scenarioId: ScenarioId | null;
  sandboxMode: SandboxMode | null; randomDisasters: boolean;
  objectives: ObjectiveStatus[]; counters: Record<string, number>;
  hintsUsed: number; revealedHints: number[]; stageComplete: boolean; stars: number; resultCpi: number;
  failedPlacements: number; disasterTestTriggered: boolean; scriptedFired: boolean;
  allMainDone: boolean; pendingStageId: StageId | null;
}
export interface MascotMessage { id: string; text: string; mood: MascotMood; priority: 'low' | 'normal' | 'high'; highlight: string | null }
export interface MascotState {
  queue: MascotMessage[]; current: MascotMessage | null; minimized: boolean; history: MascotMessage[];
  tutorialSteps: TutorialStep[]; tutorialIndex: number; tutorialActive: boolean;
}
export type PipQuestion = 'what_now' | 'why_important' | 'explain_building' | 'hint';
export type AdvisorSeverity = 'critical' | 'warning' | 'suggestion' | 'praise';
export interface AdvisorTip {
  id: string; severity: AdvisorSeverity; title: string; body: string; metric: string;
  suggestedBuilding: BuildingTypeId | null; suggestedTiles: Coord[];
}
export interface DesignerContext { mode: 'new' | 'redesign'; type: BuildingTypeId; uid: string | null }
export interface LayerData { values: number[]; max: number }
```

### 3.3 Shared constants — exact content of `src/config/constants.ts` (F12)

```ts
// ===== src/config/constants.ts =====
import type {
  BuildingCategory, BuildingTypeId, CPIClass, EnvironmentState, LayerId, ScenarioModifiers,
  Settings, StageId, TerrainType,
} from '@/types/game';

export const GAME_TITLE = 'RESILIA';
export const GAME_TAGLINE = 'Build intelligently. Live sustainably. Prepare for uncertainty.';
export const MASCOT_NAME = 'Pip';
export const SAVE_KEY = 'resilia.save.v1';
export const SAVE_VERSION = 1 as const;
export const DEFAULT_NICKNAME = 'user_0001';
export const NICKNAME_MIN = 3;
export const NICKNAME_MAX = 16;
export const NICKNAME_PATTERN = /^[A-Za-z0-9_ ]+$/;

export const TILE_W = 64;
export const TILE_H = 32;
export const ELEV_PX = 10;

export const TICK_MS: Record<1 | 2 | 3, number> = { 1: 2000, 2: 1000, 3: 500 };
export const MAX_UNDO = 30;
export const MAX_HISTORY = 365;
export const MAX_SNAPSHOTS = 3;
export const MAX_TOASTS = 4;
export const TOAST_MS = 4000;
export const HINTS_PER_STAGE = 2;
export const IMPACT_ANIMATION_MS = 2600;
export const AUTOSAVE_DEBOUNCE_MS = 800;
export const MASCOT_HISTORY = 20;

export const STAGE_ORDER: StageId[] = [
  'stage01_outbreak', 'stage02_lights_out', 'stage03_thirsty_town', 'stage04_bridge_river',
  'stage05_rising_waters', 'stage06_shaking_ground', 'stage07_balanced_city',
];

export const TERRAIN_CHARS: Record<string, TerrainType> = {
  '.': 'grass', T: 'forest', '~': 'water', s: 'sand', '^': 'rock', w: 'wetland',
};
export const LAYOUT_CHARS: Record<string, BuildingTypeId> = {
  '=': 'road', B: 'bridge', H: 'town_hall', h: 'house', A: 'apartment', C: 'shop', I: 'factory',
  P: 'hospital', S: 'school', F: 'fire_station', O: 'solar_farm', W: 'wind_turbine', G: 'gas_plant',
  Y: 'battery_storage', U: 'water_tower', X: 'water_treatment', K: 'park', t: 'tree_grove',
  R: 'recycling_center', L: 'levee', E: 'emergency_shelter', N: 'sensor_hub',
};

export const TERRAIN_COLORS: Record<TerrainType, { top: string; left: string; right: string; label: string }> = {
  grass:   { top: '#8fd16a', left: '#6fae4f', right: '#5e9a42', label: 'Grassland' },
  forest:  { top: '#5fae5a', left: '#4a8f46', right: '#3e7d3b', label: 'Forest' },
  water:   { top: '#5cc3f0', left: '#3fa3d3', right: '#3592c0', label: 'Water' },
  sand:    { top: '#f1d98b', left: '#d6bd6f', right: '#c4ab5e', label: 'Sandy soil' },
  rock:    { top: '#b9b3a8', left: '#9a948a', right: '#878177', label: 'Bedrock' },
  wetland: { top: '#7fbf9a', left: '#62a07e', right: '#558f6f', label: 'Wetland' },
};

export const CATEGORY_ORDER: BuildingCategory[] = [
  'transport', 'residential', 'commercial', 'industrial', 'health', 'education', 'safety',
  'energy', 'water', 'environment', 'waste', 'resilience', 'civic',
];
export const CATEGORY_META: Record<BuildingCategory, { label: string; icon: string; color: string }> = {
  transport:   { label: 'Transport',   icon: '🛣️', color: '#7d8597' },
  residential: { label: 'Housing',     icon: '🏠', color: '#f4a259' },
  commercial:  { label: 'Commerce',    icon: '🛍️', color: '#e76f51' },
  industrial:  { label: 'Industry',    icon: '🏭', color: '#8d6e63' },
  health:      { label: 'Health',      icon: '🏥', color: '#ef476f' },
  education:   { label: 'Education',   icon: '🏫', color: '#ffd166' },
  safety:      { label: 'Safety',      icon: '🚒', color: '#e63946' },
  energy:      { label: 'Energy',      icon: '⚡', color: '#f9c74f' },
  water:       { label: 'Water',       icon: '💧', color: '#4cc9f0' },
  environment: { label: 'Nature',      icon: '🌳', color: '#43aa8b' },
  waste:       { label: 'Waste',       icon: '♻️', color: '#90be6d' },
  resilience:  { label: 'Resilience',  icon: '🛡️', color: '#577590' },
  civic:       { label: 'Civic',       icon: '🏛️', color: '#9b5de5' },
};

export const BALANCE = {
  // economy
  TAX_PER_RESIDENT: 1.0, LOAN_STEP: 5000, MAX_LOAN: 20000, LOAN_DAILY_INTEREST: 0.015,
  REFUND_RATE: 0.5, BANKRUPT_LIMIT: -5000,
  // construction
  TERRAIN_COST: { grass: 0, forest: 0.2, sand: 0.1, rock: 0, wetland: 0.25, water: 0 } as Record<TerrainType, number>,
  ELEVATION_COST_STEP: 0.15,
  ROOF_COST: { standard: 0, solar: 0.12, green: 0.15 },
  WINDOW_COST: { standard: 0, efficient: 0.1 },
  REINFORCED_MULT: 1.25, REPAIR_FACTOR: 0.004, REBUILD_FACTOR: 0.6,
  // structural (educational model)
  GRAVITY: 9.81, FLOOR_AREA_M2: 100, STRUCT_VOLUME_PER_FLOOR_M3: 25, FINISH_MASS_PER_FLOOR_KG: 30000,
  LIVE_LOAD_KPA: 2.5, COLUMN_AREA_M2: 0.64,
  QUAKE: { strengthW: 0.5, ductilityW: 40, floorPenalty: 3, reinforcedBonus: 25 },
  SOIL_QUAKE: { rock: 10, grass: 0, forest: 0, sand: -10, wetland: -15, water: -20 } as Record<TerrainType, number>,
  FLOOD: { durabilityW: 0.7, base: 10, reinforcedBonus: 15, floodplainPenalty: 30, leveeBonus: 35, highGroundBonus: 10 },
  FIRE_STATION_BONUS: 25, DAMAGE_MULT: 1.2, DECAY_RATE: 0.05,
  // energy
  SOLAR_PERFORMANCE: 0.8, SOLAR_ROOF_KW: 10, AIR_DENSITY: 1.225, ROTOR_AREA_M2: 1257, POWER_COEFF: 0.4,
  WIND_ELEVATION_GAIN: 0.1, BATTERY_KWH: 2000,
  HOT_THRESHOLD_C: 24, COOLING_PER_C: 0.02, COLD_THRESHOLD_C: 10, HEATING_PER_C: 0.015,
  EFFICIENT_WINDOW_FACTOR: 0.8, GREEN_ROOF_POWER_FACTOR: 0.95, GAS_EMISSION_KG_PER_KWH: 0.45,
  // water
  WATER_PER_RESIDENT_M3: 0.15, HEAT_WATER_ALPHA: 0.02, HEAT_WATER_BASE_C: 25, ADJACENT_WATER_BONUS: 0.5,
  DROUGHT_RAIN_MM: 2, DROUGHT_SUPPLY_FACTOR: 0.7, ROOF_AREA_M2: 100, HARVEST_EFFICIENCY: 0.8,
  // population
  GROWTH_RATE: 0.08, EMIGRATION_RATE: 0.02, UNHAPPY_THRESHOLD: 40, WORKFORCE_SHARE: 0.55,
  PARTIAL_SERVICE_FACTOR: 0.5,
  HAPPINESS_WEIGHTS: { employment: 0.25, health: 0.25, safety: 0.2, housing: 0.15, green: 0.15 },
  POLLUTION_PENALTY_START: 60, POLLUTION_PENALTY_RATE: 0.25,
  // environment
  TRANSPORT_POLLUTION_PER_RESIDENT: 0.01, AIR_QUALITY_PER_POLLUTION: 1.5, POLLUTION_SPREAD_RADIUS: 4,
  TRANSPORT_CO2_KG_PER_RESIDENT: 2, FACTORY_CO2_T_PER_DAY: 1, GREEN_ROOF_POLLUTION: -0.5,
  GREEN_TARGET_PCT: 20, RECYCLING_CAPACITY: 400, TREE_CLEARING_FLOOD_STEP: 0.5, TREE_CLEARING_FLOOD_MAX: 15,
  RUNOFF: { built: 0.9, road: 0.9, greenRoof: 0.5, park: 0.15, forest: 0.15, grass: 0.3, sand: 0.2, rock: 0.7, wetland: 0.1 },
  // resilience & disasters
  SHELTER_CAPACITY: 300, BASE_WARNING_DAYS: 2, SENSOR_WARNING_BONUS: 3,
  RANDOM_DISASTER_MIN_DAY: 15, DISASTER_COOLDOWN_DAYS: 20,
  LOW_AIR_LIMIT: 30, INDUCED_LOW_AIR_DAYS: 5, INDUCED_LOW_POWER: 0.7, INDUCED_LOW_POWER_DAYS: 3, INDUCED_DRY_DAYS: 3,
  DECISION_COST: { reinforceRate: 0.08, reinforceMin: 300, protectBase: 500, protectPerEssential: 150, evacuateBase: 300 },
  DECISION_EFFECT: { reinforceBonus: 15, protectFactor: 0.5, evacuateFactor: 0.3 },
  LCC_DISCOUNT_RATE: 0.05, LCC_YEARS: 10,
} as const;

export const CPI_MAX = { environmental: 20, resilience: 20, economic: 15, wellbeing: 15, efficiency: 15, preparedness: 15 } as const;
export const CPI_CLASSES: { min: number; label: CPIClass; color: string }[] = [
  { min: 90, label: 'Excellent', color: '#2fbf71' },
  { min: 80, label: 'Very good', color: '#7bd389' },
  { min: 70, label: 'Good', color: '#c3e88d' },
  { min: 60, label: 'Moderate', color: '#ffd166' },
  { min: 40, label: 'Poor', color: '#f8961e' },
  { min: 0, label: 'Critical', color: '#ff5a5f' },
];

export const LAYER_ORDER: LayerId[] = ['none', 'power', 'water', 'pollution', 'happiness', 'health', 'education', 'safety', 'flood_risk', 'quake_risk'];
export const LAYER_META: Record<LayerId, { label: string; icon: string; description: string; lowColor: string; highColor: string; legendLow: string; legendHigh: string }> = {
  none:       { label: 'City view',     icon: '🏙️', description: 'Buildings, roads and nature.', lowColor: '#00000000', highColor: '#00000000', legendLow: '', legendHigh: '' },
  power:      { label: 'Electricity',   icon: '⚡', description: 'Which buildings receive power.', lowColor: '#ff5a5f', highColor: '#ffd23f', legendLow: 'No power', legendHigh: 'Powered' },
  water:      { label: 'Water',         icon: '💧', description: 'Which buildings receive water.', lowColor: '#ff5a5f', highColor: '#3ec7ff', legendLow: 'Dry', legendHigh: 'Supplied' },
  pollution:  { label: 'Air pollution', icon: '🌫️', description: 'Modeled pollution spreading from sources.', lowColor: '#2fbf71', highColor: '#6b4f4f', legendLow: 'Clean', legendHigh: 'Polluted' },
  happiness:  { label: 'Happiness',     icon: '😊', description: 'How content residents are near each home.', lowColor: '#ff5a5f', highColor: '#2fbf71', legendLow: 'Unhappy', legendHigh: 'Happy' },
  health:     { label: 'Healthcare',    icon: '🏥', description: 'Hospital service coverage.', lowColor: '#ff5a5f', highColor: '#ef476f', legendLow: 'Not covered', legendHigh: 'Covered' },
  education:  { label: 'Education',     icon: '🏫', description: 'School service coverage.', lowColor: '#ff5a5f', highColor: '#ffd166', legendLow: 'Not covered', legendHigh: 'Covered' },
  safety:     { label: 'Fire safety',   icon: '🚒', description: 'Fire station response coverage.', lowColor: '#ff5a5f', highColor: '#e63946', legendLow: 'Not covered', legendHigh: 'Covered' },
  flood_risk: { label: 'Flood risk',    icon: '🌊', description: 'Hazard × exposure × vulnerability for floods.', lowColor: '#2fbf71', highColor: '#1d4ed8', legendLow: 'Low', legendHigh: 'High' },
  quake_risk: { label: 'Quake risk',    icon: '🌋', description: 'Relative earthquake vulnerability.', lowColor: '#2fbf71', highColor: '#b91c1c', legendLow: 'Low', legendHigh: 'High' },
};

export const Z = { map: 0, hud: 10, panel: 20, mascot: 30, modal: 50, tutorial: 60, toast: 70, cinematic: 80 } as const;

export const DEFAULT_SETTINGS: Settings = {
  musicOn: true, musicVolume: 0.5, sfxOn: true, sfxVolume: 0.7, mascotVoice: false,
  mascotAnimations: true, reducedMotion: false, largeText: false, colorblindPatterns: false,
  showGrid: true, autosave: true,
};
export const DEFAULT_MODIFIERS: ScenarioModifiers = {
  taxMultiplier: 1, terrainCostMultiplier: 1, hazardFrequency: 0, hazardWeights: {},
  immigrationMultiplier: 1, baselinePollution: 0, windBonusMs: 0,
};
export const DEFAULT_ENVIRONMENT: EnvironmentState = { temperatureC: 22, rainfallMm: 5, sunHours: 6, windSpeedMs: 6 };
export const ENV_LIMITS = {
  temperatureC: { min: -10, max: 45, step: 1 }, rainfallMm: { min: 0, max: 100, step: 1 },
  sunHours: { min: 0, max: 12, step: 0.5 }, windSpeedMs: { min: 0, max: 20, step: 0.5 },
} as const;
```

### 3.4 Building catalogue (implemented in `src/data/buildings.ts`, F17)

Units: cost and upkeep in credits (cr.); power in kW (daily average); water in m³/day. Columns are referenced by exact `BuildingDef` field names.

| id | name | category | icon | baseCost | upkeep | powerDemand | powerCapacity / source | waterDemand | waterSupply / storage / recycle | housing | jobs | income | pollution | service / radius | needsRoad/Power/Water | adjWater | roadLike | allowedTerrain | designable (def/max floors) · materials · default | essential | buildable/removable | floorHeightPx | bodyColor / roofColor |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| road | Road | transport | 🛣️ | 40 | 0.5 | 0 | 0 / null | 0 | 0/0/0 | 0 | 0 | 0 | 0 | null/0 | F/F/F | F | T | grass,forest,sand,rock,wetland | no (1/1) · concrete · concrete | F | T/T | 0 | #6b7280 / #4b5563 |
| bridge | Bridge | transport | 🌉 | 350 | 2 | 0 | 0 / null | 0 | 0/0/0 | 0 | 0 | 0 | 0 | null/0 | F/F/F | F | T | water | no (1/1) · steel · steel | F | T/T | 0 | #9ca3af / #6b7280 |
| town_hall | Town Hall | civic | 🏛️ | 0 | 5 | 10 | 0 / null | 2 | 0/0/0 | 0 | 10 | 0 | 0 | null/0 | T/T/T | F | F | grass,sand,rock | no (2/2) · concrete · concrete | T | F/F | 14 | #e9d8fd / #9b5de5 |
| house | House | residential | 🏠 | 300 | 1 | 5 | 0 / null | 0 | 0/0/0 | 20 | 0 | 0 | 0 | null/0 | T/T/T | F | F | grass,forest,sand,rock,wetland | yes (1/3) · all 6 · timber | F | T/T | 12 | #ffe8cc / #e76f51 |
| apartment | Apartment Block | residential | 🏢 | 1200 | 4 | 18 | 0 / null | 0 | 0/0/0 | 60 | 0 | 0 | 0 | null/0 | T/T/T | F | F | grass,forest,sand,rock,wetland | yes (4/10) · all 6 · concrete | F | T/T | 9 | #f1f5f9 / #64748b |
| shop | Shops | commercial | 🛍️ | 600 | 3 | 8 | 0 / null | 2 | 0/0/0 | 0 | 15 | 25 | 0.5 | null/0 | T/T/T | F | F | grass,forest,sand,rock | yes (1/3) · all 6 · concrete | F | T/T | 12 | #ffd6a5 / #e76f51 |
| factory | Factory | industrial | 🏭 | 2000 | 10 | 60 | 0 / null | 15 | 0/0/0 | 0 | 60 | 70 | 8 | null/0 | T/T/T | F | F | grass,sand,rock | yes (1/2) · concrete,steel,aluminum,recycled_composite · steel | F | T/T | 16 | #c9ada7 / #8d6e63 |
| hospital | Hospital | health | 🏥 | 3000 | 25 | 40 | 0 / null | 20 | 0/0/0 | 0 | 30 | 0 | 0 | health/4 | T/T/T | F | F | grass,sand,rock | yes (2/5) · concrete,steel,recycled_composite · concrete | T | T/T | 12 | #ffffff / #ef476f |
| school | School | education | 🏫 | 1800 | 12 | 15 | 0 / null | 6 | 0/0/0 | 0 | 20 | 0 | 0 | education/5 | T/T/T | F | F | grass,sand,rock | yes (2/4) · all 6 · concrete | F | T/T | 12 | #fff3b0 / #f4a261 |
| fire_station | Fire Station | safety | 🚒 | 1500 | 10 | 6 | 0 / null | 10 | 0/0/0 | 0 | 12 | 0 | 0 | safety/5 | T/T/T | F | F | grass,sand,rock | yes (1/2) · concrete,steel,recycled_composite · concrete | T | T/T | 14 | #ffccd5 / #e63946 |
| solar_farm | Solar Farm | energy | ☀️ | 2500 | 6 | 0 | 500 / solar | 0 | 0/0/0 | 0 | 3 | 0 | 0 | null/0 | T/F/F | F | F | grass,sand | no (1/1) · aluminum · aluminum | T | T/T | 4 | #1e3a8a / #3b82f6 |
| wind_turbine | Wind Turbine | energy | 🌬️ | 2000 | 5 | 0 | 600 / wind | 0 | 0/0/0 | 0 | 2 | 0 | 0 | null/0 | T/F/F | F | F | grass,sand,rock | no (1/1) · steel · steel | T | T/T | 40 | #f8fafc / #cbd5e1 |
| gas_plant | Gas Power Plant | energy | 🔥 | 1800 | 14 | 0 | 250 / gas | 10 | 0/0/0 | 0 | 15 | 0 | 10 | null/0 | T/F/T | F | F | grass,sand,rock | no (1/1) · steel · steel | T | T/T | 18 | #d6d3d1 / #78716c |
| battery_storage | Battery Storage | energy | 🔋 | 1500 | 3 | 0 | 0 / battery | 0 | 0/0/0 | 0 | 2 | 0 | 0 | null/0 | T/F/F | F | F | grass,sand,rock | no (1/1) · aluminum · aluminum | F | T/T | 8 | #d9f99d / #65a30d |
| water_tower | Water Tower | water | 🗼 | 900 | 4 | 10 | 0 / null | 0 | 120/200/0 | 0 | 3 | 0 | 0 | null/0 | T/T/F | F | F | grass,sand,rock,wetland | no (1/1) · steel · steel | T | T/T | 22 | #bae6fd / #0284c7 |
| water_treatment | Water Treatment Plant | water | 🏭 | 2200 | 12 | 30 | 0 / null | 0 | 80/500/0.3 | 0 | 10 | 0 | -2 | null/0 | T/T/F | F | F | grass,sand,rock,wetland | no (1/1) · concrete · concrete | T | T/T | 8 | #cffafe / #0891b2 |
| park | Park | environment | 🌳 | 250 | 1 | 0 | 0 / null | 0 | 0/0/0 | 0 | 1 | 0 | -3 | green/3 | F/F/F | F | F | grass,forest,sand,wetland | no (1/1) · timber · timber | F | T/T | 0 | #86efac / #22c55e |
| tree_grove | Tree Grove | environment | 🌲 | 80 | 0 | 0 | 0 / null | 0 | 0/0/0 | 0 | 0 | 0 | -2 | green/2 | F/F/F | F | F | grass,sand,rock,wetland | no (1/1) · timber · timber | F | T/T | 0 | #4ade80 / #166534 |
| recycling_center | Recycling Center | waste | ♻️ | 1600 | 8 | 20 | 0 / null | 4 | 0/0/0 | 0 | 15 | 0 | -4 | waste/6 | T/T/T | F | F | grass,sand,rock | no (1/1) · recycled_composite · recycled_composite | F | T/T | 10 | #dcfce7 / #16a34a |
| levee | Levee | resilience | 🧱 | 700 | 2 | 0 | 0 / null | 0 | 0/0/0 | 0 | 0 | 0 | 0 | flood/2 | F/F/F | T | F | grass,sand,wetland | no (1/1) · concrete · concrete | F | T/T | 6 | #a8a29e / #57534e |
| emergency_shelter | Emergency Shelter | resilience | ⛺ | 1200 | 4 | 3 | 0 / null | 2 | 0/0/0 | 0 | 4 | 0 | 0 | null/0 | T/T/T | F | F | grass,sand,rock | no (1/1) · concrete · concrete | T | T/T | 10 | #fde68a / #b45309 |
| sensor_hub | Sensor Hub | resilience | 📡 | 1000 | 3 | 2 | 0 / null | 0 | 0/0/0 | 0 | 2 | 0 | 0 | warning/8 | T/T/F | F | F | grass,sand,rock | no (1/1) · aluminum · aluminum | F | T/T | 14 | #e0e7ff / #6366f1 |

"all 6" means `['timber','bamboo','concrete','steel','aluminum','recycled_composite']`. Every non-designable building uses `defaultFloors: 1, maxFloors: 1` unless listed (town_hall 2/2).

### 3.5 Materials (implemented in `src/data/materials.ts`, F18)

| id | name | icon | costFactor | strength | ductility | durability | carbonIndex | densityKgM3 | compressiveStrengthMPa | youngsModulusGPa | embodiedCarbonKgPerKg | structuralVolumeFactor | fireResistance | maintenanceFactor | recyclability | maxFloors | color |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| timber | Timber | 🪵 | 0.8 | 35 | 0.7 | 40 | 15 | 500 | 40 | 11 | 0.45 | 1.0 | 20 | 1.2 | 0.6 | 4 | #b7864f |
| bamboo | Bamboo | 🎋 | 0.7 | 40 | 0.8 | 35 | 8 | 700 | 50 | 18 | 0.3 | 0.8 | 25 | 1.3 | 0.7 | 3 | #c8b560 |
| concrete | Concrete | 🧱 | 1.0 | 70 | 0.4 | 70 | 80 | 2400 | 30 | 30 | 0.13 | 1.0 | 80 | 0.8 | 0.3 | 10 | #a3a3a3 |
| steel | Steel | 🔩 | 1.8 | 90 | 0.9 | 55 | 95 | 7850 | 250 | 200 | 1.9 | 0.06 | 70 | 1.0 | 0.9 | 12 | #64748b |
| aluminum | Aluminum | 🥫 | 1.6 | 60 | 0.7 | 75 | 90 | 2700 | 200 | 69 | 8.2 | 0.1 | 60 | 0.7 | 0.95 | 6 | #cbd5e1 |
| recycled_composite | Recycled Composite | ♻️ | 1.4 | 75 | 0.6 | 65 | 35 | 1500 | 60 | 20 | 1.0 | 0.7 | 55 | 0.9 | 0.8 | 8 | #7cb342 |

Game-balance values (strength, ductility, durability, carbonIndex) come from the project's Uzbek spec table; aluminum is added. Physical values are rounded textbook approximations and must always be shown with an "educational approximation" label.

### 3.6 Simulation rules (exact algorithms every engine file must implement)

**Distances.**
- `dist(a,b)` is Euclidean.
- "Within radius r" means `dist ≤ r + 0.01`.
- "Adjacent" means 4-neighbour (N, E, S, W) unless stated.
- `floodplain(tile)` = `terrain==='wetland'` OR (`elevation===0` AND a water tile exists within Chebyshev distance 2), and the tile itself is not water.

**Design effects** (`structural.designEffects(def, design)`), with `f = design.floors / def.defaultFloors` (designable only; else 1):
- `housing = round(def.housing × f)`
- `powerDemandKw = def.powerDemand × f × (windows==='efficient' ? 0.8 : 1) × (roof==='green' ? 0.95 : 1)`
- `solarRoofPeakKw = roof==='solar' ? 10 : 0`
- `pollution = def.pollution + (roof==='green' ? -0.5 : 0)`
- `permeableRoof = roof==='green'`

**Construction cost** (`placement.computeBuildCost(def, design, tile, modifiers)`):
```
floorMult   = def.designable ? design.floors / def.defaultFloors : 1
terrainMult = 1 + BALANCE.TERRAIN_COST[tile.terrain] + ELEVATION_COST_STEP × tile.elevation
hillMult    = tile.elevation > 0 ? modifiers.terrainCostMultiplier : 1
base        = def.baseCost × material.costFactor(design.material) × floorMult × terrainMult × hillMult
extras      = def.baseCost × (ROOF_COST[roof] + WINDOW_COST[windows])
cost        = round((base + extras) × (reinforced ? 1.25 : 1))
```
For non-designable buildings use the default material's costFactor and treat it as 1.0 (that is, ignore the material for non-designable buildings: `materialFactor = def.designable ? material.costFactor : 1`).

**Resistances** (`structural.ts`):
- `quake = 0.5×strength + 40×ductility − 3×floors + (reinforced?25:0) + SOIL_QUAKE[terrain]`, clamped to 0..120.
- `flood = 0.7×durability + 10 + (reinforced?15:0) − (floodplain?30:0) + (leveeWithin2?35:0) + (elevation≥2?10:0)`, clamped to 0..120.
- `leveeWithin2` = a non-destroyed levee within radius 2.
- `fire = material.fireResistance + (operational fire_station within its radius ? 25 : 0)`, clamped to 0..120.

**Structural analysis** (inspector only):
```
massKg        = floors × (25 × structuralVolumeFactor × densityKgM3 + 30000)
weightKN      = massKg × 9.81 / 1000
liveKN        = floors × 100 × 2.5
stressMPa     = (weightKN + liveKN) / 0.64 / 1000
FoS           = compressiveStrengthMPa / stressMPa
label         = FoS ≥ 3 'High margin' | ≥ 2 'Adequate' | ≥ 1.5 'Low margin' | else 'Unsafe'
carbonTonnes  = floors × 25 × structuralVolumeFactor × densityKgM3 / 1000 × embodiedCarbonKgPerKg
```
Non-designable buildings use floors = 1 and their default material.

**Road network** (`networks.ts`):
- Road-like tiles (road, bridge; not destroyed) form 4-connected components.
- The **hall component** is the component of any road-like tile adjacent to the town hall (`null` if none, or no town hall).
- A building with `needsRoad` is `roadConnected` iff any 4-neighbour is a road-like tile in the hall component. Buildings with `needsRoad=false` are always `roadConnected=true`.
- The town hall is roadConnected iff it is adjacent to any road-like tile (it defines the hall component).
- Road-like tiles are roadConnected iff they are in the hall component.

**Effects aggregation:**
- `envNow = { temperatureC: env.temperatureC + Σ effects.temperatureDelta, rainfallMm: env.rainfallMm × Π rainfallMultiplier, sunHours, windSpeedMs }`
- `pMult = Π powerSupplyMultiplier`, `wMult = Π waterSupplyMultiplier`, `hDelta = Σ happinessDelta`.

**Condition factor:**
- `condFactor(b) = 0.5 + 0.5 × condition/100`.
- Destroyed buildings contribute nothing and are never connected, powered or operational.

**Power** (`resources.computePower`):
- Producer output requires `roadConnected` and not destroyed. `elevFactor = 1 + 0.1×elevation`.
  - solar_farm: `500 × sunHours × 0.8 / 24 × condFactor`
  - wind_turbine: `min(600, 0.5 × 1.225 × 1257 × v³ × 0.4 / 1000) × condFactor`, where `v = (windSpeedMs + modifiers.windBonusMs) × elevFactor`
  - gas_plant: `250 × condFactor`
  - solar roofs on any roadConnected building: `10 × sunHours × 0.8 / 24`
- All of the above are multiplied by `pMult`.
- `renewableKw` = solar + wind + roofs.
- Battery: `batteryKwh = 2000 × (operational batteries)`. If `pMult < 1` (a crisis), add `min(batteryKwh/24, max(0, demand − supply))` to supply.
- Demand: Σ `powerDemandKw` of consumers (`needsPower && roadConnected && !destroyed`) × `tempFactor`, where `tempFactor = 1 + 0.02×max(0, T−24) + 0.015×max(0, 10−T)`.
- Allocation: if supply ≥ demand, all consumers are powered. Otherwise sort consumers essential-first, then by uid ascending, and mark powered while the cumulative demand ≤ supply.
- `satisfaction = demand<=0 ? 1 : min(1, supply/demand)`
- `renewableShare = supply<=0 ? 0 : renewableKw/supply`
- `surplusKw = supply − demand`
- `redundancyRatio = clamp((batteryKwh/24 + max(0, surplusKw)) / max(1, essentialDemandKw), 0, 2)`

**Water** (`resources.computeWater(city, …, applyFlow)`):
- Supply comes from operational-ready producers (roadConnected, powered, not destroyed):
  - tower: `120 × (adjacent to water ? 1.5 : 1)`
  - treatment: `80`
  - each × `(rainfall < 2 ? 0.7 : 1) × condFactor × wMult`
- Demand:
  - residential: `housing × 0.15 × (1 + 0.02 × max(0, T − 25))`
  - plus Σ `waterDemand` of other consumers (needsWater && roadConnected && !destroyed)
- `recycled = Σ operational treatment ⇒ 0.3 × demand` (at most once per plant, total ≤ 0.6 × demand).
- `harvested = Σ green roofs on roadConnected buildings: rainfall/1000 × 100 × 0.8`.
- `available = supply + recycled + harvested + storage`.
- Allocation is the same priority rule as power, against `available`.
- `satisfaction = demand<=0 ? 1 : min(1, available/demand)`.
- If `applyFlow`, then `storage' = clamp(storage + supply + recycled + harvested − demand, 0, capacity)`; otherwise unchanged. `capacity = Σ waterStorage` of non-destroyed producers.
- `recycledShare = demand<=0 ? 0 : recycled/demand`.

**Operational & capacity:**
- `operational = !destroyed && roadConnected && (!needsPower || powered) && (!needsWater || watered)`.
- `efficiency = operational ? condFactor : 0`.
- `capacity = Σ residential (roadConnected, !destroyed) housing × (powered?1:0.5) × (watered?1:0.5)`, rounded down.

**Coverage** (`population.ts`):
- A provider counts if operational (park and tree_grove count if not destroyed).
- A residential building is covered for a service if a provider of that service is within its radius.
- `coverage = Σ covered housing / Σ housing` (non-destroyed residential). Use 0 when there is no housing.
- `greenAccess` uses service `green`.
- `shelterCapacity = 300 × operational shelters`.

**Population step** (tick only):
- If `pop < cap`: `pop += ceil((cap − pop) × 0.08 × (happiness/70) × immigrationMultiplier)`.
- If `happiness < 40`: `pop −= ceil(pop × 0.02)`.
- Then `pop = clamp(pop, 0, cap)`.
- With `instantPopulation`, `pop = cap`.

**Happiness:**
```
H = 0.25×E + 0.25×M + 0.20×S + 0.15×Q + 0.15×G − pollutionPenalty + hDelta
```
- E = employmentRate×100, where `workforce = 0.55×pop`, `employmentRate = workforce<=0 ? 1 : min(1, jobs/workforce)`, and `jobs = Σ operational jobs`.
- M = healthCoverage×100; S = safetyCoverage×100; Q = (powerSat + waterSat)/2 × 100; G = greenAccess×100.
- `pollutionPenalty = max(0, 60 − airQuality) × 0.25`.
- Clamp to 0..100. If pop = 0 and capacity = 0, H = 50.

**Environment** (`environment.ts`):
- `pollutionTotal = Σ operational-or-nature building pollution (parks/groves count if not destroyed) + modifiers.baselinePollution + 0.01 × pop`, floored at 0.
- `airQuality = clamp(100 − 1.5 × pollutionTotal, 0, 100)`.
- Field: for each source with pollution p>0, add `p × (1 − d/5)` to tiles within radius 4. Each sink (p<0) subtracts `|p| × (1 − d/3)` within radius 2. Floor at 0.
- `greenSpacePct = (parks + groves + empty forest tiles + 0.5 × green roofs) / landTiles × 100`.
- `runoffCoefficient` = average over land tiles of RUNOFF by surface:
  - road-like → road
  - other building → built (greenRoof if roof green; park/forest for parks and groves)
  - empty tile → its terrain key
- `carbonTonnesPerDay = gasKw×24×0.45/1000 + 0.002×pop + 1 × operational factories`.
- `carbonPerCapitaKg = pop<=0 ? 0 : carbonTonnesPerDay×1000/pop`.
- `recyclingRate = pop<=0 ? 0 : min(1, 400 × operational recycling centers / pop)`.
- `heatIndexC = T + 2×(1 − greenSpacePct/100) + 2×builtFraction`.

**Economy** (`economy.ts`):
- `tax = pop × 1.0 × taxMultiplier × (0.5 + 0.5×happiness/100)`.
- `business = Σ operational income × employmentRate`.
- `upkeep = Σ non-destroyed def.upkeep × material.maintenanceFactor` (designable only; else ×1).
- `interest = loan × 0.015`.
- `balance = tax + business − upkeep − interest`, all rounded to 1 decimal for display. Money changes by `round(balance)` per tick unless `unlimitedMoney`.

**CPI** (`cpi.ts`), each sub-score 0..1, points = sub × max:
- **environmental** = 0.4×AQ/100 + 0.3×renewableShare + 0.15×min(1, greenPct/20) + 0.15×recyclingRate.
- **resilience** = 0.4×avgCondition/100 + 0.3×mean(min(1, quake/80)) + 0.3×(share of non-road buildings that are not floodplain or have flood ≥ 40). Use 0.5 for each part if there are no non-road buildings.
- **economic** = 0.5×m1 + 0.3×m2 + 0.2×m3, where:
  - m1 = balance ≥ 0 ? 1 : max(0, 1 + balance/max(1, expenses))
  - m2 = (unlimitedMoney || money > 0) ? 1 : 0
  - m3 = 1 − min(1, loan/20000)
- **wellbeing** = happiness/100.
- **efficiency** = 0.4×p + 0.4×w + 0.2×c, where:
  - p = powerSat − (supply > 1.5×demand && demand > 0 ? 0.2 : 0), floored at 0
  - w = waterSat
  - c = clamp((25 − carbonPerCapitaKg)/20, 0, 1)
- **preparedness** = mean of [hasOperationalSensor?1:0, min(1, shelterCap/max(1,pop)), safetyCoverage, min(1, redundancyRatio), floodplainResidentialProtectedShare (1 if none)].
- `total = round(sum)`; classify with CPI_CLASSES.

**Disaster hazard at a tile** (`disasters.hazardAt`):
- **earthquake:** `I × max(0.6, 1 − 0.03×dist(epicenter)) + SOIL_HAZARD[terrain]`, with sand +10, wetland +15, rock −10, else 0.
- **flood:** `I × zone × (0.7 + 0.6×runoffC) + min(15, 0.5×treesCleared)`, where zone = floodplain ? 1 : (elevation 0 and water within Chebyshev 3 ? 0.5 : (elevation 1 and water within 3 ? 0.3 : 0)). If zone is 0 the hazard is 0.
- **wildfire:** `I × max(0, 1 − 0.25×dForest)` for tiles with a forest tile or tree_grove within Chebyshev 3 (`dForest` = Chebyshev distance to nearest), else 0.
- **heatwave, drought, blackout, smog:** no structural hazard (0). Their impact is a TemporaryEffect plus condition loss:
  - drought: parks and groves −20 condition
  - blackout: energy producers −15

**Damage:**
- `resistance` = quake | flood | fire by def.resistanceKey, `+15` if decision 'reinforce'.
- `dmg = max(0, hazard − resistance) × 1.2`, then `× 0.5` if decision 'protect_services' and the building is essential.
- `conditionAfter = max(0, before − dmg)`.
- Outcome: dmg ≤ 0 → unharmed; after ≤ 0 → destroyed; else damaged.
- Status: after ≤ 0 → destroyed; after < 60 → damaged; else active.
- Road-like buildings are never damaged.
- `affectedResidents = round(Σ damaged residential housing × dmg/100 × (evacuate ? 0.3 : 1))` (statistical only; never depicted).
- `financialLoss = round(Σ (before − after)/100 × cost)`.
- `estimatedRecoveryDays = ceil((Σ dmg / 10) / (2 + fireStations + (money ≥ totalRepairCost ? 2 : 0)))`.
- Repair cost:
  - damaged: `round((100 − condition) × cost × 0.004)`, minimum 10
  - destroyed: `round(cost × 0.6)`
  - Repair sets condition 100 and status active.
- `recoveryEfficiencyPct = restoredDamage / totalDamage × 100` (100 if no damage).

**Warning days** = `max(1, def.warningBaseDays + (operational sensor_hub ? 3 : 0))`, unless a scripted value is given.

**Decision costs:**
- reinforce = `max(300, round(0.08 × Σ cost of non-road buildings))`
- protect_services = `500 + 150 × essentialCount`
- evacuate = `300`
- save_money = `0`
- Unaffordable decisions are disabled unless `unlimitedMoney`.

**Tick order** (`simulation.runTick`), producing a new city:
1. day+1.
2. Decay: `condition −= 0.05 × (100 − durability)/100` for non-road, non-destroyed buildings (floor 0; recompute status).
3. Effects: decrement daysLeft and drop expired ones.
4. Recompute derived values (no flow).
5. Water flow → new storage.
6. Population step.
7. Economy apply (money += round(balance)).
8. Counters:
   - `lowAirDays` (AQ < 30 ? +1 : reset 0)
   - `lowPowerDays` (powerSat < 0.7 ? +1 : 0)
   - `dryDays` (storage ≤ 0 && waterSat < 1 ? +1 : 0)
9. Final recompute.
10. Push a HistoryPoint (cap 365).
11. Emit TickEvents:
    - money < 0 → bankrupt_warning
    - powerSat < 1 → power_shortage
    - waterSat < 1 → water_shortage
    - population crossed a multiple of 500 → population_milestone
    - any building condition < 40 → building_worn

**Random / induced disasters** (`disasters.ts`; called by the store only when `session.randomDisasters` and no active disaster):
- Induced, checked first, in order:
  - `lowAirDays ≥ 5` → smog
  - `lowPowerDays ≥ 3` → blackout
  - `dryDays ≥ 3` → drought
- Random: if `day ≥ 15` and `day − lastDisasterDay ≥ 20` and `rng() < hazardFrequency`, pick a type by `hazardWeights` (weighted roulette).
- Intensity = `round(defaultIntensity × (0.8 + 0.4×rng()))`.
- Epicenter = a random non-water tile.
- Induced disasters also respect the 20-day cooldown.

### 3.7 Event bus contract (`src/core/eventBus.ts`, F14)

```ts
export interface GameEventMap {
  'build:placed':        { uid: string; type: BuildingTypeId; x: number; y: number; cost: number };
  'build:failed':        { type: BuildingTypeId; x: number; y: number; reason: PlacementFailReason; message: string };
  'build:removed':       { uid: string; type: BuildingTypeId; refund: number };
  'build:repaired':      { uid: string; type: BuildingTypeId; cost: number };
  'build:modified':      { uid: string; type: BuildingTypeId; costDelta: number };
  'build:undo':          { remaining: number };
  'catalogue:selected':  { type: BuildingTypeId | null };
  'building:selected':   { uid: string | null; type: BuildingTypeId | null };
  'designer:confirmed':  { type: BuildingTypeId; design: BuildingDesign };
  'layer:changed':       { layer: LayerId };
  'speed:changed':       { speed: SimSpeed };
  'sim:tick':            { day: number; events: TickEvent[] };
  'money:insufficient':  { needed: number; available: number };
  'objective:completed': { objectiveId: string; label: string; optional: boolean };
  'town:checked':        { allMainDone: boolean; statuses: ObjectiveStatus[] };
  'stage:started':       { stageId: StageId };
  'stage:completed':     { stageId: StageId; stars: number };
  'campaign:completed':  { totalStars: number };
  'sandbox:started':     { scenarioId: ScenarioId; mode: SandboxMode };
  'disaster:warning':    { disaster: ActiveDisaster };
  'disaster:decision':   { decision: PrepDecision; cost: number };
  'disaster:impact':     { disaster: ActiveDisaster; report: DisasterReport };
  'disaster:recovered':  { report: DisasterReport };
  'hint:used':           { index: number; text: string };
  'achievement:unlocked':{ id: AchievementId };
  'topic:discovered':    { id: KnowledgeTopicId };
  'screen:changed':      { screen: ScreenId };
  'inspector:opened':    { type: BuildingTypeId };
  'ui:click':            Record<string, never>;
}
export type GameEventName = keyof GameEventMap;
export type GameEventHandler<K extends GameEventName> = (payload: GameEventMap[K]) => void;
export const eventBus: {
  on<K extends GameEventName>(event: K, handler: GameEventHandler<K>): () => void;
  off<K extends GameEventName>(event: K, handler: GameEventHandler<K>): void;
  emit<K extends GameEventName>(event: K, payload: GameEventMap[K]): void;
  clear(): void;
};
```

**Who emits:**
- metaSlice: `screen:changed`, `achievement:unlocked`, `topic:discovered`
- citySlice: `build:*`, `catalogue:selected`, `building:selected`, `designer:confirmed`, `layer:changed`, `speed:changed`, `sim:tick`, `money:insufficient`, `inspector:opened` (from `openInspector`)
- sessionSlice: `objective:completed`, `town:checked`, `stage:*`, `campaign:completed`, `sandbox:started`, `hint:used`
- disasterSlice: `disaster:*`
- `Button` primitive: `ui:click`

**Who listens:** gameDirector (F16) only, plus `useGameEvent` in TutorialOverlay and DisasterEffects for visuals. Handlers must never throw; the bus wraps each handler call in try/catch and `console.warn`s.

### 3.8 Store contract (Zustand slices; F47–F52)

The store is created once in `useGameStore.ts` as `create<GameStore>()((...a) => ({ ...createMetaSlice(...a), ...createCitySlice(...a), ...createSessionSlice(...a), ...createDisasterSlice(...a), ...createMascotSlice(...a) }))`.

Each slice file exports `export const createXSlice: StateCreator<GameStore, [], [], XSlice>` and its `XSlice` interface. `GameStore` is defined in `useGameStore.ts` as `MetaSlice & CitySlice & SessionSlice & DisasterSlice & MascotSlice`. Slices import the `GameStore` **type** from `@/store/useGameStore` with `import type` (type-only imports avoid runtime cycles).

```ts
// metaSlice.ts
export interface MetaSlice {
  hydrated: boolean; screen: ScreenId; modal: ModalId | null; toasts: Toast[];
  profile: PlayerProfile | null; settings: Settings; campaign: CampaignProgress;
  achievements: Partial<Record<AchievementId, number>>; journal: KnowledgeTopicId[];
  sandboxSave: SandboxSave | null; snapshots: CitySnapshot[]; inspectorOpens: number;
  hydrate: () => void;                                  // loadSave() → state; sets hydrated
  setScreen: (screen: ScreenId) => void;                // emits screen:changed; closes modal
  openModal: (modal: ModalId) => void;
  closeModal: () => void;
  pushToast: (text: string, tone?: ToastTone, icon?: string) => void; // keeps last MAX_TOASTS
  dismissToast: (id: string) => void;
  setNickname: (name: string) => { ok: boolean; error: string | null }; // validates; creates profile if null
  markIntroSeen: () => void;                            // creates profile with DEFAULT_NICKNAME if null
  markTutorialDone: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  unlockAchievement: (id: AchievementId) => boolean;    // false if already unlocked; else emits + toast
  discoverTopic: (id: KnowledgeTopicId) => boolean;     // false if known; else emits + toast
  recordStageResult: (stageId: StageId, stars: number, cpi: number) => void; // max-merges; applies reward; sets campaignComplete when stage07 completed
  buildSaveData: () => SaveData;
  resetProgress: () => void;                            // clearSave(); reset everything to defaults; screen 'intro'
}
// citySlice.ts
export interface CitySlice {
  city: CityState | null; tool: ToolMode; catalogueSelection: BuildingTypeId | null;
  pendingDesign: BuildingDesign | null; ghostRotation: Rotation; hoverTile: Coord | null;
  selectedUid: string | null; selectedTile: Coord | null; activeLayer: LayerId; speed: SimSpeed;
  undoStack: CityState[]; designer: DesignerContext | null;
  loadCity: (city: CityState) => void;                  // sets city, clears undo/selection/tool, speed 0
  setTool: (tool: ToolMode) => void;                    // 'select'|'bulldoze'|'repair' clears catalogueSelection
  selectCatalogue: (type: BuildingTypeId | null) => void; // designable → openDesigner({mode:'new'}); else pendingDesign=defaultDesignFor(type), tool='build'
  openDesigner: (ctx: DesignerContext) => void;         // sets designer + modal 'designer'
  confirmDesign: (design: BuildingDesign) => void;      // new → pendingDesign, catalogueSelection, tool 'build'; redesign → modifyBuilding
  closeDesigner: () => void;
  modifyBuilding: (uid: string, design: BuildingDesign) => PlacementResult; // charges max(0, newCost − oldCost)
  rotateGhost: () => void;
  setHoverTile: (tile: Coord | null) => void;
  previewAt: (x: number, y: number) => PlacementResult | null; // pure read; null unless tool 'build'
  clickTile: (x: number, y: number) => void;            // dispatches by tool
  placeAt: (x: number, y: number) => PlacementResult;
  bulldozeAt: (x: number, y: number) => boolean;
  repairBuilding: (uid: string) => boolean;
  repairAllEssential: () => number;                     // repairs essential first, then others while money allows; returns count
  rotateBuilding: (uid: string) => void;
  selectBuilding: (uid: string | null) => void;
  clearSelection: () => void;
  openInspector: (uid: string) => void;                 // selects, opens modal 'inspector', emits inspector:opened
  undo: () => boolean;
  setLayer: (layer: LayerId) => void;                   // also calls session noteLayerUsed
  setSpeed: (speed: SimSpeed) => void;                  // ignored if stage timeMode 'paused' or isSimBlocked()
  tick: () => void;                                     // runTick → set → clear undo → emit sim:tick → advanceDisasterDay → checkDisasterTriggers → afterDay
  refreshCity: () => void;                              // recomputeCity (instantPopulation per session) → afterCityChange
  setEnvironment: (patch: Partial<EnvironmentState>) => void; // clamps to ENV_LIMITS
  takeLoan: () => boolean;
  repayLoan: () => boolean;
  setMarkers: (markers: TileMarker[]) => void;
  saveSnapshot: (label: string) => boolean;             // ≤ MAX_SNAPSHOTS
  restoreSnapshot: (id: string) => boolean;
  deleteSnapshot: (id: string) => void;
}
// sessionSlice.ts
export interface SessionSlice {
  session: SessionState | null;
  selectStage: (stageId: StageId) => void;              // sets session.pendingStageId (creating minimal session) → screen 'stageBriefing'
  startStage: (stageId: StageId) => void;               // builds city from StageDef; tutorial; briefing lines; scripted onStart; screen 'game'
  restartStage: () => void;
  startSandbox: (scenarioId: ScenarioId, mode: SandboxMode, randomDisasters: boolean) => void;
  continueSandbox: () => boolean;
  saveSandboxNow: () => void;
  evaluateObjectives: () => ObjectiveStatus[];
  afterCityChange: () => void;                          // evaluate; emit objective:completed for newly done; scripted afterObjectives readiness
  afterDay: () => void;                                 // update counters (water sustain), evaluate, scripted onDay, autosave sandbox
  checkTown: () => void;                                // evaluate + Pip feedback; completes stage if all main done
  useHint: () => StageHint | null;
  noteLayerUsed: (layer: LayerId) => void;
  triggerDisasterTest: () => boolean;                   // stage 'afterObjectives' scripted disaster
  completeStage: () => void;                            // stars, recordStageResult, screen 'stageResult'
  quitToMenu: () => void;                               // sandbox: save; clear city/disaster/session; screen 'mainMenu'
}
// disasterSlice.ts
export interface DisasterSlice {
  disaster: ActiveDisaster | null;
  beginDisaster: (type: DisasterType, intensity: number, origin: DisasterOrigin, opts?: { warningDays?: number; epicenter?: Coord; reason?: string }) => boolean;
  decisionCost: (decision: PrepDecision) => number;
  chooseDecision: (decision: PrepDecision) => boolean;
  advanceDisasterDay: () => void;                       // warning countdown (only after decision); at 0 → strikeNow()
  strikeNow: () => void;                                // computes report via engine, applies damage + effect, phase 'impact', speed 0
  showReport: () => void;                               // phase 'report'
  beginRecovery: () => void;                            // phase 'recovery'
  finishRecovery: () => void;                           // cpiRecovered, efficiency, log report, emit recovered, disaster=null
  checkDisasterTriggers: () => void;                    // sandbox random/induced when allowed
  isSimBlocked: () => boolean;                          // warning w/o decision, impact, report
}
// mascotSlice.ts
export interface MascotSlice {
  mascot: MascotState;
  say: (text: string, mood?: MascotMood, opts?: { priority?: 'low' | 'normal' | 'high'; highlight?: string | null }) => void;
  sayLines: (lines: MascotLine[]) => void;
  nextMessage: () => void;
  clearMascot: () => void;
  toggleMascot: () => void;
  askPip: (question: PipQuestion) => void;
  startTutorial: (steps: TutorialStep[]) => void;
  advanceTutorial: (trigger: TutorialTrigger) => void;  // advances only if trigger matches current step's advanceOn
  skipTutorial: () => void;                             // ends tutorial + markTutorialDone
}
```

**Session counters convention:**
- `counters['water_sustain:<objectiveId>']` holds the consecutive days the water objective held.
- `counters['layer:<layerId>'] = 1` once a layer is used.
- `counters['player_roads']` is derived, not stored (computed from buildings).

### 3.9 Styling conventions

**Tokens (`tokens.css`, `:root`):**
- `--rs-bg #0e1a14`, `--rs-bg-grad-1 #10261b`, `--rs-bg-grad-2 #0b1620`
- `--rs-surface rgba(18,32,26,0.88)`, `--rs-surface-2 rgba(28,48,38,0.92)`, `--rs-surface-solid #16281f`
- `--rs-border rgba(160,255,200,0.16)`, `--rs-text #eafff3`, `--rs-text-dim #a7c4b5`, `--rs-text-dark #0e1a14`
- `--rs-primary #2fbf71`, `--rs-primary-strong #1f9d58`, `--rs-accent #3ec7ff`, `--rs-accent-glow rgba(62,199,255,0.45)`
- `--rs-warning #ffb020`, `--rs-danger #ff5a5f`, `--rs-info #6ea8ff`, `--rs-success #2fbf71`, `--rs-gold #ffd23f`
- `--rs-radius-sm 8px`, `--rs-radius-md 14px`, `--rs-radius-lg 22px`
- `--rs-shadow 0 10px 30px rgba(0,0,0,.35)`, `--rs-shadow-glow 0 0 24px var(--rs-accent-glow)`
- `--rs-font-display 'Fredoka', 'Nunito', system-ui, sans-serif`, `--rs-font-body 'Nunito', system-ui, sans-serif`
- `--rs-font-size 15px`, `--rs-gap 12px`, `--rs-topbar-h 58px`, `--rs-bottombar-h 64px`, `--rs-sidepanel-w 300px`
- `--rs-ease cubic-bezier(.2,.8,.2,1)`

**Global classes (`global.css`):**
- `rs-app`, `rs-screen`, `rs-screen--centered`
- `rs-panel`, `rs-panel__title`
- `rs-card`, `rs-card--selected`, `rs-card--locked`
- `rs-btn`, `rs-btn--primary`, `rs-btn--ghost`, `rs-btn--danger`, `rs-btn--icon`, `rs-btn--lg`, `rs-btn--glow`, `rs-btn[disabled]`
- `rs-badge`, `rs-badge--success|warning|danger|info`
- `rs-chip`, `rs-meter`, `rs-meter__fill`
- `rs-modal-backdrop`, `rs-modal`, `rs-modal__header`, `rs-modal__body`, `rs-modal__footer`
- `rs-tabs`, `rs-tab`, `rs-tab--active`
- `rs-input`, `rs-slider`, `rs-toggle`, `rs-tooltip`, `rs-scroll`
- `rs-toast-stack`, `rs-toast`, `rs-toast--success|warning|danger|info`
- `rs-sr-only`, `rs-kbd`, `rs-divider`, `rs-grid-2`, `rs-row`, `rs-col`, `rs-spacer`
- Body modifier classes: `rs-reduced-motion`, `rs-large-text`, `rs-colorblind`.

**Keyframes (`global.css`):**
- Motion: `rs-fade-in`, `rs-pop-in`, `rs-slide-up`, `rs-slide-in-right`, `rs-float`, `rs-pulse-ring`, `rs-shake`, `rs-grow-up`, `rs-coin-pop`, `rs-blink`, `rs-spin`, `rs-sway`, `rs-wave`
- Scene effects: `rs-ken-burns`, `rs-water-rise`, `rs-heat-shimmer`, `rs-flicker`, `rs-glow-pulse`, `rs-star-burst`, `rs-smoke`

**Z-index:** use `Z` from constants.

**`data-tutorial-id` anchors (exact strings):**
- `map`, `catalogue`, `catalogue-item-<buildingTypeId>`
- `topbar-money`, `topbar-power`, `topbar-water`, `topbar-cpi`
- `objectives`, `check-town`, `hint-button`, `speed-controls`, `layer-toggle`, `undo-button`
- `info-panel`, `pip`, `designer-confirm`, `advisor-toggle`, `stats-button`

### 3.10 Shared utilities (`src/utils/helpers.ts`, F13)

```ts
export function clamp(v: number, min: number, max: number): number;          // NaN → min
export function clamp01(v: number): number;
export function lerp(a: number, b: number, t: number): number;
export function round1(v: number): number;
export function safeDiv(n: number, d: number, fallback: number): number;
export function dist(a: Coord, b: Coord): number;                              // Euclidean
export function chebyshev(a: Coord, b: Coord): number;
export function makeId(prefix: string): string;                                // `${prefix}_${base36 time}${counter}${random4}`
export function createRng(seed: number): () => number;                         // mulberry32, [0,1)
export function hashString(s: string): number;                                 // 32-bit FNV-1a
export function pickWeighted<T extends string>(weights: Partial<Record<T, number>>, rng: () => number): T | null;
export function formatCredits(v: number, unlimited?: boolean): string;         // '∞ cr.' | '12,450 cr.' | '−300 cr.'
export function formatNumber(v: number, decimals?: number): string;            // en-US grouping
export function formatPct(ratio: number, decimals?: number): string;           // 0.843 → '84%'
export function formatSigned(v: number, decimals?: number): string;           // '+12' | '−4'
export function fillTemplate(text: string, vars: Record<string, string | number>): string; // '{name}' replacement
export function deepClone<T>(v: T): T;                                         // structuredClone with JSON fallback
export function coordKey(x: number, y: number): string;                        // `${x},${y}`
export function cpiClassFor(total: number): { label: CPIClass; color: string };
```

### 3.11 Engine public API (exact exported signatures; F33–F46)

```ts
// world.ts
export function tileIndex(grid: GridState, x: number, y: number): number;
export function inBounds(grid: GridState, x: number, y: number): boolean;
export function getTile(grid: GridState, x: number, y: number): Tile | null;
export function neighbors4(grid: GridState, x: number, y: number): Tile[];
export function tilesWithinChebyshev(grid: GridState, x: number, y: number, r: number): Tile[];
export function hasTerrainWithin(grid: GridState, x: number, y: number, terrain: TerrainType, r: number): boolean; // Chebyshev
export function isAdjacentToWater(grid: GridState, x: number, y: number): boolean;     // 4-neighbour
export function isFloodplain(grid: GridState, x: number, y: number): boolean;
export function createGridFromSpec(spec: MapSpec): { grid: GridState; preplaced: PreplacedBuilding[] };
export function generateScenarioGrid(scenario: ScenarioDef): { grid: GridState; preplaced: PreplacedBuilding[] };
// placement.ts
export function defaultDesignFor(type: BuildingTypeId): BuildingDesign;
export function normalizeDesign(type: BuildingTypeId, design: Partial<BuildingDesign>): BuildingDesign; // clamps floors to min(def.maxFloors, material.maxFloors); forces allowed material
export function computeBuildCost(def: BuildingDef, design: BuildingDesign, tile: Tile, modifiers: ScenarioModifiers): number;
export function validatePlacement(city: CityState, type: BuildingTypeId, x: number, y: number, design: BuildingDesign): PlacementResult;
export function createPlacedBuilding(type: BuildingTypeId, x: number, y: number, design: BuildingDesign, rotation: Rotation, cost: number, day: number, locked: boolean, playerBuilt: boolean): PlacedBuilding;
export function refundFor(b: PlacedBuilding): number;
export function repairCostFor(b: PlacedBuilding): number;
export const PLACEMENT_MESSAGES: Record<PlacementFailReason, string>;
// structural.ts
export function getMaterial(id: MaterialId): MaterialDef;
export function designEffects(def: BuildingDef, design: BuildingDesign): { housing: number; powerDemandKw: number; solarRoofPeakKw: number; pollution: number; permeableRoof: boolean };
export function quakeResistance(design: BuildingDesign, tile: Tile): number;
export function quakeBreakdown(design: BuildingDesign, tile: Tile): { label: string; value: number }[];
export function floodResistance(design: BuildingDesign, tile: Tile, floodplain: boolean, leveeNearby: boolean): number;
export function floodBreakdown(design: BuildingDesign, tile: Tile, floodplain: boolean, leveeNearby: boolean): { label: string; value: number }[];
export function fireResistance(design: BuildingDesign, fireCovered: boolean): number;
export function structuralAnalysis(def: BuildingDef, design: BuildingDesign): { massKg: number; weightKN: number; liveKN: number; stressMPa: number; strengthMPa: number; factorOfSafety: number; safetyLabel: string; youngsModulusGPa: number; carbonTonnes: number };
export function conditionDecayPerDay(design: BuildingDesign): number;
export function lifeCycleCost(def: BuildingDef, design: BuildingDesign, buildCost: number): { years: number; rate: number; total: number; yearly: number[] };
// networks.ts
export function computeRoadNetwork(city: CityState): { componentOf: Map<number, number>; hallComponent: number | null };
export function computeConnectivity(city: CityState): Record<string, boolean>;   // uid → roadConnected
export function countPlayerRoads(city: CityState): number;
// resources.ts
export function effectiveEnvironment(city: CityState): { env: EnvironmentState; pMult: number; wMult: number; hDelta: number };
export function computePower(city: CityState, connected: Record<string, boolean>): { stats: PowerStats; powered: Record<string, boolean>; supplyByUid: Record<string, number>; demandByUid: Record<string, number>; essentialDemandKw: number };
export function computeWater(city: CityState, connected: Record<string, boolean>, powered: Record<string, boolean>, applyFlow: boolean): { stats: WaterStats; watered: Record<string, boolean>; demandByUid: Record<string, number>; newStorage: number };
// population.ts
export function computeCoverage(city: CityState, operational: Record<string, boolean>): { covered: Record<'health' | 'education' | 'safety' | 'green' | 'warning', Set<string>>; ratios: Record<'health' | 'education' | 'safety' | 'green', number>; shelterCapacity: number };
export function computeCapacity(city: CityState, connected: Record<string, boolean>, powered: Record<string, boolean>, watered: Record<string, boolean>): number;
export function computeHappiness(input: { population: number; capacity: number; jobs: number; healthCoverage: number; safetyCoverage: number; greenAccess: number; powerSat: number; waterSat: number; airQuality: number; effectsDelta: number }): { happiness: number; breakdown: HappinessBreakdown; employmentRate: number; workforce: number };
export function populationStep(population: number, capacity: number, happiness: number, immigrationMultiplier: number): number;
// environment.ts
export function computeEnvironment(city: CityState, input: { operational: Record<string, boolean>; gasSupplyKw: number; population: number; temperatureC: number }): { stats: EnvironmentStats; pollutionField: number[] };
// economy.ts
export function computeEconomy(city: CityState, input: { population: number; happiness: number; employmentRate: number; operational: Record<string, boolean> }): EconomyStats;
export function canTakeLoan(city: CityState): boolean;
export function applyLoan(city: CityState, delta: number): CityState;                 // +LOAN_STEP or −LOAN_STEP (repay needs money)
// cpi.ts
export function computeCPI(city: CityState, parts: { power: PowerStats; water: WaterStats; population: PopulationStats; environment: EnvironmentStats; economy: EconomyStats; runtime: Record<string, BuildingRuntime> }): CPIBreakdown;
export function classifyCPI(total: number): CPIClass;
// disasters.ts
export function hazardAt(type: DisasterType, intensity: number, epicenter: Coord, tile: Tile, city: CityState): number;
export function decisionCostFor(city: CityState, decision: PrepDecision): number;
export function warningDaysFor(city: CityState, type: DisasterType): number;
export function computeDisasterImpact(city: CityState, disaster: ActiveDisaster): { city: CityState; report: DisasterReport };
export function rollDisaster(city: CityState, rng: () => number): { type: DisasterType; intensity: number; origin: DisasterOrigin; reason: string; epicenter: Coord } | null;
export function finalizeRecovery(city: CityState, report: DisasterReport): DisasterReport;
export function repairBuildingInCity(city: CityState, uid: string): { city: CityState; cost: number } | null;
// simulation.ts
export function createEmptyStats(width: number, height: number): CityStats;
export function createCityState(params: CreateCityParams): CityState;                 // population = capacity
export function recomputeCity(city: CityState, opts?: RecomputeOptions): CityState;
export function runTick(city: CityState, rng: () => number): { city: CityState; events: TickEvent[] };
// objectives.ts
export function evaluateObjective(def: ObjectiveDef, ctx: ObjectiveContext): ObjectiveStatus;
export function evaluateAll(defs: ObjectiveDef[], ctx: ObjectiveContext): ObjectiveStatus[];
export function allMainDone(statuses: ObjectiveStatus[]): boolean;
export function computeStars(statuses: ObjectiveStatus[]): number;                    // 0 if main not done; else 1 + optional done (max 3)
export function updateSustainCounters(defs: ObjectiveDef[], city: CityState, counters: Record<string, number>): Record<string, number>;
// advisor.ts
export function generateAdvice(city: CityState, max?: number): AdvisorTip[];
// layers.ts
export function computeLayer(city: CityState, layer: LayerId): LayerData;
export function layerColor(layer: LayerId, value01: number): string;
```

### 3.12 Persistence

- Key: `SAVE_KEY`. The value is `JSON.stringify(SaveData)`.
- Autosave: the director subscribes to the store and writes when profile, settings, campaign, achievements, journal, sandboxSave, snapshots or inspectorOpens change (debounced by `AUTOSAVE_DEBOUNCE_MS`), but only if `settings.autosave` is on or the change is to `campaign` or `profile`, which always saves.
- The sandbox city is copied into `sandboxSave` by `saveSandboxNow()` every 5 sim days, on quit, and on `beforeunload`.
- Campaign stage cities are not saved; the player resumes at the start of the current stage.

---

## 4. Master File Breakdown & Self-Contained AI Prompts

Every build prompt below starts from the same assumption: **the Global Technical Contract (Section 3) has been pasted directly above it.** Each prompt ends by requiring rules R1–R10, which means: complete file, no TODOs or stubs, strict TypeScript, exact contract names.

---

### F01 · `package.json`
**Purpose & scope:** npm manifest, scripts and pinned dependencies. Contains no other configuration.
**Dependencies (imports):** none.
**Exports:** npm scripts `dev`, `build`, `preview`, `typecheck`, `verify`.

**Build prompt:**
```text
Write the complete `package.json` for RESILIA, a React 18 + TypeScript + Vite 5 + Zustand 4 browser game.
- "name": "resilia", "private": true, "version": "0.1.0", "type": "module".
- scripts: "dev": "vite", "build": "tsc --noEmit && vite build", "preview": "vite preview",
  "typecheck": "tsc --noEmit", "verify": "tsx scripts/verifyCampaign.ts".
- dependencies: "react": "^18.3.1", "react-dom": "^18.3.1", "zustand": "^4.5.5".
- devDependencies: "@types/node": "^20.14.10", "@types/react": "^18.3.3", "@types/react-dom": "^18.3.0",
  "@vitejs/plugin-react": "^4.3.1", "tsx": "^4.16.2", "typescript": "^5.5.3", "vite": "^5.3.4".
- No other dependencies (no UI kits, no chart libs, no router).
Output valid JSON only. Follow rules R1–R10 of the contract.
```

---

### F02 · `tsconfig.json`
**Purpose & scope:** A single TypeScript config for app, scripts and Vite config. Strict mode and the `@/` path alias.
**Dependencies:** none.
**Exports:** compiler configuration.

**Build prompt:**
```text
Write the complete `tsconfig.json` for RESILIA (single config, no project references).
compilerOptions: target "ES2020", lib ["ES2020","DOM","DOM.Iterable"], module "ESNext",
moduleResolution "Bundler", jsx "react-jsx", strict true, noUnusedLocals true, noUnusedParameters true,
noFallthroughCasesInSwitch true, noImplicitReturns true, skipLibCheck true, resolveJsonModule true,
isolatedModules true, allowImportingTsExtensions false, noEmit true, useDefineForClassFields true,
esModuleInterop true, forceConsistentCasingInFileNames true, paths { "@/*": ["./src/*"] } (no baseUrl — it is
deprecated in newer TypeScript; paths resolve relative to tsconfig),
types ["vite/client", "node"].
include: ["src", "scripts", "vite.config.ts"].
Output valid JSON only (no comments). Follow rules R1–R10.
```

---

### F03 · `vite.config.ts`
**Purpose & scope:** Vite configuration (React plugin and `@` alias). Nothing else.
**Dependencies:** `vite` (`defineConfig`), `@vitejs/plugin-react`, `node:path`, `node:url`.
**Exports:** `default` Vite config (the one allowed default export in the project).

**Build prompt:**
```text
Write the complete `vite.config.ts` for RESILIA.
- import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
  import { fileURLToPath } from 'node:url'; import path from 'node:path'.
- Compute __dirname via path.dirname(fileURLToPath(import.meta.url)).
- export default defineConfig({ plugins: [react()], resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: { port: 5173, open: true }, build: { target: 'es2020', sourcemap: false, chunkSizeWarningLimit: 1500 } }).
This is the only file in the project allowed a default export. Follow rules R1–R10.
```

---

### F04 · `index.html`
**Purpose & scope:** HTML shell: fonts, meta tags, root div, entry script.
**Dependencies:** `/src/main.tsx`, `/favicon.svg`.
**Exports:** none.

**Build prompt:**
```text
Write the complete `index.html` for RESILIA.
- <!doctype html>, lang="en", charset utf-8, viewport "width=device-width, initial-scale=1, viewport-fit=cover",
  theme-color #0e1a14, title "RESILIA — Build. Sustain. Survive.", meta description about an educational
  sustainable-city engineering game.
- <link rel="icon" type="image/svg+xml" href="/favicon.svg">.
- Google Fonts preconnect + stylesheet for Fredoka (500;600;700) and Nunito (400;600;700;800) with display=swap.
  The CSS stack already falls back to system-ui if fonts are offline.
- <body> with <noscript>"RESILIA needs JavaScript to run."</noscript>, <div id="root"></div>,
  <script type="module" src="/src/main.tsx"></script>.
- No other scripts or inline styles except `<body style="margin:0;background:#0e1a14">` to avoid a white flash.
Follow rules R1–R10.
```

---

### F05 · `public/favicon.svg`
**Purpose & scope:** App icon: a simplified Pip head (green dome, cyan eyes, leaf sprout).
**Dependencies:** none.
**Exports:** none.

**Build prompt:**
```text
Write `public/favicon.svg`: a 64×64 viewBox SVG icon of RESILIA's mascot Pip (an eco-robot).
- Rounded green helmet head (radial gradient #6ee7a0 → #1f9d58), dark navy visor (#0b1d2a) as a rounded rect,
  two glowing cyan (#3ec7ff) rounded eyes with a soft glow, a small two-leaf sprout on top (#4ade80 with a
  darker vein), and a subtle cyan rim light.
- Must read clearly at 16×16: simple shapes, no text, no external references, no scripts.
- Include xmlns and a <title>RESILIA</title>.
Follow rules R1–R10.
```

---

### F06 · `src/main.tsx`
**Purpose & scope:** React entry. Imports global CSS and mounts `<App />` in StrictMode. Nothing else.
**Dependencies:** `react`, `react-dom/client`, `@/App` (`App`), `@/styles/tokens.css`, `@/styles/global.css`.
**Exports:** none.

**Build prompt:**
```text
Write `src/main.tsx` for RESILIA.
- import React from 'react'; import ReactDOM from 'react-dom/client'; import { App } from '@/App';
  import '@/styles/tokens.css'; import '@/styles/global.css';
- Find document.getElementById('root'); if missing, create a div#root and append it to body (no throw).
- ReactDOM.createRoot(root).render(<React.StrictMode><App /></React.StrictMode>).
- No other logic. Hydration, the director and audio are handled in App.
Follow rules R1–R10.
```

---

### F07 · `src/App.tsx`
**Purpose & scope:**
- Root component. Hydrates the save, starts the game director, applies body accessibility classes, and routes between screens with a fade transition.
- Renders app-wide overlays (Settings and Journal modals, toasts).
- Does **not** contain game layout (that is GameScreen).

**Dependencies:**
- `react` (`useEffect`, `useState`)
- `@/store/useGameStore` (`useGameStore`)
- `@/core/gameDirector` (`initGameDirector`)
- `@/audio/audioManager` (`audio`)
- `@/components/ui/primitives` (`ToastStack`)
- `@/components/modals/SettingsModal` (`SettingsModal`), `@/components/modals/JournalModal` (`JournalModal`)
- All 8 screens: `IntroCinematic`, `NicknameScreen`, `MainMenu`, `CampaignMap`, `StageBriefing`, `GameScreen`, `StageResult`, `SandboxSetup`
- types `ScreenId`

**Exports:** `export function App(): JSX.Element`.

**Build prompt:**
```text
Write `src/App.tsx` (exports `App`) — the RESILIA root component.

Behaviour:
1. On mount (useEffect, once):
   - call useGameStore.getState().hydrate();
   - const dispose = initGameDirector(useGameStore);
   - return dispose on unmount.
   - Also add a one-time 'pointerdown' + 'keydown' window listener that calls audio.init() (browsers require a
     gesture before audio) and then removes itself.
2. Wait until `hydrated` is true. Before that, render a centered loader: Pip-green spinner (CSS class
   rs-btn--icon with animation rs-spin) and the text "Loading RESILIA…".
3. After hydration, if the current screen is still the initial 'intro' and profile?.introSeen is true, set the
   screen to profile.nickname ? 'mainMenu' : 'nickname'. Do this inside an effect keyed on hydrated, once.
4. Body classes: an effect keyed on settings toggles document.body classes rs-reduced-motion,
   rs-large-text and rs-colorblind from settings.reducedMotion / largeText / colorblindPatterns. Also call
   audio.applySettings(settings) whenever settings change.
5. Music: effect keyed on screen →
   - 'intro' → audio.startMusic('intro')
   - 'game' → audio.startMusic('game')
   - all other screens → audio.startMusic('menu')
6. Routing: render exactly one screen component for `screen`:
   intro→IntroCinematic, nickname→NicknameScreen, mainMenu→MainMenu, campaignMap→CampaignMap,
   stageBriefing→StageBriefing, game→GameScreen, stageResult→StageResult, sandboxSetup→SandboxSetup.
   Use an exhaustive switch over ScreenId with a `never` check.
   - Wrap the screen in <div className="rs-app" key={screen} style={{animation:'rs-fade-in .45s var(--rs-ease)'}}>
     so every screen change fades in.
7. Overlays, always mounted after the screen:
   - {modal === 'settings' && <SettingsModal />}
   - {modal === 'journal' && <JournalModal />}
     (other modal ids are rendered by GameScreen)
   - <ToastStack toasts={toasts} onDismiss={dismissToast} />
8. Toast auto-dismiss: an effect watches toasts. For each toast, set a timeout of TOAST_MS minus its age that
   calls dismissToast(id). Clear the timeouts on cleanup.
Use narrow selectors only (R9). Follow rules R1–R10.
```

---

### F08 · `src/vite-env.d.ts`
**Purpose & scope:** Vite client type references and CSS module typing.
**Dependencies:** none.
**Exports:** ambient types.

**Build prompt:**
```text
Write `src/vite-env.d.ts` for RESILIA containing exactly:
1) `/// <reference types="vite/client" />`
2) An ambient declaration so side-effect CSS imports type-check: `declare module '*.css';`
Nothing else. Follow rules R1–R10.
```

---

### F09 · `src/styles/tokens.css`
**Purpose & scope:** Design tokens as CSS custom properties, and the large-text override. No component styles.
**Dependencies:** none.
**Exports:** CSS variables listed in contract 3.9.

**Build prompt:**
```text
Write `src/styles/tokens.css` for RESILIA.
- Define every CSS custom property listed in Contract §3.9 "Tokens" on :root with exactly those names and values.
- Add derived tokens:
  - --rs-surface-hover: rgba(40,68,54,0.95);
  - --rs-primary-soft: rgba(47,191,113,0.18);
  - --rs-danger-soft: rgba(255,90,95,0.18);
  - --rs-warning-soft: rgba(255,176,32,0.18);
  - --rs-accent-soft: rgba(62,199,255,0.16);
  - --rs-focus: 0 0 0 3px rgba(62,199,255,0.6);
  - --rs-transition: 180ms var(--rs-ease).
- body.rs-large-text { --rs-font-size: 18px; }
- @media (max-width: 900px) { :root { --rs-sidepanel-w: 240px; --rs-topbar-h: 52px; } }
- color-scheme: dark on :root.
No selectors other than :root, body.rs-large-text and the media query. Follow rules R1–R10.
```

---

### F10 · `src/styles/global.css`
**Purpose & scope:** Reset, base typography, every shared `rs-` class, and all keyframes. Component-specific layout stays inline in components.
**Dependencies:** tokens from F09 (variables only).
**Exports:** classes and keyframes in contract 3.9.

**Build prompt:**
```text
Write `src/styles/global.css` for RESILIA. Use only variables from tokens.css.

1. Reset and base:
   - *, *::before, *::after { box-sizing: border-box }
   - html, body, #root { height: 100%; margin: 0 }
   - body: font-family var(--rs-font-body); font-size var(--rs-font-size); color var(--rs-text);
     background radial-gradient(1200px 800px at 20% 10%, var(--rs-bg-grad-1), var(--rs-bg) 60%, var(--rs-bg-grad-2));
     overflow hidden; -webkit-font-smoothing antialiased; user-select none.
   - h1–h4 use var(--rs-font-display).
   - :focus-visible outline none + box-shadow var(--rs-focus).
   - button { font: inherit }
   - Scrollbars: thin, using the border colour.

2. Layout helpers:
   - .rs-app: position fixed, inset 0
   - .rs-screen: position absolute, inset 0, overflow hidden
   - .rs-screen--centered: flex center, column
   - .rs-row: flex, gap var(--rs-gap), align-items center
   - .rs-col: flex column, gap var(--rs-gap)
   - .rs-spacer: flex 1
   - .rs-grid-2: grid, 2 columns, gap
   - .rs-divider: 1px border-colour line, margin 10px 0
   - .rs-scroll: overflow auto, overscroll-behavior contain
   - .rs-sr-only: the standard visually-hidden pattern
   - .rs-kbd: small monospace key cap

3. Components (every class from §3.9 with all modifiers):
   - .rs-panel: glassy surface (background var(--rs-surface), backdrop-filter blur(10px),
     border 1px var(--rs-border), radius var(--rs-radius-md), shadow var(--rs-shadow), padding 14px).
     .rs-panel__title: display font, 15px, uppercase letter-spacing .06em, dim text.
   - .rs-card: surface-2, border, radius-md, padding 12px, transition. Hover lifts translateY(-2px) and
     uses surface-hover. --selected: 2px accent border + glow shadow. --locked: opacity .55, grayscale .6.
   - .rs-btn: inline-flex, gap 8px, padding 10px 16px, radius 999px, border 1px var(--rs-border),
     background surface-2, text colour, weight 700, cursor pointer, transition var(--rs-transition).
     Hover brightness 1.1 and translateY(-1px). Active scale .97.
     - --primary: gradient primary → primary-strong, dark text
     - --ghost: transparent
     - --danger: danger background
     - --icon: 40×40 circle, padding 0, centered
     - --lg: padding 16px 30px, 18px font
     - --glow: animation rs-glow-pulse 2s infinite
     - [disabled]: opacity .45, cursor not-allowed, no transform
   - .rs-badge (small pill) with tone modifiers using the *-soft backgrounds.
   - .rs-chip: like a badge but larger, with an icon gap.
   - .rs-meter (8px track, radius) and .rs-meter__fill (transition width .4s; colour via inline style).
   - .rs-modal-backdrop: fixed inset 0, rgba(4,10,8,.6), blur(4px), flex center, z-index 50, fade-in.
   - .rs-modal: solid surface, radius-lg, max-width min(920px, 94vw), max-height 88vh, flex column, pop-in.
     __header / __body (scrollable) / __footer.
   - .rs-tabs and .rs-tab (--active uses a primary underline).
   - .rs-input: dark field, border, radius-sm, padding 12px 14px, 16px font.
   - .rs-slider: styled range with accent thumb.
   - .rs-toggle: pill switch built from a checkbox + span.
   - .rs-tooltip: absolute, small dark bubble, appears on parent :hover/:focus-within via a
     .rs-has-tooltip parent class.
   - .rs-toast-stack: fixed bottom 84px right 16px, z-index 70, column-reverse.
     .rs-toast: slide-in-right, with tone left border colours.

4. Keyframes (all of them):
   rs-fade-in, rs-pop-in (scale .92→1), rs-slide-up, rs-slide-in-right, rs-float (translateY ±6px),
   rs-pulse-ring (scale 1→1.6, fade), rs-shake (translate jitter ±6px), rs-grow-up (scaleY 0→1 from bottom),
   rs-coin-pop (rise + fade), rs-blink (opacity), rs-spin (rotate 360), rs-sway (rotate ±4deg),
   rs-wave (translateX ±3px), rs-ken-burns (scale 1→1.08 + slight translate), rs-water-rise (translateY 100%→0),
   rs-heat-shimmer (skewX ±1deg + hue), rs-flicker (opacity stutter), rs-glow-pulse (box-shadow accent glow),
   rs-star-burst (scale 0→1.2→1 + rotate), rs-smoke (rise + scale + fade).

5. Tutorial target: .rs-tutorial-target { outline: 3px solid var(--rs-accent); outline-offset: 3px;
   animation: rs-glow-pulse 1.6s infinite; }

6. Accessibility modifiers:
   - body.rs-reduced-motion *, ::before, ::after { animation-duration: .001ms !important;
     animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
   - body.rs-colorblind: .rs-badge--danger and .rs-badge--success add a ✕ / ✓ via ::before.

Follow rules R1–R10.
```

---

### F11 · `src/types/game.ts`
**Purpose & scope:** All shared TypeScript types. No runtime code.
**Dependencies:** none.
**Exports:** every type and interface in Contract §3.2.

**Build prompt:**
```text
Write `src/types/game.ts` for RESILIA.
Reproduce Contract §3.2 EXACTLY, character for character in names, members, member types, unions and order.
- Keep the doc comments shown.
- Do not add, remove or rename anything. Do not add runtime values (types and interfaces only).
- Ensure every referenced type is declared in this file (forward references inside one module are fine).
- The file must compile under strict mode with zero imports.
Follow rules R1–R10.
```

---

### F12 · `src/config/constants.ts`
**Purpose & scope:** All tunable constants, balance numbers, colours, layer metadata and defaults.
**Dependencies:** types from `@/types/game`.
**Exports:** every constant in Contract §3.3.

**Build prompt:**
```text
Write `src/config/constants.ts` for RESILIA.
Reproduce Contract §3.3 EXACTLY: same export names, same values, same `as const` usage, same import list.
- Keep all keys and numbers.
- Every Record must be exhaustive over its key type so TypeScript proves completeness. LAYER_META and
  CATEGORY_META cover all members; TERRAIN_COLORS covers all six terrains.
- No functions, no runtime logic beyond literals.
Follow rules R1–R10.
```

---

### F13 · `src/utils/helpers.ts`
**Purpose & scope:** Pure helper functions shared by engine and UI: math, RNG, IDs, formatting, templating. No game rules.
**Dependencies:** types `Coord`, `CPIClass` from `@/types/game`; `CPI_CLASSES` from `@/config/constants`.
**Exports:** exactly the signatures in Contract §3.10.

**Build prompt:**
```text
Write `src/utils/helpers.ts` implementing EXACTLY the exported signatures in Contract §3.10.

Math:
- clamp: if Number.isNaN(v) return min; else Math.min(max, Math.max(min, v)).
- clamp01 = clamp(v, 0, 1).
- lerp = a + (b - a) * t.
- round1 = Math.round(v * 10) / 10.
- safeDiv returns fallback when !isFinite(d) || d === 0 || !isFinite(n / d).
- dist = Math.hypot(dx, dy); chebyshev = max(|dx|, |dy|).

IDs and randomness:
- makeId: module-level counter; return `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2,6)}`.
- createRng: mulberry32 with the seed coerced to uint32. Returns a closure giving floats in [0,1).
- hashString: FNV-1a 32-bit, unsigned result.
- pickWeighted: sum the positive weights. If the total <= 0 return null. Roll rng()*total and walk the entries
  in Object.keys order; return the key typed as T.

Formatting:
- formatCredits(v, unlimited):
  - if unlimited → '∞ cr.'
  - else round, group with en-US locale, use the true minus sign '−' for negatives, suffix ' cr.'
- formatNumber: Intl.NumberFormat('en-US', { maximumFractionDigits: decimals ?? 0 }).
- formatPct: clamp nothing; Math.round(ratio * 100 * 10^d) / 10^d + '%' (default 0 decimals).
- formatSigned: '+' for > 0, '−' for < 0, '' for 0, plus formatNumber(|v|, decimals).
- fillTemplate: replace /\{(\w+)\}/g with String(vars[key]) when present, else leave the token intact.

Other:
- deepClone: use structuredClone when typeof structuredClone === 'function', else JSON.parse(JSON.stringify(v)).
- coordKey: `${x},${y}`.
- cpiClassFor: the first CPI_CLASSES entry with total >= min (the array is sorted descending). Fall back to the
  last entry.

Add a short JSDoc line to every function. No side effects at import time other than the counter.
Follow rules R1–R10.
```

---

### F14 · `src/core/eventBus.ts`
**Purpose & scope:** A typed publish/subscribe bus for cross-cutting game events. Has no knowledge of the store or React.
**Dependencies:** types from `@/types/game` (`BuildingTypeId`, `PlacementFailReason`, `BuildingDesign`, `LayerId`, `SimSpeed`, `TickEvent`, `ObjectiveStatus`, `StageId`, `ScenarioId`, `SandboxMode`, `ActiveDisaster`, `PrepDecision`, `DisasterReport`, `AchievementId`, `KnowledgeTopicId`, `ScreenId`).
**Exports:** `GameEventMap`, `GameEventName`, `GameEventHandler`, `eventBus` (Contract §3.7).

**Build prompt:**
```text
Write `src/core/eventBus.ts` implementing Contract §3.7 exactly.
- Export interface GameEventMap with the exact event keys and payload types shown.
- Export GameEventName and GameEventHandler.
- Implement eventBus as a const object backed by `const listeners = new Map<GameEventName, Set<(p: unknown) => void>>()`.
  - on(event, handler): adds the handler and returns an unsubscribe function that calls off.
  - off: removes the handler; deletes an empty Set.
  - emit: iterate over a COPY of the Set (handlers may unsubscribe during emit). Call each inside try/catch;
    on error console.warn('[RESILIA] event handler failed:', event, err).
  - clear(): empties the map.
- Keep generic typing tight (no any). The internal cast from GameEventHandler<K> to (p: unknown) => void is
  allowed and must be commented.
- No other exports and no side effects.
Follow rules R1–R10.
```

---

### F15 · `src/core/saveSystem.ts`
**Purpose & scope:** localStorage read, write, validate and migrate for `SaveData`. Pure persistence; no store access.
**Dependencies:**
- types `SaveData`, `CampaignProgress`, `StageId`, `CityState`, `Settings`, `PlayerProfile`
- `SAVE_KEY`, `SAVE_VERSION`, `DEFAULT_SETTINGS`, `STAGE_ORDER`, `MAX_SNAPSHOTS` from constants

**Exports:**
- `createDefaultCampaign(): CampaignProgress`
- `createDefaultSave(): SaveData`
- `validateSave(raw: unknown): SaveData | null`
- `loadSave(): SaveData`
- `writeSave(data: SaveData): boolean`
- `clearSave(): void`
- `isStorageAvailable(): boolean`

**Build prompt:**
```text
Write `src/core/saveSystem.ts` for RESILIA (localStorage persistence of SaveData, Contract §3.2 + §3.12).

createDefaultCampaign():
- stages = Object.fromEntries(STAGE_ORDER.map(id => [id, { completed:false, stars:0, bestCpi:0, attempts:0 }]))
  typed as Record<StageId, StageProgress>
- campaignComplete false, bonusCredits 0
- unlockedBuildings: ['road','house','hospital','gas_plant','water_tower','park','tree_grove']

createDefaultSave():
- { version: 1, profile: null, settings: {...DEFAULT_SETTINGS}, campaign: createDefaultCampaign(),
    achievements: {}, journal: [], sandbox: null, snapshots: [], inspectorOpens: 0 }
- If window.matchMedia('(prefers-reduced-motion: reduce)').matches, default reducedMotion true
  (guard for window being undefined).

isStorageAvailable():
- try setItem / removeItem of '__rs_test__'; return false on any error.

validateSave(raw): defensive structural validation. Never throw.
- Must be a non-null object with version === SAVE_VERSION. Otherwise return null.
- profile: null or an object with a nickname string; fill missing booleans with false and createdAt with
  Date.now().
- settings: merge DEFAULT_SETTINGS with only the known keys whose value type matches the default's type.
- campaign: start from createDefaultCampaign() and copy each known stage's fields when they have the right
  types:
  - stars clamped 0..3, attempts >= 0
  - campaignComplete boolean
  - bonusCredits a finite number >= 0
  - unlockedBuildings: an array of strings, kept as-is
- achievements: keep entries whose value is a finite number.
- journal: an array of strings, de-duplicated.
- sandbox: keep only if it is an object with scenarioId 'meadowbrook' | 'stonecliff', sandboxMode
  'creative' | 'survival', and a city object for which isCityShapeValid(city) passes. Otherwise null.
- snapshots: keep valid ones (isCityShapeValid), at most MAX_SNAPSHOTS.
- inspectorOpens: a finite number >= 0, else 0.

isCityShapeValid (internal):
- grid.width / grid.height positive integers
- grid.tiles is an array of length width*height
- buildings is an object
- money is a finite number
- day is a finite number
- stats is an object
- environment has 4 finite numbers

loadSave():
- if storage is unavailable → createDefaultSave()
- read SAVE_KEY; if null → default
- JSON.parse inside try
- validateSave
- if invalid → console.warn('[RESILIA] save data was invalid and has been reset') and return the default

writeSave(data):
- try localStorage.setItem(SAVE_KEY, JSON.stringify(data)); return true
- on error (for example quota) → console.warn once per session and return false

clearSave(): try removeItem.

No React, no store imports. Follow rules R1–R10.
```

---

### F16 · `src/core/gameDirector.ts`
**Purpose & scope:**
- The single glue layer that turns events into cross-cutting side effects:
  - Pip contextual reactions
  - sound effects
  - achievement checks
  - tutorial advancement
  - journal discovery
  - autosave
  - the `beforeunload` sandbox save
- It never renders UI and never contains game rules.

**Dependencies:**
- `@/core/eventBus` (`eventBus`)
- `@/core/saveSystem` (`writeSave`)
- `@/audio/audioManager` (`audio`, `SfxName`)
- `@/data/mascotScript` (`pickLine`, `placementReaction`, `disasterWarningLine`)
- `@/data/buildings` (`BUILDINGS`)
- `@/data/knowledge` (`BUILDING_SCIENCE`)
- `@/data/campaign` (`getStage`)
- constants (`AUTOSAVE_DEBOUNCE_MS`, `STAGE_ORDER`)
- type `useGameStore` (typeof) from `@/store/useGameStore`
- types `AchievementId`

**Exports:** `export function initGameDirector(store: typeof useGameStore): () => void`.

**Build prompt:**
```text
Write `src/core/gameDirector.ts` exporting initGameDirector(store), which returns a dispose function that
removes every subscription.
Use store.getState() to read and call actions. Import the store only as a type
(`import type { useGameStore } from '@/store/useGameStore'`).

A) SOUND (audio.play):
| Event | Sound |
|---|---|
| ui:click | 'click' |
| build:placed | 'place' (and 'coin' if cost > 0) |
| build:failed | 'error' |
| build:removed | 'remove' |
| build:repaired | 'coin' |
| objective:completed | 'success' |
| stage:completed | 'complete' |
| campaign:completed | 'complete' |
| achievement:unlocked | 'unlock' |
| disaster:warning | 'warning' |
| disaster:impact | 'quake' for earthquake, 'flood' for flood, 'fire' for wildfire, 'warning' otherwise |
| screen:changed | 'whoosh' |

B) PIP REACTIONS (store.getState().say / sayLines). Do not react while a tutorial step is active, except
   build:failed.
- build:failed:
  - say(placementReaction(reason, BUILDINGS[type].name), 'concerned', { priority:'high' }).
  - Increment a local failure count per session.
  - On the 3rd consecutive failure (reset on build:placed), also say(pickLine('repeated_failures',{}),
    'thinking').
- money:insufficient → say(pickLine('insufficient_funds', { needed, available }), 'concerned').
- build:placed:
  - first player building ever (local flag + achievements.first_building absent)
    → pickLine('first_building', { name }), 'celebrating'.
  - Otherwise, with 35% probability, pickLine('build_success', { name }), 'happy', priority 'low'.
- objective:completed → pickLine(optional ? 'optional_done' : 'objective_done', { label }), 'excited'.
- town:checked with allMainDone false → name the first unfinished main objective:
  pickLine('check_not_yet', { label, detail }), 'thinking'.
- sim:tick events:
  - power_shortage → pickLine('shortage_power', {}), 'concerned'
  - water_shortage → 'shortage_water'
  - bankrupt_warning → 'bankrupt_warning'
  - population_milestone → 'population_milestone' with { value }
  - Each message kind at most once every 10 sim days (keep a lastDay map).
- disaster:warning → say(disasterWarningLine(disaster.type, disaster.warningDaysLeft), 'surprised',
  { priority:'high' }).
- disaster:recovered → pickLine(report.buildingsDestroyed === 0 ? 'disaster_survived' : 'disaster_bad', {}).
- stage:completed → handled by sessionSlice (successLines); only play sound here.

C) TUTORIAL ADVANCE (store.getState().advanceTutorial). Map events to triggers:
- catalogue:selected (type non-null) → { event:'catalogueSelect', building:type }
- build:placed → { event:'placed', building:type }
- building:selected (uid non-null) → { event:'selected' }
- layer:changed → { event:'layer', layer }
- town:checked → { event:'checkTown' }
- speed:changed → { event:'speed' }
- designer:confirmed → { event:'designerConfirm' }

D) ACHIEVEMENTS (store.getState().unlockAchievement):
| Trigger | Achievement |
|---|---|
| build:placed, any | first_building |
| build:placed, road | first_road |
| build:placed, bridge | bridge_builder |
| stage:completed stage01 | healthy_community |
| stage:completed stage02 | energy_explorer |
| stage:completed stage03 | water_expert |
| stage:completed stage04 | connector |
| stage:completed stage05 | flood_guardian |
| stage:completed stage06 | quake_engineer |
| stage:completed with stars === 3 | three_stars |
| campaign:completed | master_planner |
| sandbox:started | sandbox_pioneer |
| disaster:recovered with buildingsDestroyed === 0 and session mode sandbox | disaster_survivor |
| topic:discovered, journal length >= 10 | scientist |

Plus checks on sim:tick:
- city.stats.population.population >= 1000 → growing_city
- sandbox and city.stats.cpi.environmental >= 18 → green_city
- sandbox survival, day >= 100, loan === 0, money > 0 → zero_debt

E) JOURNAL:
- inspector:opened → for each topic in BUILDING_SCIENCE[type].topics call discoverTopic.
- layer:changed with layer 'pollution' → discoverTopic('pollution').
- disaster:impact → discoverTopic('disaster_lifecycle').
- stage:completed → for each topic in getStage(stageId).lesson.topics call discoverTopic.

F) AUTOSAVE:
- store.subscribe((state, prev) => …). If any of profile, settings, campaign, achievements, journal,
  sandboxSave, snapshots or inspectorOpens changed by reference, schedule a debounced
  writeSave(state.buildSaveData()) after AUTOSAVE_DEBOUNCE_MS.
- Skip while !state.hydrated.
- If only sandboxSave/snapshots changed and settings.autosave is false, skip. Profile and campaign changes
  always save.
- Also add window 'beforeunload': if session?.mode === 'sandbox' and city exists, call saveSandboxNow()
  then writeSave(buildSaveData()) synchronously.

Dispose:
- unsubscribe every eventBus listener and the store subscription
- clear timers
- remove the beforeunload listener

Never throw. Follow rules R1–R10.
```

---

### F17 · `src/data/buildings.ts`
**Purpose & scope:** Static definitions of all 22 building types. Data only; no logic beyond trivial lookups.
**Dependencies:** types `BuildingDef`, `BuildingTypeId`, `BuildingCategory`, `MaterialId` from `@/types/game`; `CATEGORY_ORDER` from constants.
**Exports:**
- `BUILDINGS: Record<BuildingTypeId, BuildingDef>`
- `BUILDING_ORDER: BuildingTypeId[]`
- `ALL_MATERIAL_IDS: MaterialId[]`
- `getBuilding(id: BuildingTypeId): BuildingDef`
- `buildingsByCategory(ids: BuildingTypeId[]): { category: BuildingCategory; items: BuildingDef[] }[]`

**Build prompt:**
```text
Write `src/data/buildings.ts` for RESILIA.

1. ALL_MATERIAL_IDS = ['timber','bamboo','concrete','steel','aluminum','recycled_composite'].
2. BUILDINGS: Record<BuildingTypeId, BuildingDef> containing all 22 buildings. Every field must match Contract
   §3.4 exactly:
   - id, name, category, icon, baseCost, upkeep, powerDemand, powerCapacity, energySource, waterDemand,
     waterSupply, waterStorage, recycleShare, housing, jobs, income, pollution, service, serviceRadius
   - needsRoad / needsPower / needsWater, requiresAdjacentWater, isRoadLike, allowedTerrain
   - designable, defaultFloors, maxFloors, allowedMaterials, defaultMaterial
   - isEssential, buildable, removable, floorHeightPx, bodyColor, roofColor
   Where the table says "no (1/1) · X · X", set designable false, defaultFloors 1, maxFloors 1,
   allowedMaterials [X], defaultMaterial X (town_hall: 2/2).
3. description: one clear sentence on what the building does in the simulation, with real numbers from the
   table. Examples:
   - hospital: "Treats residents within 4 tiles. Needs road, power and water to operate."
   - solar_farm: "500 kW peak panels. Daily energy = P × sun hours × 0.8; produces nothing at night or in
     storms."
   funFact: one short, true, kid-friendly fact. Examples:
   - wind_turbine: "Doubling wind speed gives about 8× the power, because power grows with v³."
   - levee: "The Netherlands protects land below sea level with dikes and levees."
4. BUILDING_ORDER: all ids in CATEGORY_ORDER category order, keeping table order within a category.
5. getBuilding(id) returns BUILDINGS[id].
6. buildingsByCategory(ids): group the given ids (filtering out non-buildable ones and preserving
   CATEGORY_ORDER), omitting empty categories.
Export as `const` objects typed with the contract types (no `as const` on BUILDINGS).
Follow rules R1–R10.
```

---

### F18 · `src/data/materials.ts`
**Purpose & scope:** Static material definitions and display helpers for property bars.
**Dependencies:** types `MaterialDef`, `MaterialId`.
**Exports:**
- `MATERIALS: Record<MaterialId, MaterialDef>`
- `MATERIAL_ORDER: MaterialId[]`
- `MATERIAL_PROPERTY_BARS: { key: 'strength' | 'ductility' | 'durability' | 'carbonIndex' | 'costFactor'; label: string; max: number; higherIsBetter: boolean; help: string }[]`

**Build prompt:**
```text
Write `src/data/materials.ts` for RESILIA.

- MATERIALS: Record<MaterialId, MaterialDef> with the six materials and EXACT values from Contract §3.5.
- description: two sentences — real-world behaviour plus its trade-off in the game. Examples:
  - steel: "Very strong and ductile, so it bends instead of snapping in earthquakes. Expensive and carbon-heavy
    to produce."
  - bamboo: "A fast-growing grass that is surprisingly strong in tension and very low-carbon. Limited to
    3 floors and decays faster."
- MATERIAL_ORDER = ['timber','bamboo','concrete','steel','aluminum','recycled_composite'].
- MATERIAL_PROPERTY_BARS:
  - strength: max 100, higherIsBetter true, help "Resists crushing and bending loads"
  - ductility: max 1, higherIsBetter true, help "Bends without breaking — vital in earthquakes"
  - durability: max 100, higherIsBetter true, help "Resists weather, water and ageing"
  - carbonIndex: max 100, higherIsBetter false, help "Relative CO₂ from making the material"
  - costFactor: max 2, higherIsBetter false, help "Price multiplier vs concrete (1.0)"
Data only. Follow rules R1–R10.
```

---

### F19 · `src/data/disasters.ts`
**Purpose & scope:** Static definitions for the 7 disaster types (text, science, intensity, temporary effects, colours) and the preparation-decision labels.
**Dependencies:** types `DisasterDef`, `DisasterType`, `PrepDecision`.
**Exports:**
- `DISASTERS: Record<DisasterType, DisasterDef>`
- `DECISION_INFO: Record<PrepDecision, { title: string; icon: string; description: string; effect: string }>`
- `DISASTER_LESSONS: Record<DisasterType, string[]>`

**Build prompt:**
```text
Write `src/data/disasters.ts` for RESILIA.

DISASTERS (all 7):
| id | name | icon | category | defaultIntensity | durationDays | warningBaseDays | resistanceKey | effect (temperatureDelta, rainfallMultiplier, powerSupplyMultiplier, waterSupplyMultiplier, happinessDelta) | color |
|---|---|---|---|---|---|---|---|---|---|
| earthquake | Earthquake | 🌋 | natural | 70 | 0 | 2 | 'quake' | (0, 1, 1, 1, -5) | #b91c1c |
| flood | Flood | 🌊 | natural | 75 | 0 | 3 | 'flood' | (0, 1, 1, 0.9, -5) | #1d4ed8 |
| wildfire | Wildfire | 🔥 | natural | 70 | 0 | 2 | 'fire' | (2, 1, 1, 1, -6) | #ea580c |
| heatwave | Heatwave | 🥵 | natural | 60 | 5 | 3 | null | (12, 0.5, 0.9, 1, -10) | #f97316 |
| drought | Drought | 🏜️ | natural | 60 | 7 | 4 | null | (4, 0, 1, 0.5, -6) | #a16207 |
| blackout | Grid Blackout | 🌑 | human | 60 | 2 | 1 | null | (0, 1, 0.3, 1, -8) | #334155 |
| smog | Smog Crisis | 🌫️ | human | 60 | 5 | 1 | null | (0, 1, 1, 1, -15) | #6b7280 |

For each: description (two sentences, plain), science (two to three sentences on the real mechanism), and
formula:
- earthquake: 'Impact = Hazard × Exposure × Vulnerability; Damage = max(0, shaking − resistance) × 1.2'
- flood: 'Q = C · i · A (Rational Method)'
- wildfire: 'Spread risk rises near forests and with flammable materials'
- heatwave: 'Q_h = Q₀(1 + α·ΔT)'
- drought: 'ΔS = Q_in − Q_out'
- blackout: 'Energy balance = Production − Demand'
- smog: 'AQ = 100 − 1.5 × pollution'

DECISION_INFO:
- reinforce: "Reinforce structures" 🧰 — "Emergency bracing on every building." effect "+15 resistance this event"
- protect_services: "Protect essential services" 🏥 — "Sandbags, generators and crews for hospitals, power and
  water." effect "Essential buildings take 50% damage"
- evacuate: "Warn & evacuate" 📢 — "Sirens and shelters move people out of danger." effect "70% fewer affected
  residents"
- save_money: "Save the budget" 💰 — "Spend nothing now and hope for the best." effect "No protection"

DISASTER_LESSONS: per type, 3 short lessons, for example:
- earthquake: ["Ductile materials like steel bend instead of breaking.", "Tall buildings shake more — every
  floor reduced resistance by 3.", "Soft sandy or wet soil amplifies shaking; bedrock reduces it."]
- flood: levees, green space lowering runoff, building away from low riverbanks.
- etc. for all 7.

Data only. Follow rules R1–R10.
```

---

### F20 · `src/data/scenarios.ts`
**Purpose & scope:** The two sandbox villages and their opportunity-cost trade-offs.
**Dependencies:** types `ScenarioDef`, `ScenarioId`.
**Exports:** `SCENARIOS: Record<ScenarioId, ScenarioDef>`, `SCENARIO_ORDER: ScenarioId[]`, `SANDBOX_BONUS_CAP: number` (= 20000).

**Build prompt:**
```text
Write `src/data/scenarios.ts` for RESILIA. These are the two sandbox villages the player chooses between after
the campaign. Each one is a real opportunity cost.

meadowbrook:
- name "Meadowbrook Valley", icon "🌾", tagline "Gentle land, gentle budget."
- width 24, height 24, seed 1337
- terrain: river true, coast 'none', hilliness 0.25, forestDensity 0.35, rockiness 0.1, wetlandChance 0.35,
  lakeCount 1
- startingMoney 30000
- environment: temperatureC 21, rainfallMm 6, sunHours 5.5, windSpeedMs 5.5
- modifiers: taxMultiplier 0.85, terrainCostMultiplier 1.0, hazardFrequency 0.004,
  hazardWeights { flood: 0.5, heatwave: 0.3, wildfire: 0.2 }, immigrationMultiplier 1.0,
  baselinePollution 0, windBonusMs 0
- pros: ["Low environmental cost — clean air from day one", "Flat, cheap land to build on",
  "Rare natural hazards"]
- cons: ["Smaller starting budget", "Rural tax base: −15% tax income", "Weak winds for turbines"]
- opportunityCost: "Choosing Meadowbrook trades money for safety: you start poorer, but nature is on your side."
- hazards ['flood','heatwave','wildfire']

stonecliff:
- name "Stonecliff Coast", icon "⛰️", tagline "Rich port. Rough land."
- width 24, height 24, seed 4242
- terrain: river false, coast 'east', hilliness 0.75, forestDensity 0.2, rockiness 0.6, wetlandChance 0.15,
  lakeCount 0
- startingMoney 70000
- environment: temperatureC 27, rainfallMm 3, sunHours 7, windSpeedMs 7.5
- modifiers: taxMultiplier 1.25, terrainCostMultiplier 1.4, hazardFrequency 0.012,
  hazardWeights { earthquake: 0.35, flood: 0.3, wildfire: 0.15, heatwave: 0.2 }, immigrationMultiplier 0.7,
  baselinePollution 12, windBonusMs 1.5
- pros: ["Huge starting budget", "+25% tax from the busy port", "Strong coastal winds and sunshine"]
- cons: ["Old quarry pollution (+12 baseline)", "Hills cost 40% more to build on",
  "3× more frequent disasters", "Workers are scarce: −30% immigration"]
- opportunityCost: "Choosing Stonecliff trades safety for money: you can afford more, but the land, the air and
  the hazards fight back."
- hazards ['earthquake','flood','wildfire','heatwave']

description: 2–3 vivid sentences each.
SCENARIO_ORDER = ['meadowbrook','stonecliff']; SANDBOX_BONUS_CAP = 20000.
Data only. Follow rules R1–R10.
```

---

### F21 · `src/data/intro.ts`
**Purpose & scope:** Script for the opening cinematic (scene order, narration, timing, visual IDs).
**Dependencies:** none (local types only).
**Exports:**
- `type IntroVisual = 'settlement' | 'industry' | 'depletion' | 'disasters' | 'innovation' | 'title'`
- `interface IntroScene { id: string; kicker: string; lines: string[]; visual: IntroVisual; durationMs: number; tint: string }`
- `INTRO_SCENES: IntroScene[]`
- `INTRO_SKIP_HINT: string`

**Build prompt:**
```text
Write `src/data/intro.ts` for RESILIA's opening cinematic (a narrated, mission-briefing-style intro that
explains why the world needs sustainable engineers).

Export the IntroVisual type, the IntroScene interface (exact shape in the file header) and INTRO_SCENES with 6
scenes, in order:
1. id 'origins', visual 'settlement', kicker "10,000 years ago", tint '#f4a259', durationMs 7000, lines:
   ["People settled beside rivers and built the first villages.", "Every house, field and road changed the land
   a little."]
2. 'industry', 'industry', kicker "The industrial age", tint '#8d6e63', 7000:
   ["Factories and engines made life faster and richer…", "…but smoke filled the sky, and rivers turned
   grey."]
3. 'depletion', 'depletion', kicker "The cost of growth", tint '#6b7280', 7500:
   ["Underground resources began to run out.", "Growth paid for today was borrowed from tomorrow's
   environment."]
4. 'disasters', 'disasters', kicker "A warning", tint '#ef4444', 7500:
   ["Floods, earthquakes and heatwaves hit cities that were not ready.", "People blamed the leaders — few
   understood how hard budgets really are."]
5. 'innovation', 'innovation', kicker "A new way", tint '#2fbf71', 8000:
   ["Engineers began to think differently: wind, sun, waves, clean water, smarter cities.", "Build
   intelligently. Live sustainably. Prepare for uncertainty."]
6. 'finale', 'title', kicker "Your mission", tint '#3ec7ff', 6000:
   ["Now it is your turn, engineer.", "Welcome to RESILIA."]

INTRO_SKIP_HINT = "Press Esc or Skip to jump ahead".
Data only. Follow rules R1–R10.
```

---

### F22 · `src/data/mascotScript.ts`
**Purpose & scope:** All of Pip's reusable dialogue templates and pure line-picking helpers. Stage-specific lines live in stage files.
**Dependencies:** types `PlacementFailReason`, `DisasterType`; `fillTemplate` from helpers; `MASCOT_NAME`.
**Exports:**
- `type ReactionKey` (the union listed below)
- `REACTIONS: Record<ReactionKey, string[]>`
- `pickLine(key: ReactionKey, vars: Record<string, string | number>, rng?: () => number): string`
- `placementReaction(reason: PlacementFailReason, buildingName: string): string`
- `disasterWarningLine(type: DisasterType, days: number): string`
- `PIP_QUESTIONS: { id: PipQuestion; label: string; icon: string }[]`

**Build prompt:**
```text
Write `src/data/mascotScript.ts` for RESILIA's mascot Pip, a cheerful, encouraging eco-robot who explains
the science simply and never shames.

ReactionKey union, exactly these keys:
'welcome_new' | 'welcome_back' | 'first_building' | 'build_success' | 'repeated_failures' |
'insufficient_funds' | 'objective_done' | 'optional_done' | 'check_not_yet' | 'check_all_done' |
'stage_complete' | 'campaign_complete' | 'sandbox_start_meadowbrook' | 'sandbox_start_stonecliff' |
'hint_none_left' | 'what_now_done' | 'explain_none' | 'tutorial_done' | 'shortage_power' | 'shortage_water' |
'bankrupt_warning' | 'population_milestone' | 'disaster_survived' | 'disaster_bad' | 'undo_done' |
'undo_empty' | 'paused_stage' | 'induced_smog' | 'induced_blackout' | 'induced_drought' | 'loan_taken' |
'snapshot_saved'

REACTIONS: 2–4 varied lines per key, using {placeholders} where useful. Placeholder names:
- welcome_new/welcome_back: {name}
- first_building/build_success: {name} (the building name)
- insufficient_funds: {needed}, {available}
- objective_done/optional_done: {label}
- check_not_yet: {label}, {detail}
- population_milestone: {value}
Lines must be short (≤ 160 chars), friendly, and explain the science or the next step. Examples:
- shortage_power: "Lights are flickering! Demand is higher than production — add generation or cut demand
  with efficient windows."
- induced_smog: "Our air has been unhealthy for days. Too many polluters and too few trees caused this one."

pickLine:
- choose rng ? floor(rng()*len) : Math.random
- return fillTemplate(line, vars); return '' if the key is missing.

placementReaction(reason, name) — one specific, explanatory line per reason:
- out_of_bounds: "That spot is off the map."
- occupied: "Something is already there. Bulldoze it first or pick an empty tile."
- terrain: "A {name} can't be built on that ground — check its allowed terrain."
- needs_water_adjacent: "A {name} must touch a river, lake or sea tile."
- insufficient_funds: "We can't afford that {name} yet. Earn more, take a loan, or choose cheaper materials."
- not_available: "That building isn't available in this mission."
- too_steep: "That slope is too steep for a {name}. Steep peaks only fit roads, turbines, sensors and trees."
Fill {name} with buildingName.

disasterWarningLine(type, days): "⚠️ {Name} expected in {days} day(s)!" plus one type-specific prep tip.
Examples:
- earthquake: "Reinforce tall buildings."
- flood: "Levees and parks help."
- wildfire: "Keep fire stations near forests."
- heatwave: "Make sure power can cover extra cooling."
- drought: "Store and recycle water."
- blackout: "Batteries keep hospitals running."
- smog: "Cut polluters and plant trees."
Use DISASTERS-independent hard-coded names so this file has no data imports.

PIP_QUESTIONS (import type PipQuestion):
- what_now "What should I do?" 🧭
- why_important "Why is this important?" 💡
- explain_building "Explain this building" 🏗️
- hint "Give me a hint" 🔍

No React or store. Follow rules R1–R10.
```

---

### F23 · `src/data/achievements.ts`
**Purpose & scope:** Achievement display definitions only. Unlock logic lives in gameDirector.
**Dependencies:** types `AchievementDef`, `AchievementId`.
**Exports:** `ACHIEVEMENTS: Record<AchievementId, AchievementDef>`, `ACHIEVEMENT_ORDER: AchievementId[]`.

**Build prompt:**
```text
Write `src/data/achievements.ts` for RESILIA with all 17 AchievementIds:
| id | title | icon | description |
|---|---|---|---|
| first_building | First Building | 🧱 | Place your first building. |
| first_road | First Road | 🛣️ | Lay your first road tile. |
| bridge_builder | Bridge Builder | 🌉 | Build a bridge across water. |
| healthy_community | Healthy Community | 🏥 | Complete Stage 1: Outbreak. |
| energy_explorer | Energy Explorer | ⚡ | Complete Stage 2: Lights Out. |
| water_expert | Water Expert | 💧 | Complete Stage 3: Thirsty Town. |
| connector | Master Connector | 🔗 | Complete Stage 4: Bridge the River. |
| flood_guardian | Flood Guardian | 🌊 | Complete Stage 5: Rising Waters. |
| quake_engineer | Quake Engineer | 🌋 | Complete Stage 6: Shaking Ground. |
| master_planner | Master City Planner | 🏆 | Finish the whole campaign. |
| three_stars | Perfectionist | ⭐ | Earn 3 stars on any stage. |
| sandbox_pioneer | Sandbox Pioneer | 🧪 | Start your first sandbox city. |
| green_city | Green City Planner | 🌳 | Reach 18/20 environmental CPI in sandbox. |
| disaster_survivor | Disaster Survivor | 🛡️ | Survive a sandbox disaster with zero buildings destroyed. |
| growing_city | Growing City | 👥 | Reach 1,000 residents. |
| scientist | Young Scientist | 🔬 | Discover 10 knowledge topics. |
| zero_debt | Debt-Free Mayor | 💰 | Reach day 100 in Survival with no loan and positive money. |

ACHIEVEMENT_ORDER follows the table order. Data only. Follow rules R1–R10.
```

---

### F24 · `src/data/knowledge.ts`
**Purpose & scope:** Knowledge-journal topics (science with formulas) and the mapping from building to science topics for the inspector.
**Dependencies:** types `KnowledgeTopic`, `KnowledgeTopicId`, `BuildingTypeId`.
**Exports:**
- `KNOWLEDGE: Record<KnowledgeTopicId, KnowledgeTopic>`
- `KNOWLEDGE_ORDER: KnowledgeTopicId[]`
- `BUILDING_SCIENCE: Record<BuildingTypeId, { topics: KnowledgeTopicId[]; principle: string }>`
- `SIMPLIFICATION_NOTICE: string`

**Build prompt:**
```text
Write `src/data/knowledge.ts` for RESILIA. Each topic has: title, category, icon, summary (2–3 sentences,
age 11+), formula (unicode, or null), variables [{symbol, meaning, unit}], example (one worked numeric example
using game numbers), realWorld (one real-world sentence), gameSimplification (what the game simplifies).

Topics, with formulas:
| id | formula |
|---|---|
| service_coverage | 'covered if distance ≤ radius' (Euclidean d = √(Δx²+Δy²)) |
| energy_balance | 'Balance = Production − Demand;  E = P × t' |
| solar_power | 'E = P × H × η' (P=100 kW, H=6 h, η=0.8 → 480 kWh) |
| wind_power | 'P = ½ ρ A v³ Cp' |
| water_balance | 'ΔS = Q_in − Q_out;  Q = N × q' |
| water_recycling | 'Recycling % = recycled ÷ wastewater × 100' |
| road_networks | 'q = k × v;  U = V ÷ C × 100%' |
| bridges | 'σ = F ÷ A' (load paths over water) |
| flood_runoff | 'Q = C · i · A' (Rational Method) |
| levees | 'Risk = Hazard × Exposure × Vulnerability' |
| earthquake_resistance | 'R = 0.5·strength + 40·ductility − 3·floors + 25·reinforced + soil' |
| material_properties | 'ρ = m ÷ V;  E = σ ÷ ε' |
| factor_of_safety | 'FoS = strength ÷ actual stress' |
| carbon_footprint | 'CO₂ = Σ mᵢ × EFᵢ' |
| city_budget | 'Π = Revenue − Expenses;  Payback = I ÷ S' |
| happiness_index | 'H = 0.25E + 0.25M + 0.20S + 0.15Q + 0.15G' |
| cpi | 'CPI = Σ wᵢ Sᵢ  (20+20+15+15+15+15)' |
| disaster_lifecycle | null (stages: Preparation → Warning → Response → Impact → Recovery → Evaluation) |
| urban_heat | 'Rn = H + LE + G' |
| pollution | 'AQ = 100 − 1.5 × pollution' |

KNOWLEDGE_ORDER: the table order.

BUILDING_SCIENCE: all 22 building types with 1–3 topics and a one-sentence principle. Examples:
- road ['road_networks']
- bridge ['bridges','factor_of_safety']
- house/apartment ['material_properties','earthquake_resistance','factor_of_safety']
- hospital ['service_coverage']
- solar_farm ['solar_power','energy_balance']
- wind_turbine ['wind_power']
- gas_plant ['energy_balance','carbon_footprint','pollution']
- water_tower ['water_balance']
- water_treatment ['water_recycling','water_balance']
- park ['urban_heat','flood_runoff']
- levee ['levees','flood_runoff']
- sensor_hub ['disaster_lifecycle']
- …and so on for every remaining id.

SIMPLIFICATION_NOTICE = "Educational approximation: RESILIA uses simplified, documented models. Real
engineering needs professional analysis, codes and standards."
Data only. Follow rules R1–R10.
```

---

### F25 · `src/data/campaign/index.ts`
**Purpose & scope:** Campaign registry: ordered stage list, lookup, and unlock rules.
**Dependencies:** the 7 stage files (`STAGE_01`…`STAGE_07`), types `StageDef`, `StageId`, `CampaignProgress`, `STAGE_ORDER`.
**Exports:**
- `STAGES: Record<StageId, StageDef>`
- `getStage(id: StageId): StageDef`
- `isStageUnlocked(id: StageId, progress: CampaignProgress): boolean`
- `nextStageId(id: StageId): StageId | null`
- `firstIncompleteStage(progress: CampaignProgress): StageId`
- `totalStars(progress: CampaignProgress): number`

**Build prompt:**
```text
Write `src/data/campaign/index.ts` for RESILIA.
- Import STAGE_01 … STAGE_07 from './stage01_outbreak', './stage02_lightsOut', './stage03_thirstyTown',
  './stage04_bridgeRiver', './stage05_risingWaters', './stage06_shakingGround', './stage07_balancedCity'.
- STAGES maps each StageId to its def. Add a module-level sanity loop that does nothing at runtime except a
  `console.warn('[RESILIA] stage id mismatch', …)` if STAGES[id].id !== id (development guard; no throw).
- getStage(id) returns STAGES[id].
- isStageUnlocked: index 0 is always unlocked; otherwise unlocked iff the previous stage in STAGE_ORDER is
  completed.
- nextStageId: the next id in STAGE_ORDER, or null after the last.
- firstIncompleteStage: the first non-completed stage, else the last stage.
- totalStars: sum of stars.
Follow rules R1–R10.
```

---

### F26 · `src/data/campaign/stage01_outbreak.ts`
**Purpose & scope:** Stage 1 data: a disease outbreak, where the hospital's placement range matters. Also the controls tutorial.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_01: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage01_outbreak.ts` exporting `STAGE_01: StageDef` (data only).

id 'stage01_outbreak', number 1, title "Outbreak", subtitle "Healthcare where it's needed", topic "Service
coverage", icon "🏥".
story: "A fever is spreading through the east side of Greenhollow. Families there are a long walk from any
doctor."
problem: "Build one hospital so that every home is inside its 4-tile service range."
timeMode 'paused'. startingMoney 4500.
environment { temperatureC: 22, rainfallMm: 5, sunHours: 6, windSpeedMs: 6 }.
availableBuildings ['hospital','road']. availableMaterials ['concrete','steel','recycled_composite'].

map (width 12, height 12), copy EXACTLY:
terrain:
"TT........TT"
"T..........T"
"............"
"............"
"............"
"............"
".......w...."
"......ww...."
"............"
"............"
"T..........T"
"TT........TT"
layout (G gas plant, U water tower, H town hall, = road, h house):
"............"
"............"
"............"
".........=h."
"...G....h=h."
"..H========."
"....U...h=h."
"........h=.."
"............"
"............"
"............"
"............"
markers: a { kind:'sick', label:'Fever cases' } marker on each house tile:
(10,3),(8,4),(10,4),(8,6),(10,6),(8,7).

objectives:
- { id:'cover', label:'Every home inside hospital range', optional:false,
    spec:{ kind:'coverage', service:'health', minPct:1 } }
- { id:'layer', label:'Check the Healthcare layer', optional:true, spec:{ kind:'usedLayer', layer:'health' } }
- { id:'thrifty', label:'Keep at least 1,400 cr.', optional:true, spec:{ kind:'budget', minMoney:1400 } }

hints:
1. { text: "A hospital helps only the homes inside its circle. Find the middle of the sick houses, not the
     middle of the map.", tiles: [] }
2. { text: "Try a tile beside the road right next to the sick cluster — for example east of the crossroads at
     (11,5), or south of it at (10,7).", tiles: [{x:11,y:5},{x:10,y:7},{x:7,y:4}] }

tutorial (TutorialStep[]) — 7 steps, ids t1..t7:
- t1: "Welcome to Greenhollow! Drag the map to look around and scroll to zoom." mood 'happy',
  highlight 'map', advanceOn {event:'next'}
- t2: "Red markers show where people are sick. They need a hospital close by." 'concerned', 'map', next
- t3: "Open the Health section and pick the Hospital." 'explaining', 'catalogue-item-hospital',
  {event:'catalogueSelect', building:'hospital'}
- t4: "This is the Building Designer. Concrete is fine for now — press Confirm." 'explaining',
  'designer-confirm', {event:'designerConfirm'}
- t5: "Switch on the Healthcare layer to see service coverage." 'thinking', 'layer-toggle',
  {event:'layer', layer:'health'}
- t6: "Place the hospital next to a road. The circle shows its 4-tile range — try to cover every red marker!"
  'excited', 'map', {event:'placed', building:'hospital'}
- t7: "Great! Press Check Town to see if everyone is covered." 'happy', 'check-town', {event:'checkTown'}

briefing (MascotLine[]):
- "Hi, I'm Pip! I'll be your engineering buddy." (happy)
- "Hospitals only help people inside their service range — distance matters!" (explaining)
- "Our budget is limited, so let's place it wisely." (thinking)
successLines: 2 celebratory lines (one mentions that real planners use coverage maps exactly like this).
scriptedDisaster null.
lesson { title:"Service coverage", summary: 2 sentences on Euclidean distance and placing services at the
  centre of demand, formula:'d = √(Δx² + Δy²) ≤ radius', topics:['service_coverage'] }.
reward { credits: 500, unlocks: ['school','fire_station'], achievement: 'healthy_community' }.

Verified solutions (must stay valid):
- Hospitals at (11,5), (10,7) or (7,4) cover all six houses within radius 4.
- (7,6) is wetland and must be rejected (hospital not allowed on wetland).
Follow rules R1–R10.
```

---

### F27 · `src/data/campaign/stage02_lightsOut.ts`
**Purpose & scope:** Stage 2 data: a blackout. Teaches energy balance, renewable share, and the wind v³ law with an elevation bonus.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_02: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage02_lightsOut.ts` exporting `STAGE_02: StageDef`.

id 'stage02_lights_out', number 2, title "Lights Out", subtitle "Balance the grid — cleanly", topic
"Energy balance", icon "⚡".
story: "The old coal line to Ridgeford has failed. Every home and the hospital are dark."
problem: "Produce at least as much electricity as the town needs, with at least 60% from renewables."
timeMode 'paused', startingMoney 4500.
environment { temperatureC: 22, rainfallMm: 4, sunHours: 5, windSpeedMs: 6 }.
availableBuildings ['solar_farm','wind_turbine','gas_plant','road'].
availableMaterials ['concrete','steel'].

map 14×14, copy EXACTLY:
terrain:
"TT......^^^^^^"
"T.......^^^^^^"
"........^^^^^^"
".............."
".............."
".............."
".............."
".............."
".............."
".............."
"~~~..........."
"~~~.........TT"
"~~~........TTT"
"~~~~.......TTT"
elevation:
"00000001222222"
"00000001222222"
"00000001222222"
"00000001111111"
then 10 rows of "00000000000000"
layout:
".............."
".......=......"
".......=......"
".......=......"
".......=......"
".....hh=hhP..."
"...H========.."
"....Uhh=hh...."
".......=......"
".......=......"
".............."
".............."
".............."
".............."
markers: { x:8, y:1, kind:'target', label:'Windy ridge' }, { x:8, y:2, kind:'target', label:'Windy ridge' }.

objectives:
- { id:'power', label:'Power every building (100%)', optional:false, spec:{ kind:'power', minSatisfaction:1 } }
- { id:'green', label:'At least 60% renewable electricity', optional:false, spec:{ kind:'renewable', minShare:0.6 } }
- { id:'air', label:'Keep air quality ≥ 90', optional:true, spec:{ kind:'airQuality', min:90 } }
- { id:'thrifty', label:'Keep at least 1,800 cr.', optional:true, spec:{ kind:'budget', minMoney:1800 } }

hints:
1. "Wind power grows with the CUBE of wind speed (P = ½ρAv³Cp). A little more wind means a lot more power — and
   wind is stronger on high ground." tiles []
2. "One turbine on the rocky ridge beside the north road (8,1) or (8,2) makes about 115 kW — enough for the
   whole town." tiles [{x:8,y:1},{x:8,y:2}]

tutorial []. briefing 3 lines:
- energy balance = production − demand
- the gas plant is cheap but dirty
- renewables share
successLines 2. scriptedDisaster null.
lesson { title:"Energy balance & wind power", summary 2 sentences, formula:'P = ½ ρ A v³ Cp',
  topics:['energy_balance','solar_power','wind_power'] }.
reward { credits: 600, unlocks: ['wind_turbine','solar_farm','battery_storage'], achievement:'energy_explorer' }.

Verified numbers (do not change map or environment):
- demand 100 kW
- flat wind turbine (6 m/s) ≈ 66.5 kW (insufficient alone)
- ridge turbine (elevation 2 → 7.2 m/s) ≈ 115 kW (passes; costs 2,600 → 1,900 left)
- solar farm (5 h) ≈ 83.3 kW
- solar + flat wind ≈ 150 kW (passes, 0 cr. left)
- gas 250 kW fails the renewable goal
Follow rules R1–R10.
```

---

### F28 · `src/data/campaign/stage03_thirstyTown.ts`
**Purpose & scope:** Stage 3 data: a water shortage during a hot spell. Teaches water balance, the riverside supply bonus, and recycling.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_03: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage03_thirstyTown.ts` exporting `STAGE_03: StageDef`.

id 'stage03_thirsty_town', number 3, title "Thirsty Town", subtitle "Every drop counts", topic "Water
balance", icon "💧".
story: "A hot, dry summer has hit Riverside. Taps are sputtering, and the factory is drinking more than its
share."
problem: "Supply 100% of the town's water for 5 days in a row. Recycling wastewater earns a bonus."
timeMode 'running', startingMoney 3500.
environment { temperatureC: 34, rainfallMm: 3, sunHours: 8, windSpeedMs: 5 }.
availableBuildings ['water_tower','water_treatment','road','park'].
availableMaterials ['concrete'].

map 14×14, copy EXACTLY:
terrain:
"TTT..........."
"T............."
".............."
".............."
".............."
".............."
".............."
".............."
".............."
".............."
"~~~~~~~~~~~~~~"
"~~~~~~~~~~~~~~"
"ssssssssssssss"
"ssssssssssssss"
layout:
".............."
".............."
".OG..........."
".==hhhAhhh.I.."
".============."
".AA.hhh=P.S.C."
".H==========C."
"..hhh.hhh....."
".............."
".............."
".............."
".............."
".............."
".............."
markers: { x:5, y:9, kind:'target', label:'Riverbank' }.

objectives:
- { id:'water', label:'100% water supply for 5 days', optional:false,
    spec:{ kind:'water', minSatisfaction:1, sustainDays:5 } }
- { id:'recycle', label:'Recycle ≥ 20% of water', optional:true, spec:{ kind:'recycledWater', minShare:0.2 } }
- { id:'thrifty', label:'Keep at least 300 cr.', optional:true, spec:{ kind:'budget', minMoney:300 } }

hints:
1. "Demand ≈ residents × 0.15 m³ per day, and hot weather raises it (Q = Q₀(1 + α·ΔT)). A tower touching the
   river pumps 50% more." tiles []
2. "Run a short road south from the gap at (5,7) to (5,8), then build the water tower at (5,9) on the
   riverbank." tiles [{x:5,y:7},{x:5,y:8},{x:5,y:9}]

tutorial:
- one step id 't1', text "Time runs in this stage! Use the speed buttons — and pause any time with Space.",
  mood 'explaining', highlight 'speed-controls', advanceOn {event:'speed'}
briefing 3 lines. successLines 2. scriptedDisaster null.
lesson { title:"Water balance", summary 2 sentences, formula:'ΔS = Q_in − Q_out', topics:['water_balance','water_recycling'] }.
reward { credits: 700, unlocks: ['water_treatment','recycling_center'], achievement:'water_expert' }.

Verified numbers:
- demand ≈ 132 m³/day
- inland tower 120 fails; riverside tower 180 passes
- tower + treatment adds 80 + 30% recycled
- road 80 + tower 900 + treatment 2,200 = 3,180 → 320 left (3 stars possible)
- power: gas 250 + solar (8 h) 133 = 383 kW vs ≈ 372 kW demand with everything built
Follow rules R1–R10.
```

---

### F29 · `src/data/campaign/stage04_bridgeRiver.ts`
**Purpose & scope:** Stage 4 data: a disconnected east district. Teaches network connectivity and bridges, with a minimal-road challenge.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_04: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage04_bridgeRiver.ts` exporting `STAGE_04: StageDef`.

id 'stage04_bridge_river', number 4, title "Bridge the River", subtitle "Connect the east bank", topic
"Networks & bridges", icon "🌉".
story: "New families built homes on the east bank of the Silver River, but no road crosses it. No power, no
water, no doctor."
problem: "Connect every building to the town hall's road network so services can reach the east bank."
timeMode 'paused', startingMoney 1500.
environment { temperatureC: 20, rainfallMm: 5, sunHours: 6, windSpeedMs: 6 }.
availableBuildings ['road','bridge']. availableMaterials ['steel'].

map 16×12, copy EXACTLY:
terrain:
"TT.....~~......T"
"T......~~......."
".......~~......."
".......~~......."
".......~~......."
".......~~......."
".......~~......."
".......~~......."
".......~~......."
"....w..~~......."
"...ww..~~.....TT"
"..www..~~....TTT"
layout:
"................"
"................"
"..G.U..........."
"..=.=.....=hh..."
".H=====...=====."
"...P.S....=h..h."
"..........=h...."
"..........=h...."
"................"
"................"
"................"
"................"

objectives:
- { id:'connect', label:'Every building connected to the network', optional:false, spec:{ kind:'connected' } }
- { id:'people', label:'120 residents living in the east', optional:false, spec:{ kind:'population', min:120 } }
- { id:'lean', label:'Use 3 or fewer new road/bridge tiles', optional:true, spec:{ kind:'maxPlayerRoads', max:3 } }
- { id:'thrifty', label:'Keep at least 700 cr.', optional:true, spec:{ kind:'budget', minMoney:700 } }

hints:
1. "Power and water travel along the road network in RESILIA. If a home isn't linked to the town hall's roads,
   nothing reaches it." tiles []
2. "The roads almost meet on row 4: bridge the water at (7,4) and (8,4), then add one road at (9,4)."
   tiles [{x:7,y:4},{x:8,y:4},{x:9,y:4}]

tutorial []. briefing 3 lines (networks, bridges carry loads over water, shortest paths save money).
successLines 2. scriptedDisaster null.
lesson { title:"Networks & bridges", summary 2 sentences, formula:'σ = F ÷ A', topics:['road_networks','bridges'] }.
reward { credits: 600, unlocks: ['bridge','shop'], achievement:'connector' }.

Verified:
- bridge 350×2 + road 40 = 740 → 760 left
- all east houses become powered and watered → population 120
Follow rules R1–R10.
```

---

### F30 · `src/data/campaign/stage05_risingWaters.ts`
**Purpose & scope:** Stage 5 data: a scripted flood with a warning at the start. Teaches levees, floodplains, runoff and the preparation decision.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_05: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage05_risingWaters.ts` exporting `STAGE_05: StageDef`.

id 'stage05_rising_waters', number 5, title "Rising Waters", subtitle "Prepare before the flood", topic
"Flood resilience", icon "🌊".
story: "Weather sensors upstream detect a huge storm. In 8 days the Low River will burst its banks — right next
to six timber homes."
problem: "Protect the riverside homes so that no more than one building is destroyed when the flood hits."
timeMode 'running', startingMoney 2500.
environment { temperatureC: 22, rainfallMm: 30, sunHours: 4, windSpeedMs: 7 }.
availableBuildings ['levee','park','tree_grove','road']. availableMaterials ['concrete','timber'].

map 16×14, copy EXACTLY:
terrain:
"TTTT............"
"TT.............."
".............TT."
".............TTT"
"................"
"................"
"................"
"................"
"................"
"~~~~~~~~~~~~~~~~"
"~~~~~~~~~~~~~~~~"
"ssssssssssssssss"
"ssssssssssssssss"
"ssssssssssssssss"
elevation:
- 4 rows of "2222222222222222"
- 2 rows of "1111111111111111"
- 8 rows of "0000000000000000"
layout:
"................"
"................"
".....G.U........"
".....=.=........"
".H============.."
"..P....=....S..."
"..========......"
"...hhhhhh......."
"................"
"................"
"................"
"................"
"................"
"................"
markers: 'danger' markers "Floodplain" on (3,7)…(8,7).

objectives:
- { id:'protect', label:'Flood-protect ≥ 80% of homes', optional:false, spec:{ kind:'floodProtected', minPct:0.8 } }
- { id:'survive', label:'Survive the flood (≤ 1 building destroyed)', optional:false,
    spec:{ kind:'surviveDisaster', disaster:'flood', maxDestroyed:1 } }
- { id:'green', label:'Build 2 parks to soak up rain', optional:true, spec:{ kind:'build', building:'park', count:2 } }
- { id:'thrifty', label:'Keep at least 500 cr.', optional:true, spec:{ kind:'budget', minMoney:500 } }

scriptedDisaster { type:'flood', intensity:110, trigger:'onStart', afterObjectives:[], day:0, warningDays:8,
  epicenter:{x:8,y:9} }.

hints:
1. "A levee protects everything within 2 tiles and must touch the water. Parks lower runoff (Q = C·i·A), so
   less water rushes into the streets." tiles []
2. "Two levees on the riverbank at (4,8) and (7,8) shield all six homes." tiles [{x:4,y:8},{x:7,y:8}]

tutorial:
- one step 't1': "A flood warning! Pick a preparation plan, then pause (Space) and build defences before the
  countdown ends.", mood 'surprised', highlight 'objectives', advanceOn {event:'next'}
briefing 3 lines (floodplains, levees, the four preparation choices and their costs).
successLines 2.
lesson { title:"Flood resilience", summary 2 sentences, formula:'Risk = Hazard × Exposure × Vulnerability',
  topics:['flood_runoff','levees','disaster_lifecycle'] }.
reward { credits: 800, unlocks: ['levee','emergency_shelter','sensor_hub'], achievement:'flood_guardian' }.

Verified:
- unprotected timber home: flood resistance 8 vs hazard ≈ 101 → destroyed
- with a levee within 2 tiles: 43 → damaged but standing
- 2 levees (1,400) + 2 parks (500) with "Save the budget" → 600 left (3 stars possible)
Follow rules R1–R10.
```

---

### F31 · `src/data/campaign/stage06_shakingGround.ts`
**Purpose & scope:** Stage 6 data: earthquake engineering with the Building Designer (material, floors, reinforcement, soil), then an earthquake test.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_06: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage06_shakingGround.ts` exporting `STAGE_06: StageDef`.

id 'stage06_shaking_ground', number 6, title "Shaking Ground", subtitle "Engineer for earthquakes", topic
"Materials & structures", icon "🌋".
story: "Faultline needs homes for 240 people, and geologists warn that the ground here shakes."
problem: "Design and build at least 4 apartment blocks housing 240+ residents, each with earthquake resistance
≥ 70. Then pass the earthquake test."
timeMode 'running', startingMoney 9000.
environment { temperatureC: 18, rainfallMm: 4, sunHours: 6, windSpeedMs: 6 }.
availableBuildings ['apartment','road'].
availableMaterials ['timber','bamboo','concrete','steel','aluminum','recycled_composite'].

map 14×14, copy EXACTLY:
terrain:
"^^^^^........."
"^^^^^........."
"^^^^^........."
"^^^^^.....ssss"
"^^^^^.....ssss"
"^^^^^.....ssss"
"..........ssss"
"..........ssss"
".............."
".............."
"TT............"
"TTT.......~~~~"
"TTT.......~~~~"
"TTTT......~~~~"
elevation: 6 rows of "11111000000000" then 8 rows of "00000000000000"
layout:
".............."
".....=........"
".....=........"
".....=........"
".....=........"
".....=........"
".============."
".H.....G.U...."
".............."
".............."
".............."
".............."
".............."
".............."
designs:
- "1,7": { material:'concrete', floors:2, reinforced:true }
- "7,7": { material:'concrete', floors:1, reinforced:true }
- "9,7": { material:'concrete', floors:1, reinforced:true }
(The normalizer keeps non-designables on their default material, but `reinforced` is honoured for every type.)
markers: 'target' "Bedrock" on (4,1)…(4,5); 'danger' "Soft sand" on (10,5),(11,5),(12,5).

objectives:
- { id:'apts', label:'Build 4 apartment blocks', optional:false, spec:{ kind:'build', building:'apartment', count:4 } }
- { id:'homes', label:'Housing for 240 residents', optional:false, spec:{ kind:'housing', min:240 } }
- { id:'quake70', label:'Every apartment: quake resistance ≥ 70', optional:false,
    spec:{ kind:'resistance', building:'apartment', hazard:'earthquake', min:70 } }
- { id:'survive', label:'Pass the earthquake test (0 destroyed)', optional:false,
    spec:{ kind:'surviveDisaster', disaster:'earthquake', maxDestroyed:0 } }
- { id:'thrifty', label:'Keep at least 1,500 cr.', optional:true, spec:{ kind:'budget', minMoney:1500 } }
- { id:'lowcarbon', label:'Embodied carbon ≤ 150 t', optional:true, spec:{ kind:'maxCarbon', maxTonnes:150 } }

scriptedDisaster { type:'earthquake', intensity:78, trigger:'afterObjectives',
  afterObjectives:['apts','homes','quake70'], day:0, warningDays:3, epicenter:{x:7,y:4} }.

hints:
1. "Resistance = 0.5·strength + 40·ductility − 3·floors + 25 if reinforced + soil. Bedrock adds 10; sand takes
   10 away." tiles []
2. "Reinforced concrete, 4 floors, on the bedrock tiles beside the north road (4,1)–(4,5) scores 74 — and
   stays low-carbon." tiles [{x:4,y:1},{x:4,y:2},{x:4,y:3},{x:4,y:4}]

tutorial:
- 't1': "Pick Apartment Block — the Building Designer lets you choose material, floors and reinforcement.
  Watch the resistance number!", mood 'explaining', highlight 'catalogue-item-apartment',
  advanceOn {event:'catalogueSelect', building:'apartment'}
- 't2': "Compare materials, then Confirm your design.", mood 'thinking', highlight 'designer-confirm',
  advanceOn {event:'designerConfirm'}
briefing 3 lines (ductility, height, soil). successLines 2.
lesson { title:"Earthquake engineering", summary 2 sentences, formula:'FoS = strength ÷ stress',
  topics:['earthquake_resistance','material_properties','factor_of_safety','carbon_footprint'] }.
reward { credits: 900, unlocks: ['apartment','factory'], achievement:'quake_engineer' }.

Verified:
- reinforced concrete 4 floors on rock: resistance 74, cost 1,725 each → 6,900 total, 2,100 left,
  carbon 124.8 t
- hazard on rock ≤ 68 → no damage
- preplaced buildings resist 70–73 vs hazard ≤ 71 → no damage
Follow rules R1–R10.
```

---

### F32 · `src/data/campaign/stage07_balancedCity.ts`
**Purpose & scope:** Stage 7 data: the integrated final exam. Grow a balanced city (population, CPI, happiness) and survive a scheduled earthquake.
**Dependencies:** type `StageDef`.
**Exports:** `STAGE_07: StageDef`.

**Build prompt:**
```text
Write `src/data/campaign/stage07_balancedCity.ts` exporting `STAGE_07: StageDef`.

id 'stage07_balanced_city', number 7, title "The Balanced City", subtitle "Everything you've learned", topic
"Integrated planning", icon "🏆".
story: "The council gives you an empty valley, 30,000 credits and one rule: build a city that people love, that
pays its bills and that survives what nature sends."
problem: "Reach 400 residents, CPI ≥ 65 and happiness ≥ 60, and survive the day-30 earthquake with at most 2
buildings destroyed."
timeMode 'running', startingMoney 30000.
environment { temperatureC: 23, rainfallMm: 6, sunHours: 6, windSpeedMs: 6.5 }.
availableBuildings: every buildable type except 'town_hall':
['road','bridge','house','apartment','shop','factory','hospital','school','fire_station','solar_farm',
 'wind_turbine','gas_plant','battery_storage','water_tower','water_treatment','park','tree_grove',
 'recycling_center','levee','emergency_shelter','sensor_hub'].
availableMaterials: all 6.

map 20×20 — copy EXACTLY:
terrain:
"TTTT.........~~..TTT"
"TTT..........~~..TTT"
"TT...........~~...TT"
"T............~~....T"
8 × ".............~~....."
"..........ww.~~....."
"..........ww.~~....."
".............~~....."
"^^^..........~~....."
"^^^^.........~~....."
"^^^^.........~~...TT"
"^^^^^........~~..TTT"
"^^^^^........~~..TTT"
(that is 20 rows total)
elevation:
- 15 rows of "00000000000000000000", then
"11100000000000000000"
"11110000000000000000"
"11110000000000000000"
"11111000000000000000"
"11111000000000000000"
layout:
- rows 0–3: "...................." (20 dots)
- rows 4–8: "......=............."
- row 9: ".....H=............."
- row 10: "..===========......."
- rows 11–16: "......=............."
- rows 17–19: "...................."

objectives:
- { id:'pop', label:'400 residents', optional:false, spec:{ kind:'population', min:400 } }
- { id:'cpi', label:'CPI ≥ 65', optional:false, spec:{ kind:'cpi', min:65 } }
- { id:'happy', label:'Happiness ≥ 60', optional:false, spec:{ kind:'happiness', min:60 } }
- { id:'survive', label:'Survive the earthquake (≤ 2 destroyed)', optional:false,
    spec:{ kind:'surviveDisaster', disaster:'earthquake', maxDestroyed:2 } }
- { id:'renew', label:'≥ 50% renewable power', optional:true, spec:{ kind:'renewable', minShare:0.5 } }
- { id:'rich', label:'Keep at least 5,000 cr.', optional:true, spec:{ kind:'budget', minMoney:5000 } }

scriptedDisaster { type:'earthquake', intensity:60, trigger:'onDay', afterObjectives:[], day:30, warningDays:4,
  epicenter:{x:8,y:8} }.

hints:
1. "Think in systems: homes need power, water, jobs, healthcare and parks. Shops and factories give jobs; a
   hospital and school in the middle cover the most homes." tiles []
2. "A strong start: 20 houses along the roads, 2 solar farms, a water tower, a hospital and school near (8,8),
   2 shops, 3 parks and a fire station. Then save money for repairs." tiles [{x:8,y:8}]

tutorial []. briefing 3 lines. successLines 3 (the last one announces the sandbox unlock).
lesson { title:"The City Performance Index", summary 2 sentences, formula:'CPI = Σ wᵢ·Sᵢ',
  topics:['cpi','city_budget','happiness_index','disaster_lifecycle'] }.
reward { credits: 1500, unlocks: [], achievement:'master_planner' }.
Follow rules R1–R10.
```

---

### F33 · `src/engine/world.ts`
**Purpose & scope:** Grid creation (from a stage `MapSpec` or procedural sandbox generation) and grid queries. Has no simulation rules.
**Dependencies:**
- types `GridState`, `Tile`, `TerrainType`, `Elevation`, `MapSpec`, `PreplacedBuilding`, `ScenarioDef`, `BuildingTypeId`
- `TERRAIN_CHARS`, `LAYOUT_CHARS` from constants
- `createRng`, `chebyshev` from helpers
**Exports:** the `world.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/world.ts` implementing EXACTLY the world.ts signatures in Contract §3.11. Pure functions.

Queries:
- tileIndex = y*width + x.
- inBounds checks 0 <= x < width and 0 <= y < height.
- getTile returns null when out of bounds.
- neighbors4 returns N, E, S, W in-bounds tiles.
- tilesWithinChebyshev returns all in-bounds tiles with max(|dx|,|dy|) <= r, including the centre.
- hasTerrainWithin(grid,x,y,terrain,r) = some tile within Chebyshev r (excluding the centre) has that terrain.
- isAdjacentToWater: any 4-neighbour is water.
- isFloodplain: tile not water AND (terrain === 'wetland' OR (elevation === 0 AND hasTerrainWithin(...,'water',2))).

createGridFromSpec(spec):
- Build tiles row by row. Terrain char → TERRAIN_CHARS (unknown char → 'grass').
- Elevation char '0'..'3' → number (missing row or char → 0; clamp to 0..3).
- Tolerate rows that are too short (missing → '.') or too long (ignore extra).
- Water tiles always get elevation 0.
- layout: for each char c !== '.' with LAYOUT_CHARS[c] defined, push PreplacedBuilding { type, x, y,
  design: spec.designs?.[`${x},${y}`], locked: true }. Skip a layout char that sits on water unless it is
  'B' (bridge). Skip road '=' on water.
- Return { grid, preplaced }. buildingUid is left null (simulation.createCityState assigns it).

generateScenarioGrid(scenario) — deterministic for a given seed:
- rng = createRng(scenario.seed). Implement 2D value noise: a lattice of random values at spacing 6, bilinear
  interpolation with smoothstep, 2 octaves (weights 0.65 / 0.35). Create helpers inside the module.
- elevationNoise e(x,y) in [0,1]. Level = e < 0.45 ? 0 : e < 0.45 + 0.25*(1-hilliness) ? 1 :
  e < 0.85 ? 2 : 3, then lower by one level with probability (1 - hilliness) * 0.5 (rng). Clamp to 0..3.
- Water:
  - lakes: for lakeCount, pick a random centre (not the central 9×9 area) and fill a radius of 1.5–2.5.
  - river: a 2-wide vertical meander from the top to the bottom. x starts at round(width*0.3), and each row
    drifts −1/0/+1 by rng, clamped to [2, width−4] and never entering the central 9×9 area (shift it left
    if needed).
  - coast 'east': the last 3 columns are water, and the column before them is sand.
  - Water forces elevation 0.
- Terrain for non-water:
  - rock if level 3, or (level 2 and rng < rockiness)
  - wetland if level 0, adjacent to water and rng < wetlandChance
  - sand if within 1 of coast water, or (level 0 and moisture noise < 0.2)
  - forest if moisture noise > 1 − forestDensity and level <= 2
  - else grass
- Central start area: force the central 7×7 square to grass, elevation 0.
- Preplaced: town_hall at the exact centre (floor(w/2), floor(h/2)). Roads: from the tile right of the hall,
  extend 4 tiles east; from the hall, extend 4 tiles north and 4 tiles south on column cx+1, i.e. a "T" of
  roads adjacent to the hall. All locked: true for the hall, locked: false for the roads.
- Return { grid, preplaced }.

Never throw. Follow rules R1–R10.
```

---

### F34 · `src/engine/placement.ts`
**Purpose & scope:** Design normalization, construction cost, placement validation with explanations, building instantiation, refund and repair pricing.
**Dependencies:**
- types (`CityState`, `BuildingTypeId`, `BuildingDesign`, `BuildingDef`, `Tile`, `ScenarioModifiers`, `PlacementResult`, `PlacementFailReason`, `PlacedBuilding`, `Rotation`)
- `BUILDINGS` (F17), `MATERIALS` (F18), `BALANCE`
- `getTile`, `isAdjacentToWater`, `isFloodplain`, `tilesWithinChebyshev` (F33)
- `designEffects`, `quakeResistance`, `floodResistance`, `structuralAnalysis` (F35)
- `makeId`, `dist` (F13)
**Exports:** the `placement.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/placement.ts` implementing EXACTLY the placement.ts signatures in Contract §3.11.

defaultDesignFor(type):
- { material: def.defaultMaterial, floors: def.defaultFloors, roof:'standard', windows:'standard',
    reinforced:false }

normalizeDesign(type, partial):
- start from defaultDesignFor
- material must be in def.allowedMaterials (else the default)
- floors: integer clamped to [1, min(def.maxFloors, MATERIALS[material].maxFloors)]; non-designable → def.defaultFloors
- roof/windows must be valid literals; non-designable → 'standard'
- reinforced: boolean (honoured for all types)

computeBuildCost: implement the Contract §3.6 "Construction cost" formula exactly, including
materialFactor = def.designable ? costFactor : 1. Return an integer >= 0.

PLACEMENT_MESSAGES: one short default sentence per PlacementFailReason (used when no name is available).

validatePlacement(city, type, x, y, design) — check in this exact order and return at the first failure:
1. not_available: type not in city.availableBuildings, or !def.buildable
2. out_of_bounds
3. occupied: tile.buildingUid !== null
4. terrain: tile.terrain not in def.allowedTerrain. Message names the terrain label and lists the allowed
   terrains in friendly words.
5. too_steep: tile.elevation === 3 and type not in ['road','wind_turbine','tree_grove','sensor_hub']
6. needs_water_adjacent: def.requiresAdjacentWater && !isAdjacentToWater
7. insufficient_funds: !city.unlimitedMoney && city.money < cost
For failures: ok=false, the reason, a friendly specific message, and cost/preview still filled
(cost 0 if out_of_bounds).

On success (ok=true, reason=null, message "Ready to build {name} for {cost} cr."), add warnings[]:
- needsRoad and no 4-neighbour is road-like (any road/bridge building, connected or not):
  "No road access yet — it won't operate until connected."
- floodplain and category residential/health/education:
  "Flood-prone ground: consider a levee or another spot."
- quake-relevant soil (sand or wetland) and designable: "Soft soil amplifies earthquake shaking."
- pollution > 3 and a residential building within Chebyshev 3: "Pollution will drift onto nearby homes."
- type === 'water_tower' and adjacent to water: "Riverside bonus: +50% water output!" (a positive note,
  still in warnings)

preview (always filled):
- quakeResistance, floodResistance (floodplain from isFloodplain; leveeNearby = a non-destroyed levee within
  radius 2 in city.buildings)
- powerDemandKw / housing / pollution from designEffects
- powerSupplyKw: nominal output — solar 500×sunHours×0.8/24; wind via the contract formula using tile
  elevation and city.environment + modifiers.windBonusMs; gas 250; plus the solar roof
- jobs = def.jobs
- carbonTonnes = structuralAnalysis(def, design).carbonTonnes
- floodplain

createPlacedBuilding:
- uid = makeId('b'), the given fields
- condition 100, status 'active'
- design = normalizeDesign(type, design)

refundFor(b): destroyed → 0; else round(b.cost × BALANCE.REFUND_RATE × b.condition/100).
repairCostFor(b): destroyed → round(cost × REBUILD_FACTOR); condition >= 100 → 0;
else max(10, round((100 − condition) × cost × REPAIR_FACTOR)).

Pure functions; never mutate city. Follow rules R1–R10.
```

---

### F35 · `src/engine/structural.ts`
**Purpose & scope:** The physics engine: material lookups, design effects, quake/flood/fire resistances with explanations, structural analysis (W=mg, σ=F/A, FoS), carbon, deterioration and life-cycle cost.
**Dependencies:** types; `MATERIALS` (F18); `BALANCE`, `TERRAIN_COLORS`; `clamp` (F13).
**Exports:** the `structural.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/structural.ts` implementing EXACTLY the structural.ts signatures in Contract §3.11, using the
formulas in Contract §3.6 ("Design effects", "Resistances", "Structural analysis").

- getMaterial(id) → MATERIALS[id] (fallback MATERIALS.concrete).
- designEffects(def, design): exact formulas; f = def.designable ? floors/defaultFloors : 1.
- quakeResistance(design, tile): the sum of the quakeBreakdown values, clamped to 0..120.
  quakeBreakdown returns labelled parts (displayed in the Designer/Inspector), for example:
  [{label:'Strength 70 × 0.5', value:35}, {label:'Ductility 0.4 × 40', value:16},
   {label:'4 floors × −3', value:-12}, {label:'Reinforced', value:25 or 0},
   {label:'Soil: Bedrock', value:+10}]
  Use TERRAIN_COLORS[terrain].label for the soil name (import TERRAIN_COLORS).
- floodResistance / floodBreakdown similarly:
  - durability × 0.7
  - base +10
  - reinforced +15
  - floodplain −30
  - levee +35
  - high ground +10 when tile.elevation >= 2
  Clamp the total to 0..120.
- fireResistance(design, fireCovered) = clamp(material.fireResistance + (fireCovered ? 25 : 0), 0, 120).
- structuralAnalysis(def, design): exact contract formulas.
  - floors = def.designable ? design.floors : def.defaultFloors; material = getMaterial(design.material)
  - safetyLabel thresholds per the contract
  - Round outputs to sensible precision: massKg integer, kN 1 decimal, MPa 2 decimals, FoS 2 decimals,
    carbonTonnes 1 decimal
- conditionDecayPerDay(design) = BALANCE.DECAY_RATE × (100 − durability)/100.
- lifeCycleCost(def, design, buildCost):
  - years = BALANCE.LCC_YEARS, rate = LCC_DISCOUNT_RATE
  - annual cost = def.upkeep × 365 × (def.designable ? material.maintenanceFactor : 1)
  - yearly[t-1] = annual/(1+r)^t for t = 1..years
  - total = buildCost + Σ yearly, rounded

Every function is pure and handles unknown input defensively. Follow rules R1–R10.
```

---

### F36 · `src/engine/networks.ts`
**Purpose & scope:** Road-network components, connection to the town hall, and counting player-built roads.
**Dependencies:** types; `BUILDINGS`; `tileIndex`, `neighbors4`, `getTile` (F33).
**Exports:** the `networks.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/networks.ts` implementing the networks.ts signatures in Contract §3.11 and the "Road network"
rule in Contract §3.6.

computeRoadNetwork(city):
- Collect road-like tiles: the tile's building exists, BUILDINGS[type].isRoadLike, status !== 'destroyed'.
- Label 4-connected components with BFS → componentOf: Map<tileIndex, componentId>.
- hallComponent: find the town_hall building (not destroyed). The component id of the first adjacent road-like
  tile (check N,E,S,W in that order), else null.

computeConnectivity(city): Record<uid, boolean> for every building:
- destroyed → false
- road-like → componentOf.get(idx) === hallComponent (and hallComponent !== null)
- town_hall → it has any adjacent road-like tile
- !def.needsRoad → true
- otherwise true iff any 4-neighbour tile is road-like with componentOf === hallComponent

countPlayerRoads(city): number of road or bridge buildings with playerBuilt === true and not destroyed.

Pure; O(tiles). Follow rules R1–R10.
```

---

### F37 · `src/engine/resources.ts`
**Purpose & scope:** Effective environment with temporary effects, power generation, demand and priority allocation, and water supply, demand, recycling, harvesting, storage flow and allocation.
**Dependencies:** types; `BUILDINGS`; `BALANCE`; `getTile`, `isAdjacentToWater` (F33); `designEffects`, `getMaterial` (F35); `clamp`, `clamp01`, `safeDiv` (F13).
**Exports:** the `resources.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/resources.ts` implementing the resources.ts signatures in Contract §3.11 with the "Effects
aggregation", "Condition factor", "Power" and "Water" rules in Contract §3.6 EXACTLY.

effectiveEnvironment(city): apply city.effects as specified; clamp rainfall >= 0; return env, pMult, wMult,
hDelta.

computePower(city, connected):
- Iterate buildings in uid-sorted order (stable).
- supplyByUid: per producer output (0 for non-producers).
- Solar roofs apply to ANY roadConnected, non-destroyed building whose design.roof === 'solar'.
- Battery crisis supplement only when pMult < 1.
- demandByUid: consumers only, already multiplied by tempFactor.
- essentialDemandKw = Σ demand of essential consumers.
- Allocation as specified (essential first, then uid ascending). Buildings that don't need power →
  powered = true. Destroyed → false.
- Round stats to 1 decimal. satisfaction and renewableShare are clamped to 0..1.

computeWater(city, connected, powered, applyFlow):
- Producers must be roadConnected, powered (both tower and treatment need power) and not destroyed.
- Residential demand per building = designEffects housing × 0.15 × heatFactor. Others use def.waterDemand.
  Consumers: needsWater && roadConnected && !destroyed.
- Recycled share: each operational treatment contributes 0.3 × demand; cap the total at 0.6 × demand.
- Harvest from green roofs.
- Allocation (essential first) against available = supply + recycled + harvested + city.waterStorage.
- storageCapacity = Σ waterStorage of non-destroyed producers (roadConnected not required).
- newStorage per the flow rule if applyFlow, else min(city.waterStorage, capacity).
- Round stats to 1 decimal.

Pure. Follow rules R1–R10.
```

---

### F38 · `src/engine/population.ts`
**Purpose & scope:** Service coverage, housing capacity, the happiness index, employment, and the daily population step.
**Dependencies:** types; `BUILDINGS`; `BALANCE`; `designEffects` (F35); `dist`, `clamp`, `safeDiv` (F13).
**Exports:** the `population.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/population.ts` implementing the population.ts signatures in Contract §3.11 and the
"Coverage", "Operational & capacity", "Population step" and "Happiness" rules in Contract §3.6.

computeCoverage(city, operational):
- Providers by service:
  - health, education, safety, warning: must be operational
  - green (park, tree_grove): must not be destroyed
- For every non-destroyed residential building, mark it covered (Set of uids) for each service where a
  provider lies within serviceRadius + 0.01.
- ratios = covered housing / total housing for health, education, safety, green (0 if no housing).
  Housing comes from designEffects.
- shelterCapacity = 300 × operational emergency_shelters.
- Also return the 'warning' set (residential within a sensor hub's range) for the layers and advisor.

computeCapacity: exact formula; floor the result.

computeHappiness(input): exact weights.
- workforce = 0.55 × population (round down)
- employmentRate = workforce <= 0 ? 1 : min(1, jobs/workforce)
- breakdown values are the weighted points each part contributes (employment = 0.25×E, etc.),
  pollutionPenalty as a positive number, effects = effectsDelta
- If population === 0 and capacity === 0 → happiness 50 with breakdown zeros
- Round happiness to 1 decimal; clamp to 0..100

populationStep: exact rules, integer result.

Pure. Follow rules R1–R10.
```

---

### F39 · `src/engine/environment.ts`
**Purpose & scope:** Air pollution (total and per-tile field), air quality, green space, runoff coefficient, carbon, recycling and the heat index.
**Dependencies:** types; `BUILDINGS`; `BALANCE`; `designEffects` (F35); `tileIndex` (F33); `dist`, `clamp`, `safeDiv` (F13).
**Exports:** `computeEnvironment` (Contract §3.11).

**Build prompt:**
```text
Write `src/engine/environment.ts` implementing computeEnvironment exactly per the Contract §3.6 "Environment"
rules.

- Sources: per building pollution = designEffects(def, design).pollution, counted if operational (parks and
  groves if not destroyed).
- pollutionTotal = max(0, Σ + modifiers.baselinePollution + 0.01 × population). Negative building values
  reduce the total.
- airQuality = clamp(100 − 1.5 × pollutionTotal, 0, 100).
- pollutionField (length = tiles):
  - start every tile at modifiers.baselinePollution / 10 (an even haze)
  - for each positive source, spread p × (1 − d/5) to tiles within Euclidean radius 4
  - for each sink, subtract |p| × (1 − d/3) within radius 2
  - floor at 0; round to 2 decimals
- landTiles = tiles not water.
  - green count = parks + groves (not destroyed) + empty forest tiles + 0.5 × green-roof buildings
  - greenSpacePct = clamp(green/land × 100, 0, 100)
- runoffCoefficient: average across land tiles of the RUNOFF value by surface (contract mapping); round to
  3 decimals.
- carbon: gasSupplyKw from input × 24 × 0.45 / 1000 + 0.002 × population + 1 per operational factory.
  Per capita in kg. Round to 2 decimals.
- recyclingRate per the contract; heatIndexC with builtFraction = built (non-road) tiles / land. 1 decimal.

Pure. Follow rules R1–R10.
```

---

### F40 · `src/engine/economy.ts`
**Purpose & scope:** Daily revenue and expenses, and loan rules.
**Dependencies:** types; `BUILDINGS`; `MATERIALS`; `BALANCE`; `round1` (F13).
**Exports:** `computeEconomy`, `canTakeLoan`, `applyLoan` (Contract §3.11).

**Build prompt:**
```text
Write `src/engine/economy.ts` per the Contract §3.6 "Economy" rules.

computeEconomy(city, input):
- taxIncome = population × TAX_PER_RESIDENT × modifiers.taxMultiplier × (0.5 + 0.5 × happiness/100)
- businessIncome = Σ def.income of operational buildings × employmentRate
- upkeepCost = Σ over non-destroyed buildings of def.upkeep × (designable ? material.maintenanceFactor : 1)
- loanInterest = loan × LOAN_DAILY_INTEREST
- revenue = tax + business; expenses = upkeep + interest; balance = revenue − expenses
- All fields round1.

canTakeLoan(city): !unlimitedMoney && loan + LOAN_STEP <= MAX_LOAN.

applyLoan(city, delta):
- delta > 0: if canTakeLoan, money += LOAN_STEP and loan += LOAN_STEP.
- delta < 0: if loan >= LOAN_STEP and money >= LOAN_STEP, money −= LOAN_STEP and loan −= LOAN_STEP.
- Otherwise return the same city reference.
- Returns a new CityState (stats are not recomputed here; the caller recomputes).

Pure. Follow rules R1–R10.
```

---

### F41 · `src/engine/cpi.ts`
**Purpose & scope:** The City Performance Index: six weighted categories and the classification.
**Dependencies:** types; `BUILDINGS`; `CPI_MAX`; `clamp`, `clamp01`, `cpiClassFor` (F13).
**Exports:** `computeCPI`, `classifyCPI` (Contract §3.11).

**Build prompt:**
```text
Write `src/engine/cpi.ts` implementing computeCPI and classifyCPI EXACTLY per the Contract §3.6 "CPI" rules.

- Non-road buildings = not isRoadLike.
- avgCondition counts destroyed buildings as 0.
- The quake mean uses runtime.quakeResistance.
- Flood share: count buildings with !runtime.floodplain || runtime.floodResistance >= 40.
- preparedness floodplainResidentialProtectedShare: residential buildings on floodplain that have flood >= 40,
  divided by all residential on floodplain (1 if none).
- hasOperationalSensor uses runtime.operational.
- Each category's points = sub × CPI_MAX[category], rounded to 1 decimal.
- total = Math.round(sum), clamped to 0..100.
- classification via classifyCPI(total) → cpiClassFor(total).label.

Pure. Follow rules R1–R10.
```

---

### F42 · `src/engine/disasters.ts`
**Purpose & scope:** The disaster engine: hazard at a tile, decision costs, warning days, impact computation with per-building scientific explanations, random and induced rolls, repairs, and the recovery summary.
**Dependencies:**
- types; `BUILDINGS`, `DISASTERS`, `DISASTER_LESSONS`, `BALANCE`
- `getTile`, `isFloodplain`, `tilesWithinChebyshev` (F33)
- `repairCostFor` (F34)
- `recomputeCity` (F43); importing simulation from disasters is allowed because simulation does not import disasters
- `makeId`, `dist`, `chebyshev`, `clamp`, `pickWeighted`, `deepClone` (F13)

**Exports:** the `disasters.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/disasters.ts` implementing the disasters.ts signatures in Contract §3.11 and the "Disaster
hazard", "Damage", "Warning days", "Decision costs" and "Random / induced" rules in Contract §3.6 EXACTLY.

hazardAt(type, intensity, epicenter, tile, city):
- earthquake: distance falloff + soil; never below 0.
- flood: zone factor, runoff from city.stats.environment.runoffCoefficient, tree-clearing bonus.
- wildfire: Chebyshev distance to the nearest forest tile or tree_grove (search radius 3).
- other types: 0.
Round to 1 decimal.

decisionCostFor / warningDaysFor: exact formulas (sensor = an operational sensor_hub per city.stats.runtime).

computeDisasterImpact(city, disaster):
1. Work on deepClone(city).
2. For every non-road building that is not destroyed:
   - hazard = hazardAt(...)
   - resistance by DISASTERS[type].resistanceKey from runtime (quake/flood/fire), + reinforce bonus
   - compute dmg, conditionAfter, outcome, status
   - explanation: one plain sentence naming the deciding factors, for example
     "Concrete, 4 floors, reinforced on bedrock: resistance 74 vs shaking 62 → no damage." or
     "Timber home on the floodplain without a levee: resistance 8 vs water 101 → destroyed."
     Build it from material name, floors, reinforced flag, soil label, floodplain/levee flags, numbers and
     outcome.
   - Assess every non-road, non-destroyed building. If hazard is 0, record it as 'unharmed' with the
     explanation "Outside the danger zone." Step 2 applies only to types with a resistanceKey.
3. Non-structural types (heatwave, drought, blackout, smog):
   - push a TemporaryEffect { id: makeId('e'), source: type, daysLeft: durationDays, ...DISASTERS[type].effect }
   - drought additionally removes 20 condition from parks and groves
   - blackout removes 15 from energy producers
   - Record those as damages with explanations.
4. Recompute the city (recomputeCity) to get cpiAfter and essentialAfter.
5. Report fields:
   - damagePct = damaged+destroyed / total assessed × 100 (0 if none)
   - affectedResidents per contract; for non-structural types use round(population × (1 − greenAccess) ×
     0.3 × (evacuate ? 0.3 : 1))
   - financialLoss
   - essentialBefore / essentialAfter (from stats)
   - serviceAvailabilityPct = essentialAfter/essentialBefore × 100 (100 if before is 0)
   - estimatedRecoveryDays per contract
   - recoveryEfficiencyPct 0 initially
   - lessons = DISASTER_LESSONS[type]; scienceNote = DISASTERS[type].science
   - cpiBefore = disaster.cpiBefore; cpiRecovered null; day = city.day
6. Also set counters.lastDisasterDay = city.day.
Return { city, report }.

rollDisaster(city, rng): induced checks first (with reason text, for example "Air quality stayed below 30 for 5
days"), then random. Respect the cooldown. Return null if nothing happens.

repairBuildingInCity(city, uid):
- null if missing or nothing to repair, or (!unlimitedMoney && money < cost)
- else a cloned city with condition 100, status 'active', money −= cost (unless unlimited), then recompute
- returns { city, cost }

finalizeRecovery(city, report):
- cpiRecovered = city.stats.cpi.total
- recoveryEfficiencyPct = Σ (current condition − conditionAfter, clamped ≥ 0) over damaged entries ÷
  Σ (conditionBefore − conditionAfter) × 100 (100 if the denominator is 0), rounded

Pure. Follow rules R1–R10.
```

---

### F43 · `src/engine/simulation.ts`
**Purpose & scope:** The orchestrator. Creates a city, recomputes all derived stats in the right order, and advances one day.
**Dependencies:**
- types; `BUILDINGS`; `BALANCE`; `MAX_HISTORY`; `DEFAULT_MODIFIERS`
- `tileIndex`, `getTile`, `isFloodplain` (F33)
- `normalizeDesign`, `computeBuildCost`, `createPlacedBuilding` (F34)
- `designEffects`, `quakeResistance`, `floodResistance`, `fireResistance`, `conditionDecayPerDay` (F35)
- `computeConnectivity` (F36); `effectiveEnvironment`, `computePower`, `computeWater` (F37)
- `computeCoverage`, `computeCapacity`, `computeHappiness`, `populationStep` (F38)
- `computeEnvironment` (F39); `computeEconomy` (F40); `computeCPI` (F41)
- `dist`, `deepClone`, `clamp` (F13)

**Exports:** the `simulation.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/simulation.ts` implementing the simulation.ts signatures in Contract §3.11.
It must NOT import disasters.ts (avoids a cycle).

createEmptyStats(width, height):
- all numbers 0, satisfaction 1, airQuality 100, happiness 50
- cpi classification 'Critical' with total 0
- runtime {}, pollutionField zero-filled to width*height

createCityState(params):
- Clone the grid.
- For each preplaced building:
  - design = normalizeDesign(type, p.design ?? {})
  - tile = getTile
  - cost = computeBuildCost(def, design, tile, params.modifiers)
  - createPlacedBuilding(type, x, y, design, 0, cost, 1, p.locked, false)
  - Set tile.buildingUid. Clearing forest: if the tile is forest and the type is not tree_grove/park, set
    terrain 'grass'.
  - Skip preplaced buildings whose tile is missing or occupied.
- City: day 1, population 0, waterStorage 0, effects [], counters all 0 (lastDisasterDay −999),
  markers from params, history [], disasterLog [].
- recomputeCity(city, { instantPopulation: true }); then set waterStorage = 50% of storage capacity and
  recompute again (instantPopulation true).

recomputeCity(city, opts) — no mutation; ORDER MATTERS:
1. connected = computeConnectivity(city)
2. { env, hDelta } = effectiveEnvironment(city)
3. power = computePower(city, connected)
4. water = computeWater(city, connected, power.powered, false)
5. For each building, build a BuildingRuntime:
   - roadConnected, powered, watered
   - operational and efficiency per the contract
   - floodplain = isFloodplain; leveeProtected = a non-destroyed levee within radius 2
   - quake/flood resistance via structural
   - fire resistance: fireCovered = an operational fire_station within its radius (two passes: first compute
     operational, then fire coverage)
   - powerDemandKw = power.demandByUid ?? 0; powerSupplyKw = power.supplyByUid ?? 0
   - waterDemandM3 = water.demandByUid ?? 0
   - housing and pollution from designEffects
6. coverage = computeCoverage(city, operationalMap); capacity = computeCapacity(...)
7. population = opts.instantPopulation ? capacity : min(city.population, capacity)
8. jobs = Σ operational def.jobs
9. happiness = computeHappiness({..., effectsDelta: hDelta})
10. environment = computeEnvironment(city, { operational, gasSupplyKw: Σ gas supplyByUid, population,
    temperatureC: env.temperatureC })
11. economy = computeEconomy(...)
12. essentialTotal = non-destroyed essential buildings; essentialOperational = the operational subset
13. Assemble stats; cpi = computeCPI(cityWithStats, parts)
14. Return { ...city, population, stats }

runTick(city, rng) — follow the contract "Tick order" exactly:
- Decay uses conditionDecayPerDay; status recomputed (destroyed ⇔ condition <= 0; damaged ⇔ < 60).
- Water flow: computeWater(..., true).newStorage.
- Population: populationStep with modifiers.immigrationMultiplier.
- Economy: money += Math.round(balance) unless unlimitedMoney.
- Counters per the contract.
- Push HistoryPoint { day, cpi total, money, population, powerSat, waterSat, airQuality, happiness }, keeping
  the last MAX_HISTORY.
- TickEvents with friendly messages and values:
  - population milestone when floor(prev/500) < floor(now/500) and now >= 500
  - building_worn once per tick if any building condition < 40 (value = count)
- The rng parameter is reserved for future stochastic rules and is currently unused. Name it `_rng` in the
  implementation (keeping the public signature) so noUnusedParameters passes.
Return { city, events }.

Pure and deterministic. Follow rules R1–R10.
```

---

### F44 · `src/engine/objectives.ts`
**Purpose & scope:** Evaluates every `ObjectiveSpec` kind into a progress status, computes stars, and keeps the water sustain counters.
**Dependencies:** types; `BUILDINGS`; `countPlayerRoads` (F36); `structuralAnalysis`, `designEffects` (F35); `clamp01`, `formatPct`, `formatNumber` (F13).
**Exports:** the `objectives.ts` signatures in Contract §3.11.

**Build prompt:**
```text
Write `src/engine/objectives.ts` implementing the objectives.ts signatures in Contract §3.11.
Use an exhaustive switch over spec.kind (with a never check).

Each case returns { id, label, optional, done, progress 0..1, detail }. Detail is a short human string like
"4 / 6 homes covered" or "Renewables 42% / 60%". Rules (s = city.stats):
- build: count non-destroyed buildings of that type; progress = count/target.
- coverage: s.population.<service>Coverage >= minPct − 1e-9; detail shows covered/total homes.
- power: s.power.satisfaction >= minSatisfaction AND s.power.demandKw > 0; progress = satisfaction.
- renewable: renewableShare >= minShare && s.power.supplyKw > 0.
- water: counters[`water_sustain:${id}`] >= sustainDays; progress = days/sustainDays; detail also shows the current satisfaction.
- recycledWater: s.water.recycledShare >= minShare.
- connected: every non-destroyed building has runtime.roadConnected; detail "x unconnected".
- population: s.population.population >= min.
- housing: Σ runtime.housing of non-destroyed residential >= min.
- happiness / cpi / airQuality: the stat >= min.
- budget: unlimitedMoney || money >= minMoney.
- maxPlayerRoads: countPlayerRoads <= max; progress 1 when done, else max/count.
- resistance: every non-destroyed building of that type has runtime quake (or flood) resistance >= min, AND at
  least one exists; detail "weakest: 64".
- floodProtected: residential (non-destroyed) where !floodplain || floodResistance >= 40, over all residential
  >= minPct.
- maxCarbon: Σ structuralAnalysis(def, design).carbonTonnes over playerBuilt buildings <= maxTonnes.
- usedLayer: counters[`layer:${layer}`] === 1.
- surviveDisaster: there is a report of that disaster type with buildingsDestroyed <= maxDestroyed.
  - progress 1 if done
  - 0.5 with detail "Waiting for the test" if no report yet
  - detail "Too much damage — try again" if a report exists but failed

allMainDone: every non-optional status is done.
computeStars: 0 if !allMainDone, else min(3, 1 + count of optional done).

updateSustainCounters(defs, city, counters):
- For water specs: if satisfaction >= minSatisfaction, increment; else reset to 0.
- Returns a new object; other keys preserved.

Pure. Follow rules R1–R10.
```

---

### F45 · `src/engine/advisor.ts`
**Purpose & scope:** The rule-based "AI City Advisor". It inspects real city numbers and produces prioritized, explained recommendations with suggested buildings and tiles. No LLM.
**Dependencies:** types; `BUILDINGS`; `BALANCE`; `getTile` (F33); `dist`, `formatPct`, `formatNumber` (F13).
**Exports:** `generateAdvice(city: CityState, max = 5): AdvisorTip[]`.

**Build prompt:**
```text
Write `src/engine/advisor.ts` exporting generateAdvice(city, max = 5): AdvisorTip[].
Every tip cites the actual numbers it is based on (the `metric` field, for example "Power 82% (410/500 kW)").

Evaluate these rules in order, collect all matches, sort by severity (critical > warning > suggestion > praise),
and return the first `max`. Use stable ids equal to the rule name.
1. power_short: satisfaction < 1 → critical; suggest wind_turbine if windSpeed >= 6, else solar_farm.
2. water_short: satisfaction < 1 → critical; suggest water_tower; suggestedTiles = up to 3 empty land tiles
   adjacent to water and adjacent to a road.
3. unconnected: any building !roadConnected (except road-like) → warning; tiles = those buildings' positions.
4. health_gap: healthCoverage < 0.8 with residential present → warning; suggest hospital at the centroid of
   uncovered homes (nearest empty buildable land tile).
5. education_gap: < 0.6 → suggestion (school, centroid tile).
6. safety_gap: < 0.6 → suggestion (fire_station).
7. jobs: employmentRate < 0.7 → warning (shop, or factory if airQuality > 70).
8. pollution: airQuality < 60 → warning (tree_grove/park; tiles near the highest pollutionField tiles).
9. money_negative: balance < 0 → critical if money < 0, else warning (explain upkeep vs income).
10. no_sensor: no sensor_hub and day > 10 → suggestion (sensor_hub, "+3 days of warning").
11. floodplain_homes: residential on floodplain without levee protection → warning (levee; tiles = adjacent
    water-side tiles).
12. worn: any condition < 50 → warning ("Repair before the next disaster").
13. renewable_low: renewableShare < 0.5 and supply > 0 → suggestion.
14. praise: if no critical or warning tips and cpi >= 80 → praise "Excellent city!".
Titles ≤ 40 chars; bodies ≤ 220 chars, plain and explanatory (why + what to do).
Empty-tile helper: land, not occupied, elevation < 3.
Pure. Follow rules R1–R10.
```

---

### F46 · `src/engine/layers.ts`
**Purpose & scope:** Turns city state into per-tile 0..1 values for each visualization layer, plus colour interpolation.
**Dependencies:** types; `LAYER_META`; `BUILDINGS`; `hazardAt` (F42); `isFloodplain`, `tileIndex` (F33); `dist`, `clamp01` (F13).
**Exports:** `computeLayer`, `layerColor` (Contract §3.11).

**Build prompt:**
```text
Write `src/engine/layers.ts`.

computeLayer(city, layer) → { values: number[] (per tile, −1 = "no data, don't draw"), max }:
- none: all −1.
- power / water:
  - building tiles: 1 if runtime.powered (or watered) or the building doesn't need it; 0 if it needs it and
    lacks it
  - empty tiles: −1
- pollution: pollutionField normalized by max(5, max value); max = raw max.
- happiness: for residential tiles, use city happiness adjusted by local factors:
  base = stats happiness/100, −0.3 × normalized pollution at the tile, +0.1 if green-covered, −0.2 if not
  health-covered; clamp01. Other tiles −1.
- health / education / safety:
  - every land tile = 1 if within radius of an operational provider of that service (fading toward the edge:
    1 − 0.5 × d/radius), else 0
  - water tiles −1
- flood_risk: land tiles = hazardAt('flood', 80, {x:0,y:0}, tile, city)/120 × (vulnerability: building flood
  resistance < 40 ? 1 : 0.5; empty 0.7), clamp01.
- quake_risk: land tiles = hazardAt('earthquake', 70, centre of map, tile, city)/100 × (building ?
  (1 − quake/120) : 0.6), clamp01.

layerColor(layer, v):
- linear RGB interpolation from LAYER_META[layer].lowColor to highColor
- returns an 'rgba(r,g,b,0.55)' string
- v < 0 → 'transparent'

Pure. Follow rules R1–R10.
```

---

### F47 · `src/store/slices/metaSlice.ts`
**Purpose & scope:** App-level state: screen routing, modals, toasts, profile, settings, campaign progress, achievements, journal, persisted sandbox and snapshots, hydration and reset.
**Dependencies:**
- `zustand` (`StateCreator`); type `GameStore` from `@/store/useGameStore` (`import type`)
- types; `loadSave`, `clearSave`, `createDefaultSave`, `createDefaultCampaign` (F15); `eventBus` (F14)
- constants (`DEFAULT_SETTINGS`, `DEFAULT_NICKNAME`, `NICKNAME_*`, `MAX_TOASTS`, `STAGE_ORDER`)
- `getStage` (F25); `ACHIEVEMENTS` (F23); `KNOWLEDGE` (F24); `makeId` (F13)

**Exports:** `MetaSlice` (interface, Contract §3.8), `createMetaSlice`.

**Build prompt:**
```text
Write `src/store/slices/metaSlice.ts` exporting the MetaSlice interface EXACTLY as in Contract §3.8 and
`createMetaSlice: StateCreator<GameStore, [], [], MetaSlice>`.

Initial state:
- hydrated false, screen 'intro', modal null, toasts []
- profile null, settings {...DEFAULT_SETTINGS}, campaign createDefaultCampaign()
- achievements {}, journal [], sandboxSave null, snapshots [], inspectorOpens 0

Actions:
- hydrate(): const d = loadSave(); set profile, settings, campaign, achievements, journal, sandboxSave
  (d.sandbox), snapshots, inspectorOpens, hydrated true. Screen stays 'intro' (App reroutes).
- setScreen(s): set screen, modal null; eventBus.emit('screen:changed', { screen: s }).
- openModal / closeModal.
- pushToast(text, tone='info', icon by tone: info ℹ️, success ✅, warning ⚠️, danger ⛔):
  append { id: makeId('t'), …, createdAt: Date.now() }, keep the last MAX_TOASTS.
- dismissToast(id).
- setNickname(name):
  - trim
  - validate length NICKNAME_MIN..MAX and NICKNAME_PATTERN; friendly error strings
  - on success: profile = { ...(profile ?? { createdAt: Date.now(), introSeen: true, tutorialDone: false }),
    nickname }
  - return { ok, error }
- markIntroSeen(): profile = profile ? {...profile, introSeen:true}
  : { nickname: '', createdAt: Date.now(), introSeen: true, tutorialDone: false }.
  An empty nickname means "not chosen yet" — App routes to 'nickname' when it is empty. Use DEFAULT_NICKNAME
  only as the input's prefill.
- markTutorialDone().
- updateSettings(patch): merge, then clamp volumes to 0..1.
- unlockAchievement(id):
  - if already unlocked return false
  - else set achievements[id] = Date.now(); emit 'achievement:unlocked'
  - pushToast(`Achievement unlocked: ${ACHIEVEMENTS[id].title}`, 'success', ACHIEVEMENTS[id].icon)
  - return true
- discoverTopic(id):
  - if known return false
  - else append; emit 'topic:discovered'; pushToast(`New in your journal: ${KNOWLEDGE[id].title}`,
    'info', '📘')
  - return true
- recordStageResult(stageId, stars, cpi):
  - stage = getStage(stageId)
  - prev = campaign.stages[stageId]
  - next = { completed: true, stars: max(prev.stars, stars), bestCpi: max(prev.bestCpi, cpi),
    attempts: prev.attempts + 1 }
  - bonusCredits += stage.reward.credits only the first time it is completed
  - unlockedBuildings ∪= reward.unlocks
  - campaignComplete = every STAGE_ORDER stage completed
- buildSaveData(): assemble SaveData { version:1, profile, settings, campaign, achievements, journal,
  sandbox: sandboxSave, snapshots, inspectorOpens }.
- resetProgress():
  - clearSave(); const d = createDefaultSave()
  - set all meta fields from d, plus city null, session null, disaster null
  - mascot reset via get().clearMascot()
  - screen 'intro'

Cross-slice reads use get(). Never throw. Follow rules R1–R10.
```

---

### F48 · `src/store/slices/citySlice.ts`
**Purpose & scope:** Owns the live `CityState` and every player interaction with the map: tools, catalogue, designer, placement, bulldoze, repair, redesign, undo, layers, speed, ticks, environment, loans, markers, snapshots.
**Dependencies:**
- `zustand`; type `GameStore`; types
- `BUILDINGS` (F17); `getStage` (F25)
- `validatePlacement`, `createPlacedBuilding`, `defaultDesignFor`, `normalizeDesign`, `computeBuildCost`, `refundFor`, `repairCostFor` (F34)
- `recomputeCity`, `runTick` (F43); `applyLoan`, `canTakeLoan` (F40); `repairBuildingInCity` (F42)
- `getTile`, `tileIndex` (F33); `eventBus` (F14)
- constants (`MAX_UNDO`, `MAX_SNAPSHOTS`, `ENV_LIMITS`, `BALANCE`); `makeId`, `deepClone`, `clamp`, `createRng` (F13); `pickLine` (F22)

**Exports:** `CitySlice` (interface, Contract §3.8), `createCitySlice`.

**Build prompt:**
```text
Write `src/store/slices/citySlice.ts` exporting the CitySlice interface EXACTLY as in Contract §3.8 and
`createCitySlice: StateCreator<GameStore, [], [], CitySlice>`.

Module-level: const rng = createRng(Date.now() >>> 0) used for ticks.

Helpers (internal):
- instantPop() → get().session?.mode === 'campaign' && stage.timeMode === 'paused'
  (look up the stage via getStage when stageId is set)
- commit(newCity, opts?: { pushUndo?: CityState }):
  - set city = recomputeCity(newCity, { instantPopulation: instantPop() })
  - if pushUndo, push the previous city onto undoStack (cap MAX_UNDO)
  - then get().afterCityChange()

Initial state:
- city null, tool 'select', catalogueSelection null, pendingDesign null, ghostRotation 0
- hoverTile null, selectedUid null, selectedTile null, activeLayer 'none', speed 0
- undoStack [], designer null

Actions:
- loadCity(c): reset all interaction state; city = recomputeCity(c, { instantPopulation: instantPop() }).
- setTool(t): set tool; if t !== 'build' clear catalogueSelection and pendingDesign.
- selectCatalogue(type):
  - null → clear selection, tool 'select'
  - else emit catalogue:selected
  - if BUILDINGS[type].designable → openDesigner({ mode:'new', type, uid:null })
  - else set catalogueSelection=type, pendingDesign=defaultDesignFor(type), tool 'build'
- openDesigner(ctx): designer=ctx; openModal('designer').
- confirmDesign(design):
  - d = normalizeDesign(designer.type, design)
  - emit designer:confirmed
  - mode 'new' → catalogueSelection = type, pendingDesign = d, tool 'build'
  - mode 'redesign' → modifyBuilding(uid, d)
  - then closeDesigner()
- closeDesigner(): designer=null; closeModal() if the modal is 'designer'.
- modifyBuilding(uid, design):
  - b must exist, not locked, not destroyed
  - newCost = computeBuildCost(def, design, tile, modifiers); delta = max(0, newCost − b.cost)
  - if !unlimitedMoney && money < delta → emit money:insufficient and return a failure PlacementResult
    (reason 'insufficient_funds')
  - else pushUndo; update design, cost += delta, money −= delta; emit build:modified
  - Return a PlacementResult (ok true; use validatePlacement-shaped preview by computing it from a
    temporary city without that building).
- rotateGhost(): (r+1)%4.
- setHoverTile.
- previewAt(x,y): tool==='build' && catalogueSelection && pendingDesign && city ?
  validatePlacement(city, catalogueSelection, x, y, pendingDesign) : null.
- clickTile(x,y): by tool —
  - select → building at the tile ? selectBuilding(uid) : set selectedTile, selectedUid null and emit
    building:selected {uid:null,type:null}
  - build → placeAt
  - bulldoze → bulldozeAt
  - repair → repairBuilding(uid at the tile) if any
- placeAt(x,y):
  - r = validatePlacement(...)
  - on failure:
    - emit build:failed
    - if insufficient_funds also emit money:insufficient
    - increment session.failedPlacements
    - return r
  - on success:
    - b = createPlacedBuilding(type,x,y,pendingDesign,ghostRotation,r.cost,city.day,false,true)
    - clone the city
    - set tile.buildingUid; if the tile is forest and the type is not park/tree_grove: terrain 'grass' and
      counters.treesCleared++
    - money −= cost unless unlimitedMoney
    - commit with pushUndo
    - emit build:placed
  - Keep the tool in 'build' for road, bridge, tree_grove and park (drag-free repeated placement). Otherwise
    return to 'select' and clear catalogueSelection.
  - return r
- bulldozeAt(x,y):
  - b at the tile; reject (return false + pushToast warning with an explanation) if missing, locked,
    town_hall or !removable
  - refund = refundFor(b); remove it, clear tile.buildingUid; money += refund unless unlimited
  - commit pushUndo; emit build:removed; clear the selection if it was selected
- repairBuilding(uid):
  - res = repairBuildingInCity(city, uid)
  - if null: pushToast('Nothing to repair, or not enough money', 'warning') and return false
  - else pushUndo, set city (already recomputed), call afterCityChange, emit build:repaired, return true
- repairAllEssential():
  - repeatedly repair the damaged/destroyed essential buildings (sorted by uid), then the others, while
    affordable
  - single undo snapshot; return the count
- rotateBuilding(uid): rotation (r+1)%4 (cosmetic; no undo).
- selectBuilding(uid):
  - set selectedUid, selectedTile from the building (or null)
  - emit building:selected {uid, type}
- clearSelection().
- openInspector(uid): selectBuilding(uid); openModal('inspector'); inspectorOpens++;
  emit inspector:opened {type}.
- undo():
  - if the stack is empty → say(pickLine('undo_empty',{}), 'thinking'); return false
  - else pop → city = recomputeCity(prev); afterCityChange(); emit build:undo { remaining };
    say(pickLine('undo_done',{}), 'happy', {priority:'low'}); return true
- setLayer(l): activeLayer=l; emit layer:changed; get().noteLayerUsed(l).
- setSpeed(s):
  - if the campaign stage has timeMode 'paused' and s > 0 → get().say(pickLine('paused_stage', {}),
    'explaining') and return
  - if get().isSimBlocked() and s > 0 → return
  - set speed; emit speed:changed
  (import pickLine from '@/data/mascotScript')
- tick():
  - if !city return
  - const { city: next, events } = runTick(city, rng)
  - set city: next, undoStack: []
  - emit sim:tick {day, events}
  - then get().advanceDisasterDay(); get().checkDisasterTriggers(); get().afterDay()
- refreshCity(): commit(city) without undo.
- setEnvironment(patch): clamp each provided field with ENV_LIMITS; commit.
- takeLoan(): if !canTakeLoan → toast and return false; else commit(applyLoan(city, +1)) with pushUndo;
  say(pickLine('loan_taken',{})); return true.
- repayLoan(): if loan < LOAN_STEP or money < LOAN_STEP → false; else commit(applyLoan(city, −1)).
- setMarkers(m): city = {...city, markers: m} (no recompute).
- saveSnapshot(label):
  - if snapshots.length >= MAX_SNAPSHOTS → toast and return false
  - else push { id: makeId('s'), label: label || `Day ${city.day}`, createdAt, city: deepClone(city) }
  - say(pickLine('snapshot_saved',{})); return true
- restoreSnapshot(id): loadCity(deepClone(snapshot.city)); toast; true.
- deleteSnapshot(id).

All emits come after the state is set. Never throw. Follow rules R1–R10.
```

---

### F49 · `src/store/slices/sessionSlice.ts`
**Purpose & scope:** Game-session lifecycle (campaign stage or sandbox), objectives, hints, scripted disasters, stage completion, sandbox save/continue, and quitting.
**Dependencies:**
- `zustand`; type `GameStore`; types
- `getStage`, `nextStageId` (F25); `SCENARIOS`, `SANDBOX_BONUS_CAP` (F20)
- `createGridFromSpec`, `generateScenarioGrid` (F33); `createCityState` (F43)
- `evaluateAll`, `allMainDone`, `computeStars`, `updateSustainCounters` (F44)
- `BUILDING_ORDER`, `BUILDINGS` (F17); `ALL_MATERIAL_IDS` (F17)
- `pickLine` (F22); `eventBus` (F14)
- constants (`DEFAULT_MODIFIERS`, `HINTS_PER_STAGE`, `DEFAULT_ENVIRONMENT`); `makeId`, `deepClone` (F13)

**Exports:** `SessionSlice` (interface, Contract §3.8), `createSessionSlice`.

**Build prompt:**
```text
Write `src/store/slices/sessionSlice.ts` exporting the SessionSlice interface EXACTLY as in Contract §3.8 and
`createSessionSlice: StateCreator<GameStore, [], [], SessionSlice>`.

Helper baseSession(mode): SessionState with defaults:
- objectives [], counters {}, hintsUsed 0, revealedHints [], stageComplete false, stars 0, resultCpi 0
- failedPlacements 0, disasterTestTriggered false, scriptedFired false, allMainDone false, pendingStageId null
- stageId/scenarioId/sandboxMode null, randomDisasters false

Actions:
- selectStage(id): session = { ...(session ?? baseSession('campaign')), pendingStageId: id }; setScreen('stageBriefing').
- startStage(id):
  - stage = getStage(id)
  - { grid, preplaced } = createGridFromSpec(stage.map)
  - city = createCityState({ id: makeId('c'), name: stage.title, grid, preplaced, money: stage.startingMoney,
    unlimitedMoney:false, environment: stage.environment, modifiers: {...DEFAULT_MODIFIERS},
    availableBuildings: stage.availableBuildings, availableMaterials: stage.availableMaterials,
    markers: stage.map.markers ?? [] })
  - session = { ...baseSession('campaign'), mode:'campaign', stageId:id }
  - set disaster null; loadCity(city); clearMascot()
  - sayLines(stage.briefing)
  - if stage.tutorial.length → startTutorial(stage.tutorial)
  - evaluateObjectives()
  - scripted onStart → set scriptedFired true and call beginDisaster(type, intensity, 'scripted',
    { warningDays, epicenter, reason: stage.title })
  - emit stage:started; setScreen('game')
- restartStage(): if stageId → startStage(stageId).
- startSandbox(scenarioId, mode, randomDisasters):
  - scn = SCENARIOS[id]; { grid, preplaced } = generateScenarioGrid(scn)
  - money = mode === 'creative' ? 0 : scn.startingMoney + min(SANDBOX_BONUS_CAP, campaign.bonusCredits)
  - unlimitedMoney = mode === 'creative'
  - availableBuildings = BUILDING_ORDER filtered by buildable; materials = ALL_MATERIAL_IDS
  - modifiers = creative ? {...scn.modifiers, hazardFrequency: 0} : scn.modifiers; markers []
  - session sandbox with randomDisasters (creative forces false unless explicitly true)
  - loadCity; say(pickLine(`sandbox_start_${id}`, {}))
  - emit sandbox:started; saveSandboxNow(); setScreen('game')
- continueSandbox():
  - if !sandboxSave return false
  - session from the save fields; loadCity(deepClone(save.city)); setScreen('game')
  - say(pickLine('welcome_back', { name: profile?.nickname ?? 'engineer' }))
  - return true
- saveSandboxNow(): if the sandbox session and city exist → sandboxSave = { scenarioId, sandboxMode,
  randomDisasters, city: deepClone(city), savedAt: Date.now() }.
- evaluateObjectives():
  - campaign only (sandbox → [])
  - statuses = evaluateAll(stage.objectives, { city, counters, reports: city.disasterLog plus the active
    disaster report if present })
  - store statuses and allMainDone; return statuses
- afterCityChange():
  - prev = the previous statuses; next = evaluateObjectives()
  - for each status that went from !done to done → emit objective:completed
  - if allMainDone just became true and !stageComplete → say("All main goals met! Press Check Town to finish
    the stage.", 'celebrating', {priority:'high', highlight:'check-town'})
  - scripted 'afterObjectives': if !scriptedFired, every listed objective is done, and
    counters['test_ready_announced'] !== 1 → set that counter to 1 and say("Design looks good! Press “Start
    test” in the objectives panel when you are ready.", 'excited', { highlight:'objectives' }).
    (ObjectivePanel shows the Start test button whenever the same readiness condition holds.)
- afterDay():
  - campaign: counters = updateSustainCounters(stage.objectives, city, counters); then afterCityChange()
  - scripted 'onDay': if !scriptedFired && city.day >= day → fire (as above)
  - sandbox: every 5 days → saveSandboxNow()
- checkTown():
  - statuses = evaluateObjectives(); emit town:checked {allMainDone, statuses}
  - if allMainDone → say(pickLine('check_all_done',{}), 'celebrating') then completeStage()
  - (the director handles the not-yet line)
- useHint():
  - campaign only; if hintsUsed >= HINTS_PER_STAGE → say(pickLine('hint_none_left',{}), 'thinking') and
    return null
  - hint = stage.hints[hintsUsed]; hintsUsed++; revealedHints push
  - say(hint.text, 'explaining', {priority:'high'})
  - if hint.tiles.length → setMarkers([...city.markers.filter(m => m.kind !== 'suggest'),
    ...tiles.map(t => ({...t, kind:'suggest', label:'Hint'}))])
  - emit hint:used; return hint
- noteLayerUsed(l): counters[`layer:${l}`] = 1; afterCityChange().
- triggerDisasterTest():
  - campaign, the scripted trigger is 'afterObjectives', all listed objectives done, and !scriptedFired
  - then scriptedFired = true, disasterTestTriggered = true, beginDisaster(...); return true
- completeStage():
  - statuses = evaluateObjectives(); stars = computeStars(statuses); cpi = city.stats.cpi.total
  - set stageComplete, stars, resultCpi; speed 0
  - recordStageResult(stageId, stars, cpi)
  - sayLines(stage.successLines)
  - emit stage:completed
  - if stageId === 'stage07_balanced_city' → emit campaign:completed { totalStars }
  - setScreen('stageResult')
- quitToMenu():
  - sandbox → saveSandboxNow()
  - set city null, disaster null, speed 0, session null
  - skipTutorial() if active; clearMascot(); setScreen('mainMenu')

Never throw. Follow rules R1–R10.
```

---

### F50 · `src/store/slices/disasterSlice.ts`
**Purpose & scope:** Disaster lifecycle state machine: warning → decision → countdown → impact → report → recovery → resolved, plus sandbox triggers.
**Dependencies:**
- `zustand`; type `GameStore`; types
- `DISASTERS` (F19)
- `decisionCostFor`, `warningDaysFor`, `computeDisasterImpact`, `rollDisaster`, `finalizeRecovery` (F42)
- `recomputeCity` (F43); `eventBus` (F14); `makeId`, `createRng`, `deepClone`, `clamp` (F13)
- `pickLine` (F22)

**Exports:** `DisasterSlice` (interface, Contract §3.8), `createDisasterSlice`.

**Build prompt:**
```text
Write `src/store/slices/disasterSlice.ts` exporting the DisasterSlice interface EXACTLY as in Contract §3.8 and
`createDisasterSlice`.
Module rng = createRng((Date.now() ^ 0x5bd1e995) >>> 0).

- beginDisaster(type, intensity, origin, opts):
  - if !city or a disaster is active → false
  - epicenter = opts.epicenter ?? a random non-water tile via rng
  - warningDaysLeft = opts.warningDays ?? warningDaysFor(city, type)
  - disaster = { id: makeId('d'), type, origin, intensity: clamp 1..120, phase:'warning', warningDaysLeft,
    decision:null, decisionCost:0, epicenter, startedDay: city.day, cpiBefore: city.stats.cpi.total,
    reason: opts.reason ?? '', report:null, impactStartedAt:0 }
  - setSpeed is NOT called: set speed 0 directly
  - emit disaster:warning
  - induced origin → also say(pickLine(`induced_${type}` when type is smog | blackout | drought, {}),
    'concerned')
  - return true
- decisionCost(d) = city ? decisionCostFor(city, d) : 0.
- chooseDecision(d):
  - must be in phase warning with decision null
  - cost = decisionCost(d)
  - if !unlimitedMoney && money < cost → pushToast('Not enough money for that plan', 'warning') and return false
  - else deduct money (unless unlimited), recompute the city, set decision and decisionCost
  - emit disaster:decision
  - return true
- advanceDisasterDay():
  - only if phase 'warning' and decision !== null
  - warningDaysLeft −= 1
  - if <= 0 → strikeNow()
- strikeNow():
  - { city: hit, report } = computeDisasterImpact(city, disaster)
  - set city = hit, disaster = { ...disaster, phase:'impact', report, impactStartedAt: Date.now() }, speed 0,
    undoStack []
  - emit disaster:impact
  - (DisasterEffects calls showReport after IMPACT_ANIMATION_MS)
  - also call get().afterCityChange()
- showReport(): phase 'impact' → 'report'.
- beginRecovery(): phase 'report' → 'recovery'; say("Repair essential services first — hospitals, water and
  power keep everyone safe.", 'explaining').
- finishRecovery():
  - final = finalizeRecovery(city, report)
  - city = { ...city, disasterLog: [...log, final],
    counters: { ...counters, disastersSurvived: + (final.buildingsDestroyed === 0 ? 1 : 0) } }, recomputed
  - disaster = null
  - emit disaster:recovered {report: final}
  - get().afterCityChange()
- checkDisasterTriggers():
  - only for a sandbox session with randomDisasters, no active disaster, and a city
  - roll = rollDisaster(city, rng); if roll → beginDisaster(roll.type, roll.intensity, roll.origin,
    { epicenter: roll.epicenter, reason: roll.reason })
- isSimBlocked(): disaster && ((phase 'warning' && decision === null) || phase 'impact' || phase 'report').

Note: objectives see the report through sessionSlice.evaluateObjectives, which includes the active disaster
report. Never throw. Follow rules R1–R10.
```

---

### F51 · `src/store/slices/mascotSlice.ts`
**Purpose & scope:** Pip's message queue, the "ask Pip" questions, and tutorial step control.
**Dependencies:**
- `zustand`; type `GameStore`; types
- `pickLine` (F22); `getStage` (F25); `BUILDINGS` (F17); `audio` (F55, for TTS); `makeId` (F13)
- `MASCOT_HISTORY`, `HINTS_PER_STAGE`

**Exports:** `MascotSlice` (interface, Contract §3.8), `createMascotSlice`.

**Build prompt:**
```text
Write `src/store/slices/mascotSlice.ts` exporting the MascotSlice interface EXACTLY as in Contract §3.8 and
`createMascotSlice`.

Initial mascot: { queue:[], current:null, minimized:false, history:[], tutorialSteps:[], tutorialIndex:0,
tutorialActive:false }.

- say(text, mood='idle', opts):
  - ignore empty text
  - msg = { id: makeId('m'), text, mood, priority: opts?.priority ?? 'normal', highlight: opts?.highlight ?? null }
  - if current is null → current = msg; else high priority → put current back at the queue front and show msg
    now; normal → push; low → push only if queue.length < 2
  - un-minimize for priority high
  - if settings.mascotVoice → audio.speak(text)
- sayLines(lines): say each in order (the first one shows, the rest queue), priority 'normal'.
- nextMessage():
  - push current into history (cap MASCOT_HISTORY)
  - current = queue.shift() ?? null
  - if a tutorial is active and current is null → re-show the current tutorial step as the message
- clearMascot(): reset the queue/current (keep history).
- toggleMascot(): minimized = !minimized.
- askPip(q):
  - 'what_now': campaign → the first not-done main objective, else the first not-done optional: say
    `${label}: ${detail}` ('thinking'); all done → pickLine('what_now_done'). Sandbox → the top advisor-style
    suggestion: the city's lowest CPI category with a tip sentence per category (inline mapping).
  - 'why_important': campaign → stage.lesson.summary (+ formula if present) ('explaining'); sandbox → explain
    the CPI balance in one sentence.
  - 'explain_building': type = the selected building's type, else catalogueSelection; if none →
    pickLine('explain_none'); else say(`${def.name}: ${def.description} ${def.funFact}`, 'explaining').
  - 'hint': get().useHint().
- startTutorial(steps): tutorialSteps=steps, index 0, active true; show step 0 as a high-priority message with
  its highlight and mood.
- advanceTutorial(trigger):
  - only if active
  - step = steps[index]
  - match: same event; for catalogueSelect/placed, if step.advanceOn.building is defined it must equal
    trigger.building; for layer, the same rule with layer
  - if matched → index+1; if past the end → active false, markTutorialDone(),
    say(pickLine('tutorial_done',{}),'celebrating'); else show the next step (high priority, replacing current)
- skipTutorial(): active false, markTutorialDone(), clear current if it was a tutorial message.
Never throw. Follow rules R1–R10.
```

---

### F52 · `src/store/useGameStore.ts`
**Purpose & scope:** Combines the five slices into the single Zustand store and exports the `GameStore` type.
**Dependencies:** `zustand` (`create`); the five slice creators and interfaces.
**Exports:** `type GameStore`, `useGameStore`.

**Build prompt:**
```text
Write `src/store/useGameStore.ts`:
- import { create } from 'zustand';
- import { createMetaSlice, type MetaSlice } from './slices/metaSlice' (and the same for City, Session,
  Disaster, Mascot)
- export type GameStore = MetaSlice & CitySlice & SessionSlice & DisasterSlice & MascotSlice;
- export const useGameStore = create<GameStore>()((...a) => ({ ...createMetaSlice(...a),
  ...createCitySlice(...a), ...createSessionSlice(...a), ...createDisasterSlice(...a),
  ...createMascotSlice(...a) }));
- In development only (import.meta.env.DEV), expose it for debugging: (window as unknown as { __RESILIA__?:
  unknown }).__RESILIA__ = useGameStore; guard with typeof window !== 'undefined'.
No other logic. Follow rules R1–R10.
```

---

### F53 · `src/hooks/useGameLoop.ts`
**Purpose & scope:** Drives simulation ticks with `setInterval` according to speed. Pauses when the game is not visible, the stage is paused, or a disaster phase blocks it.
**Dependencies:** `react`; `useGameStore`; `TICK_MS`; `getStage`.
**Exports:** `export function useGameLoop(): void`.

**Build prompt:**
```text
Write `src/hooks/useGameLoop.ts` exporting useGameLoop().
- Select: screen, speed, modal, session?.mode, session?.stageId, session?.stageComplete, and a boolean
  `blocked` = useGameStore(s => s.isSimBlocked()).
- running = screen === 'game' && speed > 0 && !blocked && !stageComplete && modal !== 'designer'
  && !(campaign && getStage(stageId).timeMode === 'paused').
- useEffect on [running, speed]: if running, setInterval(() => useGameStore.getState().tick(), TICK_MS[speed]);
  clear on cleanup.
- Also pause when document.hidden: listen for 'visibilitychange'; when hidden and speed > 0, store the previous
  speed in a ref and setSpeed(0); when visible again, restore it.
No rendering. Follow rules R1–R10.
```

---

### F54 · `src/hooks/useGameEvent.ts`
**Purpose & scope:** A React hook that subscribes to the event bus with automatic cleanup.
**Dependencies:** `react`; `eventBus`, `GameEventName`, `GameEventHandler` (F14).
**Exports:** `useGameEvent<K extends GameEventName>(event: K, handler: GameEventHandler<K>): void`.

**Build prompt:**
```text
Write `src/hooks/useGameEvent.ts`:
- Keep the latest handler in a ref (updated each render) so callers don't need useCallback.
- useEffect(() => eventBus.on(event, (p) => handlerRef.current(p)), [event]) and return the unsubscribe as
  cleanup.
Strictly typed generics. Follow rules R1–R10.
```

---

### F55 · `src/audio/audioManager.ts`
**Purpose & scope:**
- All sound, generated with the Web Audio API so there are no audio files:
  - synthesized sound effects
  - three generative ambient music loops
  - volume and mute settings
  - mascot text-to-speech
- Safe no-op when audio is unavailable.

**Dependencies:** type `Settings`.
**Exports:**
- `type SfxName = 'click' | 'place' | 'error' | 'remove' | 'coin' | 'success' | 'complete' | 'warning' | 'quake' | 'flood' | 'fire' | 'unlock' | 'whoosh' | 'typing'`
- `type MusicTrack = 'intro' | 'menu' | 'game'`
- `audio: { init(): void; play(name: SfxName): void; startMusic(track: MusicTrack): void; stopMusic(): void; applySettings(s: Settings): void; speak(text: string): void }`

**Build prompt:**
```text
Write `src/audio/audioManager.ts` exporting SfxName, MusicTrack and the `audio` singleton object.

- Lazily create an AudioContext in init() (window.AudioContext || webkitAudioContext). Calling it twice is
  harmless; resume() if suspended.
- Graph: master → destination; sfxGain and musicGain → master.
- Every public method no-ops safely if the context is missing (SSR or blocked).
- applySettings:
  - sfxGain = sfxOn ? sfxVolume : 0; musicGain = musicOn ? musicVolume × 0.35 : 0
  - ramp over 0.2 s
  - store mascotVoice for speak()
- play(name): synthesize with oscillators and noise buffers (create one 1 s white-noise buffer lazily).
  Short envelopes (attack 5 ms, exponential decay):
  - click: sine 880 Hz, 40 ms
  - place: triangle 330 → 660 Hz sweep, 120 ms, plus a soft noise thud
  - error: square 220 → 150 Hz, 180 ms, low volume
  - remove: noise burst through a lowpass 800 Hz, 200 ms
  - coin: two sines 988 then 1319 Hz, 70 ms each
  - success: arpeggio C5–E5–G5 (triangle, 90 ms each)
  - complete: C5–E5–G5–C6 plus a sustained chord, 900 ms
  - warning: two-tone siren 600/800 Hz alternating ×3
  - quake: lowpass noise 120 Hz with tremolo, 1.6 s
  - flood: bandpass noise sweeping 300 → 900 Hz, 1.4 s
  - fire: crackle (noise with random gain spikes), 1.2 s
  - unlock: sparkly upward glide plus a high sine shimmer
  - whoosh: bandpass noise sweep, 350 ms
  - typing: very short tick, 15 ms, random pitch 1500–2200 Hz
  Each sound auto-disconnects its nodes after it stops.
- Music: a generative scheduler (setInterval 250 ms look-ahead scheduling on ctx.currentTime):
  - 'menu': calm pentatonic plucks (C major pentatonic, 72 bpm) over a soft pad
  - 'game': gentle, slightly brighter loop, 90 bpm, with a low bass every 2 beats
  - 'intro': slow cinematic pad (two detuned saws through a lowpass) with a rising swell
  - startMusic(track): if the same track is playing, do nothing; otherwise crossfade (stop the old one with a
    1 s fade)
  - stopMusic(): fade out and clear the timers
- speak(text):
  - if mascotVoice and window.speechSynthesis exist: cancel the current utterance; new SpeechSynthesisUtterance
    with emoji stripped (regex over \p{Extended_Pictographic}, with the 'u' flag); rate 1.05, pitch 1.25
  - choose an English voice if available
Never throw (wrap each method body in try/catch). Follow rules R1–R10.
```

---

### F56 · `src/render/iso.ts`
**Purpose & scope:** Isometric projection maths (grid↔screen, tile polygons, map bounds, depth ordering). No React.
**Dependencies:** `TILE_W`, `TILE_H`, `ELEV_PX`.
**Exports:**
- `gridToScreen(x: number, y: number, elevation?: number): { sx: number; sy: number }` (top corner of the tile diamond)
- `tileCenter(x: number, y: number, elevation?: number): { sx: number; sy: number }`
- `tilePolygon(x: number, y: number, elevation?: number): string`
- `tileSidePolygons(x: number, y: number, elevation: number): { left: string; right: string } | null`
- `mapBounds(width: number, height: number): { minX: number; minY: number; width: number; height: number }`
- `screenToGrid(sx: number, sy: number): { x: number; y: number }`
- `depthKey(x: number, y: number): number`
- `circlePolygon(cx: number, cy: number, radiusTiles: number, elevation?: number): string`

**Build prompt:**
```text
Write `src/render/iso.ts` with the exports listed in the file header (Section 4, F56).

- gridToScreen: sx = (x − y) × TILE_W/2; sy = (x + y) × TILE_H/2 − elevation × ELEV_PX.
- tileCenter = top corner + (0, TILE_H/2).
- tilePolygon: the diamond "top, right, bottom, left" points string with 1 decimal:
  (sx, sy), (sx+TW/2, sy+TH/2), (sx, sy+TH), (sx−TW/2, sy+TH/2).
- tileSidePolygons(x, y, elevation):
  - null when elevation <= 0
  - otherwise the left face (from the left corner and bottom corner down by elevation×ELEV_PX) and the right
    face (bottom to right corner), to draw raised tiles
- mapBounds:
  - compute the min/max sx and sy over the 4 corners of the grid (and allow 3 × ELEV_PX extra above for hills
    and 120 px above for tall buildings)
  - padding 40 px
  - return a viewBox-ready rect
- screenToGrid: the inverse of the elevation-0 projection; floor the result:
  x = (sy/(TH/2) + sx/(TW/2))/2, y = (sy/(TH/2) − sx/(TW/2))/2.
- depthKey = (x + y) × 1000 + x.
- circlePolygon(cx, cy, r, elevation): 48 points of the iso-projected circle (an ellipse) around the tile
  centre: for angle a, grid offsets (r·cos a, r·sin a) projected with gridToScreen-like maths plus the centre
  offset; returns a points string.
Pure. Follow rules R1–R10.
```

---

### F57 · `src/render/terrainArt.tsx`
**Purpose & scope:** Memoized SVG for a single terrain tile (top face, raised sides, decorations, grid line, colour-blind pattern) and the shared SVG `<defs>`.
**Dependencies:** `react`; types `Tile`; `TERRAIN_COLORS`; `tilePolygon`, `tileSidePolygons`, `tileCenter` (F56); `hashString` (F13).
**Exports:**
- `TerrainTile: React.MemoExoticComponent<(props: { tile: Tile; showGrid: boolean; patterns: boolean; reducedMotion: boolean }) => JSX.Element>`
- `TerrainDefs(): JSX.Element`

**Build prompt:**
```text
Write `src/render/terrainArt.tsx`.

TerrainDefs(): an SVG <defs> block with:
- linearGradients for water shimmer
- patterns for colour-blind mode (dots for sand, diagonal lines for water, crosses for rock, waves for wetland)
- a soft drop-shadow filter 'rs-shadow'
- a glow filter 'rs-glow'
IDs prefixed 'rs-'.

TerrainTile (React.memo with a custom comparator on tile.terrain, elevation, x, y, showGrid, patterns,
reducedMotion):
- Draw the side faces first when elevation > 0 (left/right colours from TERRAIN_COLORS), then the top diamond.
- Top fill = TERRAIN_COLORS[terrain].top; stroke rgba(0,0,0,.08) when showGrid, else none.
- When patterns is true, overlay the matching pattern fill at 0.35 opacity.
- Decorations, deterministic per tile using hashString(`${x},${y}`):
  - forest: 2–3 small cone trees (dark green triangle + trunk) at seeded offsets
  - water: 2 light wave strokes with className animation rs-wave unless reducedMotion
  - rock: 2 small grey boulders
  - sand: 4 tiny dots
  - wetland: 3 reed strokes
  - grass: an occasional tiny flower (≈ 1 in 4 tiles)
- Decorations get pointer-events none.
- The tile <g> itself has no event handlers (IsoMap wraps it).
Follow rules R1–R10 (named exports only).
```

---

### F58 · `src/render/buildingArt.tsx`
**Purpose & scope:**
- Memoized procedural SVG art for all 22 building types:
  - isometric boxes, roofs and type-specific details
  - road auto-tiling
  - status overlays
  - the construction grow-up animation
  - a ghost (placement preview) mode
- Draws only; never reads the store.

**Dependencies:** `react`; types (`PlacedBuilding`, `BuildingRuntime`, `BuildingTypeId`, `BuildingDesign`, `Rotation`); `BUILDINGS`; `MATERIALS`; `tileCenter`, `gridToScreen`, `tilePolygon` (F56); `TILE_W`, `TILE_H`.
**Exports:**
- `BuildingSprite: React.MemoExoticComponent<(props: BuildingSpriteProps) => JSX.Element>`
- `interface BuildingSpriteProps { type: BuildingTypeId; x: number; y: number; elevation: number; design: BuildingDesign; rotation: Rotation; condition: number; status: 'active' | 'damaged' | 'destroyed'; runtime: BuildingRuntime | null; roadMask: number; ghost?: 'valid' | 'invalid' | null; selected?: boolean; isNew?: boolean; reducedMotion: boolean }`
- `roadMaskFor(neighbors: { n: boolean; e: boolean; s: boolean; w: boolean }): number` (bits N=1, E=2, S=4, W=8)

**Build prompt:**
```text
Write `src/render/buildingArt.tsx`: colourful, rounded, low-poly cartoon buildings in SVG.

Core primitive — isoBox(cx, baseY, w, d, h, colors):
- Draw a box centred on the tile: footprint diamond scaled to 70% of the tile (w,d in tile fractions), height
  h px.
- Left face = shade(body, −18%), right face = shade(body, −8%), top = the roof colour.
- Provide a local shade(hex, pct) helper.

Height:
- floors × def.floorHeightPx for designable buildings (min 8)
- fixed floorHeightPx for others (road/park/grove 0)

Material tint: mix bodyColor 25% toward MATERIALS[design.material].color for designable buildings.

Roof variants:
- 'solar': dark-blue panel grid lines on the top face
- 'green': green top with 3 bush dots
- standard: roofColor

Rotation (0–3): mirror horizontally for 1 and 3 and swap the face shades, so rotation has a visible effect.

Type details (each drawn on top of the box), at minimum:
- road: flat dark diamond plus dashed centre lines toward each connected neighbour per roadMask
  (N/E/S/W → the diamond edges), plus a crosswalk at junctions of 3+.
- bridge: a road deck on two pillars over water, with railings.
- town_hall: a dome + flag (flag sways with rs-sway).
- house: a gabled roof (two triangles), door, window.
- apartment: a window grid with one row per floor (lit windows when runtime.powered).
- shop: a striped awning.
- factory: a sawtooth roof + chimney with smoke puffs (rs-smoke) when operational.
- hospital: a white body with a red cross.
- school: a bell tower + flag.
- fire_station: a red garage door.
- solar_farm: 3×2 tilted blue panels, no box.
- wind_turbine: a tall pole + 3 blades rotating with rs-spin (2.5 s; faster at 1.2 s if powerSupplyKw > 100;
  static if reducedMotion).
- gas_plant: twin stacks with smoke.
- battery_storage: 3 green battery cells with a charge bar.
- water_tower: a tank on legs.
- water_treatment: 2 round clarifier tanks with water.
- park: grass + 2 trees + a path.
- tree_grove: 4 trees.
- recycling_center: a building with the ♻ symbol.
- levee: a long low stone wall with a slope.
- emergency_shelter: a dome tent.
- sensor_hub: an antenna mast with pulsing rings (rs-pulse-ring).

Status overlays:
- damaged: crack polylines + 85% brightness
- destroyed: replace the art with a rubble pile (brown/grey polygons) and a small smoke wisp
- runtime && !runtime.roadConnected && def.needsRoad: a small 🚧 badge above
- needsPower && runtime && !powered: a blinking ⚡ badge (rs-blink)
- needsWater && runtime && !watered: a 💧 badge
- Badges stack horizontally.

Other modes:
- ghost 'valid': whole sprite at 0.6 opacity with a green tile outline; 'invalid': red tint + red outline.
- selected: a cyan glowing tile outline (filter url(#rs-glow)).
- isNew: wrap the art in <g style={{ transformOrigin: 'center bottom', transformBox: 'fill-box',
  animation: 'rs-grow-up .6s var(--rs-ease)' }}> unless reducedMotion.
- Every sprite group gets pointer-events 'none' (IsoMap handles hit-testing on tiles).

React.memo with a comparator on all props by value (design fields individually; runtime: compare powered,
watered, roadConnected, powerSupplyKw).
roadMaskFor converts booleans to bits.
Follow rules R1–R10.
```

---

### F59 · `src/components/ui/primitives.tsx`
**Purpose & scope:** Reusable, store-agnostic UI building blocks. Only `Button` touches the event bus (`ui:click`).
**Dependencies:** `react`; `eventBus` (F14); types `Toast`; `Z`.
**Exports:**
- `Button(props: { children: ReactNode; onClick?: () => void; variant?: 'default' | 'primary' | 'ghost' | 'danger'; size?: 'md' | 'lg'; icon?: string; disabled?: boolean; glow?: boolean; title?: string; ariaLabel?: string; tutorialId?: string; type?: 'button' | 'submit'; className?: string; style?: CSSProperties })`
- `IconButton(props: { icon: string; label: string; onClick: () => void; active?: boolean; disabled?: boolean; tutorialId?: string; badge?: string | number })`
- `Panel(props: { title?: string; children: ReactNode; className?: string; style?: CSSProperties; tutorialId?: string; actions?: ReactNode })`
- `Modal(props: { title: string; icon?: string; onClose: () => void; children: ReactNode; footer?: ReactNode; width?: number; closeOnBackdrop?: boolean })`
- `Meter(props: { value: number; max?: number; color?: string; label?: string; showValue?: boolean })`
- `Badge(props: { tone?: 'success' | 'warning' | 'danger' | 'info'; children: ReactNode })`
- `Tooltip(props: { text: string; children: ReactNode })`
- `Tabs<T extends string>(props: { tabs: { id: T; label: string; icon?: string }[]; active: T; onChange: (id: T) => void })`
- `Slider(props: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void })`
- `Toggle(props: { label: string; checked: boolean; onChange: (v: boolean) => void; description?: string })`
- `ToastStack(props: { toasts: Toast[]; onDismiss: (id: string) => void })`
- `StarRating(props: { stars: number; max?: number; size?: number; animate?: boolean })`
- `Typewriter(props: { text: string; speedMs?: number; onDone?: () => void; instant?: boolean })`

**Build prompt:**
```text
Write `src/components/ui/primitives.tsx` with all the exports listed in its header (F59). Each export is a
named function component. Use classes from global.css (rs-btn, rs-panel, rs-modal…).

- Button:
  - renders <button type={type ?? 'button'}> with classes rs-btn + variant/size/glow modifiers
  - data-tutorial-id={tutorialId}, aria-label
  - onClick emits eventBus.emit('ui:click', {}) and then calls onClick
  - the icon renders before the children in a span with aria-hidden
- IconButton: rs-btn rs-btn--icon, aria-label=label, title=label, aria-pressed=active; badge as a small corner
  bubble.
- Panel: rs-panel with an optional header row (title + actions).
- Modal:
  - a portal-less fixed backdrop (rs-modal-backdrop, z-index Z.modal) and role="dialog" aria-modal
    aria-labelledby
  - focus trap: on mount, focus the first focusable element; Tab and Shift+Tab cycle within; Esc calls
    onClose; restore the previous focus on unmount
  - the backdrop click calls onClose when closeOnBackdrop !== false
  - header with icon + title + ✕ IconButton; scrollable body; optional footer
- Meter: rs-meter with a fill width clamped 0..100%, an optional label row and a value.
- Badge: rs-badge rs-badge--tone.
- Tooltip: a wrapper span.rs-has-tooltip with span.rs-tooltip role="tooltip".
- Tabs: role="tablist" with buttons role="tab" aria-selected; arrow keys move between tabs.
- Slider: a label + value display (+ unit) + input type=range class rs-slider (aria-valuetext).
- Toggle: label.rs-toggle with a visually hidden checkbox + track span + text + description.
- ToastStack: div.rs-toast-stack aria-live="polite"; each toast is a button (click dismisses) with the icon
  + text and the tone class.
- StarRating: max stars (default 3) of ★ glyphs, gold for earned and dim for the rest; with animate, each
  earned star uses rs-star-burst staggered by 250 ms.
- Typewriter:
  - reveal text char-by-char with setTimeout (speedMs default 22)
  - restart when text changes; instant → show it all at once
  - call onDone once when finished
  - render the text with a blinking caret span while typing
  - cleanup timers
Follow rules R1–R10.
```

---

### F60 · `src/components/ui/MiniChart.tsx`
**Purpose & scope:** A dependency-free responsive SVG line chart for history series. Presentation only.
**Dependencies:** `react`.
**Exports:** `MiniChart(props: { series: { name: string; color: string; values: number[] }[]; labels?: string[]; height?: number; yMin?: number; yMax?: number; formatY?: (v: number) => string; title?: string })`.

**Build prompt:**
```text
Write `src/components/ui/MiniChart.tsx` exporting MiniChart.
- Width 100% via viewBox 0 0 600 H (H = height ?? 180), preserveAspectRatio none for the lines but keep the
  text crisp by drawing axis labels in a separate overlay <div> grid.
- Compute yMin/yMax from the data when not given (pad 10%; if min === max, expand by ±1).
- 4 horizontal gridlines with formatted Y labels.
- A polyline per series (stroke-width 2.5, rounded joins) plus a soft area fill under the first series at 12%
  opacity.
- Hover: track the pointer x → nearest index; draw a vertical guide line and a tooltip box listing each
  series' value (formatY) and labels[i].
- Legend row (colour dot + name) under the chart.
- Empty data → a centered "No data yet" message.
- role="img" with an aria-label summarizing the last values.
Follow rules R1–R10.
```

---

### F61 · `src/components/game/IsoMap.tsx`
**Purpose & scope:**
- The interactive isometric world:
  - camera pan/zoom (mouse, touch pinch, keyboard)
  - tile hit-testing and hover
  - building and terrain rendering in depth order
  - placement ghost with validity and range circle
  - markers, selection, layer overlay mount, disaster shake
- All mutations go through store actions.

**Dependencies:**
- `react`; `useGameStore`; types; `BUILDINGS`
- `TerrainTile`, `TerrainDefs` (F57); `BuildingSprite`, `roadMaskFor` (F58)
- `mapBounds`, `tilePolygon`, `tileCenter`, `circlePolygon`, `depthKey` (F56)
- `LayerOverlay`, `LayerLegend` (F62); `getTile` (F33)

**Exports:** `IsoMap(): JSX.Element`.

**Build prompt:**
```text
Write `src/components/game/IsoMap.tsx` exporting IsoMap — the centre of the game screen
(data-tutorial-id="map").

Data (narrow selectors):
- city.grid, city.buildings, city.stats.runtime, city.markers, city.day
- tool, catalogueSelection, pendingDesign, ghostRotation, hoverTile, selectedUid, activeLayer
- settings.showGrid / colorblindPatterns / reducedMotion
- disaster phase/type (for the shake)

Camera:
- Local state { zoom: 1 (0.5..2.5), panX, panY }.
- The SVG viewBox is derived from mapBounds(w,h) scaled by zoom around the centre plus the pan.
- Mouse: drag with left button in 'select' tool (or middle/right button in any tool, or space held) pans,
  with a 4-px threshold to distinguish click from drag. Wheel zooms toward the pointer.
- Touch: 1 finger pans (no build while panning); 2-finger pinch zooms.
- Keyboard while the map has focus (tabIndex 0): WASD/arrows pan, +/- zoom, 0 resets.
- Centre the map on mount.

Layers, in render order inside <svg role="application" aria-label="City map">:
1. <TerrainDefs/>.
2. Terrain: one <g> per tile in depth order (y then x; already isometric order), each wrapping TerrainTile.
   Each tile group handles onPointerEnter → setHoverTile({x,y}) and onClick → clickTile(x,y) only when the
   pointer did not drag. Tiles are a transparent hit polygon layered on top of the art (pointer-events
   'visiblePainted').
3. <LayerOverlay /> (draws only when activeLayer !== 'none').
4. Buildings sorted by depthKey; pass roadMask computed from road-like neighbours,
   isNew = (b.builtDay === day && b.playerBuilt) for the first 700 ms (track recently-placed uids in a ref set
   with timeouts), selected = uid === selectedUid.
5. Markers: small floating icons above tiles:
   - sick 🤒 with a red pulse ring
   - target 🎯
   - danger ⚠️
   - suggest 💡 with a cyan pulse
   Use the label for <title>.
6. Ghost (tool === 'build' && hoverTile && catalogueSelection):
   - result = previewAt(hover)
   - BuildingSprite ghost valid/invalid
   - if def.serviceRadius > 0: draw circlePolygon(hover, radius) with a dashed outline, filled with the service
     colour at 15%
   - floating label above: cost (formatCredits) or the failure reason short text, plus the top warning
7. Bulldoze/repair hover: a red/yellow tile outline under the cursor.
8. Selected building's service radius ring (if any).

Shake:
- apply className animation rs-shake 0.12 s × 20 to the wrapper when disaster.phase === 'impact' &&
  type === 'earthquake' && !reducedMotion
- for flood, the shake is gentler (rs-wave)

Escape key → setTool('select'). Pointer leave → setHoverTile(null).
Render <LayerLegend /> as an HTML overlay in the bottom-left above the BottomBar.
Performance: memoize the sorted arrays with useMemo; avoid re-creating handlers per tile (use data-x/data-y
attributes + one delegated handler on the tiles <g>).
Follow rules R1–R10.
```

---

### F62 · `src/components/game/LayerOverlay.tsx`
**Purpose & scope:** Renders the active visualization layer as tinted tile diamonds inside the map SVG, plus the HTML legend.
**Dependencies:** `react`; `useGameStore`; `computeLayer`, `layerColor` (F46); `tilePolygon` (F56); `LAYER_META`.
**Exports:** `LayerOverlay(): JSX.Element | null` (SVG `<g>`), `LayerLegend(): JSX.Element | null` (HTML).

**Build prompt:**
```text
Write `src/components/game/LayerOverlay.tsx`.
- LayerOverlay:
  - read activeLayer and city
  - if 'none' or !city → null
  - data = useMemo(computeLayer(city, activeLayer), [city, activeLayer])
  - render a <g pointerEvents="none"> with one polygon per tile where value >= 0, fill layerColor(layer,
    value), stroke none, at the tile's elevation
  - for coverage layers also outline covered residential tiles
- LayerLegend:
  - if 'none' → null
  - a small rs-panel (position absolute, left 16px, bottom calc(var(--rs-bottombar-h) + 16px))
  - shows the LAYER_META icon + label, a gradient bar lowColor→highColor with the legendLow/legendHigh text,
    the description, and "Educational model" in dim text
Follow rules R1–R10.
```

---

### F63 · `src/components/game/DisasterEffects.tsx`
**Purpose & scope:** Full-screen visual effects for disaster phases (warning siren border and countdown banner; impact animations per type). After the impact animation, advances the state to the report.
**Dependencies:** `react`; `useGameStore`; `DISASTERS`; `IMPACT_ANIMATION_MS`, `Z`.
**Exports:** `DisasterEffects(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/game/DisasterEffects.tsx` exporting DisasterEffects (pointer-events none overlay,
position absolute inset 0, z-index Z.panel + 5).

- No disaster → null.
- Phase 'warning' with a decision: a pulsing red inner border (box-shadow inset, rs-glow-pulse) and a top-centre
  banner "⚠️ {name} in {warningDaysLeft} day(s) — prepare now!" (rs-slide-up).
- Phase 'impact': an effect by type, for IMPACT_ANIMATION_MS:
  - earthquake: dust particles falling + a dark vignette (the map shake is done in IsoMap)
  - flood: a blue translucent gradient rising from the bottom (rs-water-rise) with wave lines
  - wildfire: orange radial glows + rising ember particles (rs-smoke)
  - heatwave: an orange tint + rs-heat-shimmer
  - drought: a sepia/yellow tint + crack lines
  - blackout: a near-black overlay with rs-flicker
  - smog: a grey haze with drifting blobs
  Particles: 24 absolutely positioned spans with seeded positions (deterministic from the disaster id).
  With settings.reducedMotion: show a static tint only.
  - A useEffect on (phase === 'impact', disaster.id) sets a timeout of IMPACT_ANIMATION_MS that calls
    useGameStore.getState().showReport(); clear it on cleanup.
- Phases 'report'/'recovery' → null (modals handle them).
Follow rules R1–R10.
```

---

### F64 · `src/components/mascot/PipAvatar.tsx`
**Purpose & scope:** Pip's SVG body: an eco-robot with a green helmet, dark visor and cyan eyes, a leaf sprout, a mini turbine, solar-panel wings and a hover glow. Expressions per mood and idle animations. Pure presentation.
**Dependencies:** `react`; type `MascotMood`.
**Exports:** `PipAvatar(props: { mood: MascotMood; size?: number; animated?: boolean; talking?: boolean })`.

**Build prompt:**
```text
Write `src/components/mascot/PipAvatar.tsx` exporting PipAvatar, an original SVG mascot based on RESILIA's
reference design: a small floating eco-robot.

Anatomy (viewBox 0 0 120 140):
- round helmet head (radial gradient #6ee7a0 → #1f9d58, white highlight)
- dark navy visor (#0b1d2a) rounded rect with cyan (#3ec7ff) glowing eyes
- a two-leaf sprout on top (#4ade80)
- a tiny 3-blade wind turbine on a stalk beside the sprout (blades rotate with rs-spin 3 s)
- an egg-shaped body with a light chest panel showing a small leaf icon
- stubby arms; two blue solar-panel wings (grid lines) on the back sides
- a cyan hover-glow ellipse under the body (no legs)

Mood → face (eyes drawn as paths in the visor):
- idle: round eyes with a slow blink every ~4 s (rs-blink on an eyelid rect)
- happy: upward arcs ^ ^
- thinking: one eye narrowed + three small dots bubble
- explaining: round eyes + a small open-mouth bar that animates when talking
- concerned: slanted eyes + a small frown
- excited: big round eyes with sparkles; wings raised
- celebrating: happy arcs + confetti dots around; wings flap (rotate ±12°)
- surprised: big circle eyes + an "o" mouth

Body animation when animated (default true): the whole avatar floats (rs-float 3 s), the sprout sways
(rs-sway), and the turbine spins. animated false → static.
talking true → the mouth bar toggles via a CSS keyframe.
Provide <title>Pip the eco-bot</title>. size sets the width (default 96) with the height auto-scaled.
Follow rules R1–R10.
```

---

### F65 · `src/components/mascot/PipAssistant.tsx`
**Purpose & scope:** The floating Pip widget in the game corner: speech bubble with typewriter text, next/minimize controls, quick-question buttons, the hint counter, and highlighting the tutorial target.
**Dependencies:** `react`; `useGameStore`; `PipAvatar` (F64); `Typewriter`, `IconButton`, `Button` (F59); `PIP_QUESTIONS` (F22); `HINTS_PER_STAGE`, `Z`, `MASCOT_NAME`.
**Exports:** `PipAssistant(): JSX.Element`.

**Build prompt:**
```text
Write `src/components/mascot/PipAssistant.tsx` exporting PipAssistant (data-tutorial-id="pip"), fixed
bottom-left above the bottom bar (left 16px, bottom calc(var(--rs-bottombar-h) + 12px)), z-index Z.mascot.

- Minimized:
  - show only a round 64-px Pip button (PipAvatar size 56)
  - a red dot if queue.length > 0 or the current message is unread
  - click → toggleMascot
- Expanded:
  - PipAvatar (size 96, mood = current?.mood ?? 'idle', animated = settings.mascotAnimations)
  - a speech bubble panel (max-width 360px, rs-pop-in on each new message id) with:
    - the name "Pip" + a small "Tutorial" badge when tutorialActive
    - Typewriter text (instant if settings.reducedMotion)
    - footer buttons:
      - "Next ▶" when queue.length > 0 or the tutorial step advances on 'next'
        (calls advanceTutorial({event:'next'}) if so, else nextMessage)
      - "Got it" when the queue is empty (calls nextMessage)
      - "Skip tutorial" (ghost) when tutorialActive
    - IconButtons: minimize (➖)
  - Quick questions row (below the bubble):
    - PIP_QUESTIONS as small chips calling askPip(id)
    - the 'hint' chip shows the remaining count `${HINTS_PER_STAGE − hintsUsed}` and is disabled at 0 or
      in sandbox
  - When there is no current message, show the questions row plus an idle line "Need help? Ask me!".

Highlight: when current?.highlight is set, find document.querySelector(`[data-tutorial-id="${id}"]`) and add
the class 'rs-tutorial-target' for the message lifetime (remove it on change). TutorialOverlay draws the
spotlight; this only toggles the class.

Pressing Enter while the bubble has focus = Next. Typing sound: call audio.play('typing') at most every 90 ms
while text is revealing (import audio).
Follow rules R1–R10.
```

---

### F66 · `src/components/mascot/TutorialOverlay.tsx`
**Purpose & scope:** A spotlight overlay for the active tutorial step. Dims the screen except the highlighted element, with a pulsing ring and an arrow. Never blocks interaction with the target.
**Dependencies:** `react`; `useGameStore`; `Z`.
**Exports:** `TutorialOverlay(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/mascot/TutorialOverlay.tsx` exporting TutorialOverlay.

- Visible only when mascot.tutorialActive and the current step has a highlight.
- Find the element [data-tutorial-id=highlight] and measure getBoundingClientRect.
  - Re-measure on window resize, on scroll, and every 500 ms (setInterval) while visible (elements move when
    panels open). If not found, render nothing.
- Render a fixed full-screen SVG (z-index Z.tutorial, pointer-events none) with a dark mask (rgba(0,0,0,.45))
  and a rounded-rect cut-out around the target, padded 8 px (SVG <mask>).
- Draw a cyan pulsing ring (rs-pulse-ring) around the cut-out and a bouncing arrow (rs-float) pointing at it
  from the side with the most space.
- For highlight 'map', use a lighter mask (0.15) so the whole map remains readable.
- The overlay never captures pointer events, so the player can click the target (and anything else).
Follow rules R1–R10.
```

---

### F67 · `src/components/hud/TopBar.tsx`
**Purpose & scope:** Top status bar: mode/stage label, money and daily balance, population/capacity, power, water, happiness, air quality, CPI with class, loan indicator, day. Read-only, with formula tooltips.
**Dependencies:** `react`; `useGameStore`; `getStage`; `SCENARIOS`; `Tooltip`, `Meter` (F59); `formatCredits`, `formatNumber`, `formatPct`, `formatSigned`, `cpiClassFor` (F13); `GAME_TITLE`.
**Exports:** `TopBar(): JSX.Element`.

**Build prompt:**
```text
Write `src/components/hud/TopBar.tsx` exporting TopBar: a full-width rs-panel strip (height
var(--rs-topbar-h), radius 0 0 14px 14px, flex row, gap 10px, horizontally scrollable on small screens).

Left: a mini wordmark "RESILIA" (display font, gradient text green→cyan) + the label:
- campaign → `Stage ${n}: ${title}`
- sandbox → `${scenario.name} · ${Creative|Survival}`

Stat chips (each a compact block with an icon, value and a small caption, wrapped in Tooltip):
- 💰 money (data-tutorial-id="topbar-money"):
  - formatCredits(money, unlimited)
  - below it the daily balance formatSigned(balance) + "/day", coloured green/red
  - tooltip: "Π = Revenue − Expenses. Tax {tax} + Business {biz} − Upkeep {upkeep} − Interest {int}"
  - if loan > 0, add a small "Loan {loan}" badge
- 👥 population / capacity; tooltip: "P(t+1) = P(t) + growth − departures; capacity needs power and water"
- ⚡ power % (data-tutorial-id="topbar-power"):
  - a Meter coloured by status (green ≥ 100%, amber ≥ 70%, red below)
  - tooltip: "Balance = Production {s} kW − Demand {d} kW · Renewables {r%}"
- 💧 water % (data-tutorial-id="topbar-water"):
  - tooltip: "ΔS = Q_in − Q_out · Supply {s} m³ + recycled {r} vs demand {d} m³ · Storage {st}/{cap}"
- 😊 happiness (0–100); tooltip: "H = 0.25E + 0.25M + 0.20S + 0.15Q + 0.15G"
- 🌫️ air quality; tooltip: "AQ = 100 − 1.5 × pollution"
- 🏅 CPI (data-tutorial-id="topbar-cpi"): the total + class badge coloured via cpiClassFor; clicking opens the
  'stats' modal
- 📅 Day {day}; plus ⚠️ an active disaster chip if a disaster exists (type icon + "in N days" or the phase)

Use narrow selectors; render "—" when city is null.
Follow rules R1–R10.
```

---

### F68 · `src/components/hud/BuildCatalogue.tsx`
**Purpose & scope:** Left panel listing available buildings by category with cost, key stats and lock state. Selecting one starts placement (or opens the Designer).
**Dependencies:** `react`; `useGameStore`; `buildingsByCategory`, `BUILDINGS` (F17); `CATEGORY_META`; `computeBuildCost`, `defaultDesignFor` (F34); `Panel`, `Tooltip` (F59); `formatCredits` (F13).
**Exports:** `BuildCatalogue(): JSX.Element`.

**Build prompt:**
```text
Write `src/components/hud/BuildCatalogue.tsx` exporting BuildCatalogue (data-tutorial-id="catalogue").
- A Panel fixed on the left (top: topbar height + 12, bottom: bottombar height + 12, width
  var(--rs-sidepanel-w)), title "Build", scrollable (rs-scroll). On narrow screens (< 900 px) it collapses
  into a toggle button that opens it as a drawer.
- Category tabs: horizontal icon chips for each category present in buildingsByCategory(city.availableBuildings),
  plus "All" (default).
- Building cards (rs-card; rs-card--selected when catalogueSelection === id), each with
  data-tutorial-id={`catalogue-item-${id}`}:
  - a big icon, the name, and the base cost computed with computeBuildCost on a flat grass tile:
    `from ${formatCredits(cost)}`
  - stat micro-chips where relevant: ⚡ −demand or +capacity, 💧, 🏠 housing, 💼 jobs, 🌫️ pollution,
    a range ⭕ radius
  - "Designable" tag if def.designable
  - unaffordable (money < cost, not unlimited) → a dim style with a "Need more cr." hint (still clickable;
    validation explains)
  - Tooltip = def.description
- Click → selectCatalogue(id). Clicking the selected card again → selectCatalogue(null).
- Footer: the tool row:
  - Select (🖱️), Bulldoze (🧨, tool 'bulldoze'), Repair (🔧, tool 'repair') — IconButtons with an active state
  - "R" rotate hint text when building
Follow rules R1–R10.
```

---

### F69 · `src/components/hud/InfoPanel.tsx`
**Purpose & scope:** Right panel for the selected building or tile: status, condition, connections, live stats, resistances, coverage, and actions (Inspect science, Redesign, Repair, Demolish, Rotate).
**Dependencies:** `react`; `useGameStore`; `BUILDINGS`; `MATERIALS`; `TERRAIN_COLORS`; `refundFor`, `repairCostFor` (F34); `conditionDecayPerDay` (F35); `Panel`, `Button`, `Meter`, `Badge` (F59); `formatCredits`, `formatNumber`, `dist` (F13); `isFloodplain`, `getTile` (F33).
**Exports:** `InfoPanel(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/hud/InfoPanel.tsx` exporting InfoPanel (data-tutorial-id="info-panel"): a Panel in
normal flow (width 100%, max-height 60vh, scrollable, rs-slide-in-right). GameScreen places it in its right
column. Render null when nothing is selected.

Building selected (selectedUid):
- Header: icon + name + rotation button; status Badge (Active / Damaged / Destroyed / Offline).
- Condition Meter (0–100, colour by value) + "Wears {decay}/day" (from structural.conditionDecayPerDay; import
  it).
- Connection chips: 🛣️ Road ✓/✕, ⚡ Power ✓/✕/—, 💧 Water ✓/✕/—. For each ✕, a one-line fix explanation
  (for example "Connect a road to the town hall network").
- Design (designable): material name + icon, floors, roof, windows, reinforced.
- Live stats grid (only non-zero): housing, jobs, power demand/supply kW, water demand m³, pollution, income/day,
  upkeep/day.
- Resistances: 🌋 quake, 🌊 flood, 🔥 fire (numbers with small bars out of 120), floodplain / levee-protected
  tags.
- Service buildings: "Serves N homes within R tiles" (count residential within the radius).
- Actions:
  - "🔬 Inspect science" → openInspector(uid)
  - "🎨 Redesign" (designable && !locked && !destroyed) → openDesigner({mode:'redesign', type, uid})
  - "🔧 Repair ({cost})" when condition < 100 → repairBuilding
  - "🧨 Demolish (+{refund})" when removable && !locked → bulldozeAt(x,y)
  - Locked buildings show "Part of the original town".

Tile selected (no building):
- Terrain label, elevation, floodplain warning, quake soil effect (rock +10 / sand −10 / wetland −15).
- "Good for:" — up to 4 available building names whose allowedTerrain includes the terrain.
Close ✕ → clearSelection.
Follow rules R1–R10.
```

---

### F70 · `src/components/hud/BottomBar.tsx`
**Purpose & scope:** Bottom control bar: time controls, undo, layer selector, Check Town, hint, advisor toggle, stats, journal, settings/pause, and a short alerts ticker.
**Dependencies:** `react`; `useGameStore`; `LAYER_META`, `LAYER_ORDER`, `HINTS_PER_STAGE`; `getStage`; `IconButton`, `Button`, `Badge` (F59).
**Exports:** `BottomBar(props: { advisorOpen: boolean; onToggleAdvisor: () => void }): JSX.Element`.

**Build prompt:**
```text
Write `src/components/hud/BottomBar.tsx` exporting BottomBar({ advisorOpen, onToggleAdvisor }): fixed
bottom, height var(--rs-bottombar-h), rs-panel strip, flex row with three groups.

Left group (data-tutorial-id="speed-controls"):
- IconButtons ⏸ (0), ▶ (1), ⏩ (2), ⏭ (3); active = speed; each calls setSpeed
- Disabled with Tooltip "Time is frozen in this planning stage" when the campaign stage timeMode is
  'paused', or while isSimBlocked()
- Then "Day {day}"
- Undo IconButton ↩️ (data-tutorial-id="undo-button") with a badge of undoStack.length; disabled when empty

Middle group:
- Layer selector (data-tutorial-id="layer-toggle"): a button showing the current LAYER_META icon + label that
  opens a popover grid of all LAYER_ORDER layers (icon + label + description); choosing one calls setLayer
  and closes. Keyboard accessible (Esc closes).
- Campaign only:
  - "✅ Check Town" Button primary (data-tutorial-id="check-town") → checkTown(); glow when
    session.allMainDone
  - "💡 Hint ({left})" (data-tutorial-id="hint-button") → useHint(); disabled at 0

Right group:
- 🤖 Advisor toggle (data-tutorial-id="advisor-toggle", active = advisorOpen)
- 📊 Stats (data-tutorial-id="stats-button") → openModal('stats')
- 📘 Journal → openModal('journal')
- ⚙️ Settings → openModal('settings')

Alerts ticker (between groups, flex 1, hidden < 1100 px):
- the most recent of: power/water shortage (stats), money < 0, an active disaster countdown
- each rendered as a Badge with a short text
Follow rules R1–R10.
```

---

### F71 · `src/components/hud/ObjectivePanel.tsx`
**Purpose & scope:** Campaign objectives list with live progress, star preview, the scripted disaster-test button, the "Complete stage" call-to-action, and a failure retry.
**Dependencies:** `react`; `useGameStore`; `getStage`; `DISASTERS`; `Panel`, `Button`, `Meter`, `StarRating`, `Badge` (F59).
**Exports:** `ObjectivePanel(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/hud/ObjectivePanel.tsx` exporting ObjectivePanel (data-tutorial-id="objectives").
Campaign only (otherwise null).

Layout:
- A collapsible Panel in normal flow (width 100%; GameScreen places it at the top of its right column), title
  `🎯 ${stage.title}`, collapse button.
- Problem statement (dim, 2 lines max with an expand toggle).
- "Main goals" list:
  - each status: a checkbox icon (✅ / ⬜), the label, a detail line, and a thin Meter for progress < 1
  - newly completed items flash (rs-pop-in) when done changes to true (track previous done ids in a ref)
- "Bonus goals" list (optional) with ⭐ icons.
- Star preview: StarRating(computeStars-equivalent = allMainDone ? 1 + optionalDone : 0).

Scripted disaster controls:
- If stage.scriptedDisaster?.trigger === 'afterObjectives' && !session.scriptedFired and all listed
  objectives are done → Button danger "🌋 Start {disaster name} test" → triggerDisasterTest().
- If the trigger is 'onDay' and not fired: "Earthquake drill on day {day}" info Badge with a countdown.
- If a disaster is active: a Badge with its phase.

Failure:
- If a surviveDisaster status has detail containing "try again" (a report exists and failed) → a warning box
  "The test didn't go as planned — that's how engineers learn!" + Button "🔁 Retry stage" → restartStage().

When session.allMainDone → Button primary glow "🏁 Complete stage" → checkTown().
Follow rules R1–R10.
```

---

### F72 · `src/components/hud/AdvisorPanel.tsx`
**Purpose & scope:** The AI City Advisor drawer: rule-based, data-grounded tips with "Show me where" markers and a build shortcut.
**Dependencies:** `react`; `useGameStore`; `generateAdvice` (F45); `BUILDINGS`; `Panel`, `Button`, `Badge` (F59).
**Exports:** `AdvisorPanel(props: { open: boolean; onClose: () => void }): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/hud/AdvisorPanel.tsx` exporting AdvisorPanel({ open, onClose }).
- null when !open or !city.
- A right-side drawer Panel (width 340px, rs-slide-in-right, z-index Z.panel) with title "🤖 City Advisor" and
  the subtitle "Rule-based analysis of your city's real numbers".
- tips = useMemo(() => generateAdvice(city, 6), [city]).
- Each tip card:
  - a severity Badge (critical → danger, warning → warning, suggestion → info, praise → success)
  - the title, body, and the metric in monospace dim text
  - actions:
    - if suggestedTiles.length → "📍 Show me where" → setMarkers([...city.markers without 'suggest',
      ...tiles as 'suggest' markers labelled with the tip title]) and pushToast
    - if suggestedBuilding is in city.availableBuildings → "🏗️ Build {name}" → selectCatalogue(id)
- Empty list → "All systems stable. Keep an eye on the CPI dashboard!"
- Footer: "Clear map hints" → setMarkers(markers without 'suggest'); and a small note "Advisor uses simplified
  educational models."
Follow rules R1–R10.
```

---

### F73 · `src/components/hud/SandboxLab.tsx`
**Purpose & scope:** Sandbox-only tools panel with tabs: Environment Lab (weather sliders plus live science readouts), Disaster Lab (trigger any disaster), Time Machine (snapshots save/restore/compare), and Finance (loans).
**Dependencies:** `react`; `useGameStore`; `DISASTERS`; `ENV_LIMITS`, `BALANCE`, `MAX_SNAPSHOTS`; `canTakeLoan` (F40); `Panel`, `Tabs`, `Slider`, `Button`, `Badge` (F59); `formatCredits`, `formatNumber` (F13).
**Exports:** `SandboxLab(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/hud/SandboxLab.tsx` exporting SandboxLab — sandbox sessions only (else null).
A collapsible Panel in normal flow (width 100%; GameScreen places it at the top of its right column), title
"🧪 Sandbox Lab", with Tabs:
'env' | 'disaster' | 'time' | 'finance'.

Environment tab:
- Slider for temperatureC, rainfallMm, sunHours and windSpeedMs (ENV_LIMITS) → setEnvironment.
- Live readouts below (educational, show formulas):
  - "Example 100 kW solar array: E = P × H × η = 100 × {sun} × 0.8 = {kWh} kWh/day"
  - "Rain on one hectare: V = P × A = {rain} mm × 10,000 m² = {m3} m³"
  - "Wind turbine now: P = ½ρAv³Cp ≈ {kW} kW"
  - "Cooling load: +{pct}% electricity demand above 24 °C"
- Note: "Simplified educational calculations."

Disaster tab:
- a select of all 7 DISASTERS (icon + name + description)
- an intensity Slider 20–120 (default defaultIntensity)
- Button danger "Trigger now" → beginDisaster(type, intensity, 'lab', {}); disabled if a disaster is active
- Below: "Random disasters: on/off" (read-only from the session) and the scenario hazard list.

Time Machine tab:
- Text input for a label + "📸 Save snapshot" → saveSnapshot(label); disabled at MAX_SNAPSHOTS.
- A list of snapshots: label, Day, CPI, population, money, with "Restore" and "Delete" buttons.
- A compare table (all snapshots + "Now"): rows CPI, Population, Money, Air quality, Renewable %, Happiness;
  best value per row highlighted. This is the "parallel city experiment" feature.

Finance tab:
- money, loan, daily interest, balance
- "Take loan +5,000" (disabled if !canTakeLoan)
- "Repay 5,000" (disabled if loan < 5000 or money < 5000)
- Explanation: "Interest 1.5%/day — loans help now but cost later (opportunity cost)."
- Creative mode → "Unlimited money in Creative mode".
Follow rules R1–R10.
```

---

### F74 · `src/components/modals/BuildingDesigner.tsx`
**Purpose & scope:**
- The signature Building Designer, used for new and redesigned buildings. Choose:
  - material (with property bars)
  - floors
  - roof
  - windows
  - reinforcement
- Live readouts: cost, capacity, power, quake/flood resistance breakdowns, factor of safety and carbon.
- A side-by-side material comparison. Confirm or cancel.

**Dependencies:**
- `react`; `useGameStore`; `BUILDINGS`; `MATERIALS`, `MATERIAL_ORDER`, `MATERIAL_PROPERTY_BARS` (F18)
- `normalizeDesign`, `computeBuildCost` (F34)
- `designEffects`, `quakeResistance`, `quakeBreakdown`, `floodResistance`, `structuralAnalysis`, `lifeCycleCost` (F35)
- `getTile`, `isFloodplain` (F33)
- `Modal`, `Button`, `Meter`, `Toggle`, `Badge`, `Tabs` (F59); `formatCredits`, `formatNumber` (F13); `SIMPLIFICATION_NOTICE` (F24)

**Exports:** `BuildingDesigner(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/modals/BuildingDesigner.tsx` exporting BuildingDesigner (render null unless modal ===
'designer' && designer).

State: a local `design` initialised from:
- mode 'redesign' → the building's current design
- else pendingDesign if its type matches, else defaultDesignFor
Always pass it through normalizeDesign(type, …) on every change. A local `compareWith: MaterialId | null`.

Reference tile for the numbers:
- redesign → the building's tile
- new → hoverTile if any, else a virtual flat grass tile { x:0, y:0, terrain:'grass', elevation:0,
  buildingUid:null }, labelled "on flat grassland (final value depends on the tile)"

Layout (Modal title `🎨 Building Designer — ${def.name}`, width 900):

Left column — controls:
1. Material cards for def.allowedMaterials ∩ city.availableMaterials:
   - icon, name, costFactor ×, and MATERIAL_PROPERTY_BARS mini meters
   - the selected one gets rs-card--selected
   - a "Compare" link sets compareWith
2. Floors stepper (− / value / +) clamped by normalizeDesign; the max floors note
   "max {n} for {material}".
3. Roof radio cards: Standard / Solar roof (+10 kW peak, +12% cost) / Green roof (−0.5 pollution, rain
   harvesting, +15% cost).
4. Windows: Standard / Energy-efficient (−20% power demand, +10% cost).
5. Toggle "Seismic reinforcement (+25 quake, +15 flood, +25% cost)".

Right column — live results (recomputed with useMemo on design and tile):
- Big cost: formatCredits(computeBuildCost(def, design, tile, city.modifiers)); for a redesign, show the
  difference "Upgrade cost: +X".
- Capacity: housing / jobs; power demand (kW); solar roof output.
- Quake resistance: the number + a coloured bar (≥ 70 green, ≥ 50 amber, else red) + quakeBreakdown as a
  formula list:
  R = 0.5·strength + 40·ductility − 3·floors + reinforced + soil
- Flood resistance with floodplain from the tile.
- Structural safety: FoS value + safetyLabel badge; "Load W = m·g = {kN} kN; stress σ = F/A = {MPa} MPa vs
  strength {MPa}".
- Embodied carbon: {t} t CO₂e.
- 10-year life-cycle cost (lifeCycleCost) with a short "cheapest now ≠ cheapest over time" note.

Compare mode (compareWith set): a two-column table of the current design vs the same design with the other
material:
- rows: cost, quake R, flood R, FoS, carbon, durability, decay/day
- the better value bold green per row
- "Use this material" button

Footer:
- the disclaimer "Material selection alone does not determine structural safety." + SIMPLIFICATION_NOTICE
  (small, dim)
- Cancel → closeDesigner()
- Confirm (data-tutorial-id="designer-confirm", primary) → confirmDesign(design)
- In redesign mode Confirm reads "Apply upgrade (+X)" and is disabled when the money is insufficient
  (unless unlimited).
Follow rules R1–R10.
```

---

### F75 · `src/components/modals/ScienceInspector.tsx`
**Purpose & scope:** The Scientific Inspector for the selected building. Shows the real formulas with live numbers, clearly separating physical relationships from game simplifications.
**Dependencies:**
- `react`; `useGameStore`; `BUILDINGS`; `MATERIALS`
- `KNOWLEDGE`, `BUILDING_SCIENCE`, `SIMPLIFICATION_NOTICE` (F24); `BALANCE`
- `structuralAnalysis`, `quakeBreakdown`, `floodBreakdown`, `lifeCycleCost` (F35); `getTile`, `isFloodplain` (F33)
- `Modal`, `Badge`, `Tabs`, `Button` (F59); `formatNumber`, `formatCredits` (F13)

**Exports:** `ScienceInspector(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/modals/ScienceInspector.tsx` exporting ScienceInspector (render when modal ===
'inspector' && a building is selected). Modal title `🔬 Scientific Inspector — ${def.name}`.

Tabs: 'structure' | 'energy' | 'water' | 'environment' | 'learn' (hide tabs that do not apply; 'learn' is
always shown).

Each formula renders as a "formula card":
- the formula in a large monospace line
- a variables table (symbol, meaning, value with unit)
- the computed result
- a tag: "Physical law" (green) or "Game model" (amber)

Structure tab:
- Density: ρ = m/V with the material density (Physical law).
- Weight: W = m·g from structuralAnalysis (Physical law).
- Stress: σ = F/A with the column area 0.64 m² (Physical law).
- Factor of safety: FoS = strength/σ with the label (Physical law, simplified load case).
- Young's modulus: E = σ/ε value for the material (reference value).
- Quake resistance breakdown (Game model) and flood breakdown (Game model).
- Condition and decay per day (Game model).

Energy tab (energy producers or buildings with a solar roof):
- Solar: E = P × H × η with the current sunHours, η 0.8 (Physical law, approximate).
- Wind: P = ½ρAv³Cp with ρ 1.225, A 1257 m², the current v incl. elevation & bonus, Cp 0.4, capped at
  600 kW (Physical law, approximate).
- Gas: emissions = E × 0.45 kg/kWh (Reference factor).
- Show the actual supply from runtime.powerSupplyKw.
- Consumers: E = P × t daily kWh = demand × 24.

Water tab:
- tower/treatment: supply, riverside bonus, ΔS = Q_in − Q_out, storage
- green roof: V = P × A × C
- residential: Q = N × q with the heat factor

Environment tab:
- pollution contribution, CO₂ (carbon footprint of the materials Σ mᵢ × EFᵢ), green-space effect
- life-cycle cost LCC = C₀ + Σ Cₜ/(1+r)ᵗ (10 years, 5%) with a mini table of years 1, 5 and 10

Learn tab: for each topic in BUILDING_SCIENCE[type].topics, a KNOWLEDGE card (summary, formula, example,
real world, game simplification) + the principle sentence.

Footer: SIMPLIFICATION_NOTICE, and "Real-world values vary with design codes, climate and construction
quality." A Close button.
Follow rules R1–R10.
```

---

### F76 · `src/components/modals/DisasterWarningModal.tsx`
**Purpose & scope:** The warning and preparation-decision dialog: hazard info, days to impact, exposed assets, and four decision cards with costs and effects. Shown while the phase is 'warning' and no decision has been made.
**Dependencies:** `react`; `useGameStore`; `DISASTERS`, `DECISION_INFO` (F19); `BUILDINGS`; `Modal`, `Button`, `Badge` (F59); `formatCredits` (F13); type `PrepDecision`.
**Exports:** `DisasterWarningModal(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/modals/DisasterWarningModal.tsx` exporting DisasterWarningModal.
Render only when disaster?.phase === 'warning' && disaster.decision === null.
The Modal is not closable by backdrop or Esc (closeOnBackdrop false; onClose no-op), because a decision is
required.

Content:
- Header `${icon} ${name} warning!` + origin Badge:
  - scripted → "Mission event"
  - random → "Natural hazard"
  - induced → "Caused by city conditions"
  - lab → "Lab experiment"
- The reason text if present (for induced: why it happened — the key "player-caused" lesson).
- A big countdown "Impact in {warningDaysLeft} day(s)" + intensity meter (/120) + DISASTERS.science (2 lines)
  + formula.
- Exposure summary (computed in useMemo from city.stats.runtime):
  - earthquake: buildings with quakeResistance < intensity × 0.9 → "N buildings may be vulnerable"
  - flood: floodplain buildings without a levee
  - wildfire: buildings near forest
  - others: essential services / population at risk
  - a "Sensor hub gave you +3 days of warning" tag if applicable
- A 2×2 grid of decision cards from DECISION_INFO:
  - icon, title, description, effect, cost (decisionCost(d) formatted; "Free" for save_money)
  - disabled with "Can't afford" when unaffordable (and not unlimited money)
  - clicking calls chooseDecision(d)
- Footer tip: "After choosing, time runs again — pause with Space to build defences before impact."
Follow rules R1–R10.
```

---

### F77 · `src/components/modals/DisasterReportModal.tsx`
**Purpose & scope:** The post-impact scientific report (CPI before/after, damage stats, per-building explanations, lessons) and the recovery controls (repair essentials, finish recovery, campaign retry).
**Dependencies:** `react`; `useGameStore`; `DISASTERS`, `DECISION_INFO`; `BUILDINGS`; `repairCostFor` (F34); `Modal`, `Button`, `Badge`, `Meter`, `Tabs` (F59); `MiniChart` (F60); `formatCredits`, `formatNumber`, `cpiClassFor` (F13).
**Exports:** `DisasterReportModal(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/modals/DisasterReportModal.tsx` exporting DisasterReportModal. Render when
disaster?.report and phase is 'report' or 'recovery'.

Phase 'report' (full modal, not closable except via buttons):
- Title `📋 ${name} report — Day ${day}`.
- CPI strip: three big numbers "Before → After → Recovered (pending)" with class colours and a delta badge.
- Stat cards:
  - buildings damaged / destroyed / damage %
  - affected residents (statistical only — never show graphic imagery; label "estimated residents affected")
  - financial loss
  - essential services available % (essentialAfter/essentialBefore)
  - estimated recovery days (Tr = Dr/Cr)
  - the decision taken with its effect
- Tabs 'buildings' | 'science' | 'lessons':
  - buildings: a sortable list (destroyed first) of BuildingDamage: icon, name, (x,y), the outcome badge,
    "hazard {h} vs resistance {r} → damage {d}", the explanation sentence
  - science: DISASTERS.science + formula + "Impact = Hazard × Exposure × Vulnerability" + the educational
    approximation note
  - lessons: report.lessons as bullet cards
- Footer:
  - campaign mission with a surviveDisaster objective that failed (buildingsDestroyed > maxDestroyed) →
    "🔁 Retry stage" (restartStage) and "Continue anyway" (beginRecovery)
  - otherwise "Start recovery 🔧" → beginRecovery()

Phase 'recovery' (compact docked panel, not a full modal: fixed bottom-right card above the bottom bar):
- "Recovery in progress": a list of damaged/destroyed buildings with repair costs and a Repair button each
  (repairBuilding)
- "Repair essentials first" → repairAllEssential()
- a recovery efficiency preview (restored / total damage)
- "✅ Finish recovery" → finishRecovery()
  - always enabled; Pip advises fixing essentials first
Follow rules R1–R10.
```

---

### F78 · `src/components/modals/StatsDashboard.tsx`
**Purpose & scope:** The City Performance Index dashboard: six-category breakdown, classification, history charts, detailed system stats, and the disaster archive.
**Dependencies:** `react`; `useGameStore`; `CPI_MAX`, `CPI_CLASSES`; `MiniChart` (F60); `Modal`, `Meter`, `Badge`, `Tabs` (F59); `DISASTERS`; `formatNumber`, `formatPct`, `formatCredits`, `cpiClassFor` (F13).
**Exports:** `StatsDashboard(): JSX.Element | null`.

**Build prompt:**
```text
Write `src/components/modals/StatsDashboard.tsx` exporting StatsDashboard (modal === 'stats').
Modal title "📊 City Performance Dashboard". Tabs: 'cpi' | 'history' | 'systems' | 'disasters'.

CPI tab:
- A big total (/100) with the classification badge and the CPI_CLASSES legend (90+ Excellent … <40 Critical).
- Six category rows, each a Meter (points / CPI_MAX) with a one-line explanation of what drives it:
  - environmental (AQ, renewables, green %, recycling)
  - resilience (condition, quake, flood)
  - economic (balance, money, debt)
  - wellbeing (happiness)
  - efficiency (power, water, carbon/person)
  - preparedness (sensors, shelters, fire cover, redundancy, levees)
- Note: "A city can't score high just by being green — all six must balance."

History tab — MiniCharts from city.history (labels "D{day}"), using the last 60 points:
1. CPI
2. money
3. population
4. power % & water % (two series, 0–100)
5. air quality & happiness

Systems tab — grouped stat lists:
- Power: supply, demand, renewable share, surplus, battery, redundancy
- Water: supply, recycled, harvested, demand, storage/capacity
- People: population, capacity, employment, coverage % (health, education, safety, green)
- Environment: AQ, pollution, green %, runoff C, CO₂/day, CO₂/person, recycling, heat index
- Economy: tax, business, upkeep, interest, balance

Disasters tab:
- city.disasterLog (most recent first): type icon, day, intensity, decision, CPI before/after/recovered,
  destroyed, recovery efficiency %
- empty state "No disasters yet — use the time to prepare!"
Follow rules R1–R10.
```

---

### F79 · `src/components/modals/SettingsModal.tsx`
**Purpose & scope:** Settings (audio, mascot, accessibility, display, autosave), in-game pause actions (resume, restart stage, save and quit), and reset progress with confirmation.
**Dependencies:** `react`; `useGameStore`; `Modal`, `Toggle`, `Slider`, `Button` (F59); `GAME_TITLE`.
**Exports:** `SettingsModal(): JSX.Element`.

**Build prompt:**
```text
Write `src/components/modals/SettingsModal.tsx` exporting SettingsModal (App renders it when modal ===
'settings'). Opening it in game also pauses: on mount, if speed > 0, remember the speed and setSpeed(0); on
unmount, restore it.

Sections:
1. Audio:
   - Toggle music + Slider volume (0–1, step 0.05, shown as %)
   - Toggle sound effects + Slider
2. Pip:
   - Toggle "Read Pip's lines aloud" (mascotVoice) — note whether speech synthesis is available
   - Toggle "Pip animations"
3. Accessibility:
   - Toggle reduced motion, large text, colour-blind patterns
4. Display:
   - Toggle grid lines
5. Saving:
   - Toggle autosave
   - "Saved locally in this browser" note
6. In-game actions (only when screen === 'game'):
   - "▶ Resume" (closeModal)
   - campaign → "🔁 Restart stage" (confirm inline) → restartStage + closeModal
   - "🏠 Save & quit to menu" → quitToMenu()
7. Danger zone:
   - "Reset all progress" → an inline confirmation box ("This deletes your profile, stars, journal and sandbox
     city. This cannot be undone.") with Cancel / "Yes, reset" (danger) → resetProgress()
8. About:
   - `${GAME_TITLE} v0.1 — educational approximation models; no ads, no accounts, no real-money purchases.`

Modal onClose → closeModal.
Follow rules R1–R10.
```

---

### F80 · `src/components/modals/JournalModal.tsx`
**Purpose & scope:** The Knowledge Journal (discovered topics by category, with locked placeholders) and the Achievements gallery.
**Dependencies:** `react`; `useGameStore`; `KNOWLEDGE`, `KNOWLEDGE_ORDER` (F24); `ACHIEVEMENTS`, `ACHIEVEMENT_ORDER` (F23); `Modal`, `Tabs`, `Badge` (F59).
**Exports:** `JournalModal(): JSX.Element`.

**Build prompt:**
```text
Write `src/components/modals/JournalModal.tsx` exporting JournalModal (modal === 'journal').
Tabs 'journal' | 'achievements', with progress counters ("12/20 topics", "5/17 achievements").

Journal tab:
- left: a category filter list (All + KnowledgeTopic categories) and a list of topics in KNOWLEDGE_ORDER
- discovered → clickable, with icon + title; undiscovered → "🔒 ???" with a hint "Discover by playing"
- right: the selected topic detail:
  - title, category badge, summary
  - formula (large monospace)
  - variables table
  - worked example
  - "In the real world"
  - "In RESILIA (simplified)"
- Default: the first discovered topic, else an empty state.

Achievements tab: a grid of cards in ACHIEVEMENT_ORDER:
- unlocked → icon, title, description, unlocked date (toLocaleDateString)
- locked → greyed, with the description visible
Modal onClose → closeModal.
Follow rules R1–R10.
```

---

### F81 · `src/screens/IntroCinematic.tsx`
**Purpose & scope:** The narrated opening cinematic: letterboxed animated SVG scenes, typewriter narration, progress dots, skip, and the transition to nickname or menu.
**Dependencies:** `react`; `useGameStore`; `INTRO_SCENES`, `INTRO_SKIP_HINT`, `IntroVisual` (F21); `Typewriter`, `Button` (F59); `PipAvatar` (F64); `GAME_TITLE`, `GAME_TAGLINE`, `Z`.
**Exports:** `IntroCinematic(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/IntroCinematic.tsx` exporting IntroCinematic: a full-screen (z-index Z.cinematic)
cinematic intro in a mission-briefing style.

Structure:
- A black background with letterbox bars (top/bottom 10vh black that slide in at the start).
- The scene area shows the current scene's visual: an inline SVG illustration chosen by `visual` (implement a
  local SceneArt({ visual, tint }) with 6 original, stylised flat-vector illustrations, each with a slow
  rs-ken-burns zoom):
  - settlement: river valley, huts, fields, a rising sun
  - industry: factories with tall chimneys emitting grey smoke (rs-smoke), a grey river
  - depletion: a cross-section of the ground with emptying resource pockets and a falling bar chart
  - disasters: a city skyline with flood waves, cracks and a sun heat-haze (abstract, no people harmed)
  - innovation: wind turbines spinning, solar panels, a wave turbine, irrigation channels, green parks
  - title: a starry gradient sky with the RESILIA wordmark (gradient text) + GAME_TAGLINE + Pip floating in
    (PipAvatar size 140, mood 'excited')
  - A colour wash from scene.tint at 25%.
- Bottom third: the kicker (small caps, tint colour) + the narration. Lines are revealed one after another
  with Typewriter (onDone of line i shows line i+1).
- Progress dots for the scenes; INTRO_SKIP_HINT in the corner; a "Skip ⏭" Button.

Timing:
- advance to the next scene after max(scene.durationMs, time for all lines + 1200 ms)
- click/Space/Enter → if typing, finish the current lines instantly; else go to the next scene
- Esc or Skip → finish

Finish:
- markIntroSeen(); then const p = useGameStore.getState().profile
- setScreen(p && p.nickname ? 'mainMenu' : 'nickname')

Crossfade between scenes (key on the scene id with rs-fade-in). Reduced motion: no ken-burns, instant text.
Follow rules R1–R10.
```

---

### F82 · `src/screens/NicknameScreen.tsx`
**Purpose & scope:** Nickname entry after the intro, with Pip's greeting, validation feedback, and the transition to the menu.
**Dependencies:** `react`; `useGameStore`; `PipAvatar` (F64); `Typewriter`, `Button` (F59); `DEFAULT_NICKNAME`, `NICKNAME_MIN`, `NICKNAME_MAX`, `MASCOT_NAME`.
**Exports:** `NicknameScreen(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/NicknameScreen.tsx` exporting NicknameScreen (rs-screen rs-screen--centered).
- Pip (PipAvatar size 160, mood 'happy', floating) with a speech bubble Typewriter: "Hi! I'm Pip, your
  engineering buddy. What should I call you, future city planner?"
- An rs-panel card with:
  - <label> "Your engineer name" + rs-input (autoFocus, maxLength NICKNAME_MAX, prefilled DEFAULT_NICKNAME,
    selected on focus)
  - a live character counter
  - a validation message from setNickname's error (aria-live)
  - a primary large Button "Let's build! →" (type submit)
- No personal data is requested; a small note: "No account needed — use any fun name."
- On submit:
  - res = setNickname(value)
  - ok → a brief Pip mood switch to 'celebrating' for 700 ms, then setScreen('mainMenu')
  - else show the error with rs-shake on the input (unless reduced motion)
- The background matches the menu (subtle radial gradient + floating leaf particles).
Follow rules R1–R10.
```

---

### F83 · `src/screens/MainMenu.tsx`
**Purpose & scope:**
- Main menu: logo top-left, an animated isometric town backdrop, and a player chip with edit.
- Campaign card (always guided first), Sandbox card (locked until the campaign is complete), Continue.
- Journal and Settings, Pip's welcome, and overall progress.

**Dependencies:**
- `react`; `useGameStore`
- `firstIncompleteStage`, `totalStars`, `getStage` (F25); `STAGE_ORDER`, `GAME_TITLE`, `GAME_TAGLINE`
- `PipAvatar` (F64); `Button`, `Panel`, `Meter`, `Badge` (F59)
- `TerrainTile`, `TerrainDefs` (F57); `BuildingSprite` (F58); `mapBounds` (F56); `pickLine` (F22)

**Exports:** `MainMenu(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/MainMenu.tsx` exporting MainMenu.

Background:
- A decorative, non-interactive mini isometric town (10×10) built from a hard-coded local layout: grass, a
  river, a few houses, a wind turbine, a park, a solar farm, a hospital and roads, using TerrainTile and
  BuildingSprite with a fake runtime (all powered).
- It slowly pans (CSS translate animation 40 s alternate) and is dimmed at 55% under a gradient.

Top-left: the logo — the RESILIA wordmark (display font, 44px, green→cyan gradient) + GAME_TAGLINE.
Top-right: a player chip (👷 nickname + "Edit" → setScreen('nickname')), 📘 Journal (openModal('journal')),
⚙️ Settings.

Centre-left column of big cards:
1. Campaign card (primary, glowing while the campaign is incomplete):
   - "🎓 Campaign — Learn to engineer", progress "Stage {n}/7 · ⭐ {stars}/21" + a Meter
   - Button: !campaignComplete → "Continue campaign" → selectStage(firstIncompleteStage(campaign)).
     Otherwise "Replay campaign" → setScreen('campaignMap').
   - A secondary link "Stage map" → setScreen('campaignMap').
2. Sandbox card:
   - locked when !campaign.campaignComplete: rs-card--locked, a 🔒 badge, the text "Finish the 7-stage
     campaign to unlock your own land." (clicking makes Pip say why, gently)
   - unlocked:
     - "🧪 Sandbox — Your land. Your decisions."
     - Buttons "New city" → setScreen('sandboxSetup')
     - "Continue city ({scenario}, day {day})" when sandboxSave exists → continueSandbox()

Bottom-right: Pip (PipAvatar size 120) with a speech bubble:
- first visit → pickLine('welcome_new', {name})
- otherwise → pickLine('welcome_back', {name})
- if the campaign is incomplete, also "Let's start with the campaign — it teaches everything you'll need!"
  with a bouncing arrow toward the Campaign card

Keyboard: Enter activates the primary card. All entrance animations are staggered rs-slide-up.
Follow rules R1–R10.
```

---

### F84 · `src/screens/CampaignMap.tsx`
**Purpose & scope:** The campaign stage map: 7 nodes on a winding path, with locked/current/completed states, stars, topics, and a selection that leads to the briefing.
**Dependencies:** `react`; `useGameStore`; `STAGES`, `isStageUnlocked`, `totalStars` (F25); `STAGE_ORDER`; `StarRating`, `Button`, `Badge` (F59); `PipAvatar` (F64).
**Exports:** `CampaignMap(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/CampaignMap.tsx` exporting CampaignMap.

- Header: "← Menu" Button (setScreen('mainMenu')), the title "Campaign: Engineer's Path", total stars
  "⭐ x/21".
- An SVG landscape background (hills, river, a sunrise) with a dashed winding path connecting 7 node
  positions (hard-code percentages along the path).
- Each node:
  - a circular button (72 px) showing the stage icon and number
  - states:
    - completed (green ring + StarRating small)
    - current = first incomplete & unlocked (cyan pulsing ring rs-pulse-ring + Pip hovering next to it)
    - locked (grey + 🔒, disabled, title "Complete the previous stage")
  - hover/focus shows a card with the title, subtitle, topic, best CPI and stars
- Click an unlocked node → selectStage(id).
- Footer note: "Each stage teaches one engineering idea. The sandbox unlocks after Stage 7."
- Keyboard: arrow keys move focus between unlocked nodes; Enter selects.
Follow rules R1–R10.
```

---

### F85 · `src/screens/StageBriefing.tsx`
**Purpose & scope:** The pre-stage mission briefing: story, problem, objectives, available buildings, the lesson topic, and Pip's intro. The Start button builds the stage.
**Dependencies:** `react`; `useGameStore`; `getStage` (F25); `BUILDINGS`; `DISASTERS`; `PipAvatar` (F64); `Typewriter`, `Button`, `Badge`, `Panel` (F59); `formatCredits` (F13).
**Exports:** `StageBriefing(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/StageBriefing.tsx` exporting StageBriefing.
- Read session.pendingStageId. If missing, render a fallback with a Button back to the campaign map.
- A cinematic letterboxed card layout (rs-pop-in):
  - left: a large stage icon, `STAGE ${number}`, title, subtitle, topic badge
  - the story (Typewriter) and the problem in a highlighted box
- Mission details panel:
  - starting budget (formatCredits)
  - time mode ("Planning stage — time frozen" or "Live simulation")
  - objectives list (main ✔ and bonus ⭐)
  - available buildings as icon chips with names
  - a scripted disaster warning, if any: `${icon} Expect a ${name} (${trigger description})`
  - best previous result (stars, CPI) if attempted
- Pip (size 120) speaking the first briefing line.
- Buttons:
  - "← Back" (setScreen('campaignMap'))
  - primary large glowing "Start mission ▶" → startStage(id)
  - Enter key also starts.
Follow rules R1–R10.
```

---

### F86 · `src/screens/GameScreen.tsx`
**Purpose & scope:**
- Composes the in-game layout:
  - the map plus all HUD panels, Pip, the tutorial overlay and disaster effects
  - the in-game modals (designer, inspector, stats, disaster warning and report)
- Runs the game loop and global keyboard shortcuts. No game rules.

**Dependencies:**
- `react`; `useGameStore`; `useGameLoop` (F53)
- IsoMap (F61), DisasterEffects (F63)
- TopBar (F67), BuildCatalogue (F68), InfoPanel (F69), BottomBar (F70), ObjectivePanel (F71), AdvisorPanel (F72), SandboxLab (F73)
- PipAssistant (F65), TutorialOverlay (F66)
- BuildingDesigner (F74), ScienceInspector (F75), DisasterWarningModal (F76), DisasterReportModal (F77), StatsDashboard (F78)
- `LAYER_ORDER`

**Exports:** `GameScreen(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/GameScreen.tsx` exporting GameScreen.

- If city is null: render a centered message "No city loaded" + a Button to the main menu (defensive).
- Call useGameLoop().
- Local state advisorOpen (default false).

Layout (rs-screen, position relative), in this order:
- <IsoMap/> filling the screen (absolute inset 0)
- <DisasterEffects/>
- <TopBar/> (top)
- <BuildCatalogue/> (left)
- Right column container: <div> absolutely positioned (right 16px, top calc(var(--rs-topbar-h) + 12px),
  bottom calc(var(--rs-bottombar-h) + 12px), width 320px, display flex, flex-direction column, gap 12px,
  pointer-events none; each child wrapper has pointer-events auto, and the column scrolls if overflowing).
  Inside it, in order: campaign ? <ObjectivePanel/> : <SandboxLab/>, then <InfoPanel/>.
- <AdvisorPanel open={advisorOpen} onClose={() => setAdvisorOpen(false)}/>
- <BottomBar advisorOpen={advisorOpen} onToggleAdvisor={() => setAdvisorOpen(v => !v)}/>
- <PipAssistant/>
- <TutorialOverlay/>
- Modals: designer → <BuildingDesigner/>, inspector → <ScienceInspector/>, stats → <StatsDashboard/>; plus
  <DisasterWarningModal/> and <DisasterReportModal/> (they self-gate).

Keyboard shortcuts (window keydown; ignore when the focus is in an input/textarea or a modal other than none is
open — except Esc):
- Esc: close modal → else cancel the tool (setTool('select')) → else clear the selection
- Space: toggle speed 0 ↔ last non-zero (default 1)
- 1/2/3: setSpeed
- R: rotateGhost when building, else rotate the selected building
- B: tool bulldoze; F: tool repair
- Ctrl/Cmd+Z: undo
- L: cycle LAYER_ORDER
- H: useHint (campaign)
- C: checkTown (campaign)
- I: open the inspector for the selected building
preventDefault on handled keys.
Follow rules R1–R10.
```

---

### F87 · `src/screens/StageResult.tsx`
**Purpose & scope:** Stage-completion celebration: animated stars, CPI, rewards and unlocks, a lesson card, the campaign-complete finale, and navigation.
**Dependencies:** `react`; `useGameStore`; `getStage`, `nextStageId`, `totalStars` (F25); `BUILDINGS`; `KNOWLEDGE`; `StarRating`, `Button`, `Badge`, `Panel` (F59); `PipAvatar` (F64); `formatCredits`, `cpiClassFor` (F13).
**Exports:** `StageResult(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/StageResult.tsx` exporting StageResult.
- Read session (stageId, stars, resultCpi) and the campaign. If there is no session, show a Button to the
  menu.
- A confetti background (40 coloured spans with rs-coin-pop at random delays; static if reduced motion).
- Card (rs-pop-in):
  - "Mission complete!" + the stage title
  - StarRating(stars, animate)
  - "CPI {resultCpi}" with the class badge
  - an objectives recap (✓ list from session.objectives)
- Rewards row:
  - "+{credits} cr. sandbox bonus" (coin icon, rs-coin-pop)
  - unlocked buildings as icon chips ("Now available in sandbox")
  - the achievement badge if reward.achievement
- Lesson card:
  - lesson.title, summary, formula (monospace)
  - chips of lesson.topics → KNOWLEDGE titles, with a button "Open journal" (openModal('journal'))
- Pip (size 130, mood 'celebrating') with the final successLine.
- Campaign finale (stage 7): an extra banner "🏆 Campaign complete — Sandbox unlocked!" with a primary Button
  "Enter the Sandbox →" (setScreen('sandboxSetup')).
- Buttons:
  - "Next stage →" (selectStage(next)) when next exists
  - "🔁 Replay" (startStage(stageId))
  - "🗺️ Stage map" (setScreen('campaignMap'))
  - "🏠 Menu" (quitToMenu)
Follow rules R1–R10.
```

---

### F88 · `src/screens/SandboxSetup.tsx`
**Purpose & scope:** Sandbox setup: choose between the two villages (opportunity-cost comparison), mode (Creative or Survival), and random disasters, then start. Also continue a saved city.
**Dependencies:** `react`; `useGameStore`; `SCENARIOS`, `SCENARIO_ORDER`, `SANDBOX_BONUS_CAP` (F20); `DISASTERS`; `Button`, `Panel`, `Toggle`, `Badge` (F59); `PipAvatar` (F64); `formatCredits` (F13).
**Exports:** `SandboxSetup(): JSX.Element`.

**Build prompt:**
```text
Write `src/screens/SandboxSetup.tsx` exporting SandboxSetup.
- If !campaign.campaignComplete: a locked message + a Button to the campaign (defensive).
- Header: "← Menu", title "Choose your land", the subtitle "Every choice has an opportunity cost."

Two big scenario cards side by side (selectable, rs-card--selected), each with:
- icon, name, tagline, description
- a mini terrain preview strip (CSS gradient matching the scenario: green fields vs grey cliffs + sea)
- "Starting budget" = scenario.startingMoney + min(SANDBOX_BONUS_CAP, bonusCredits), shown as
  "{base} + {bonus} campaign bonus"
- Pros (✅ list) and Cons (⚠️ list)
- Hazards as icon chips
- opportunityCost in an emphasized quote box

A comparison table below the cards: Budget, Tax income, Build cost on hills, Disaster frequency (per 100 days
≈ hazardFrequency×100), Baseline pollution, Immigration, Wind, Sun — with the better value highlighted per
row.

Mode selector:
- "🎨 Creative — unlimited money, everything unlocked, disasters only from the lab"
- "🛡️ Survival — real budget, upkeep, loans and random disasters"
- Toggle "Random & player-caused disasters" (default on for Survival, off for Creative; editable)

Pip (size 110) explains the selected scenario's trade-off in one line (from its opportunityCost).
If a sandboxSave exists, warn: "Starting a new city replaces your saved {name} (day {day})." and offer
"Continue saved city" → continueSandbox().
Primary Button "Found my city ▶" → startSandbox(selected, mode, randomDisasters).
Follow rules R1–R10.
```

---

### F89 · `scripts/verifyCampaign.ts`
**Purpose & scope:** A headless engine test that proves every campaign stage is solvable with the documented solutions and that failure cases fail. It also smoke-tests sandbox generation and a 120-day survival run. Run with `npm run verify`.
**Dependencies:** `@/data/campaign` (`STAGES`, `getStage`); `@/engine/world`; `@/engine/simulation`; `@/engine/placement`; `@/engine/objectives`; `@/engine/disasters`; `@/data/scenarios`; `@/config/constants` (`DEFAULT_MODIFIERS`, `STAGE_ORDER`); `@/utils/helpers` (`createRng`, `makeId`).
**Exports:** none (script; exits with code 1 on failure).

**Build prompt:**
```text
Write `scripts/verifyCampaign.ts`, a Node script run by `tsx` (it uses the same @/ imports; tsx resolves
tsconfig paths). No test framework — implement a tiny check(name, condition, info?) that prints ✅/❌ and
counts failures; process.exit(1) at the end if any failed.

Helpers:
- buildStageCity(stage) mirrors sessionSlice.startStage (createGridFromSpec + createCityState with the stage
  fields and DEFAULT_MODIFIERS).
- place(city, type, x, y, designPartial?):
  - design = normalizeDesign(type, designPartial ?? {})
  - r = validatePlacement; if !r.ok return { city, r }
  - b = createPlacedBuilding(..., playerBuilt true)
  - clone, set the tile uid, deduct money, recomputeCity(city, { instantPopulation: stage.timeMode==='paused' })
- evalStage(city, stage, counters, reports) → evaluateAll.
- runDays(city, n): loop runTick(city, rng) n times; return the city.
- strike(city, scripted, decision): builds an ActiveDisaster { …, decision, phase:'warning' } and calls
  computeDisasterImpact.

Checks per stage:
- Stage 1:
  - hospital at (11,5) → coverage done, budget optional done
  - a hospital at (7,6) is rejected with reason 'terrain'
  - a hospital at (4,4) → coverage not done
- Stage 2:
  - wind at (8,1) → power & renewable done, 1,900 left
  - wind at (5,9) alone → power not done
  - a gas plant alone → renewable not done
- Stage 3:
  - roads (5,7),(5,8) + tower (5,9) → run 6 days, updating counters with updateSustainCounters each day →
    water done
  - a tower inland at a road-adjacent tile (for example (10,7)) instead → satisfaction < 1
  - adding treatment at (13,4) (empty, road-adjacent) → the recycled optional done
- Stage 4:
  - before: connected false
  - bridges (7,4),(8,4) + road (9,4) → connected & population ≥ 120 & countPlayerRoads ≤ 3
- Stage 5:
  - without levees: flood strike (intensity 110, 'save_money') → destroyed ≥ 2 (fails)
  - with levees (4,8),(7,8): destroyed ≤ 1 (passes) and floodProtected ≥ 0.8
- Stage 6:
  - 4 × apartment { material:'concrete', floors:4, reinforced:true } at (4,1),(4,2),(4,3),(4,4) → apts,
    homes, quake70 done; money ≥ 1500; carbon ≤ 150
  - strike earthquake 78 at (7,4) → 0 destroyed
- Stage 7 — the scripted plan:
  - place 20 houses on road-adjacent empty tiles found by scanning outward from (6,10)
  - 2 solar farms, a water tower, a hospital and school near (8,8), 2 shops, 3 parks, a fire station (all on
    road-adjacent valid tiles found programmatically)
  - run 40 days → population ≥ 400, happiness ≥ 60, CPI ≥ 65
  - quake 60 at (8,8) with 'reinforce' → destroyed ≤ 2
  - Print the actual values to help tuning.
- Sandbox:
  - for both scenarios: generateScenarioGrid is deterministic (the same seed → identical terrain string) and
    has a town hall
  - a 120-day survival run with no building does not produce NaN anywhere in stats (scan numbers recursively)
- General:
  - every StageDef id matches its key
  - every objective id is unique per stage
  - every building in availableBuildings exists

Print a summary line. Follow rules R1–R10 (allowing console.log in this script only).
```

---

## 5. Step-by-Step Build Order & Verification Plan

Files within a phase can be built in parallel by different teammates, as long as their listed dependencies come from an earlier phase or step. Generate each file with **Section 3 plus that file's build prompt**.

### Phase 1 — Project setup, contract and shared foundations
1. F01 `package.json` → run `npm install`
2. F02 `tsconfig.json`, F03 `vite.config.ts`, F04 `index.html`, F05 `public/favicon.svg`, F08 `src/vite-env.d.ts`
3. F09 `tokens.css`, F10 `global.css`
4. F11 `types/game.ts` (copy the contract exactly)
5. F12 `config/constants.ts`
6. F13 `utils/helpers.ts`
7. F14 `core/eventBus.ts`, F15 `core/saveSystem.ts`

**Sanity checks after Phase 1:**
- `npm run typecheck` passes with zero errors.
- In a scratch REPL (`npx tsx -e "…"`), `createRng(1)()` returns the same value twice in a row for a fresh seed, `formatCredits(-300)` returns `−300 cr.`, and `fillTemplate('Hi {name}', {name:'Ana'})` returns `Hi Ana`.
- `validateSave({})` returns `null`, and `loadSave()` in the browser console falls back to the default save without throwing.

### Phase 2 — Game data and the core engine
8. F17 `buildings.ts`, F18 `materials.ts`, F19 `disasters.ts`, F20 `scenarios.ts`, F21 `intro.ts`, F22 `mascotScript.ts`, F23 `achievements.ts`, F24 `knowledge.ts`
9. F26–F32 (the seven stage files), then F25 `campaign/index.ts`
10. F33 `world.ts` → F35 `structural.ts` → F34 `placement.ts` → F36 `networks.ts` → F37 `resources.ts` → F38 `population.ts` → F39 `environment.ts` → F40 `economy.ts` → F41 `cpi.ts` → F43 `simulation.ts` → F42 `disasters.ts` → F44 `objectives.ts` → F45 `advisor.ts` → F46 `layers.ts`
11. F89 `scripts/verifyCampaign.ts`

**Sanity checks after Phase 2:**
- `npm run typecheck` is clean. There are no imports of React, the store or the DOM anywhere in `src/engine`, `src/data`, `src/config` or `src/utils` (`grep -rn "react\|useGameStore\|document\.\|window\." src/engine src/data src/config src/utils` returns nothing).
- `npm run verify` prints all ✅. It proves:
  - every stage's documented solution passes and the documented wrong answers fail
  - floods and earthquakes destroy what they should and spare what they should
  - Stage 7 reaches 400 residents, CPI ≥ 65 and happiness ≥ 60
  - 120 days of sandbox produce no NaN
- If a Stage 7 value misses its target, tune **only** the `BALANCE` constants (F12) and re-run. Never change engine formulas without updating Contract §3.6 for everyone.

### Phase 3 — State, rendering, intro, menus, HUD, map and mascot
12. F55 `audioManager.ts` (the mascot slice uses it for TTS)
13. F47 `metaSlice`, F48 `citySlice`, F49 `sessionSlice`, F50 `disasterSlice`, F51 `mascotSlice` → F52 `useGameStore.ts` → F53 `useGameLoop.ts`, F54 `useGameEvent.ts`
14. F56 `iso.ts` → F57 `terrainArt.tsx` → F58 `buildingArt.tsx`
15. F59 `primitives.tsx`, F60 `MiniChart.tsx`
16. F64 `PipAvatar.tsx` → F65 `PipAssistant.tsx`, F66 `TutorialOverlay.tsx`
17. F62 `LayerOverlay.tsx` → F61 `IsoMap.tsx`, F63 `DisasterEffects.tsx`
18. F67 `TopBar`, F68 `BuildCatalogue`, F69 `InfoPanel`, F70 `BottomBar`, F71 `ObjectivePanel`, F72 `AdvisorPanel`, F73 `SandboxLab`
19. F74 `BuildingDesigner`, F75 `ScienceInspector`, F76 `DisasterWarningModal`, F77 `DisasterReportModal`, F78 `StatsDashboard`, F79 `SettingsModal`, F80 `JournalModal`
20. F81 `IntroCinematic`, F82 `NicknameScreen`, F83 `MainMenu`, F84 `CampaignMap`, F85 `StageBriefing`, F86 `GameScreen`, F87 `StageResult`, F88 `SandboxSetup`

**Sanity checks after Phase 3:**
- `npm run typecheck` is clean. Every component file has a named export only, with no default exports (`grep -rn "export default" src` finds nothing).
- In the browser console (dev build): `__RESILIA__.getState().startStage('stage01_outbreak')` puts a valid city in state with 6 houses and `stats.cpi.total` as a number. Then run `selectCatalogue('hospital')`, `confirmDesign(defaultDesign)` (any valid design object) and `placeAt(11,5)`. The result is `ok: true` and objective `cover` becomes done.
- Spot-render check: temporarily mount `<PipAvatar mood="celebrating"/>` and `<IsoMap/>` inside a scratch `App`. Both draw without console errors.

### Phase 4 — Full wiring, glue and polish
21. F16 `core/gameDirector.ts`
22. F07 `App.tsx`, F06 `main.tsx`
23. `npm run dev` and play end to end. Then `npm run build` and `npm run preview`.

**Sanity checks after Phase 4:**
- **Fresh run** (clear localStorage):
  - intro cinematic → skip works → nickname → menu shows a locked Sandbox and a glowing Campaign
  - Stage 1 tutorial walks through catalogue → designer → layer → place → Check Town
  - placing on wetland makes Pip explain why
  - the stage completes with stars, and the journal toast appears
- **Mid-game:**
  - Stage 5 warning modal blocks time until a plan is chosen; pausing and building levees then unpausing leads to the impact animation, the report (CPI before → after), recovery, and finish
  - Stage 6 Designer resistance numbers match the inspector
  - refreshing the browser mid-sandbox and pressing Continue restores the same city, day and money
- **Sandbox** (after Stage 7, or for a quick test run `__RESILIA__.getState().recordStageResult(id,3,80)` for all 7 stages):
  - Meadowbrook vs Stonecliff budgets and modifiers differ as shown
  - in Survival, letting air quality stay below 30 for 5 days triggers an induced smog crisis with a reason
  - the Disaster Lab triggers on demand; the Time Machine compare table shows snapshots
  - toggling reduced motion stops the shake and particles

### Demo-day checklist
- Production build runs from `npm run preview` with no console errors on a mid-range laptop.
- Prepare one Sandbox snapshot with a big city for a fast demo of layers, advisor and disasters.
- Pitch line, taken from the overview: *Campaign asks "Can you solve this problem?" Sandbox asks "What can you create with what you learned?" The Time Machine asks "Can you explain scientifically why your solution works?"*
