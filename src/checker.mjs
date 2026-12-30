// Layer 2: Deterministic offline UAV BVLOS flight corridor clearance,
// geofence/NOTAM expiry, C2-link latency, and weather ceiling hold checker.
// Apache-2.0.
import { RECEIPT_DISCLAIMER } from './rules.mjs';
import {
  isPlainObjectSafe,
  safeBoolean,
  safeGet,
  safeNonEmptyString,
  safeNonNegInt,
} from './safe-input.mjs';

function failInput(reason) {
  return {
    ok: false,
    verdict: 'INVALID_INPUT_REJECTED',
    findings: [reason],
    disclaimer: RECEIPT_DISCLAIMER,
  };
}

function readNullableString(obj, key) {
  const f = safeGet(obj, key);
  if (!f.ok) return { ok: false, isNull: false, value: null };
  if (f.value === null) return { ok: true, isNull: true, value: null };
  const s = safeNonEmptyString(f.value);
  if (!s.ok) return { ok: false, isNull: false, value: null };
  return { ok: true, isNull: false, value: s.value };
}

function readNullableNonNegInt(obj, key) {
  const f = safeGet(obj, key);
  if (!f.ok) return { ok: false, isNull: false, value: null };
  if (f.value === null) return { ok: true, isNull: true, value: null };
  const n = safeNonNegInt(f.value);
  if (!n.ok) return { ok: false, isNull: false, value: null };
  return { ok: true, isNull: false, value: n.value };
}

export function evaluateDroneCase(assembledPolicy, rawCase) {
  if (!isPlainObjectSafe(assembledPolicy)) return failInput('invalid-policy-object');
  const completeField = safeGet(assembledPolicy, 'complete');
  if (!completeField.ok || typeof completeField.value !== 'boolean') {
    return failInput('invalid-policy-complete-flag');
  }
  if (!completeField.value) {
    return {
      ok: true,
      verdict: 'ABSTAIN_INCOMPLETE_POLICY',
      findings: ['incomplete-cited-policy-chunks'],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }
  const paramsField = safeGet(assembledPolicy, 'params');
  if (!paramsField.ok || !isPlainObjectSafe(paramsField.value)) {
    return failInput('invalid-policy-params');
  }
  const params = paramsField.value;
  const maxNotamAge = params.MAX_NOTAM_AGE_MIN ?? 30;
  const maxAltFt = params.MAX_CORRIDOR_ALTITUDE_FT ?? 400;
  const maxC2Ms = params.MAX_C2_LATENCY_MS ?? 250;
  const minCeilingFt = params.MIN_CLOUD_CEILING_FT ?? 1000;
  const waiverMinCeilingFt = params.ENHANCED_CEILING_WAIVER_MIN_FT ?? 700;
  const maxWindKt = params.MAX_SURFACE_WIND_KT ?? 25;
  const minVisSm = params.MIN_VISIBILITY_SM ?? 3;

  if (!isPlainObjectSafe(rawCase)) return failInput('case-not-plain-object');

  const caseIdF = safeGet(rawCase, 'caseId');
  const caseId = safeNonEmptyString(caseIdF.value);
  if (!caseIdF.ok || !caseId.ok) return failInput('invalid-caseId');

  const planId = readNullableString(rawCase, 'flightPlanId');
  if (!planId.ok) return failInput('invalid-flightPlanId');

  const alt = readNullableNonNegInt(rawCase, 'plannedAltitudeFt');
  if (!alt.ok) return failInput('invalid-plannedAltitudeFt');

  const notamAge = readNullableNonNegInt(rawCase, 'notamAgeMin');
  if (!notamAge.ok) return failInput('invalid-notamAgeMin');

  const geofenceF = safeGet(rawCase, 'geofenceInsideCorridor');
  const geofence = safeBoolean(geofenceF.value);
  if (!geofenceF.ok || !geofence.ok) return failInput('invalid-geofenceInsideCorridor');

  const tfrF = safeGet(rawCase, 'activeTfrConflict');
  const tfr = safeBoolean(tfrF.value);
  if (!tfrF.ok || !tfr.ok) return failInput('invalid-activeTfrConflict');

  const c2Lat = readNullableNonNegInt(rawCase, 'c2LatencyMs');
  if (!c2Lat.ok) return failInput('invalid-c2LatencyMs');

  const redC2F = safeGet(rawCase, 'redundantC2Ready');
  const redC2 = safeBoolean(redC2F.value);
  if (!redC2F.ok || !redC2.ok) return failInput('invalid-redundantC2Ready');

  const ceiling = readNullableNonNegInt(rawCase, 'cloudCeilingFt');
  if (!ceiling.ok) return failInput('invalid-cloudCeilingFt');

  const windF = safeGet(rawCase, 'windSpeedKt');
  const wind = safeNonNegInt(windF.value);
  if (!windF.ok || !wind.ok) return failInput('invalid-windSpeedKt');

  const visF = safeGet(rawCase, 'visibilitySm');
  const vis = safeNonNegInt(visF.value);
  if (!visF.ok || !vis.ok) return failInput('invalid-visibilitySm');

  const waiverF = safeGet(rawCase, 'instrumentWaiverApproved');
  const waiver = safeBoolean(waiverF.value);
  if (!waiverF.ok || !waiver.ok) return failInput('invalid-instrumentWaiverApproved');

  if (planId.isNull || alt.isNull || notamAge.isNull || c2Lat.isNull || ceiling.isNull) {
    return {
      ok: true,
      verdict: 'ABSTAIN_INCOMPLETE_FLIGHT_PLAN',
      findings: ['incomplete-bvlos-flight-plan'],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (alt.value <= 0 || alt.value > maxAltFt) {
    return {
      ok: true,
      verdict: 'ABSTAIN_AMBIGUOUS_ALTITUDE_ENVELOPE',
      findings: [`altitude-out-of-envelope:${alt.value}ft`],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (notamAge.value > maxNotamAge) {
    return {
      ok: true,
      verdict: 'ABSTAIN_STALE_NOTAM_FEED',
      findings: [`stale-notam-feed:${notamAge.value}min`],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (tfr.value || !geofence.value) {
    return {
      ok: true,
      verdict: 'DENY_GEOFENCE_OR_TFR_CONFLICT',
      findings: [`airspace-violation:geofence=${geofence.value}:tfr=${tfr.value}`],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (c2Lat.value > maxC2Ms) {
    return {
      ok: true,
      verdict: 'DENY_C2_LATENCY_EXCEEDED',
      findings: [`c2-latency-exceeded:${c2Lat.value}ms`],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (!redC2.value) {
    return {
      ok: true,
      verdict: 'DENY_SINGLE_C2_LINK_UNREDUNDANT',
      findings: ['c2-link-lacks-redundancy'],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (
    ceiling.value < waiverMinCeilingFt ||
    wind.value > maxWindKt ||
    vis.value < minVisSm ||
    (ceiling.value < minCeilingFt && !waiver.value)
  ) {
    return {
      ok: true,
      verdict: 'HOLD_WEATHER_CEILING_BELOW_MIN',
      findings: [`weather-below-minimum:ceiling=${ceiling.value}ft:wind=${wind.value}kt:vis=${vis.value}sm`],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  if (ceiling.value < minCeilingFt) {
    return {
      ok: true,
      verdict: 'CLEAR_WITH_WEATHER_WAIVER',
      findings: [],
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }

  return {
    ok: true,
    verdict: 'CLEAR_BVLOS_CORRIDOR',
    findings: [],
    disclaimer: RECEIPT_DISCLAIMER,
  };
}

export function combineIntegrityAndDecision(integrityLayer, decisionLayer) {
  if (!integrityLayer || integrityLayer.ok !== true) {
    return {
      finalVerdict: 'INTEGRITY_REJECTED',
      integrityOk: false,
      decisionVerdict: decisionLayer?.verdict ?? null,
      disclaimer: RECEIPT_DISCLAIMER,
    };
  }
  return {
    finalVerdict: decisionLayer.verdict,
    integrityOk: true,
    decisionVerdict: decisionLayer.verdict,
    disclaimer: RECEIPT_DISCLAIMER,
  };
}
