# Weather Ceiling, Wind Speed, and Visibility Limits Policy

POLICY_PACK: knolo-pack-drone-bvlos-corridor-clearance
POLICY_VERSION: 2026.1
RULE_ID: weather-ceiling-wind-limits
KEYWORDS: drone bvlos corridor clearance policy rule geofence weather ceiling

**Meteorological Minimums**

- `MIN_CLOUD_CEILING_FT = 1000`
- `ENHANCED_CEILING_WAIVER_MIN_FT = 700`
- `MAX_SURFACE_WIND_KT = 25`
- `MIN_VISIBILITY_SM = 3`

1. Standard BVLOS clearance requires `cloudCeilingFt >= 1000`, `windSpeedKt <= 25`, and `visibilitySm >= 3`.
2. Ceilings in `[700, 999]` ft AGL require `instrumentWaiverApproved === true` alongside nominal wind and visibility, yielding `CLEAR_WITH_WEATHER_WAIVER`.
3. Any ceiling below `700` ft, ceiling below `1000` ft without waiver, wind above `25` kt, or visibility below `3` sm MUST fail closed with `HOLD_WEATHER_CEILING_BELOW_MIN`.
