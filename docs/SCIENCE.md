# The science behind RESILIA

Every number in RESILIA comes from a formula in `src/engine/` with its constants in `src/config/constants.ts`. These are **educational models**: they are rounded and simplified so a student can follow them by hand, but they keep the right physics, the right trends and realistic orders of magnitude. Each topic below is also available in the in-game Knowledge Journal, with a worked example.

---

## 1. Energy

| Source | Formula | Constants used |
|---|---|---|
| Solar | E = P × H × η | H = sun hours per day; η = 0.8 (performance ratio); rooftop solar 10 kW |
| Wind | P = ½ ρ A v³ Cp | ρ = 1.225 kg/m³; A = 1,257 m² (40 m blade); Cp = 0.4 (Betz limit 0.593); +10 % wind per elevation step |
| Micro-hydro | P = ρ g Q H η | ρ = 1,000 kg/m³; g = 9.81 m/s²; Q = 1.5 m³/s; H = 8 m (+4 m per elevation step); η = 0.8 → ≈ 94 kW |
| Gas | CO₂ = 0.45 kg per kWh | Typical combined-cycle gas plant |
| Battery | E(t+1) = E(t) + η·surplus − deficit | 2,000 kWh per unit, 90 % round-trip efficiency. Batteries charge on surplus and discharge on any deficit. Discharged energy counts as renewable in proportion to how the batteries were charged. |

**Heating and cooling:** demand rises 2 % for each °C above 24 °C and 1.5 % for each °C below 10 °C. Efficient windows multiply demand by 0.8, and green roofs by 0.95.

**Grid intensity**, used for EVs and electric transit: (1 − renewable share) × 0.45 kg CO₂/kWh.

## 2. Transport (SDG 11, SDG 13)
`src/engine/sustainability.ts → computeTransport`

- **Trips:** 2.4 trips per resident per day. Average trip length is 6 km + (distance from homes to the jobs centre in tiles × 0.15 km × a 1.3 detour factor).
- **Mode share** is calculated home by home, weighted by the number of residents in each home:
  - a rail station in range shifts **40 %** of trips to transit (45 % if a bus depot is also in range), and a bus depot alone shifts **25 %**;
  - a bike dock adds **20 %** active travel on top of the 10 % base (walking);
  - a shop within 3 tiles adds 5 % (mixed-use streets);
  - transit is capped at 55 % and active travel at 35 %;
  - cars take the rest of the trips.
- **Car emissions:** 0.12 kg CO₂ per passenger-km (DESNZ/DEFRA 2023 average petrol car ≈ 0.17 kg/vehicle-km ÷ ~1.5 occupants). EVs use 0.18 kWh/km × grid intensity ÷ 1.5 occupants. The EV share starts at 5 % and grows by up to 35 % near charging hubs.
- **Electric transit:** 0.11 kWh per passenger-km for an e-bus and 0.10 kWh per passenger-km for light rail, both × grid intensity. *Lesson: an electric bus on a gas-powered grid still emits CO₂.*
- **Congestion** = car trips ÷ (road tiles × 120 vehicles).
- **Traffic pollution** scales with the combustion share (car trips that aren't EVs, plus 5 % of transit trips).

## 3. Waste and the circular economy (SDG 12, SDG 13)
`computeWaste`, using data from the World Bank *What a Waste 2.0* (2018)

- **Generation:** 1.1 kg per resident per day, of which 44 % is organic and 38 % is recyclable (dry).
- **Capture:** 80 % of the matching fraction is captured where a facility has capacity. A recycling centre serves 400 residents and a composting plant serves 600.
- **Landfill emissions:** 0.6 t CO₂e per tonne landfilled. This comes from methane, using IPCC AR5 GWP100 for CH₄ = 28. Composting emits 0.05 t CO₂e per tonne.
- **Diversion rate** = (recycled + composted) ÷ generated. Good practice is above 60 %.

## 4. Water (SDG 6)
- **Demand** = 0.15 m³ per resident per day × (1 + 0.02 × (T − 25 °C) when it is hot). It is calculated from the people who **actually live** in the city, with a floor of 15 % of housing capacity for public buildings.
- **Supply:** water towers get +50 % when they sit next to water. A treatment plant recycles wastewater, and a constructed wetland recycles water naturally while adding habitat.
- **Rain harvesting:** V = P × A × 0.8 (rainfall in mm × 100 m² of roof). Retention ponds store storm water.
- **Drought:** when rainfall is below 2 mm, supply × 0.7.

## 5. Floods and runoff
- **Rational method:** runoff = C × rain × area, with these coefficients C:

  | Surface | C |
  |---|---|
  | Built land, roads | 0.9 |
  | Rock | 0.7 |
  | Green roof | 0.5 |
  | Grass | 0.3 |
  | Sand | 0.2 |
  | Park, forest | 0.15 |
  | Wetland | 0.1 |

- **Flood resistance** = material durability × 0.7 + 10 base, plus defences in range. The defences are a levee (+35), seawall (+40), retention pond (+15) and constructed wetland (+12). Building on a floodplain costs −30, and high ground gives +10.
- **Clearing trees** raises flood risk by 0.5 per grove, up to 15.

## 6. Earthquakes, wind and structures
- **Quake resistance** = strength × 0.5 + ductility × 40 − floors × 3 + 25 if reinforced, plus a soil term (rock +10, sand −10, wetland −15, water −20).
- **Wind resistance** (storms) = strength × 0.4 + durability × 0.3 − floors × 4 + 20 if reinforced − 5 on exposed high ground.
- **Structural check** in the Science Inspector:
  - weight W = m·g, from 25 m³ of structure per floor plus 30 t of finishes;
  - live load is 2.5 kPa over 100 m²;
  - stress σ = F/A on a 0.64 m² column;
  - factor of safety = material strength ÷ σ;
  - embodied carbon is also calculated.
- **Buildings under construction** take ×1.5 damage. **Power-ups** (tiers 2 and 3) add +20 % output and +6 resistance per tier.
- **Life-cycle cost:** build cost + upkeep over 10 years, discounted at 5 %.

## 7. Disasters (10 hazards)
Each hazard has its own physics in `src/engine/disasters.ts` (`hazardAt`) and its own defences:

| Hazard | Driven by | Best defences |
|---|---|---|
| Earthquake | Distance from the epicentre, soil type | Reinforced steel or concrete, fewer floors, rock foundations |
| Flood | Floodplain, elevation, runoff | Levees, retention ponds, wetlands, high ground |
| Wildfire | Forest nearby, heat, drought | Fire stations, keeping homes back from forests |
| Heatwave | Temperature, green space | Cooling centres, parks, green roofs |
| Drought | Rainfall | Water recycling, harvesting, storage |
| Blackout | Power deficit | Batteries, a diverse energy mix |
| Smog | Pollution | Transit, clean energy, trees |
| Windstorm | Height, exposure | Reinforcement, low-rise buildings, sheltered sites |
| Tsunami | Distance from the coast, elevation | Seawalls, early-warning sensors, evacuation, shelters |
| Landslide | Slope, cleared vegetation | Retaining walls, keeping forests |

Warnings arrive 2 days ahead, or 5 with a sensor hub. **Shelter in place** costs nothing and can always be chosen, so a player with no money can never get stuck.

## 8. People
- **Happiness** = 0.22 employment + 0.20 health + 0.13 education + 0.15 safety + 0.15 housing + 0.15 green space − commute penalty (up to 8) − pollution penalty above 60.
- **Growth** is 8 % per day towards capacity while happiness is at least 40. Below that, 2 % of residents leave each day.
- **Service coverage:** a home is covered when d = √(Δx² + Δy²) ≤ the service radius.

## 9. SDG scorecard
Each goal scores 0–100 from city data, and the overall score is the average of the nine goals.

| SDG | Measured as |
|---|---|
| 3 Good health | 0.6 × healthcare coverage + 0.4 × air quality |
| 4 Quality education | School coverage |
| 6 Clean water | 0.6 × supply + 0.4 × (recycled share ÷ 30 %) |
| 7 Clean energy | 0.5 × supply + 0.5 × renewable share |
| 9 Resilient infrastructure | 0.6 × resilience + 0.4 × essential services working |
| 11 Sustainable cities | 0.4 × (sustainable trips ÷ 50 %) + 0.3 × green access + 0.3 × preparedness |
| 12 Responsible consumption | Diversion ÷ 60 % |
| 13 Climate action | 0.8 × (8 − kg CO₂e per person per day) ÷ 7 + 0.2 × early-warning sensor |
| 15 Life on land | Biodiversity index (habitat share ÷ 35 % × 70 + air quality × 30) |

Other indicators: **Urban heat island** = heat index − air temperature. **Local food share** = urban farms × 250 people ÷ population.

## Sources
- UK Department for Energy Security and Net Zero (DESNZ) / DEFRA, *Greenhouse gas reporting: conversion factors 2023*.
- World Bank, *What a Waste 2.0: A Global Snapshot of Solid Waste Management to 2050* (2018).
- IPCC, *Fifth Assessment Report* (AR5), WG1 ch. 8: GWP100 for CH₄ = 28.
- Betz, A. (1920): the maximum power coefficient of a wind turbine is 16/27 ≈ 0.593.
- The rational method for peak runoff (Q = CiA): standard hydrology textbooks.
- UN Sustainable Development Goals: <https://sdgs.un.org/goals>.
- Tashkent climate inputs (≈ 33 °C summer highs, about 9.5 sun-hours, seismic zone, Ankhor canal) are rounded from public climate normals and the 1966 Tashkent earthquake record.
