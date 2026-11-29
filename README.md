# RESILIA — Build a city that survives

**RESILIA** is an educational isometric city-builder about **sustainable and disaster-resilient cities**. Players don't just place buildings. They also plan public transport, recycle waste, store renewable energy, protect coastlines and slopes, and watch nine UN Sustainable Development Goals respond to every decision. Every system runs on a real (simplified) formula that players can open, read and test.

> Built with React 18, TypeScript (strict) and Zustand. Everything is drawn as SVG, the intro is a canvas film, and there are no image assets.

| | |
|---|---|
| ![Intro film](docs/screenshots/01-intro.png) | ![Main menu](docs/screenshots/02-menu.png) |
| ![Green Commute stage](docs/screenshots/03-green-commute.png) | ![Night view](docs/screenshots/04-night.png) |
| ![SDG dashboard](docs/screenshots/05-sdg-dashboard.png) | ![Quick guide](docs/screenshots/06-quick-guide.png) |

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run typecheck` | `tsc --noEmit` (strict mode) |
| `npm run verify` | Headless check: all 10 campaign stages are solvable, the science is consistent, and long runs never produce NaN or Infinity (132 checks) |
| `npm run check` | typecheck + verify |
| `npm run build` | Type-check, then build a static site into `dist/` |
| `npm run preview` | Serve the production build locally |

Requires **Node 18+**. The production build uses a relative base path (`./`), so `dist/` works from GitHub Pages, itch.io, or any static host or folder.

### Deploying to GitHub Pages
1. Push this repository to GitHub.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Each push to `main` runs `.github/workflows/deploy-pages.yml`, which type-checks, verifies, builds and publishes the game.

---

## What's in the game

### Learning journey
- **Intro film.** A short animated canvas film plays automatically when the game opens. It covers 10,000 years from farming villages to climate-ready cities, with subtitles in English and Uzbek. Press `Esc` to skip, or turn it off in *Settings* ("Play the intro film when the game starts"). You can rewatch it from the main menu.
- **10-stage campaign.** Each stage teaches one engineering idea and ends with a lesson card, a formula and a real-world example.

  | # | Stage | Idea |
  |---|---|---|
  | 1 | Outbreak | Service coverage (Euclidean radius) |
  | 2 | Lights Out | Wind power P = ½ρAv³Cp, elevation |
  | 3 | Thirsty Town | Water balance, recycling, growth |
  | 4 | Bridge the River | Network connectivity |
  | 5 | Rising Waters | Floodplains, levees, runoff |
  | 6 | Shaking Ground | Structural resistance, soils |
  | 7 | The Balanced City | Every system at once |
  | 8 | Green Commute | Transport mode share and CO₂ |
  | 9 | The Circular City | Recycling, composting, landfill methane |
  | 10 | Wave Warning | Tsunami early warning, seawalls, shelters |

- **Knowledge journal.** 30 topics, each with a formula, a symbol table, a worked example, a real-world note and a "what RESILIA simplifies" box.
- **Science Inspector.** Opens the actual numbers behind any building: loads, resistances, power, emissions and life-cycle cost.
- **Age levels.** *Explorer* (8–11) switches on plain-language indicator explanations. *Engineer* (12–15) and *Expert* (16+) show the full formulas.

### Sustainability systems
- **Transport.** Bus depots, light-rail stations, bike-share docks and EV chargers shift trips away from cars. The game tracks mode share, passenger-km, transport CO₂, congestion and traffic pollution. EVs and electric transit are only as clean as the power grid.
- **Circular economy.** Each resident produces 1.1 kg of waste per day. Recycling centres and composting plants divert it from landfill, and landfill methane is counted as CO₂e with GWP 28.
- **Energy.** Solar, wind and gas plants, plus **micro-hydro** (P = ρgQHη) and **batteries** that charge on surplus and discharge on deficits with 90 % round-trip efficiency.
- **Water.** Demand follows how many people actually live in the city. The game models treatment recycling, constructed wetlands, rain harvesting, retention ponds and droughts.
- **Climate and nature.** Urban heat island, cooling centres, urban farms (local food share), a biodiversity index and green-space access.
- **SDG scorecard.** SDG 3, 4, 6, 7, 9, 11, 12, 13 and 15 are each measured from your city's data and each comes with advice. You can export a printable **city report** (HTML).

### Resilience
- Ten hazards: earthquake, flood, wildfire, heatwave, drought, blackout, smog, **windstorm**, **tsunami** and **landslide**. Each hazard has its own physics and its own defences.
- Warnings arrive days before impact. Choose a plan (reinforce, protect services or evacuate) or shelter in place for free. You can always close the warning; closing it means sheltering in place.
- Damage reports list every building with its tile coordinates. Repairs cost money and need a confirmation.

### Play and quality of life
- **Next Steps board** (`N`). A ranked list of what matters right now. **Show me** marks good tiles on the map, and **Build it** picks the right building for you.
- **Quick guide** (`?`): basics, what each indicator means, shortcuts and sustainability tips.
- **Day/night cycle.** One game day runs from sunrise to night, and solar panels only produce power in daylight. A sky clock in the top bar shows the time, and windows and street lamps light up after dark.
- **Building tools:** copy (`C`), power-up to tier 3 (`U`), redesign (`E`), rotate (`T`), repair (`R`), demolish (`X`/`Del`) and undo (`Ctrl+Z`).
- **Sandbox** (open from the start). Six places: Meadowbrook, Stonecliff, **Tashkent Valley**, Coral Atoll, Highland Research Station and Desert Oasis. You can set the city name, map size, budget, hazard level, realistic construction time and **land expansion** (buy neighbouring parcels with `M`).
- **Sandbox Lab.** Change temperature, rain, sun and wind live, trigger any disaster, take snapshots and compare them, and take or repay loans.
- **English and Uzbek** interface, colour-blind patterns, reduced motion, large text, Pip's lines read aloud, and focus mode (`F`).
- **Judge/demo mode.** Press `Shift+D` on the main menu, or use the Settings toggle, to unlock every stage.
- Autosave and continue. Replay the campaign while keeping your achievements.

### Controls

| Key | Action | Key | Action |
|---|---|---|---|
| `Space` | Pause / resume | `1` `2` `3` | Speed (4 s / 2 s / 0.8 s per day) |
| `C` | Copy selected building | `U` | Power-up selected building |
| `E` | Redesign | `T` | Rotate |
| `R` | Repair (or repair tool) | `X` / `Del` | Demolish |
| `I` | Science Inspector | `L` | Cycle map layers |
| `M` | Buy-land tool | `N` | Next Steps board |
| `A` | City Advisor | `J` | Knowledge journal |
| `H` | Hint (campaign) | `Enter` | Check Town (campaign) |
| `F` | Focus mode | `?` | Quick guide |
| `Esc` | Cancel tool / close | Drag (Select tool) or `Shift`+drag | Pan the map |

---

## The science

Each model is simplified on purpose and labelled as an *educational model* in the game. See **[docs/SCIENCE.md](docs/SCIENCE.md)** for every formula, constant and source, including DEFRA/DESNZ emission factors, World Bank *What a Waste 2.0*, IPCC GWP100, the wind-power equation, hydro power, the rational runoff method and structural load paths.

## Architecture

```
src/
├─ types/       game.ts — every shared type (pure)
├─ config/      constants, balance numbers, layer and category metadata (pure)
├─ data/        buildings, materials, disasters, scenarios, knowledge, campaign stages, Pip's script (pure)
├─ engine/      the simulation: placement, resources, population, environment, sustainability,
│               disasters, layers, objectives, advisor, land, world generation (pure, no React or DOM)
├─ store/       Zustand slices (city, session, disaster, mascot, meta) + save system
├─ core/        game director, event bus, clock, audio, downloads
├─ hooks/       game loop, day cycle, media queries
├─ i18n/        English / Uzbek strings
├─ render/      SVG building and terrain art
├─ components/  HUD, modals, map, mascot, UI primitives, icon set
├─ screens/     intro film, nickname, menu, campaign map, briefing, game, result, sandbox setup
└─ styles/      design tokens (60/30/10 palette) + global CSS
scripts/verifyCampaign.ts   headless solvability and science checks
e2e/play.py                 optional Playwright browser run (see e2e/README.md)
```

House rules: strict TypeScript, no `any`, no `@ts-ignore`, no unused locals, named exports only, narrow Zustand selectors, and a pure engine/data/config layer that has no React, `window` or `document`.

## Honest notes
- The numbers are rounded, educational models. They show the right trends and orders of magnitude, but they are not engineering design tools.
- The intro film is drawn live on a canvas and needs no video file. To add recorded narration, set `INTRO_VOICE_URL` in `src/screens/intro/film.ts` to an audio file. The film can also be exported as `.webm` from the intro screen.
- The development sandbox could not install npm packages, so type-checking used local type stubs, and bundling used esbuild in place of Vite. On a normal machine, run `npm install && npm run check && npm run build` to confirm.

## Credits
Design, engineering and content: the RESILIA team. Fonts: Space Grotesk, Inter and JetBrains Mono (Google Fonts, OFL). Emission factors: UK DESNZ/DEFRA 2023. Waste data: World Bank *What a Waste 2.0* (2018). Methane GWP: IPCC AR5.

## License
[MIT](LICENSE)
