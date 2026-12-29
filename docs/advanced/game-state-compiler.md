---
title: Game-State Compiler & Pre-Ship Verification
sidebar_label: Pre-Ship Verification & Tools
description: Pre-ship economy verification, exact-replayed numeric bounds, single-source command availability, speculative preview, static resource budgets, LiveOps content diff, and offline provenance.
---

# Game-State Compiler Capabilities

> Verification, isolation, static-budget, whole-workload, economy, content-diff, and provenance features implemented in `ConjureDB.Compiler`, `ConjureDB.Tools`, `ConjureDB.Schema.Lsp`, and the ConjureDB runtime (Waves 0–3).
> For core schema syntax see [Schema Language](/docs/schema/schema-language). For base CLI generation and LSP features see [Schema Tooling](/docs/schema/schema-tooling).

This guide documents only capabilities that are implemented and verified in the current compiler and tooling pipeline, including their exact fail-closed boundaries and pending slices. Deferred capabilities (such as deterministic parallelism and cross-view shared-arrangement emission) are noted explicitly where they affect available options.

---

## Overview & Quick-Reference Matrix

| Capability | DSL / C# API Surface | CLI Command / Flags | Key Guarantee | Current Scope / Boundary |
|---|---|---|---|---|
| **Content Facts & Dense Specialization** (Spec 01) | `@@session_fact(...)` on `readonly table`; `ContentFactManifestV1` (`CFM1`), `DenseAdmissionOptions`, `ContentFactContractViolationException` | `generate` / `verify`: `--enable-content-fact-specialization`, `--max-content-fact-variants`, `--dense-max-slots`, `--dense-max-bytes`, `--dense-min-density` | Mandatory facts fail closed on revision load even when dense specialization is disabled; wire manifest carries target-independent math only | Dense maps cover 1D `int` and 2D `(int, int)` non-nullable keys; `NonNull` has no `CFM1` wire bit yet; `ForeignKeyComplete`, `FunctionalDependency`, and `MaxGroupMultiplicity` fail closed |
| **Command Availability Checks** (Spec 02) | `availability Cmd(...) [using [assume] { ... }]`; `CommandAvailability<TError>` (`Available`, `Refused`, `WouldFault`, `Unknown`) | Compile-time verification during `generate` / `verify` (`UMCA001`, `UMCA006`, `UMCA009`) | Read-only 4-state check with zero mutations; `.IsAvailable` refused at compile time if `Unknown` is reachable | Stops before the first write (`PostWriteGuard`, `PostWriteCallee`); multi-step/commit constraints return `Unknown(WriteConstraintUnchecked)`; refused on views/reactive/Delta (`UMCA009`) |
| **Isolated Command Preview** (Spec 03) | `DbContext.Preview<TCommand, TOutcome>(...)`, `OperationRegistry.Preview<TCommand, TOutcome>(...)`, `CommandPreviewOptions`, `CommandPreviewResult<TOutcome>` | Runtime API (no standalone CLI) | Rollback-only isolated transaction with deterministic clock/seed, net diff/event capture, and commit-boundary validation | Local commands only (`CommandModeNotLocal`); fails closed on dense identity issuance, open transactions, and unseeded `ctx.random` |
| **Backward Safe-Domain Bound Inference** (Spec 04) | LSP hover on table fields, command/function parameters, and `let` bindings; `SCH5033` verified-witness warning | `ConjureDB.Compiler infer-bounds <project\|file.conjure> [--framework] [--configuration] [--target] [--format json\|text] [--fail-on-witness] [--export-mandatory-contracts]` | Exact 128-bit backward/forward interval analysis with exact-replay witness verification | `SCH5033` is `Warning` (not `Error`); `--export-mandatory-contracts` defaults to `false`; unsupported expression/call shapes report `Unknown` |
| **Clock Semantics, Deadlines & Fast-Forward** (Spec 05) | `(clock: <policy>)` header option on queries, views, materialized views, and commands; `ClockFastForwardDriver`, `FastForwardOptions`, `RollbackPolicy`, `PublicationFlags.NextChangeHint` | `ConjureDB.Compiler explain-deadlines <project\|file.conjure> [--framework] [--configuration] [--format text\|json]` | Jumps strictly between observable deadlines; fails closed on unknown deadlines or disallowed rollbacks (`SCH5034`) | `StopOnUnknownDeadline` halts fail-closed; legacy portable delta circuits without `UmqpSectionKind.DeadlineSummary (0x0A)` fail closed on `GetNextDeadline` |
| **Whole-Workload Optimization & Auto-Indexing** (Spec 06) | `auto_index: false`, `@@index(..., pinned: true)`, `hot_path: { ... }`, `materialize: auto\|always\|never`; `WorkloadManifest` (`version: 1`) | `generate` / `verify`: `--whole-workload-mode`, `--workload-manifest`, `--design-report`, `--index-startup-budget`, `--write-amp-limit`, `--max-shared-arrangements` | Exact rational/fixed-point cost model with deterministic `WholeWorkloadDesignReport` JSON and hard pin/write-amp enforcement (`UMCG123`, `UMCG124`, `UM3005`) | `WholeWorkloadMode.Joint`, non-default `--max-shared-arrangements`, `materialize: auto\|never` on reactive views, and `materialize: auto\|always` on plain queries fail closed pending S4 |
| **Economy Modeling & Bounded Verification** (Spec 08) | Top-level `economy resource\|faucet\|sink\|invariant\|goal` blocks | `ConjureDB.Tools verify-economy` and `ConjureDB.Tools replay-economy` | Bounded state-space exploration and witness replay over real compiled commands; `economy` blocks are stripped from client packs | `replay-economy` rejects universal `ProgressionDeadlock` and `UnreachableStateOrRecipe` witnesses (use `verify-economy`); unevaluable predicates cap verdicts at `BoundReached` |
| **Content Diff & Release Compatibility Gates** (Spec 09) | `content-diff-policy.json`, `conjure.intent-corpus.v1`; diagnostics `DP9101`–`DP9110` | `ConjureDB.Tools content-diff --baseline ... --candidate ... [options]` | Zero-copy D6 diff, reverse dependency impact, strict compatibility classification, and role-based redaction (`client\|designer\|operator\|auditor`) | Dual-session `--corpus` replay requires a compiled `IDualSessionReplayHost` (not linked into standalone `ConjureDB.Tools`); unsupported IR/Plan nodes fail closed (`DP9110`) |
| **Static Resource Budgets & Hard Table Capacity** (Spec 10) | `budget: { heap, mode, stack_bytes, max_rows, max_work }` on queries, reactive queries, commands, and materialized views; `max_capacity: N` on local/standalone/client tables | `generate` / `verify`: `--resource-budget-mode off\|advisory\|strict`, `--resource-budget-report <path>` | Proves heap, stack, row, probe, cascade, and loop-depth bounds statically (`UM4201`–`UM4205`); enforces hard row caps at commit (`TableCapacityExceededException`) | `UM4205` (stackalloc in loop) always fails closed; `max_capacity` is refused on content tables, `partition: root`, and server-distributed non-device keyed tables (`SCH2224`) |
| **Provenance Sidecars & Redacted Explanations** (Spec 11) | `*.provenance.bin` (format v2); canonical JSON `provenance.explain.1` | `ConjureDB.Compiler emit-provenance-sidecar` and `ConjureDB.Tools explain-provenance` | Cryptographically bound site map with audience-scoped redaction (`public\|designer\|owner\|support`); `--client-filtered` strips `@@server_only` tables/columns/commands | `PortableBytecode`-only backend in standalone / single-partition scope; resolves exact 1-based `(Line, Column, Length)` spans recursively across nested `if`/`else`/`switch`/`foreach` blocks |

---

## 1. Content Facts & Dense Specialization (Spec 01)

### Problem Solved

Readonly configuration tables are often small, contiguous, and immutable for the lifetime of a content revision, yet general-purpose queries still pay hash-table lookup costs and cannot enforce designer data contracts before a revision activates. Content facts verify mathematical properties (`unique`, `dense`, `range`, `non_null`) at revision load time and optionally drive guarded AOT dense-slot specialization.

### Schema Syntax: `@@session_fact(...)`

`@@session_fact` is admitted only on persistent `readonly table` declarations. Any invalid shape, unknown/duplicate field, wrong field type, or duplicate `(kind, fields)` contract fails closed with `SCH2226`:

```conjure
readonly table SessionFactConfig(plural: SessionFactConfigs, persistence: none, type_id: 9880) {
    Id: int @id
    CatalogId: int
    UniqueCode: int
    Weight: int
    Tag: string?
    Score: int?
    @@index(name: "ByCatalogId", fields: [CatalogId], kind: lookup)
    @@session_fact(kind: dense, fields: [CatalogId], enforcement: mandatory)
    @@session_fact(kind: unique, fields: [UniqueCode], enforcement: mandatory)
    @@session_fact(kind: range, fields: [Weight], enforcement: mandatory, min: 0, max: 100)
    @@session_fact(kind: non_null, fields: [Tag, Score], enforcement: mandatory)
}
```

Option contract:

| Option | Allowed Values | Notes |
|---|---|---|
| `kind` | `unique`, `dense`, `non_null`, `range` | Required |
| `fields` | `[Field1, ...]` | Required, non-empty, no arrays or duplicates. `unique`/`dense` require 1 or 2 non-nullable `int` fields; `range` requires 1 non-nullable integral field; `non_null` requires ≥ 1 nullable field |
| `enforcement` | `mandatory`, `advisory` | Required. `mandatory` refuses activation with `ContentFactContractViolationException` even when `--enable-content-fact-specialization` is off; `advisory` degrades deterministically to the baseline fallback variant |
| `min`, `max` | 64-bit signed integer literal | Valid only when `kind: range`; at least one of `min` or `max` is required, and `min <= max` |

### Compiler CLI Flags (`generate` / `verify`)

```bash
dotnet run --project ConjureDB.Compiler -- generate ./Game.Data.csproj \
    --enable-content-fact-specialization \
    --max-content-fact-variants 4 \
    --dense-max-slots 4096 \
    --dense-max-bytes 262144 \
    --dense-min-density 1/4
```

| Flag | Default | Validation |
|---|---|---|
| `--enable-content-fact-specialization` | `false` | Opt-in AOT readonly content-fact specialization |
| `--max-content-fact-variants <int>` | `PlanVariantSet.DefaultMaxVariants` | Must be within `1..PlanVariantSet.HardMaxVariants` |
| `--dense-max-slots <int>` | `4096` | Small absolute slot floor; must be `> 0` |
| `--dense-max-bytes <long>` | `262144` (256 KiB) | Byte cap per dense slot map including bitmap; must be `> 0` |
| `--dense-min-density <value>` | `1/4` (multiplier `4`) | Integer arithmetic only: rational `num/den` (`1 <= num <= den`, `den % num == 0`) or integer percent `1..100` / `1%..100%` (`100 % percent == 0`). Decimals and signs are rejected |

### Runtime & Wire Contracts

- **`FactAuthority`**: `Observed = 1` < `Conditional = 2` < `Proved = 3`.
- **`ContentFactRefusalReason`**: `None`, `DuplicateKey`, `SparseRatio`, `MemoryBudget`, `RangeOverflow`, `NullKey`, `EmptyTable`.
- **`ContentFactManifestV1` (`CFM1`, version `1`)**: Deterministic little-endian binary wire format (8-byte header + 40 bytes per table entry, strictly ascending by `TableTypeId`). Carries strictly target-independent mathematical facts (`FactMask`, `NullKeyMask`, `ContentDigest64`, `RowCount`, `DistinctCount`, `Bounds`, `HasUniqueKey`, `MandatoryStatus`). Target-local variant selection and dense admission receipts (`VariantSelectionReceipt`) are intentionally excluded from the wire format.
- **`ContentFactContractViolationException`**: Exposes `TableName`, `FactKind`, `TableTypeId`, `RevisionId`, `ReasonCode` (`content.fact.*`), and `FirstOffendingRowId`.

### Boundaries & Fail-Closed Refusals

- Dense slot maps support 1D `int` and 2D `(int, int)` non-nullable keys (`UniqueKey`, `CompositeDenseRect`).
- `@@session_fact` `range` and `non_null` contracts verify inline at frozen storage load.
- `ContentFactMask` in `CFM1` v1 carries bits 0–5 (`UniqueKey`, `IntegerRange`, `CompositeDenseRect`, `ForeignKeyComplete`, `FunctionalDependency`, `MaxGroupMultiplicity`); there is no `NonNull` bit on the wire yet, and `ForeignKeyComplete`, `FunctionalDependency`, and `MaxGroupMultiplicity` fail closed.

---

## 2. Command Availability Checks (Spec 02)

### Problem Solved

Game UIs frequently duplicate command validation logic ("is this upgrade button affordable?") in C#, causing drift from the authoritative command rules. Inline `availability` expressions reuse the command's own prefix guards directly inside compiled batch queries with zero mutations.

### DSL Syntax

```conjure
table PetRow(plural: Pets, persistence: none, type_id: 9701) {
    Id: int @id
    Level: int
}

table WalletRow(plural: Wallets, persistence: none, type_id: 9703) {
    Id: int @id
    Gold: int
}

command UpgradePet(petId: int, cost: int) -> int {
    require PetRow pet (pet.Id == @petId) else MissingPet
    require WalletRow wallet (wallet.Id == 1) else MissingWallet
    require wallet.Gold >= @cost else InsufficientGold
    update wallet { Gold -= @cost }
    let nextLevel = pet.Level + 1
    update pet { Level = nextLevel }
    return nextLevel
}

type PetCheckRow {
    PetId: int
    Affordable: bool
    Status: int
    Error: int
}

query CheckPetUpgrade(petId: int, gold: int) -> PetCheckRow[] {
    from PetRow pet
    | filter pet.Id == @petId
    | derive avail = availability UpgradePet(pet.Id, 100)
        using assume { WalletRow(Id == 1) { Gold = @gold } }
    | select {
        PetId = pet.Id,
        Affordable = avail.IsAvailable,
        Status = avail.Status as int,
        Error = avail.Error as int
    }
}
```

Schemas that do not use `availability` emit zero `AvailabilityChecker` files or types.

### Runtime Type: `CommandAvailability<TError>` (`ConjureDB.Operations`)

An allocation-free, Unity Mono / IL2CPP / Burst-safe `readonly record struct` constrained to `where TError : unmanaged, Enum`:

- **`CommandAvailabilityStatus`** (0 is reserved as invalid):
  - `Available = 1` — guaranteed no business refusal and no checked single-row write fault on current values (`StatementOrdinal == 0`).
  - `Refused = 2` — exact first reachable typed refusal `ErrorCode` under 2VL and §3.6 short-circuit order.
  - `WouldFault = 3` — deterministic fault (`CommandAvailabilityFaultKind`: `ArithmeticOverflow`, `DivideByZero`, `RangeViolation`, `PrimaryKeyConflict`, `ForeignKeyViolation`).
  - `Unknown = 4` — genuine static-analysis stop boundary (`CommandAvailabilityUnknownReason`: `PostWriteGuard`, `PostWriteCallee`, `UnmodeledExternalEffect`, `StatefulRandom`, `WriteConstraintUnchecked`, `UnsupportedStatement`).
- Properties: `Status`, `ErrorCode`, `FaultKind`, `UnknownReason`, `StatementOrdinal` (1-based on refusal/fault/unknown), `IsAvailable`, `IsRefused`, `WouldFault`, `IsUnknown`.

### Compile-Time Diagnostics

- **`UMCA001`**: Accessing `.IsAvailable` on an `availability` result whose command can return `Unknown` is refused at compile time so `Unknown` is never silently collapsed to `false`.
- **`UMCA006`**: Unmatched or ambiguous table predicate inside a `using [assume] { ... }` substitution clause.
- **`UMCA009`**: `availability` is refused inside views, reactive queries, and incremental/Delta pipelines.

### Boundaries & Fail-Closed Refusals

- Prefix extraction stops before the first mutating statement: any guard, query, or mutating/failing callee after a write yields `Unknown(PostWriteGuard)` or `Unknown(PostWriteCallee)`.
- Multi-step or commit-boundary write constraints (`@@unique`, `max_capacity`, `max_per_key`, non-SSA chains, decimal/sub-32-bit checked arithmetic, composite PKs) yield `Unknown(WriteConstraintUnchecked)`.

---

## 3. Isolated Command Preview (Spec 03)

### Problem Solved

When UIs or tools need the exact projected effect of a *local* command (outcome, emitted events, net created/updated/deleted rows, and commit-boundary constraints such as `max_capacity`), `Preview` runs the real compiled command handler inside an isolated rollback-only transaction and rolls back unconditionally.

### Public C# API (`ConjureDB.Operations`)

Both `DbContext` (via `DbContextPreviewExtensions`) and `OperationRegistry` expose:

```csharp
using ConjureDB.Operations;

var options = new CommandPreviewOptions(
    Now: fixedUtcNow,
    RandomSeed: explicitSeed,
    DiffMode: CommandPreviewDiffMode.Summary,
    CaptureEvents: true,
    IncludeDiscardedDiagnostics: false);

using CommandPreviewResult<MyOutcome> result = context.Preview<MyCommand, MyOutcome>(command, in options);
if (result.Status == CommandPreviewStatus.Accepted)
{
    foreach (var table in result.Diff.Tables.Span)
    {
        // table.TableId, table.Creates, table.Updates, table.Deletes, table.Total
    }
}
```

Key types:

- **`CommandPreviewOptions`**: `Now` (`DateTimeOffset?`), `RandomSeed` (`CommandRandomSeed?`), `DiffMode` (`None = 0`, `Summary = 1`, `FullRows = 2`), `CaptureEvents` (default `true`), `IncludeDiscardedDiagnostics` (default `false`).
- **`CommandPreviewStatus`**: `None = 0`, `Accepted = 1`, `Refused = 2`, `Unsupported = 3`.
- **`CommandPreviewRefusalReason`**: `None`, `ContextNotReady`, `ContextHasOpenTransaction`, `IdentityReconstructionActive`, `DenseIdentityIssuanceUnsupported`, `ExternalEffectWithoutModel`, `MissingRandomSeed`, `ClockScopeConflict`, `CommandModeNotLocal`, `NestedOrConcurrentExecution`, `CommitPreconditionFailed`.
- **`CommandPreviewResult<TOutcome>`** (`readonly struct : IDisposable`): Zero-allocation when `DiffMode == None` and no events are captured; otherwise rents per-registry pooled buffers guarded by a monotonic generation token (double-`Dispose` is safe even on copied structs; reading `Diff`/`Events` after disposal throws `ObjectDisposedException`).
- **`IPreviewRowDiffVisitor`**: Struct-constrained visitor (`void OnRow<TRow>(ushort tableId, RowChangeKind kind, in TRow before, in TRow after)`) invoked via `result.Diff.VisitRows(ref visitor)` with zero boxing.
- Preview honors `ICommandInterceptor`, suppresses the command store and delivery, and runs `DbContext.ValidateCommitBoundaryConstraints()` (mapping `TableCapacityExceededException` to `Refused` with `CommitPreconditionFailed`).

### Boundaries & Fail-Closed Refusals

- Requires `CommandExecutionMode.Local`; online/server commands return `Unsupported(CommandModeNotLocal)`.
- Refuses inside an already-open transaction (`ContextHasOpenTransaction`), during nested/concurrent execution (`NestedOrConcurrentExecution`), during canonical identity reconstruction/replay (`IdentityReconstructionActive`), or when `options.Now` conflicts with an active deterministic clock scope (`ClockScopeConflict`).
- Denies dense identity issuance (`DenseIdentityIssuanceUnsupported`) and refuses commands reading `ctx.random` without an explicit `RandomSeed` (`MissingRandomSeed`).

---

## 4. Backward Safe-Domain Bound Inference (Spec 04)

### Problem Solved

Checked integer arithmetic inside commands and pure functions can overflow on valid-looking inputs at runtime. `infer-bounds` runs exact 128-bit backward and forward interval analysis over `.conjure` schemas to compute sufficient safe input domains and verify real overflow/hazard witnesses by exact replay.

### CLI Usage

`infer-bounds` is strictly read-only (zero disk writes):

```bash
dotnet run --project ConjureDB.Compiler -- infer-bounds ./Game.Data.csproj \
    --format json \
    --fail-on-witness
```

Standalone schema files are also accepted:

```bash
dotnet run --project ConjureDB.Compiler -- infer-bounds ./schema/game.conjure \
    --target UpgradePet \
    --format text
```

| Flag | Default | Description |
|---|---|---|
| `<project>` | *(required)* | Target `.csproj` project or standalone `.conjure` file |
| `--framework <TFM>` | project-derived | Target framework for multi-target projects |
| `--configuration <name>` | `Release` | MSBuild configuration |
| `--target <name>` | all | Optional symbol/command name filter |
| `--format <json\|text>` | `json` | Deterministic canonical JSON or human-readable text |
| `--fail-on-witness` | `false` | Return exit code `2` if any verified `RealViolationWitness` is reported |
| `--export-mandatory-contracts` | `false` | Opt-in lowering of `Mandatory` `ContentConstraintContract` entries |

### Exit Codes

| Code | Meaning |
|---|---|
| `0` | Analysis succeeded (including when witnesses exist without `--fail-on-witness`) |
| `1` | CLI usage error, missing file, or project/schema compile error |
| `2` | Verified `RealViolationWitness` reported while `--fail-on-witness` is set |

### Canonical JSON Output Summary

Top-level object keys emitted by `SafeDomainInferenceReport.ToCanonicalJson()`:

- `schemaVersion`, `projectPath`, `schemaFingerprint`, `constContentFingerprint`
- `results` — canonically sorted array of per-symbol results (`SufficientSafeBound`, `RealViolationWitness`, or `Unknown`, with optional verified `boundaryWitness` and intermediate traces; integers serialized as decimal strings)
- `contentContracts` — canonically sorted `ContentConstraintContract` array
- `loweredContracts` — `[]` when `--export-mandatory-contracts` is off; populated with lowered mandatory contracts when enabled, where each item contains `requirement` (`tableId`, `factKind`, `keyColumns`, `authority`, `enforcement`) and optional `manifestEntry`

### LSP Integration

`ConjureDB.Schema.Lsp` surfaces `SafeDomainInferenceReport` facts directly in editors:

- **Hover**: Displays checked safe bounds `[lower, upper]`, assumptions, verified witness traces (with intermediate overflowing expression and carrier type), or `unknown` reason on table fields, command/pure-function parameters, and `let` bindings.
- **Diagnostics**: Publishes verified `RealViolationWitness` findings (`VerifiedByExactReplay == true`) as **`SCH5033`** (`Warning`). Unverified warnings and `Unknown` outcomes are never published as diagnostics.

### Boundaries & Fail-Closed Refusals

- `SCH5033` remains severity `Warning` pending corpus cleanup.
- `--export-mandatory-contracts` defaults to `false`.
- Expression, carrier, or call shapes outside the exact replay model report `Unknown` rather than guessing bounds.

---

## 5. Clock Semantics, Deadlines & Fast-Forward (Spec 05)

### Problem Solved

Timers, idle/offline progression, and cooldowns traditionally require polling ticks or risk silent clock-rollback bugs. ConjureDB provides compile-time `(clock: <policy>)` policy assertions, static deadline analysis (`explain-deadlines`), event-driven fast-forward (`ClockFastForwardDriver`), and portable deadline hints (`NextChangeHint`).

### DSL Syntax: `(clock: <policy>)`

Allowed policies on views, materialized views, queries, and commands (unknown policies, retired `@clock(...)` decorators, or duplicate `clock:` options fail at parse time with `SCH1038`/`SCH1036`; contradictions against the analyzed plan fail closed with **`SCH5034`**):

- `monotonic_hwm` — command-only rollback policy (clamp time at the high-water mark; refused on queries and views)
- `refuse_rollback` — command-only rollback policy (refuse backward clock movement; refused on queries and views)
- `bounded` — requires a provable deadline bound
- `periodic` — periodic stepped deadline
- `static` — must be clock-independent (no clock source dependency)

```conjure fragment
query ActiveBuffs() -> BuffRow[] (clock: bounded) {
    from BuffRow b
    | filter b.ExpiresAt > ctx.now
}
```

### CLI Usage: `explain-deadlines`

Read-only command (zero disk writes):

```bash
dotnet run --project ConjureDB.Compiler -- explain-deadlines ./Game.Data.csproj \
    --format json
```

| Flag | Default | Description |
|---|---|---|
| `<project>` | *(required)* | Target `.csproj` project or standalone `.conjure` file |
| `--framework <TFM>` | project-derived | Target framework for multi-target projects |
| `--configuration <name>` | `Release` | MSBuild configuration |
| `--format <text\|json>` | `text` | Deterministic text or canonical JSON output |

Exit codes: `0` success, `1` CLI error, compile error, or `(clock: <policy>)` contradiction (`SCH5034`).

### Canonical JSON Output Summary

```json
{
  "schemaVersion": 1,
  "target": "/path/to/Game.Data.csproj",
  "schemaFingerprint": "sha256:...",
  "deadlines": [
    {
      "unitName": "ActiveBuffs",
      "unitKind": "Query",
      "deadlineKind": "At",
      "precision": "Exact",
      "expressionKind": "Threshold",
      "unknownReason": "None",
      "invalidationTables": ["BuffRow"]
    }
  ]
}
```

- `unitKind`: `Query`, `ReactiveQuery`, or `MaterializedView`
- `deadlineKind`: `None`, `At`, or `Unknown`
- `precision`: `Exact`, `Conservative`, or `null` (when `deadlineKind != "At"`)
- `expressionKind`: `None`, `Threshold`, `SteppedDivision`, `Min`, `Unknown`
- `unknownReason`: `None`, `OpaqueExternCall`, `DynamicOrNonPositivePeriod`, `NonLinearClockExpression`, `PotentialOverflowFault`, `ExternalSideEffectSource`, `UnsupportedOperator`

### Runtime & Portable Support

- **`ClockFastForwardDriver.Run<THandler>`** (`ConjureDB.Incremental.Core.Time`): Advances `ClockRelation` strictly between queued deadlines (`DeadlineQueue`) and optional dynamic `IClockDeadlineSource` boundaries without per-tick polling.
- **`FastForwardOptions`**: `MaxEvents` (guards same-timestamp livelock), `RollbackPolicy` (`Refuse` or `ClampToHwm`), `StopOnUnknownDeadline` (default `true`).
- **`FastForwardStatus`**: `ReachedTarget`, `StoppedAtUnknownDeadline`, `BudgetExceeded`, `ClockRollbackRefused`.
- **`UmqpSectionKind.DeadlineSummary` (`0x0A`)** & **`PortableDeltaCircuit.GetNextDeadline`**: Portable bytecode circuits carry pre-analyzed deadline summaries.
- **`PublicationFlags.NextChangeHint`**: Distributed publications carry deterministic `nextChangeAtServerMs` hints only.

### Boundaries & Fail-Closed Refusals

- With `StopOnUnknownDeadline: true`, `ClockFastForwardDriver` halts cleanly at the last proven timestamp; with `false`, it throws `NotSupportedException`.
- Legacy portable delta circuits missing `UmqpSectionKind.DeadlineSummary (0x0A)` fail closed on `GetNextDeadline`.

---

## 6. Whole-Workload Optimization & Auto-Indexing (Spec 06)

### Problem Solved

Adding secondary indexes blindly helps reads while silently exploding write amplification on hot commands. Whole-workload optimization scores candidate indexes using exact rational/fixed-point arithmetic (`ExactRational` / `FixedPointCost`), honors user pins and opt-outs, enforces hot-command write-amplification ceilings, and emits a deterministic design report.

### DSL Directives

- **Opt out of automatic indexing on a table**:

```conjure fragment
table TelemetryLog(persistence: none, auto_index: false) {
    Id: int @id
    Kind: int
}
```

- **Pin a required index** (cannot be dropped by the solver; violating hard budgets triggers `UMCG124`):

```conjure fragment=table-body
@@index(fields: [OwnerId], name: "Item_ByOwner", kind: lookup, pinned: true)
```

- **Declare hot-command write-amplification limits** (inside the command metadata option group `(...)` immediately before the body; ratios parsed as exact decimals, never `double.TryParse`; at least one limit required):

```conjure fragment
command MoveUnit(unitId: int, x: int, y: int)
    (hot_path: { max_write_amp: 2.5, max_added_write_cost: 4.0, max_index_mutations: 3 }) {
    from UnitRow u
    | filter u.Id == @unitId
    | update u { X = @x, Y = @y }
}
```

- **Declare query/view materialization intent**: `materialize: auto | always | never` inside the option group of a `query`, `reactive query`, or `materialized view`.

### Workload Manifest JSON (`version: 1`)

Strict fail-closed JSON (case-sensitive keys, no comments, no trailing commas, no unknown/duplicate keys; ratios parsed via `decimal` → `ExactRational`):

```json
{
  "version": 1,
  "schemaFingerprint": "sha256:...",
  "defaultReadWeight": 1.0,
  "defaultWriteWeight": 1.0,
  "hotCommands": [
    {
      "commandId": "MoveUnit",
      "maxWriteAmpRatio": 2.5,
      "maxAddedWriteCost": 4.0,
      "maxIndexMutations": 3
    }
  ]
}
```

### Compiler CLI Flags (`generate` / `verify`)

| Flag | Default | Description |
|---|---|---|
| `--whole-workload-mode <off\|indexes\|joint>` | `indexes` | Whole-workload optimization mode (`joint` currently fails closed — see boundaries) |
| `--index-startup-budget <long>` | none | Non-negative deterministic startup/build work budget enforced by `WholeWorkloadJointSolver` |
| `--write-amp-limit <decimal>` | none | Global hot-command write-amplification ratio (`>= 1.0`, parsed strictly as decimal) |
| `--max-shared-arrangements <int>` | `256` | Non-negative cap; non-default values fail closed pending S4 |
| `--workload-manifest <path>` | none | Path to strict `version: 1` workload manifest JSON |
| `--design-report <path>` | none | Writes deterministic JSON `WholeWorkloadDesignReport` (`schemaVersion: 1`, UTF-8 no BOM, LF, zero timestamps/hostnames) |

### Diagnostics & Design Report Summary

- **`UM3005`**: Deterministic optimizer work budget exhausted (`WholeWorkloadWorkBudget`); fails closed with no best-so-far plan.
- **`UMCG123` / `UMCG124`**: Hot-command write-amplification ceiling violations and hard-constraint violations on pinned indexes.
- `WholeWorkloadDesignReport` keys: `schemaVersion` (`1`), optional `schemaFingerprint`, `designFingerprint`, `policy`, `mode`, `workUsed`, `workBound`, `cacheHits`, `storage` (`residentBytes`, `budgetBytes`, `usedBytes`, `limit`, `reasonCode`, `binding`, optional `shareRational`), optional `startup` (`estimatedWork`, `budgetWork`, `binding`), `candidates`, `hotCommands`, `skippedAggregations`, and optional `pinViolations`.

### Boundaries & Fail-Closed Refusals

- `WholeWorkloadMode.Joint` and non-default `--max-shared-arrangements` throw `NotSupportedException` until S4 cross-view shared-arrangement circuit emission lands.
- `materialize: auto | never` on reactive queries/materialized views and `materialize: auto | always` on plain queries fail closed at bind time until S4 `V_auto` on-demand emission lands.
- In `WorkloadManifest` (`version: 1`), three parsed fields are currently refused fail-closed with `WorkloadManifestException`: `defaultReadWeight != 1.0` / `defaultWriteWeight != 1.0`, non-empty `views`, and non-null `pgoReference`.

---

## 7. Economy Modeling & Bounded Verification (Spec 08)

### Problem Solved

Game economies break through subtle multi-step arbitrage loops, double-grant replays, negative balances, integer cap overflows, or progression deadlocks. Top-level `economy` blocks let designers state resources, faucets, sinks, invariants, and goals alongside the schema, and `ConjureDB.Tools verify-economy` explores reachable states by replaying the *real compiled commands*.

### DSL Syntax: Top-Level `economy` Blocks

`economy` is contextual: it remains a valid identifier everywhere else. All five block kinds (`resource`, `faucet`, `sink`, `invariant`, `goal`) are stripped from client packs and excluded from `SchemaChecksum` / `DistributionManifest`:

```conjure fragment
economy resource Gold on WalletRow(Id == 1).Gold {
    non_negative: true
    hard_cap: 999999999999L
    ev_weight: 2
}

economy resource Gems on WalletRow(Id == 1) {
    balance: Gems
    debt: Debt
    non_negative: Gems >= 0L && Debt >= 0L
    hard_cap: 99999999L
}

economy faucet DailyAlchemy {
    grants: [Gold]
    period: 24h
    max_uses_per_period: 4
    requires_cost_escalation: true
}

economy sink EnhanceGear {
    consumes: [Gold]
    tracks_invested: [ForgeGearRow.InvestedGold, ForgeGearRow.InvestedOre]
}

economy invariant EnhanceConservation {
    scope: command(EnhanceGear)
    assert: delta(Gold) <= 0L
}

economy goal ReachLevel10 {
    predicate: exists(ForgeGearRow g where g.Id == 1 && g.Level >= 10)
}
```

### CLI: `ConjureDB.Tools verify-economy`

```bash
dotnet run --project ConjureDB.Tools -- verify-economy \
    --project ./Game.Data.csproj \
    --max-steps 8 \
    --max-states 8192 \
    --mode pareto \
    --seed 1337 \
    --initial-state ./economy-init.json \
    --witness-out ./economy-witness.json \
    --format json
```

| Flag | Default | Description |
|---|---|---|
| `--schema <path>` (repeatable) | — | Standalone `.conjure` file or directory (mutually exclusive with `--project`) |
| `--project <path.csproj>` | — | Target `.csproj` project |
| `--max-steps <int>` | `6` | Maximum search depth (positive integer) |
| `--max-states <int>` | `4096` | Maximum states explored (positive integer) |
| `--mode <pareto\|ev>` | `pareto` | Dominance pruning mode (`StrictPareto` or `WeightedEv`) |
| `--seed <long>` | `1337` | Deterministic RNG seed |
| `--initial-state <path.json>` | empty | Optional JSON with `name`, `resources` (int64 map), `flags` (string array), `rowCounts` (int32 map), `startTimeUtc` |
| `--witness-out <path.json>` | none | Writes the primary canonical witness JSON (`formatVersion: 1`) |
| `--strict-bound-reached` | `false` | Return exit code `3` instead of `0` on `BoundReached` |
| `--distributed` | `false` | Bind standalone schemas under distributed topology |
| `--namespace <name>` | `Generated` | Namespace override for compiled pack |
| `--format <json\|text>` | `json` | Output format |

**Exit codes (`verify-economy`):** `0` `Verified` (or `BoundReached` without `--strict-bound-reached`), `1` internal error, `2` invalid args/input/bind failure, `3` `CounterexampleFound` (or `BoundReached` with `--strict-bound-reached`).

**JSON output keys:** `schemaVersion` (`1`), `verdict` (`Verified` | `CounterexampleFound` | `BoundReached`), `mode` (`pareto` | `ev`), `schemaDigest`, `contentDigest`, `stats` (`boundReason`, `maxDepthReached`, `statesExplored`, `stepsExecuted`, `workUnitsConsumed`), `coverageGaps` (`detail`, `reasonCode`, `sourceId`), `findings` (`defectKind`, `ruleId`, `summary`, `verdict`), and `witness` (object or `null`).

### CLI: `ConjureDB.Tools replay-economy`

Replays a saved canonical witness JSON strictly against a compiled schema to confirm reproduction after fixes:

```bash
dotnet run --project ConjureDB.Tools -- replay-economy \
    --project ./Game.Data.csproj \
    --witness ./economy-witness.json \
    --initial-state ./economy-init.json \
    --format json
```

Required flags: `--witness <path.json>` plus either `--schema <path>` or `--project <path.csproj>`. Optional: `--initial-state`, `--mode pareto|ev`, `--format json|text`, `--distributed`, `--namespace`.

**Exit codes (`replay-economy`):** `0` reproduced, `1` internal error, `2` invalid args/malformed witness JSON/bind error/unsupported witness, `4` not reproduced.

**JSON output keys:** `schemaVersion` (`1`), `reproduced` (bool), `stepsExecuted`, `finalResourceBalances`, `violationSummary`.

### Boundaries & Fail-Closed Refusals

- `replay-economy` supports single-trace replay of `ArbitrageLoop`, `DoubleGrantOrReplay`, and `NegativeBalanceOrCapOverflow` (when invariants are evaluable). It fails closed (exit `2`) on universal `ProgressionDeadlock` and `UnreachableStateOrRecipe` witnesses because those require bounded state-space exploration via `verify-economy`.
- Any command with undispatchable parameter types or any unevaluable invariant/goal predicate records an `EconomyCoverageGap` and caps verdicts at `BoundReached` (never falsely claiming `Verified`).
- Witness JSON parsing rejects unknown properties, duplicate properties, wrong types, or missing required fields.

---

## 8. Content Diff & Release Compatibility Gates (Spec 09)

### Problem Solved

Before publishing a new LiveOps content revision, studios need to know which tables/rows changed, which queries/commands/invariants depend on them, whether mandatory facts or saved-state invariants break, and whether any `@pii` or `@server_only` data could leak to unauthorized viewers. `ConjureDB.Tools content-diff` performs zero-copy D6 revision blob diffing, reverse-dependency closure, compatibility classification (`DP9101`–`DP9110`), role-based redaction, and threshold enforcement.

### CLI Usage: `ConjureDB.Tools content-diff`

```bash
dotnet run --project ConjureDB.Tools -- content-diff \
    --baseline ./revisions/r41 \
    --candidate ./revisions/r42 \
    --deps ./artifacts/content-deps.json \
    --schema ./artifacts/bundle-schema.json \
    --policy ./content-diff-policy.json \
    --audience designer \
    --format json \
    --canonical-output \
    --output ./artifacts/content-diff-report.json
```

| Flag | Default | Description |
|---|---|---|
| `--baseline <path>` | *(required)* | Baseline D6 revision bundle |
| `--candidate <path>` | *(required)* | Candidate D6 revision bundle |
| `--deps <path>` | empty | Content dependency metadata JSON |
| `--schema <path>` | empty | Bundle schema metadata JSON (tables, specializations, domain bounds, saved-state violations) |
| `--policy <path>` | none | Strict `content-diff-policy.json` gate thresholds |
| `--corpus <path>` | none | Strict `conjure.intent-corpus.v1` replay corpus (see boundary note below) |
| `--replay-mode <first-only\|full-stream>` | `first-only` | Dual-session replay stop mode |
| `--audience <client\|designer\|operator\|auditor>` | `designer` | Role-based redaction audience (K8/D5) |
| `--format <json\|markdown>` | `json` | Report output format |
| `--output <path>` | stdout | Destination report path |
| `--explain-handoff <path>` | none | Writes Spec 11 divergence hand-off packets as JSONL |
| `--allow-respecialization` | `false` | Return exit code `0` instead of `3` on `RequiresRespecialization` |
| `--canonical-output` | `false` | Enable deterministic canonical ordering/formatting |

### Exit Codes

| Code | Meaning |
|---|---|
| `0` | `HotReloadSafe` (or `RequiresRespecialization` with `--allow-respecialization`) |
| `2` | CLI error, missing file, invalid JSON, or unknown/duplicate property in policy or corpus JSON |
| `3` | `RequiresRespecialization` (without `--allow-respecialization`) |
| `4` | `BreakingRejected` |
| `5` | Unavailable/dropped revision (`DP9108`) or redaction policy failure (`DP9109`) |
| `6` | Policy threshold exceeded (`content-diff-policy.json`) |

### Strict JSON Schemas

**`content-diff-policy.json`** (unknown/duplicate properties, comments, and trailing commas fail closed with exit `2`):

```json
{
  "maxChangedTables": 5,
  "maxChangedRows": 500,
  "maxRemovedRows": 20,
  "maxNewlyRejectedIntents": 0,
  "maxOutcomeShiftBasisPoints": 250
}
```

`maxOutcomeShiftBasisPoints` must be within `[0, 10000]`.

**`conjure.intent-corpus.v1`** (strict UTC timestamps with explicit `Z` or `±HH:MM`, lossless `uint64` `rngSeed` without fractions/exponents, strictly increasing step `index`):

```json
{
  "formatVersion": "conjure.intent-corpus.v1",
  "corpusId": "smoke-progression",
  "schemaFingerprint": "sha256:...",
  "rngSeed": "42",
  "defaultNowUtc": "2026-01-01T00:00:00Z",
  "scenarios": [
    {
      "scenarioId": "upgrade-pet-basic",
      "description": "Verify pet upgrade affordability across revisions",
      "rngSeed": "42",
      "watchedProjections": ["ReadPetCards"],
      "steps": [
        {
          "index": 0,
          "atUtc": "2026-01-01T00:00:00Z",
          "command": "UpgradePet",
          "args": { "petId": 1, "cost": 100 },
          "projectionArgs": {}
        }
      ]
    }
  ]
}
```

### Diagnostic Codes (`DP9101`–`DP9110`)

| Code | Meaning |
|---|---|
| `DP9101` | Column domain / `@range` violation (`BreakingRejected`) |
| `DP9102` | Primary key or unique key violation (`BreakingRejected`) |
| `DP9103` | Reference integrity (C2), key retention (C1), or registry monotonicity (C3/C4) violation (`BreakingRejected`) |
| `DP9104` | Spec 04 hard domain bound, explicit `max_rows`, or Spec 01 `Mandatory` fact violation (`BreakingRejected`) |
| `DP9105` | Spec 01 conditional specialization assumption violated (fallback or `BreakingRejected`) |
| `DP9106` | New saved-state invariant violation (`BreakingRejected`) |
| `DP9107` | Replay `FaultBehaviorChanged` regression |
| `DP9108` | Baseline or candidate revision unavailable (`Dropped`, `NotInstalled`, `AboveCurrent`, `ContentRefused`) |
| `DP9109` | Redaction policy failure (forbidden `@pii` or `@server_only` data crossing audience boundary) |
| `DP9110` | Unsupported IR/Plan node in reverse content-dependency graph builder (fail-closed) |

### Boundaries & Fail-Closed Refusals

- Passing `--corpus` to the standalone `ConjureDB.Tools` CLI fails closed (exit `2`) because dual-session replay requires a compiled `IDualSessionReplayHost` linked in by the host test/CI harness.
- Any unknown or duplicate property in `content-diff-policy.json` or `conjure.intent-corpus.v1` fails closed with exit `2`.

---

## 9. Static Resource Budgets & Hard Table Capacity (Spec 10)

### Problem Solved

Frame-hot queries, reactive views, and gameplay commands must stay within predictable heap, stack, row-touch, index-probe, and cascade bounds — and local tables often need a hard commit-boundary row cap instead of unbounded growth. Spec 10 proves bounds statically at compile time and enforces `max_capacity` deterministically at runtime.

### DSL Syntax

**1. `budget: { ... }` header option** (supported on `query`, `reactive query`, `command`, and `materialized view`; invalid/duplicate/empty/negative entries fail with `SCH1039`):

```conjure fragment
query HotHudSnapshot(playerId: int) -> HudRow[]
    (budget: { heap: strict_zero, mode: strict, stack_bytes: 4096, max_rows: 32, max_work: 64 }) {
    from HudRow h
    | filter h.PlayerId == @playerId
}
```

| Field | Allowed Values |
|---|---|
| `heap` | `strict_zero`, `steady_state_zero`, `unbounded` |
| `mode` | `strict`, `advisory` |
| `stack_bytes` | Non-negative `UInt64` integer literal (no suffix) |
| `max_rows` | Non-negative `UInt64` integer literal (no suffix) |
| `max_work` | Non-negative `UInt64` integer literal (`RowsTouched + IndexProbes`) |

**2. `max_capacity: N` table option** (hard row-count cap enforced at commit with `TableCapacityExceededException` / `CommandInvocationFailureKind.Capacity` / `OperationCause.CapacityExceeded`):

```conjure
table LocalBagSlot(persistence: local, capacity: 32, max_capacity: 128, type_id: 9850) {
    Id: int @id
    ItemId: int
}
```

Must satisfy `max_capacity > 0` and `max_capacity >= capacity`.

### Compiler CLI Flags (`generate` / `verify`)

```bash
dotnet run --project ConjureDB.Compiler -- generate ./Game.Data.csproj \
    --resource-budget-mode strict \
    --resource-budget-report ./artifacts/resource-budget-report.json
```

| Flag | Default | Description |
|---|---|---|
| `--resource-budget-mode <off\|advisory\|strict>` | `off` | Static resource budget enforcement mode |
| `--resource-budget-report <path>` | none | Writes deterministic JSON report (`schemaVersion: 1`, UTF-8 no BOM, LF, strictly sorted by unit identity, zero timestamps/hostnames) |

### Diagnostics & Report Summary

- **`UM4201` / `UM4202`**: Unproved resource bound (`Advisory` / `Strict`).
- **`UM4203` / `UM4204`**: Violated resource bound (`Advisory` / `Strict`).
- **`UM4205`**: `stackalloc` inside a loop (`LoopDepth > 0` / `CA2014`); **always fails closed** regardless of `--resource-budget-mode`.
- Report JSON per unit: `unit`, `kind`, `disposition`, `heapDiscipline`, `dimensions` (`heap`, `rows`, `probes`, `cascade`, `depth`, `scratch`), and `reasons`.

### Boundaries & Fail-Closed Refusals

- `max_capacity` is refused with `SCH2224` on immutable content tables, `partition: root` shard roots, and server-distributed non-device keyed tables (which use `@relation(..., max_per_key: N)` instead).

---

## 10. Provenance Sidecars & Audience-Redacted Explanations (Spec 11)

### Problem Solved

When a player or QA engineer asks *"why did this command refuse?"*, support teams need the exact failing source guard and observed/expected values without shipping source metadata or `@server_only`/`@pii` data to clients. Spec 11 emits a deterministic binary sidecar map (`*.provenance.bin`, format v2) from compiled `PortableBytecode` command plans and renders strictly redacted canonical JSON (`provenance.explain.1`).

### Step 1: Emit Sidecar (`ConjureDB.Compiler emit-provenance-sidecar`)

```bash
dotnet run --project ConjureDB.Compiler -- emit-provenance-sidecar \
    ./Game.Data.csproj \
    --out ./artifacts/game.provenance.bin \
    --client-filtered
```

| Flag | Default | Description |
|---|---|---|
| `<target>` | *(required)* | `.csproj` project, standalone `.conjure` file, or schema directory |
| `--out <path>` | *(required)* | Destination `*.provenance.bin` file |
| `--client-filtered` | `false` | Strip all `@@server_only` tables (including `@id`), `@server_only` columns, and server-only commands |
| `--distributed` | `false` | Bind standalone `.conjure` schemas under distributed topology |
| `--framework <TFM>` | project-derived | Target framework for multi-target projects |
| `--configuration <name>` | `Release` | MSBuild configuration |
| `--unit-identity <int>` | hash of target name | Explicit positive integer unit identity |

**Exit codes:** `0` success, `1` internal error, `2` invalid args, missing files, or bind/compile error.

### Step 2: Explain Refusal (`ConjureDB.Tools explain-provenance`)

```bash
dotnet run --project ConjureDB.Tools -- explain-provenance \
    --project ./Game.Data.csproj \
    --sidecar ./artifacts/game.provenance.bin \
    --command UpgradePet \
    --args '{"petId": 1, "cost": 100}' \
    --seed-json ./seed-rows.json \
    --audience designer \
    --format json
```

| Flag | Default | Description |
|---|---|---|
| `--sidecar <path.provenance.bin>` | *(required)* | Emitted sidecar map file |
| `--command <CommandName>` | *(required)* | Command name or canonical identity (must have compiled portable bytecode) |
| `--schema <path>` / `--project <path.csproj>` | *(required, one of)* | Target schema or project |
| `--args <json>` | empty | JSON object mapping parameter names to typed values |
| `--seed-json <path>` | none | JSON object mapping table names to row arrays |
| `--audience <public\|designer\|owner\|support>` | `public` | Maps to `PublicReport`, `DesignTeamSanitized`, `OwnerClient`, or `SupportOrAuditor` |
| `--principal <long>` | none | Required when `--audience owner` |
| `--grant-support-audit` | `false` | Support audit grant (`--audience support` only) |
| `--allow-audit-correlator` | `false` | Requires `--audience support`, `--grant-support-audit`, and `--audit-salt` |
| `--audit-salt <string>` | none | Non-empty salt required with `--allow-audit-correlator` |
| `--distributed` | `false` | Bind standalone schemas under distributed topology |
| `--namespace <name>` | `Generated` | Namespace override |
| `--format <json\|text>` | `json` | Canonical JSON (`provenance.explain.1`) or compact text summary |

**Exit codes:** `0` explanation produced (accepted or refused), `1` internal error, `2` invalid args, corrupt or mismatched sidecar, unknown command, or bind error.

### Canonical JSON Output Summary (`provenance.explain.1`)

Keys are emitted in sorted order with 64-bit integers encoded as decimal strings and explicit `platformFloatNonDeterministic` tagging. For `kind: "command-refusal"`: `attestation`, `contentPins`, `expectedValue`, `kind`, `matchedCount`, `nodes`, `observedValue`, `outcome`, `platformFloatNonDeterministic`, `redactionPolicy`, `rootNodeId`, `schema` (`"provenance.explain.1"`), `siteId`, `siteKind`, `span`, `subsequentChecksEvaluated`, and `truncated`.

### Boundaries & Fail-Closed Refusals

- `PortableBytecode`-only backend (no `ExecuteExplained` code emitted into native `ServerPack`), scoped to standalone / single-partition commands (multi-step routed commands fail closed).
- Sidecar integrity/map mismatches throw `ProvenanceIntegrityMismatchException` / `ProvenanceMapMismatchException` (CLI exit `2`).
- Audit correlator and support-grant flags are rejected for any audience other than `support`.
- `ProvenanceSidecarEmitter` resolves exact 1-based `(Line, Column, Length)` spans recursively across nested `if`/`else`/`switch`/`foreach` blocks.

---

## CI & LiveOps Workflow Recipe

Use these two gates to wire all compiler guarantees into pull-request validation and content-release publishing:

### Pull-Request Gate (Schema & Codegen)

```bash
set -euo pipefail

# 1. Fail on verified integer overflow/hazard witnesses
dotnet run --project ConjureDB.Compiler -- infer-bounds ./Game.Data.csproj \
    --format json --fail-on-witness > ./artifacts/bounds-report.json

# 2. Enforce static resource budgets and export workload design report
dotnet run --project ConjureDB.Compiler -- generate ./Game.Data.csproj \
    --strict \
    --resource-budget-mode strict \
    --resource-budget-report ./artifacts/resource-budget-report.json \
    --workload-manifest ./workload-manifest.json \
    --design-report ./artifacts/design-report.json

# 3. Verify declared (clock: <policy>) assertions and inspect deadlines
dotnet run --project ConjureDB.Compiler -- explain-deadlines ./Game.Data.csproj \
    --format json > ./artifacts/deadlines-report.json

# 4. Run bounded economy verification (fail on counterexample or unproved bound)
dotnet run --project ConjureDB.Tools -- verify-economy \
    --project ./Game.Data.csproj \
    --initial-state ./economy-init.json \
    --max-steps 8 --max-states 8192 --mode pareto --seed 1337 \
    --strict-bound-reached \
    --witness-out ./artifacts/economy-witness.json \
    --format json > ./artifacts/economy-report.json

# 5. Emit client-filtered provenance sidecar matching the release build
dotnet run --project ConjureDB.Compiler -- emit-provenance-sidecar ./Game.Data.csproj \
    --out ./artifacts/game.client.provenance.bin \
    --client-filtered
```

### LiveOps Content-Publish Gate

```bash
set -euo pipefail

# Reject breaking content diffs, mandatory-fact violations, redaction leaks, or policy overruns
dotnet run --project ConjureDB.Tools -- content-diff \
    --baseline ./revisions/prev \
    --candidate ./revisions/next \
    --deps ./artifacts/content-deps.json \
    --schema ./artifacts/bundle-schema.json \
    --policy ./content-diff-policy.json \
    --audience designer \
    --canonical-output \
    --format json \
    --output ./artifacts/content-diff-report.json
```

---

## Related Documentation

- [Schema Language](/docs/schema/schema-language) — full `.conjure` syntax reference
- [Schema Tooling](/docs/schema/schema-tooling) — base `generate`/`verify` CLI, LSP, and migration tooling
- [Schema Workflow](/docs/schema/schema-workflow) — daily author-validate-generate loop
- [Indexing](/docs/schema/indexing) — index kinds and strategy selection
- [Profile-Guided Optimization](/docs/performance/pgo) — PGO profiles and governed admission
- [Reactive Queries](/docs/advanced/reactive-queries) — incremental view maintenance (IVM) and materialized views
- [Error Codes](/docs/reference/error-codes) — diagnostic catalog (`SCH`, `UM`, `DP`)
