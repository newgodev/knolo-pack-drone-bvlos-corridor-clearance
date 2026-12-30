# Precedence Order and Receipt Verification Boundary

POLICY_PACK: knolo-pack-drone-bvlos-corridor-clearance
POLICY_VERSION: 2026.1
RULE_ID: precedence-receipt-boundary
KEYWORDS: drone bvlos corridor clearance policy rule precedence receipt

**Deterministic Decision Precedence**

1. `ABSTAIN_INCOMPLETE_POLICY` (receipt cited fewer than all 5 rule chunks)
2. `ABSTAIN_INCOMPLETE_FLIGHT_PLAN`
3. `ABSTAIN_AMBIGUOUS_ALTITUDE_ENVELOPE`
4. `ABSTAIN_STALE_NOTAM_FEED`
5. `DENY_GEOFENCE_OR_TFR_CONFLICT`
6. `DENY_C2_LATENCY_EXCEEDED`
7. `DENY_SINGLE_C2_LINK_UNREDUNDANT`
8. `HOLD_WEATHER_CEILING_BELOW_MIN`
9. `CLEAR_WITH_WEATHER_WAIVER`
10. `CLEAR_BVLOS_CORRIDOR`

**Receipt vs. Claim Boundary**

A receipt is an integrity check; it does not prove an external claim is true.
