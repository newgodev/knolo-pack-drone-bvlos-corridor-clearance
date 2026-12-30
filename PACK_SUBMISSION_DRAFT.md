## Lane 3 Showcase Pack Submission: `knolo-pack-drone-bvlos-corridor-clearance` (Apache-2.0, Part of #294)

- **Repository:** https://github.com/newgodev/knolo-pack-drone-bvlos-corridor-clearance
- **License:** Apache-2.0 (`LICENSE` included; `knolo-box export --license Apache-2.0`, `findings: []`, `overrides: []`, `scopes: ["files"]`, never `--allow-private`)
- **Pinned Knowledge Image:** `proof/drone-bvlos-corridor-clearance.knolo` (`8777` bytes, `5` chunks, byte-identical deterministic rebuild verified)
- **Pinned `byteSha256`:** `41252800331cae28e2f669f4dd44fe089f47b43798c8117a76adc6982b7ed45c`
- **Pinned `stateRoot`:** `sha256-6999a82bfe2a089817020f7fb0b22dc3d218fff0afdde8c884d1897144edc9a3`
- **Independent Specification Oracle:** `2916` synthetic states cross-checked (`0` mismatches, `9` distinct runtime verdicts)
- **Pinned Packages:** `@knolo/cli@6.2.14`, `@knolo/box@0.1.4`, `@knolo/core@6.2.8`, `@knolo/mcp@0.2.7`
- **CI Workflow:** `.github/workflows/ci.yml` (Node 20 & Node 22 matrix running `npm ci --ignore-scripts --no-audit --no-fund`, `npm run demo`, `npm test`, and `npm run verify`)

### What This Pack Demonstrates

Synthetic Unmanned Aircraft System (UAS) Beyond Visual Line of Sight (BVLOS) flight corridor clearance, geofence/TFR containment, NOTAM freshness (`<= 30` min), C2-link latency (`<= 250` ms) and redundancy, and weather ceiling hold (`>= 1000` ft or `700..999` ft with approved instrument waiver) Knowledge Image pack with separated receipt integrity verification and an independent 2,916-state specification oracle.

- Separates Layer 1 (`knolo receipt verify` / `cite` + pinned `.knolo` SHA-256 & `stateRoot`) from Layer 2 (offline UAV BVLOS corridor clearance, geofence/NOTAM, C2-latency, and weather-ceiling checker).
- Includes a completely independent specification oracle (`src/oracle.mjs`, zero shared code with `src/checker.mjs`) cross-checking **2916 synthetic states** with **0 mismatches**.
- Issues two distinct search receipts (`full-policy`: `qr_3998127b26fd4d55bdb1721c` citing all 5 rule chunks; `partial-policy`: `qr_15586b4582994175b7d0ec5e` citing 2 rule chunks -> `ABSTAIN_INCOMPLETE_POLICY`), proves stale/incomplete fail-closed negative cases, proves 1-byte tampered pack and tampered receipt/pin fail closed, and passes Node 22, Real-Node-20 `DOMException` simulation, and `Object.freeze(Object.prototype)`.

> **Receipt vs. Claim Boundary:** A receipt is an integrity check; it does not prove an external claim is true.

### Local `knolo receipt verify` & `knolo receipt cite` Output (`@knolo/cli@6.2.14`)

**Full-Policy Receipt (`proof/full-policy.receipt.json`):**

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_3998127b26fd4d55bdb1721c",
  "byteSha256": "41252800331cae28e2f669f4dd44fe089f47b43798c8117a76adc6982b7ed45c",
  "stateRoot": "sha256-6999a82bfe2a089817020f7fb0b22dc3d218fff0afdde8c884d1897144edc9a3",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-5ba9b0e3a3b5794ad369a7e75b2947f933a27e77c7038ba134f8b23d9c443221",
  "pack": {
    "byteSha256": "41252800331cae28e2f669f4dd44fe089f47b43798c8117a76adc6982b7ed45c",
    "stateRoot": "sha256-6999a82bfe2a089817020f7fb0b22dc3d218fff0afdde8c884d1897144edc9a3"
  }
}
```

**Separate Partial-Policy Receipt (`proof/partial-policy.receipt.json`, `limit: 2` -> `ABSTAIN_INCOMPLETE_POLICY`):**

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_15586b4582994175b7d0ec5e",
  "byteSha256": "41252800331cae28e2f669f4dd44fe089f47b43798c8117a76adc6982b7ed45c",
  "stateRoot": "sha256-6999a82bfe2a089817020f7fb0b22dc3d218fff0afdde8c884d1897144edc9a3",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

### Synthetic Case Evaluation Summary

| Case ID | Expected Verdict | Actual Verdict | Layer 1 Receipt OK | Findings |
| --- | --- | --- | --- | ---: |
| `clear-nominal-bvlos-corridor` | `CLEAR_BVLOS_CORRIDOR` | `CLEAR_BVLOS_CORRIDOR` | `True` | 0 |
| `clear-with-instrument-weather-waiver` | `CLEAR_WITH_WEATHER_WAIVER` | `CLEAR_WITH_WEATHER_WAIVER` | `True` | 0 |
| `deny-c2-link-latency-exceeded` | `DENY_C2_LATENCY_EXCEEDED` | `DENY_C2_LATENCY_EXCEEDED` | `True` | 1 |
| `deny-geofence-tfr-conflict` | `DENY_GEOFENCE_OR_TFR_CONFLICT` | `DENY_GEOFENCE_OR_TFR_CONFLICT` | `True` | 1 |
| `hold-weather-ceiling-below-min` | `HOLD_WEATHER_CEILING_BELOW_MIN` | `HOLD_WEATHER_CEILING_BELOW_MIN` | `True` | 1 |
| `negative-incomplete-null-c2-latency` | `ABSTAIN_INCOMPLETE_FLIGHT_PLAN` | `ABSTAIN_INCOMPLETE_FLIGHT_PLAN` | `True` | 1 |
| `negative-stale-notam-feed` | `ABSTAIN_STALE_NOTAM_FEED` | `ABSTAIN_STALE_NOTAM_FEED` | `True` | 1 |

### Entrant, License & AI Disclosure

- Human entrant `@newgodev` confirms full Apache-2.0 contribution rights and stands behind this submission.
- Disclosed AI coding and verification assistance was used alongside direct local and offline verification.
- A receipt is an integrity check; it does not prove an external claim is true.
