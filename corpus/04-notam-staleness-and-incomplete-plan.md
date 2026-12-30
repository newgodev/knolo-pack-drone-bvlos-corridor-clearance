# NOTAM Feed Freshness and Incomplete Flight-Plan Policy

POLICY_PACK: knolo-pack-drone-bvlos-corridor-clearance
POLICY_VERSION: 2026.1
RULE_ID: notam-staleness-incomplete-plan
KEYWORDS: drone bvlos corridor clearance policy rule stale incomplete

**Data Freshness and Envelope Integrity**

- `MAX_NOTAM_AGE_MIN = 30`
- `MAX_CORRIDOR_ALTITUDE_FT = 400`

1. If any of `flightPlanId`, `notamAgeMin`, `c2LatencyMs`, `cloudCeilingFt`, or `plannedAltitudeFt` is `null`, fail closed with `ABSTAIN_INCOMPLETE_FLIGHT_PLAN`.
2. If `plannedAltitudeFt <= 0` or `plannedAltitudeFt > 400`, fail closed with `ABSTAIN_AMBIGUOUS_ALTITUDE_ENVELOPE`.
3. If `notamAgeMin > 30`, fail closed with `ABSTAIN_STALE_NOTAM_FEED`.
