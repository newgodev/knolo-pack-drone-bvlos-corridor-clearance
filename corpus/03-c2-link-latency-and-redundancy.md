# Command-and-Control Link Latency and Redundancy Policy

POLICY_PACK: knolo-pack-drone-bvlos-corridor-clearance
POLICY_VERSION: 2026.1
RULE_ID: c2-link-latency-redundancy
KEYWORDS: drone bvlos corridor clearance policy rule telemetry latency

**C2 Link Safety Envelope**

- `MAX_C2_LATENCY_MS = 250`
- `REQUIRE_REDUNDANT_C2_LINK = true`

1. If `c2LatencyMs > 250`, fail closed with `DENY_C2_LATENCY_EXCEEDED`.
2. BVLOS operations require a verified redundant C2 link (`redundantC2Ready === true`); otherwise fail closed with `DENY_SINGLE_C2_LINK_UNREDUNDANT`.
