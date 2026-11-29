# Changelog

## 2.0.0 — Sustainability & polish update

### Added
- **Sustainability layer.** It covers:
  - transport: mode share, passenger-km, CO₂, congestion and traffic pollution
  - circular economy: recycling, composting and landfill methane
  - batteries and micro-hydro
  - urban heat island and cooling centres
  - urban farms, biodiversity, and a **UN SDG scorecard** (9 goals) with a printable city report export
- **12 new buildings:**
  - transport: Bus Depot, Light Rail Station, Bike-Share Dock, EV Charging Hub
  - energy: Micro-Hydro Plant
  - water: Retention Pond, Constructed Wetland
  - resilience: Seawall, Retaining Wall, Cooling Centre
  - circular economy and food: Composting Plant, Urban Farm
- **3 new hazards** (windstorm, tsunami, landslide), each with its own physics, defences and screen effects.
- **3 new campaign stages:** Green Commute, The Circular City and Wave Warning. There are now 10 stages.
- **4 new places** for the sandbox: **Tashkent Valley**, Coral Atoll, Highland Research Station and Desert Oasis.
- **Sandbox options:**
  - city name, map size, budget and hazard level
  - realistic construction time
  - **land expansion**, with parcels you buy using the `M` tool
- **Building tools:**
  - copy (`C`)
  - power-ups to tier 3 (`U`)
  - redesign (`E`)
- **Help for players:**
  - **Next Steps** suggestion board with "Show me" and "Build it"
  - **Quick guide** (`?`)
  - plain-language indicator explanations
  - age levels (Explorer, Engineer, Expert)
- **Day/night cycle:**
  - animated sky clock
  - map tint
  - lit windows and street lamps
  - solar output only in daylight
- **Auto-playing intro film:**
  - canvas, 16:9, with EN/UZ subtitles
  - optional narration
  - `.webm` export
- **Settings and modes:**
  - **English / Uzbek** interface
  - judge/demo mode (`Shift+D`)
  - replay campaign
  - focus mode
  - full keyboard shortcuts
- **Knowledge:** 10 new journal topics (30 in total) and 4 new achievements.

### Changed
- **Visual redesign:**
  - warm-charcoal 60/30/10 palette with new typography (Space Grotesk, Inter, JetBrains Mono)
  - a 140-icon SVG set replaces emoji
  - grouped top bar with dot indicators and tooltips that open downward
  - reorganised dashboard (CPI · Sustainability · History · Systems · Disasters)
  - richer building and terrain art
- **Happiness** now includes education and a commute penalty.
- **Water demand** now follows the number of people actually living in the city.
- **Disasters** use a separate damage model for each hazard.
- **Interface flow:**
  - the sandbox is available from the start
  - the tutorial pop-ups no longer cover warnings or modals

### Fixed
- **Disaster warning:**
  - You can no longer get stuck on it when you have 0 money: closing it shelters in place for free.
  - A banner no longer appears twice.
- **Repairs:**
  - Phantom and repeated repairs no longer happen (repair is guarded on real damage).
  - The recovery list no longer shows already-healthy buildings.
- **Keyboard:**
  - `Space` and `Esc` no longer conflict on the map.
  - `Enter` on the main menu no longer fires twice.
- **Saves and state:**
  - A snapshot can no longer be restored into a different city.
  - The tick-counter order is fixed.
- **Display:**
  - the health and safety layer colours
  - Pip's blink timing
  - marker pointer events
  - typos throughout

## 1.0.0
- Initial release: 7-stage campaign, Meadowbrook and Stonecliff sandboxes, Building Designer, Science Inspector, Knowledge Journal, 7 hazards, and the Pip mascot.
