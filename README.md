# knolo-pack-drone-bvlos-corridor-clearance

Synthetic Unmanned Aircraft System (UAS) Beyond Visual Line of Sight (BVLOS) flight corridor clearance, geofence/TFR containment, NOTAM freshness (`<= 30` min), C2-link latency (`<= 250` ms) and redundancy, and weather ceiling hold (`>= 1000` ft or `700..999` ft with approved instrument waiver) Knowledge Image pack with separated receipt integrity verification and an independent 2,916-state specification oracle.

> **Receipt vs. Claim Boundary:** A receipt is an integrity check; it does not prove an external claim is true.

## Pinned Knowledge Image & Tool Versions

- **License:** Apache-2.0 (`LICENSE`; exported with `knolo-box export --license Apache-2.0`, `findings: []`, `overrides: []`, `scopes: ["files"]`, never `--allow-private`)
- **Knowledge Image:** `proof/drone-bvlos-corridor-clearance.knolo` (`8777` bytes, `5` rule chunks, byte-identical deterministic rebuild verified)
- **Pinned `byteSha256`:** `41252800331cae28e2f669f4dd44fe089f47b43798c8117a76adc6982b7ed45c`
- **Pinned `stateRoot`:** `sha256-6999a82bfe2a089817020f7fb0b22dc3d218fff0afdde8c884d1897144edc9a3`
- **Independent Specification Oracle:** `2916` synthetic states cross-checked (`0` mismatches, `9` distinct runtime verdicts)
- **Pinned Packages:** `@knolo/cli@6.2.14`, `@knolo/box@0.1.4`, `@knolo/core@6.2.8`, `@knolo/mcp@0.2.7`

## Architecture (Separated Layers)

1. **Layer 1 (`src/knolo-harness.mjs`):** Builds and exports the Apache-2.0 Knowledge Image via `@knolo/box@0.1.4`, executes two separate offline `@knolo/mcp@0.2.7` stdio searches (`full-policy` with `limit: 8` citing all 5 rule chunks and `partial-policy` with `limit: 2` citing 2 rule chunks -- each with its own distinct `qr_` receipt), and verifies/cites redacted bundles via `@knolo/cli@6.2.14`.
2. **Layer 2 (`src/checker.mjs` + `src/safe-input.mjs`):** Pure deterministic offline checker with fail-closed validation (rejects revoked Proxies, Real-Node-20 stripped `DOMException`, `WeakRef`, `FinalizationRegistry`, `URL`, `URLSearchParams`, rejected `Promise`, `-0`, `NaN`, `Infinity`, and `__proto__` with zero `Object.prototype` writes).
3. **Independent Oracle (`src/oracle.mjs`):** Zero shared code with `src/checker.mjs`; exhaustively cross-checks `2916` discrete states with `0` mismatches.

## Quickstart (Offline, Zero Network Calls)

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run demo
npm test
npm run verify
```

To rebuild `proof/drone-bvlos-corridor-clearance.knolo` and proof artifacts from scratch:

```sh
npm run build
npm run verify
```

## Recorded `knolo receipt verify` and `knolo receipt cite` Output (`@knolo/cli@6.2.14`)

### Full-Policy Search Receipt (`proof/full-policy.receipt.json`)

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/full-policy.receipt.json --pack proof/drone-bvlos-corridor-clearance.knolo
```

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

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/full-policy.receipt.json --pack proof/drone-bvlos-corridor-clearance.knolo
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

### Separate Partial-Policy Search Receipt (`proof/partial-policy.receipt.json`)

Valid integrity receipt (`limit: 2`), demonstrating receipt-vs-claim separation (`ABSTAIN_INCOMPLETE_POLICY` in Layer 2):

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

## Synthetic Case Evaluation Summary (Layer 2 Offline Checker)

| Case ID | Expected Verdict | Actual Verdict | Layer 1 Receipt OK | Findings |
| --- | --- | --- | --- | ---: |
| `clear-nominal-bvlos-corridor` | `CLEAR_BVLOS_CORRIDOR` | `CLEAR_BVLOS_CORRIDOR` | `True` | 0 |
| `clear-with-instrument-weather-waiver` | `CLEAR_WITH_WEATHER_WAIVER` | `CLEAR_WITH_WEATHER_WAIVER` | `True` | 0 |
| `deny-c2-link-latency-exceeded` | `DENY_C2_LATENCY_EXCEEDED` | `DENY_C2_LATENCY_EXCEEDED` | `True` | 1 |
| `deny-geofence-tfr-conflict` | `DENY_GEOFENCE_OR_TFR_CONFLICT` | `DENY_GEOFENCE_OR_TFR_CONFLICT` | `True` | 1 |
| `hold-weather-ceiling-below-min` | `HOLD_WEATHER_CEILING_BELOW_MIN` | `HOLD_WEATHER_CEILING_BELOW_MIN` | `True` | 1 |
| `negative-incomplete-null-c2-latency` | `ABSTAIN_INCOMPLETE_FLIGHT_PLAN` | `ABSTAIN_INCOMPLETE_FLIGHT_PLAN` | `True` | 1 |
| `negative-stale-notam-feed` | `ABSTAIN_STALE_NOTAM_FEED` | `ABSTAIN_STALE_NOTAM_FEED` | `True` | 1 |

## License, Entrant & AI Disclosure

- **License:** Apache License 2.0 (see [`LICENSE`](LICENSE)).
- **Entrant & Disclosure:** Human entrant `@newgodev` confirms authorship and full rights to contribute all original work in this repository under Apache-2.0 and stands behind this submission. AI coding and verification assistance was used during development and testing; all Knowledge Image builds, receipt verifications, citations, tamper checks, oracle sweeps, and offline checker runs were executed and verified directly.
- **Boundary Statement:** A receipt is an integrity check; it does not prove an external claim is true.
