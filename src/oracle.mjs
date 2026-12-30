// Independent UAV BVLOS corridor clearance specification oracle.
// Shares zero code with src/checker.mjs.
// Apache-2.0.
import assert from 'node:assert/strict';

export function oracleVerdict(spec) {
  if (
    spec.flightPlanId === null ||
    spec.plannedAltitudeFt === null ||
    spec.notamAgeMin === null ||
    spec.c2LatencyMs === null ||
    spec.cloudCeilingFt === null
  ) {
    return 'ABSTAIN_INCOMPLETE_FLIGHT_PLAN';
  }
  if (spec.plannedAltitudeFt <= 0 || spec.plannedAltitudeFt > 400) {
    return 'ABSTAIN_AMBIGUOUS_ALTITUDE_ENVELOPE';
  }
  if (spec.notamAgeMin > 30) {
    return 'ABSTAIN_STALE_NOTAM_FEED';
  }
  if (spec.activeTfrConflict || !spec.geofenceInsideCorridor) {
    return 'DENY_GEOFENCE_OR_TFR_CONFLICT';
  }
  if (spec.c2LatencyMs > 250) {
    return 'DENY_C2_LATENCY_EXCEEDED';
  }
  if (!spec.redundantC2Ready) {
    return 'DENY_SINGLE_C2_LINK_UNREDUNDANT';
  }
  if (
    spec.cloudCeilingFt < 700 ||
    spec.windSpeedKt > 25 ||
    spec.visibilitySm < 3 ||
    (spec.cloudCeilingFt < 1000 && !spec.instrumentWaiverApproved)
  ) {
    return 'HOLD_WEATHER_CEILING_BELOW_MIN';
  }
  if (spec.cloudCeilingFt < 1000) {
    return 'CLEAR_WITH_WEATHER_WAIVER';
  }
  return 'CLEAR_BVLOS_CORRIDOR';
}

export function runExhaustiveOracle(assembledPolicy, evaluateFn) {
  let checked = 0;
  let mismatches = 0;
  const verdictsSeen = new Set();

  const alts = [0, 250, 450];
  const notamAges = [15, 30, 31];
  const airspaceOpts = [
    { geo: true, tfr: false },
    { geo: false, tfr: false },
    { geo: true, tfr: true },
  ];
  const c2Lats = [180, 251, null];
  const redC2Opts = [false, true];
  const ceilings = [650, 850, 1200];
  const waiverOpts = [false, true];
  const wxOpts = [
    { wind: 15, vis: 5 },
    { wind: 26, vis: 5 },
    { wind: 15, vis: 2 },
  ];

  // 3 * 3 * 3 * 3 * 2 * 3 * 2 * 3 = 2,916 states
  for (const alt of alts) {
    for (const age of notamAges) {
      for (const air of airspaceOpts) {
        for (const c2 of c2Lats) {
          for (const red of redC2Opts) {
            for (const ceil of ceilings) {
              for (const waiver of waiverOpts) {
                for (const wx of wxOpts) {
                  const tc = {
                    caseId: `drone-o-${checked}`,
                    flightPlanId: 'BVLOS-CORR-07',
                    plannedAltitudeFt: alt,
                    notamAgeMin: age,
                    geofenceInsideCorridor: air.geo,
                    activeTfrConflict: air.tfr,
                    c2LatencyMs: c2,
                    redundantC2Ready: red,
                    cloudCeilingFt: ceil,
                    windSpeedKt: wx.wind,
                    visibilitySm: wx.vis,
                    instrumentWaiverApproved: waiver,
                  };
                  const expected = oracleVerdict(tc);
                  const actual = evaluateFn(assembledPolicy, tc).verdict;
                  verdictsSeen.add(actual);
                  if (actual !== expected) mismatches += 1;
                  checked += 1;
                }
              }
            }
          }
        }
      }
    }
  }

  assert.equal(mismatches, 0, `Oracle found ${mismatches} mismatch(es) across ${checked} states`);
  assert.equal(verdictsSeen.size, 9, `Expected all 9 runtime verdicts exercised, got ${verdictsSeen.size}`);
  return { statesChecked: checked, mismatches, distinctVerdicts: verdictsSeen.size };
}
