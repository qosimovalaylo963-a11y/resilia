// ===== scripts/verifyCampaign.ts — headless proof that every campaign stage is solvable (npm run verify). =====
// Uses the same @/ imports as the app; tsx resolves tsconfig paths. console.log is allowed in this script only.
import type {
  ActiveDisaster, BuildingDesign, BuildingTypeId, CityState, DisasterReport, DisasterType, ObjectiveStatus,
  PlacementResult, PrepDecision, ScenarioDef, StageDef, StageId,
} from '@/types/game';
import { STAGES, getStage } from '@/data/campaign';
import { SCENARIOS } from '@/data/scenarios';
import { BUILDINGS } from '@/data/buildings';
import { DEFAULT_MODIFIERS, STAGE_ORDER } from '@/config/constants';
import { createGridFromSpec, generateScenarioGrid, getTile } from '@/engine/world';
import { createCityState, recomputeCity, runTick } from '@/engine/simulation';
import {
  buildDaysFor, createPlacedBuilding, hydroKw, normalizeDesign, upgradeCostFor, validatePlacement,
} from '@/engine/placement';
import { applyLandExpansion, buyParcel, parcelInfo } from '@/engine/land';
import { computeHappiness } from '@/engine/population';
import { evaluateAll, updateSustainCounters } from '@/engine/objectives';
import { computeDisasterImpact } from '@/engine/disasters';
import { createRng, deepClone, makeId } from '@/utils/helpers';

// ---------- tiny check harness ----------
let passed = 0;
let failed = 0;
function check(name: string, condition: boolean, info?: string): void {
  if (condition) passed++;
  else failed++;
  console.log(`${condition ? '✅' : '❌'} ${name}${info ? `  — ${info}` : ''}`);
}
function section(title: string): void {
  console.log(`\n── ${title} ──`);
}

// ---------- helpers ----------
const ALL_BUILDABLE = (Object.keys(BUILDINGS) as BuildingTypeId[]).filter((id) => BUILDINGS[id].buildable);

function buildStageCity(stage: StageDef): CityState {
  const { grid, preplaced } = createGridFromSpec(stage.map);
  return createCityState({
    id: makeId('c'), name: stage.title, grid, preplaced, money: stage.startingMoney, unlimitedMoney: false,
    environment: stage.environment, modifiers: { ...DEFAULT_MODIFIERS },
    availableBuildings: stage.availableBuildings, availableMaterials: stage.availableMaterials,
    markers: stage.map.markers ?? [],
  });
}

/** Mirrors citySlice.placeAt: validate, instantiate, clear forest, pay, recompute. */
function place(
  city: CityState, stage: StageDef | null, type: BuildingTypeId, x: number, y: number, designPartial?: Partial<BuildingDesign>,
): { city: CityState; r: PlacementResult } {
  const design = normalizeDesign(type, designPartial ?? {});
  const r = validatePlacement(city, type, x, y, design);
  if (!r.ok) return { city, r };
  const b = createPlacedBuilding(type, x, y, design, 0, r.cost, city.day, false, true);
  const next = deepClone(city);
  const tile = getTile(next.grid, x, y);
  if (!tile) return { city, r };
  tile.buildingUid = b.uid;
  if (tile.terrain === 'forest' && type !== 'park' && type !== 'tree_grove') {
    tile.terrain = 'grass';
    next.counters.treesCleared += 1;
  }
  next.buildings[b.uid] = b;
  if (!next.unlimitedMoney) next.money = Math.round(next.money - r.cost);
  return { city: recomputeCity(next, { instantPopulation: stage?.timeMode === 'paused' }), r };
}

/** Places a sequence and reports the first failure. */
function placeAll(city: CityState, stage: StageDef, items: [BuildingTypeId, number, number, Partial<BuildingDesign>?][]): { city: CityState; failures: string[] } {
  let c = city;
  const failures: string[] = [];
  for (const [type, x, y, design] of items) {
    const res = place(c, stage, type, x, y, design);
    if (!res.r.ok) failures.push(`${type}@${x},${y}: ${res.r.message}`);
    c = res.city;
  }
  return { city: c, failures };
}

function evalStage(city: CityState, stage: StageDef, counters: Record<string, number>, reports: DisasterReport[]): ObjectiveStatus[] {
  return evaluateAll(stage.objectives, { city, counters, reports });
}

function statusOf(statuses: ObjectiveStatus[], id: string): ObjectiveStatus | undefined {
  return statuses.find((s) => s.id === id);
}

const rng = createRng(20261129);
function runDays(city: CityState, n: number, onDay?: (c: CityState) => void): CityState {
  let c = city;
  for (let i = 0; i < n; i++) {
    c = runTick(c, rng).city;
    if (onDay) onDay(c);
  }
  return c;
}

function strike(
  city: CityState, scripted: { type: DisasterType; intensity: number; epicenter: { x: number; y: number } }, decision: PrepDecision,
): { city: CityState; report: DisasterReport } {
  const disaster: ActiveDisaster = {
    id: makeId('d'), type: scripted.type, origin: 'scripted', intensity: scripted.intensity, phase: 'warning',
    warningDaysLeft: 0, decision, decisionCost: 0, epicenter: { ...scripted.epicenter }, startedDay: city.day,
    cpiBefore: city.stats.cpi.total, reason: 'verify', report: null, impactStartedAt: 0,
  };
  return computeDisasterImpact(city, disaster);
}

function hasBadNumber(v: unknown, path = 'stats'): string | null {
  if (typeof v === 'number') return Number.isFinite(v) ? null : path;
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) {
      const bad = hasBadNumber(v[i], `${path}[${i}]`);
      if (bad) return bad;
    }
    return null;
  }
  if (v !== null && typeof v === 'object') {
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      const bad = hasBadNumber(val, `${path}.${k}`);
      if (bad) return bad;
    }
  }
  return null;
}

/** Empty tiles beside a road where `type` validates, nearest to `from` first. */
function roadSpots(city: CityState, type: BuildingTypeId, from: { x: number; y: number }, exclude: Set<string>): { x: number; y: number }[] {
  const design = normalizeDesign(type, {});
  return city.grid.tiles
    .filter((t) => !exclude.has(`${t.x},${t.y}`) && validatePlacement(city, type, t.x, t.y, design).ok)
    .filter((t) => [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => {
      const n = getTile(city.grid, t.x + (dx ?? 0), t.y + (dy ?? 0));
      const b = n?.buildingUid ? city.buildings[n.buildingUid] : undefined;
      return b !== undefined && BUILDINGS[b.type].isRoadLike;
    }))
    .sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y) || a.y - b.y || a.x - b.x)
    .map((t) => ({ x: t.x, y: t.y }));
}

// ---------- General ----------
section('General');
for (const id of STAGE_ORDER) {
  const s = STAGES[id];
  check(`${id}: StageDef id matches key`, s.id === id && getStage(id) === s);
  const ids = s.objectives.map((o) => o.id);
  check(`${id}: objective ids unique`, new Set(ids).size === ids.length);
  check(`${id}: availableBuildings exist`, s.availableBuildings.every((b) => BUILDINGS[b] !== undefined));
}

// ---------- Stage 1 ----------
section('Stage 1 · Outbreak');
{
  const stage = getStage('stage01_outbreak');
  const base = buildStageCity(stage);
  check('S1 six houses, CPI is a number', Object.values(base.buildings).filter((b) => b.type === 'house').length === 6 && Number.isFinite(base.stats.cpi.total));
  const good = place(base, stage, 'hospital', 11, 5);
  const st = evalStage(good.city, stage, {}, []);
  check('S1 hospital at (11,5) is valid', good.r.ok, good.r.message);
  check('S1 hospital at (11,5) → coverage done', statusOf(st, 'cover')?.done === true, statusOf(st, 'cover')?.detail);
  check('S1 hospital at (11,5) → budget optional done', statusOf(st, 'thrifty')?.done === true, `money ${good.city.money}`);
  for (const [x, y] of [[10, 7], [7, 4]] as const) {
    const alt = place(base, stage, 'hospital', x, y);
    check(`S1 hospital at (${x},${y}) also covers all homes`, alt.r.ok && statusOf(evalStage(alt.city, stage, {}, []), 'cover')?.done === true);
  }
  const wet = place(base, stage, 'hospital', 7, 6);
  check("S1 hospital at (7,6) rejected with 'terrain'", !wet.r.ok && wet.r.reason === 'terrain', wet.r.message);
  const far = place(base, stage, 'hospital', 4, 4);
  check('S1 hospital at (4,4) → coverage NOT done', far.r.ok && statusOf(evalStage(far.city, stage, {}, []), 'cover')?.done === false,
    statusOf(evalStage(far.city, stage, {}, []), 'cover')?.detail);
}

// ---------- Stage 2 ----------
section('Stage 2 · Lights Out');
{
  const stage = getStage('stage02_lights_out');
  const base = buildStageCity(stage);
  check('S2 town demand ≈ 100 kW', Math.abs(base.stats.power.demandKw - 100) < 0.5, `${base.stats.power.demandKw} kW`);
  const ridge = place(base, stage, 'wind_turbine', 8, 1);
  const st = evalStage(ridge.city, stage, {}, []);
  check('S2 ridge turbine at (8,1) → power done', statusOf(st, 'power')?.done === true, statusOf(st, 'power')?.detail);
  check('S2 ridge turbine → renewable done', statusOf(st, 'green')?.done === true, statusOf(st, 'green')?.detail);
  check('S2 ridge turbine → 1,900 cr. left', ridge.city.money === 1900, `money ${ridge.city.money}`);
  check('S2 ridge turbine ≈ 115 kW', Math.abs(ridge.city.stats.power.supplyKw - 115) < 1, `${ridge.city.stats.power.supplyKw} kW`);
  const lone = place(base, stage, 'wind_turbine', 5, 9);
  check('S2 wind at (5,9) alone → power NOT done', statusOf(evalStage(lone.city, stage, {}, []), 'power')?.done === false,
    lone.r.ok ? statusOf(evalStage(lone.city, stage, {}, []), 'power')?.detail : lone.r.message);
  const flat = place(base, stage, 'wind_turbine', 6, 9);
  check('S2 flat road-side turbine (6,9) ≈ 66.5 kW → power NOT done', flat.r.ok &&
    Math.abs(flat.city.stats.power.supplyKw - 66.5) < 0.5 && statusOf(evalStage(flat.city, stage, {}, []), 'power')?.done === false,
    `${flat.city.stats.power.supplyKw} kW`);
  const gas = place(base, stage, 'gas_plant', 8, 8);
  const gst = evalStage(gas.city, stage, {}, []);
  check('S2 gas plant alone → renewable NOT done', gas.r.ok && statusOf(gst, 'green')?.done === false, statusOf(gst, 'green')?.detail);
  const mix = placeAll(base, stage, [['solar_farm', 6, 4], ['wind_turbine', 6, 9]]);
  check('S2 solar + flat wind ≈ 150 kW passes', mix.failures.length === 0 && statusOf(evalStage(mix.city, stage, {}, []), 'power')?.done === true &&
    statusOf(evalStage(mix.city, stage, {}, []), 'green')?.done === true, `${mix.city.stats.power.supplyKw} kW, ${mix.city.money} cr. ${mix.failures.join('; ')}`);
}

// ---------- Stage 3 ----------
section('Stage 3 · Thirsty Town');
{
  const stage = getStage('stage03_thirsty_town');
  const base = buildStageCity(stage);
  const sol = placeAll(base, stage, [['road', 5, 7], ['road', 5, 8], ['water_tower', 5, 9]]);
  check('S3 roads (5,7),(5,8) + tower (5,9) placed', sol.failures.length === 0, sol.failures.join('; '));
  let counters: Record<string, number> = {};
  const ran = runDays(sol.city, 36, (c) => { counters = updateSustainCounters(stage.objectives, c, counters); });
  const st = evalStage(ran, stage, counters, []);
  check('S3 riverside tower, 36 days → water done', statusOf(st, 'water')?.done === true,
    `${statusOf(st, 'water')?.detail}; supply ${ran.stats.water.supplyM3} vs demand ${ran.stats.water.demandM3} m³`);
  check('S3 riverside tower, 36 days → town grows to 440', statusOf(st, 'grow')?.done === true, `${statusOf(st, 'grow')?.detail}`);
  // Demand follows occupancy (Q = N·q): an inland tower runs dry as the town fills, so people stop moving in.
  const inland = placeAll(base, stage, [['water_tower', 10, 7]]);
  let minSat = 1;
  const inlandRan = runDays(inland.city, 40, (c) => { minSat = Math.min(minSat, c.stats.water.satisfaction); });
  check('S3 inland tower at (10,7) → runs short and the town cannot reach 440', inland.failures.length === 0 && minSat < 1 && inlandRan.population < 440,
    `lowest supply ${Math.round(minSat * 100)}%, population ${inlandRan.population}`);
  const rec = placeAll(sol.city, stage, [['water_treatment', 13, 4]]);
  const rst = evalStage(rec.city, stage, {}, []);
  check('S3 + treatment at (13,4) → recycled optional done', rec.failures.length === 0 && statusOf(rst, 'recycle')?.done === true,
    `${statusOf(rst, 'recycle')?.detail}; power ${Math.round(rec.city.stats.power.satisfaction * 100)}%`);
  check('S3 full solution keeps ≥ 300 cr. (before income)', rec.city.money >= 300, `money ${rec.city.money}`);
}

// ---------- Stage 4 ----------
section('Stage 4 · Bridge the River');
{
  const stage = getStage('stage04_bridge_river');
  const base = buildStageCity(stage);
  check('S4 before: connected NOT done', statusOf(evalStage(base, stage, {}, []), 'connect')?.done === false);
  const sol = placeAll(base, stage, [['bridge', 7, 4], ['bridge', 8, 4], ['road', 9, 4]]);
  const st = evalStage(sol.city, stage, {}, []);
  check('S4 bridges (7,4),(8,4) + road (9,4) placed', sol.failures.length === 0, sol.failures.join('; '));
  check('S4 → connected done', statusOf(st, 'connect')?.done === true, statusOf(st, 'connect')?.detail);
  check('S4 → population ≥ 120', sol.city.stats.population.population >= 120, `${sol.city.stats.population.population} residents`);
  check('S4 → ≤ 3 player road tiles', statusOf(st, 'lean')?.done === true, statusOf(st, 'lean')?.detail);
  check('S4 → 760 cr. left', sol.city.money === 760, `money ${sol.city.money}`);
}

// ---------- Stage 5 ----------
section('Stage 5 · Rising Waters');
{
  const stage = getStage('stage05_rising_waters');
  const flood = stage.scriptedDisaster;
  const base = buildStageCity(stage);
  if (flood) {
    const bare = strike(base, flood, 'save_money');
    check('S5 no levees: flood 110 destroys ≥ 2 (fails)', bare.report.buildingsDestroyed >= 2, `${bare.report.buildingsDestroyed} destroyed`);
    const sol = placeAll(base, stage, [['levee', 4, 8], ['levee', 7, 8]]);
    check('S5 levees (4,8),(7,8) placed', sol.failures.length === 0, sol.failures.join('; '));
    const pre = evalStage(sol.city, stage, {}, []);
    check('S5 floodProtected ≥ 0.8', statusOf(pre, 'protect')?.done === true, statusOf(pre, 'protect')?.detail);
    const hit = strike(sol.city, flood, 'save_money');
    const post = evalStage(hit.city, stage, {}, [hit.report]);
    check('S5 with levees: ≤ 1 destroyed (passes)', hit.report.buildingsDestroyed <= 1 && statusOf(post, 'survive')?.done === true,
      `${hit.report.buildingsDestroyed} destroyed, ${hit.report.buildingsDamaged} damaged; ${hit.report.damages.find((d) => d.type === 'house')?.explanation ?? ''}`);
    // 3-star variant: parks on flat ground off the floodplain (row 6, > 2 tiles from the river) lower runoff and survive.
    const star = placeAll(sol.city, stage, [['park', 10, 6], ['park', 11, 6]]);
    const starHit = strike(star.city, flood, 'save_money');
    const starSt = evalStage(starHit.city, stage, {}, [starHit.report]);
    check('S5 3-star plan: 2 levees + 2 parks off the floodplain → 600 cr. left, ≤ 1 destroyed, parks + budget optional done',
      star.failures.length === 0 && star.city.money === 600 && starHit.report.buildingsDestroyed <= 1 &&
      statusOf(starSt, 'green')?.done === true && statusOf(starSt, 'thrifty')?.done === true,
      `money ${star.city.money}, ${starHit.report.buildingsDestroyed} destroyed, runoff ${sol.city.stats.environment.runoffCoefficient} → ${star.city.stats.environment.runoffCoefficient} ${star.failures.join('; ')}`);
    const wet = placeAll(sol.city, stage, [['park', 10, 7]]);
    const wetHit = strike(wet.city, flood, 'save_money');
    check('S5 a park on the unprotected floodplain (10,7) is destroyed by the flood',
      wetHit.report.damages.some((d) => d.type === 'park' && d.outcome === 'destroyed'));
  } else {
    check('S5 has a scripted flood', false);
  }
}

// ---------- Stage 6 ----------
section('Stage 6 · Shaking Ground');
{
  const stage = getStage('stage06_shaking_ground');
  const quake = stage.scriptedDisaster;
  const base = buildStageCity(stage);
  const design: Partial<BuildingDesign> = { material: 'concrete', floors: 4, reinforced: true };
  const sol = placeAll(base, stage, [1, 2, 3, 4].map((y) => ['apartment', 4, y, design] as [BuildingTypeId, number, number, Partial<BuildingDesign>]));
  const st = evalStage(sol.city, stage, {}, []);
  check('S6 four reinforced concrete 4-floor apartments placed', sol.failures.length === 0, sol.failures.join('; '));
  check('S6 → apts done', statusOf(st, 'apts')?.done === true, statusOf(st, 'apts')?.detail);
  check('S6 → homes done', statusOf(st, 'homes')?.done === true, statusOf(st, 'homes')?.detail);
  check('S6 → quake70 done', statusOf(st, 'quake70')?.done === true, statusOf(st, 'quake70')?.detail);
  check('S6 → money ≥ 1,500', sol.city.money >= 1500, `money ${sol.city.money}`);
  check('S6 → carbon ≤ 150 t', statusOf(st, 'lowcarbon')?.done === true, statusOf(st, 'lowcarbon')?.detail);
  if (quake) {
    const hit = strike(sol.city, quake, 'save_money');
    check('S6 earthquake 78 at (7,4) → 0 destroyed', hit.report.buildingsDestroyed === 0 && statusOf(evalStage(hit.city, stage, {}, [hit.report]), 'survive')?.done === true,
      `${hit.report.buildingsDestroyed} destroyed, ${hit.report.buildingsDamaged} damaged`);
  } else {
    check('S6 has a scripted earthquake', false);
  }
  const weak = place(base, stage, 'apartment', 11, 5, { material: 'timber', floors: 4 });
  check('S6 timber apartment on sand → quake70 NOT done', weak.r.ok && statusOf(evalStage(weak.city, stage, {}, []), 'quake70')?.done === false,
    statusOf(evalStage(weak.city, stage, {}, []), 'quake70')?.detail);
}

// ---------- Stage 7 ----------
section('Stage 7 · The Balanced City');
{
  const stage = getStage('stage07_balanced_city');
  let city = buildStageCity(stage);
  const used = new Set<string>();
  const failures: string[] = [];
  const put = (type: BuildingTypeId, near: { x: number; y: number }, count: number): void => {
    for (let i = 0; i < count; i++) {
      const spot = roadSpots(city, type, near, used)[0];
      if (!spot) { failures.push(`no spot for ${type}`); return; }
      const res = place(city, stage, type, spot.x, spot.y);
      if (!res.r.ok) { failures.push(`${type}@${spot.x},${spot.y}: ${res.r.message}`); return; }
      used.add(`${spot.x},${spot.y}`);
      city = res.city;
    }
  };
  put('hospital', { x: 8, y: 8 }, 1);
  put('school', { x: 8, y: 8 }, 1);
  put('house', { x: 6, y: 10 }, 20);
  put('water_tower', { x: 13, y: 10 }, 1);
  put('solar_farm', { x: 6, y: 16 }, 2);
  put('shop', { x: 6, y: 5 }, 2);
  put('fire_station', { x: 6, y: 10 }, 1);
  for (const near of [{ x: 4, y: 8 }, { x: 8, y: 12 }, { x: 4, y: 12 }]) {
    const spot = city.grid.tiles
      .filter((t) => !used.has(`${t.x},${t.y}`) && validatePlacement(city, 'park', t.x, t.y, normalizeDesign('park', {})).ok)
      .sort((a, b) => Math.hypot(a.x - near.x, a.y - near.y) - Math.hypot(b.x - near.x, b.y - near.y))[0];
    if (spot) {
      const res = place(city, stage, 'park', spot.x, spot.y);
      if (res.r.ok) { used.add(`${spot.x},${spot.y}`); city = res.city; } else failures.push(`park: ${res.r.message}`);
    } else failures.push('no spot for park');
  }
  check('S7 scripted plan placed (hospital, school, 20 houses, tower, 2 solar, 2 shops, fire station, 3 parks)', failures.length === 0, failures.join('; '));
  console.log(`   after build: money ${city.money}, capacity ${city.stats.population.capacity}, power ${city.stats.power.supplyKw}/${city.stats.power.demandKw} kW, water ${city.stats.water.supplyM3}/${city.stats.water.demandM3} m³`);

  let reached400: number | null = null;
  const watch = (c: CityState): void => { if (reached400 === null && c.population >= 400) reached400 = c.day; };
  const ran = runDays(city, 40, watch);
  const st = evalStage(ran, stage, {}, []);
  const p = ran.stats.population;
  console.log(`   day ${ran.day}: population ${p.population}/${p.capacity}, happiness ${p.happiness}, CPI ${ran.stats.cpi.total} (${ran.stats.cpi.classification}), money ${ran.money}, employment ${Math.round(p.employmentRate * 100)}%, health ${Math.round(p.healthCoverage * 100)}%, safety ${Math.round(p.safetyCoverage * 100)}%, green ${Math.round(p.greenAccess * 100)}%`);
  console.log(`   CPI parts: env ${ran.stats.cpi.environmental} · res ${ran.stats.cpi.resilience} · eco ${ran.stats.cpi.economic} · well ${ran.stats.cpi.wellbeing} · eff ${ran.stats.cpi.efficiency} · prep ${ran.stats.cpi.preparedness}`);
  // The documented plan has exactly 400 capacity, so growth approaches 400 asymptotically (Contract §3.6 population step).
  // The stage has no time limit, so the check runs on to day 60 and prints the day 400 is reached.
  const late = reached400 === null ? runDays(ran, 20, watch) : ran;
  check('S7 documented plan → population reaches 400 (by day 60)', reached400 !== null,
    `day 40: ${ran.stats.population.population}/${ran.stats.population.capacity}; reached 400 on day ${reached400 ?? 'never'} (now ${late.population})`);
  check('S7 after 40 days → happiness ≥ 60', statusOf(st, 'happy')?.done === true, statusOf(st, 'happy')?.detail);
  check('S7 after 40 days → CPI ≥ 65', statusOf(st, 'cpi')?.done === true, statusOf(st, 'cpi')?.detail);
  const quake = stage.scriptedDisaster;
  if (quake) {
    const hit = strike(ran, quake, 'reinforce');
    check('S7 earthquake 60 at (8,8) with reinforce → ≤ 2 destroyed', hit.report.buildingsDestroyed <= 2 &&
      statusOf(evalStage(hit.city, stage, {}, [hit.report]), 'survive')?.done === true,
      `${hit.report.buildingsDestroyed} destroyed, ${hit.report.buildingsDamaged} damaged, CPI ${hit.report.cpiBefore} → ${hit.report.cpiAfter}`);
  } else {
    check('S7 has a scripted earthquake', false);
  }
}

// ---------- Sandbox ----------
section('Stage 8 · Green Commute');
{
  const stage = getStage('stage08_green_commute');
  const base = buildStageCity(stage);
  const st0 = evalStage(base, stage, {}, []);
  check('S8 car-only town fails the mode-share goal', statusOf(st0, 'mode')?.done === false, statusOf(st0, 'mode')?.detail);
  const sol = placeAll(base, stage, [['rail_station', 8, 5], ['bike_dock', 4, 5], ['bike_dock', 12, 7]]);
  check('S8 rail station (8,5) + bike docks (4,5),(12,7) placed', sol.failures.length === 0, sol.failures.join('; '));
  const st = evalStage(sol.city, stage, { 'layer:transit': 1 }, []);
  for (const id of ['mode', 'co2', 'power', 'bikes', 'layer']) {
    check(`S8 → ${id} done`, statusOf(st, id)?.done === true, statusOf(st, id)?.detail);
  }
  const t0 = base.stats.sustainability.transport;
  const t1 = sol.city.stats.sustainability.transport;
  check('S8 transit cuts transport CO₂ by ≥ 40%', t1.co2TonnesPerDay <= t0.co2TonnesPerDay * 0.6,
    `${t0.co2TonnesPerDay} → ${t1.co2TonnesPerDay} t/day; car share ${Math.round(t0.modeShare.car * 100)}% → ${Math.round(t1.modeShare.car * 100)}%`);
  check('S8 mode shares add up to 100%', Math.abs(t1.modeShare.car + t1.modeShare.transit + t1.modeShare.active - 1) < 0.002,
    JSON.stringify(t1.modeShare));
}

section('Stage 9 · The Circular City');
{
  const stage = getStage('stage09_circular_city');
  const base = buildStageCity(stage);
  check('S9 starts with 0% waste diversion', base.stats.sustainability.waste.diversionRate === 0);
  const sol = placeAll(base, stage, [
    ['recycling_center', 4, 5], ['compost_facility', 8, 9], ['constructed_wetland', 10, 4], ['water_treatment', 12, 9],
  ]);
  check('S9 recycling (4,5) + compost (8,9) + wetland (10,4) + treatment (12,9) placed', sol.failures.length === 0, sol.failures.join('; '));
  const st = evalStage(sol.city, stage, {}, []);
  check('S9 → divert done', statusOf(st, 'divert')?.done === true, statusOf(st, 'divert')?.detail);
  check('S9 → water done', statusOf(st, 'water')?.done === true, statusOf(st, 'water')?.detail);
  const w = sol.city.stats.sustainability.waste;
  check('S9 waste mass balance: recycled + composted + landfilled = generated',
    Math.abs(w.recycledT + w.compostedT + w.landfilledT - w.generatedT) < 0.002, JSON.stringify(w));
  check('S9 composting lowers landfill methane', w.methaneCo2eT < base.stats.sustainability.waste.methaneCo2eT,
    `${base.stats.sustainability.waste.methaneCo2eT} → ${w.methaneCo2eT} t CO₂e`);
}

section('Stage 10 · Wave Warning');
{
  const stage = getStage('stage10_tsunami_coast');
  const sd = stage.scriptedDisaster;
  check('S10 has a scripted tsunami', sd?.type === 'tsunami');
  if (sd) {
    const base = buildStageCity(stage);
    const bare = strike(base, sd, 'save_money');
    check('S10 no seawall: tsunami destroys ≥ 2 (fails)', bare.report.buildingsDestroyed >= 2, `${bare.report.buildingsDestroyed} destroyed`);
    const sol = placeAll(base, stage, [['seawall', 11, 11], ['seawall', 14, 11], ['emergency_shelter', 5, 4]]);
    check('S10 seawalls (11,11),(14,11) + shelter (5,4) placed', sol.failures.length === 0, sol.failures.join('; '));
    const st = evalStage(sol.city, stage, {}, []);
    check('S10 → protect done', statusOf(st, 'protect')?.done === true, statusOf(st, 'protect')?.detail);
    const hit = strike(sol.city, sd, 'save_money');
    const st2 = evalStage(hit.city, stage, {}, [hit.report]);
    check('S10 with seawalls: ≤ 1 destroyed (passes)', statusOf(st2, 'survive')?.done === true,
      `${hit.report.buildingsDestroyed} destroyed; ${hit.report.damages.find((d) => d.outcome !== 'unharmed')?.explanation ?? ''}`);
    check('S10 thrifty optional (≥ 500 cr.) done', statusOf(st, 'thrifty')?.done === true, `money ${sol.city.money}`);
  }
}

section('Science & systems');
{
  // Hydropower P = ρ g Q H η.
  const p0 = hydroKw(0);
  check('Hydro: 1000·9.81·1.5·8·0.8 ≈ 94 kW', Math.abs(p0 - 94.2) < 0.2, `${p0} kW`);
  check('Hydro: +1 level adds 4 m head (+47 kW)', Math.abs(hydroKw(1) - p0 - 47.1) < 0.3, `${hydroKw(1)} kW`);
  // Happiness now rewards schools.
  const common = { population: 100, capacity: 100, jobs: 55, healthCoverage: 1, safetyCoverage: 1, powerSat: 1, waterSat: 1, greenAccess: 1, airQuality: 90, effectsDelta: 0 };
  const noSchool = computeHappiness({ ...common, educationCoverage: 0 }).happiness;
  const school = computeHappiness({ ...common, educationCoverage: 1 }).happiness;
  check('Happiness: full school coverage adds 13 points', Math.abs(school - noSchool - 13) < 0.11, `${noSchool} → ${school}`);
  const jam = computeHappiness({ ...common, educationCoverage: 1, congestion: 1.5 }).happiness;
  check('Happiness: congestion 1.5 costs 5 points', Math.abs(school - jam - 5) < 0.11, `${school} → ${jam}`);
  // Construction time.
  const aptPlain = buildDaysFor('apartment', normalizeDesign('apartment', {}));
  const aptBig = buildDaysFor('apartment', normalizeDesign('apartment', { floors: 6, reinforced: true, material: 'concrete' }));
  check('Construction: hospital takes 5 days; taller, reinforced blocks take longer',
    buildDaysFor('hospital', normalizeDesign('hospital', {})) === 5 && aptBig > aptPlain && buildDaysFor('road', normalizeDesign('road', {})) === 0,
    `apartment ${aptPlain} → ${aptBig} days`);
  // Power-up tiers.
  const st7 = getStage('stage01_outbreak');
  const c7 = buildStageCity(st7);
  const anyB = Object.values(c7.buildings).find((b) => !BUILDINGS[b.type].isRoadLike && b.type !== 'town_hall');
  if (anyB) {
    const up = deepClone(c7);
    const target = up.buildings[anyB.uid];
    if (target) target.tier = 3;
    const r = recomputeCity(up);
    const before = c7.stats.runtime[anyB.uid]?.quakeResistance ?? 0;
    const after = r.stats.runtime[anyB.uid]?.quakeResistance ?? 0;
    check('Tier 3 adds +12 resistance (capped at 120)', after === Math.min(120, before + 12), `${before} → ${after}; next upgrade ${upgradeCostFor(anyB)} cr.`);
  }
  // Battery state of charge carries across days and charges from surplus.
  {
    const scnB = SCENARIOS.meadowbrook;
    const gb = generateScenarioGrid(scnB);
    let cb = createCityState({
      id: 'bat', name: 'bat', grid: gb.grid, preplaced: gb.preplaced, money: 90000, unlimitedMoney: false,
      environment: scnB.environment, modifiers: scnB.modifiers, availableBuildings: ['solar_farm', 'battery_storage', 'house', 'road'],
      availableMaterials: ['timber', 'concrete'], markers: [],
    });
    const used = new Set<string>();
    const centre = { x: Math.floor(cb.grid.width / 2), y: Math.floor(cb.grid.height / 2) };
    for (const type of ['solar_farm', 'solar_farm', 'battery_storage'] as BuildingTypeId[]) {
      const spot = roadSpots(cb, type, centre, used)[0];
      if (!spot) continue;
      used.add(`${spot.x},${spot.y}`);
      cb = place(cb, null, type, spot.x, spot.y).city;
    }
    const d1 = runDays(cb, 1);
    const d4 = runDays(d1, 3);
    const p4 = d4.stats.power;
    check('Battery: charges from surplus, carries over days and never exceeds capacity',
      p4.batteryKwh > 0 && p4.batteryStoredKwh > d1.stats.power.batteryStoredKwh - 1e-6 && p4.batteryStoredKwh <= p4.batteryKwh,
      `${d1.stats.power.batteryStoredKwh} → ${p4.batteryStoredKwh} / ${p4.batteryKwh} kWh (surplus ${p4.surplusKw} kW)`);
  }
  // Land expansion.
  const scn = SCENARIOS.meadowbrook;
  const g = generateScenarioGrid(scn);
  const landCity = createCityState({
    id: 'land', name: 'land', grid: applyLandExpansion(g.grid), preplaced: g.preplaced, money: 50000, unlimitedMoney: false,
    environment: scn.environment, modifiers: scn.modifiers, availableBuildings: ['house', 'road'], availableMaterials: ['timber'], markers: [],
  });
  const edge = validatePlacement(landCity, 'house', 1, 1, normalizeDesign('house', {}));
  check('Land: building outside owned land is rejected (not_owned)', edge.reason === 'not_owned', edge.message);
  const far = buyParcel(landCity, 0, 0);
  check('Land: a parcel not touching our land cannot be bought', 'error' in far);
  const cx = Math.floor(landCity.grid.width / 2);
  const nearX = cx + 8;
  const info = parcelInfo(landCity, Math.floor(nearX / 4), Math.floor(cx / 4));
  const bought = buyParcel(landCity, nearX, cx);
  check('Land: an adjacent parcel can be bought and becomes owned', info.status === 'buyable' && 'city' in bought &&
    bought.city.grid.tiles[cx * bought.city.grid.width + nearX]?.owned === true,
    'city' in bought ? `paid ${bought.cost} cr.` : bought.error);
  // New hazards.
  const s6 = getStage('stage06_shaking_ground');
  const c6 = buildStageCity(s6);
  const storm = strike(c6, { type: 'storm', intensity: 80, epicenter: { x: 7, y: 4 } }, 'save_money');
  check('Storm: produces a finite report with wind explanations', Number.isFinite(storm.report.financialLoss) &&
    storm.report.damages.some((d) => d.explanation.includes('wind resistance')), storm.report.damages[0]?.explanation);
  const hills = SCENARIOS.highlands;
  const hg = generateScenarioGrid(hills);
  const hc = createCityState({
    id: 'h', name: 'h', grid: hg.grid, preplaced: hg.preplaced, money: 50000, unlimitedMoney: false,
    environment: hills.environment, modifiers: hills.modifiers, availableBuildings: [], availableMaterials: [], markers: [],
  });
  const slide = strike(hc, { type: 'landslide', intensity: 80, epicenter: { x: 12, y: 12 } }, 'save_money');
  check('Landslide: report is finite', Number.isFinite(slide.report.damagePct), `${slide.report.buildingsDamaged} damaged`);
  // Non-structural hazards follow their own physics (blackout ↔ power shortfall).
  const blackout = strike(c6, { type: 'blackout', intensity: 60, epicenter: { x: 7, y: 4 } }, 'save_money');
  const protectedBlackout = strike(c6, { type: 'blackout', intensity: 60, epicenter: { x: 7, y: 4 } }, 'protect_services');
  check('Blackout: protecting services reduces affected residents', protectedBlackout.report.affectedResidents <= blackout.report.affectedResidents,
    `${blackout.report.affectedResidents} → ${protectedBlackout.report.affectedResidents}`);
  // Repair cost guard: unharmed buildings add nothing.
  const quakeFar = strike(c6, { type: 'earthquake', intensity: 5, epicenter: { x: 0, y: 0 } }, 'save_money');
  check('Disaster: a harmless event costs 0 repair days', quakeFar.report.estimatedRecoveryDays === 0, `${quakeFar.report.estimatedRecoveryDays} days`);
  // SDG scorecard.
  const sdgs = c6.stats.sustainability.sdgs;
  check('SDG scorecard: 9 goals, each 0–100', sdgs.length === 9 && sdgs.every((x) => x.score >= 0 && x.score <= 100),
    sdgs.map((x) => `${x.id}:${x.score}`).join(' '));
}

section('Sandbox');
function scenarioCity(scn: ScenarioDef): CityState {
  const { grid, preplaced } = generateScenarioGrid(scn);
  return createCityState({
    id: makeId('c'), name: scn.name, grid, preplaced, money: scn.startingMoney, unlimitedMoney: false,
    environment: scn.environment, modifiers: scn.modifiers, availableBuildings: ALL_BUILDABLE,
    availableMaterials: ['timber', 'bamboo', 'concrete', 'steel', 'aluminum', 'recycled_composite'], markers: [],
  });
}
for (const scn of Object.values(SCENARIOS)) {
  const a = generateScenarioGrid(scn);
  const b = generateScenarioGrid(scn);
  const key = (g: typeof a): string => g.grid.tiles.map((t) => `${t.terrain[0]}${t.elevation}`).join('');
  check(`${scn.id}: generation is deterministic`, key(a) === key(b));
  check(`${scn.id}: has a town hall`, a.preplaced.some((p) => p.type === 'town_hall'));
  const counts = a.grid.tiles.reduce<Record<string, number>>((m, t) => ({ ...m, [t.terrain]: (m[t.terrain] ?? 0) + 1 }), {});
  console.log(`   ${scn.id} terrain mix: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  const end = runDays(scenarioCity(scn), 120);
  const bad = hasBadNumber(end.stats) ?? hasBadNumber({ money: end.money, population: end.population, storage: end.waterStorage, history: end.history });
  check(`${scn.id}: 120-day survival run has no NaN/Infinity`, bad === null, bad ?? `day ${end.day}, money ${end.money}`);
}

// ---------- Summary ----------
const total = passed + failed;
console.log(`\n${failed === 0 ? '✅' : '❌'} ${passed}/${total} checks passed${failed > 0 ? ` — ${failed} failed` : ''} (stages: ${STAGE_ORDER.map((id: StageId) => STAGES[id].number).join(', ')})`);
if (failed > 0) process.exit(1);
