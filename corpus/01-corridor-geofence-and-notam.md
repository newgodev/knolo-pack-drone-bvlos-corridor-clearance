# BVLOS Corridor Geofence Containment and TFR Conflict Policy

POLICY_PACK: knolo-pack-drone-bvlos-corridor-clearance
POLICY_VERSION: 2026.1
RULE_ID: corridor-geofence-notam
KEYWORDS: drone bvlos corridor clearance policy rule geofence weather notam

**Airspace Geofence and TFR Protection**

- `REQUIRE_GEOFENCE_CONTAINMENT = true`
- `REQUIRE_NO_ACTIVE_TFR = true`

1. The planned BVLOS route MUST remain fully inside its assigned geofence (`geofenceInsideCorridor === true`).
2. Any active Temporary Flight Restriction conflict (`activeTfrConflict === true`) or geofence breach MUST fail closed with `DENY_GEOFENCE_OR_TFR_CONFLICT`.
