# v0.02 — Mathematical Visual Grammar
Preserves v0.01 shell and navigation. Adds typed fixture entities, selectable glyphs, contextual inspector, six entity types, four epistemic state previews and relation legend in Flowfeel Lab. No Lean integration or formal verification. No new dependencies. Relation examples are illustrative. Browser and full TypeScript build not validated in this environment.

## v0.03 — Mathematical Canvas
- Camera pan and cursor-anchored zoom; negative world coordinates supported.
- Shift rectangle selection, Shift header toggles, multi-fragment drag and visual groups.
- Existing shell and grammar retained. Groups are spatial only, not mathematical assertions.
- Reference data only. Browser interaction and full build require local validation.

## v0.04 — Advanced Fragment Cards
- Independent compact, source and structure views per card.
- Source token selection linked to existing entity IDs and inspector; hover highlights matching occurrences.
- Manual context/application/conclusion diagrams for three fixtures, explicitly unverified.
- Existing canvas and navigation retained. No new dependencies. No Lean execution yet.

## v0.05 — Lean Bridge (initial)
Preserves v0.04. Local read-only HTTP bridge invokes Lake for version and a fixed Mathlib proof. Flowfeel Lab exposes actual compiler output, including trace_state and #print axioms. No general extraction, semantic dependency graph, or automatic card import yet. Requires existing Mathlib project and copying scripts/GodelsEyeBridge.lean to its root. Run node scripts/lean-bridge.mjs "PATH_TO_MATHLIB_PROJECT" from Vite project. No Lean installed in build environment; end-to-end validation pending.

## v0.06 — Proof Cartography
Local .lean import (5 MB), provisional lexical declaration ranges, paginated source, selection, session-only review marks, and source-only fragments in Mesa. No semantic extraction or verification; range boundaries are approximate. Original file unchanged.

## v0.07 — Barrer
Adds a per-card source/structure wipe with pointer capture, keyboard arrows/Home/End, cancellation and committed gesture trail. Shared fixture entity IDs highlight in both directions. Existing imported fragments remain source-only; no invented semantic extraction. No new dependencies. Browser and full build not validated.

## v0.08 — Tensar
- Hold 300 ms, pull hypothesis, illuminate direct fixture uses, release/cancel to restore. Keyboard alternative and trace integration. No formal dependency extraction or proof mutation.

## v0.09 — Dependency Fields
Extends Tensar with a directed fixture graph, individual occurrence nodes, cycle-safe shortest-distance traversal, direct/full field modes and distinct dashed transitive illumination. Scope is intra-fragment only; no inferred cross-theorem links or formal extraction. Existing gesture and trail preserved.

## v0.10 — Desprender
Experimental fixture-only detachment preview. Release beyond 95 SVG units or use Delete on a focused hypothesis. Reachability is structural, not a formal failure. Restore resets the preview; original source and graph are unchanged. Persistent branches and Lean checking remain pending.

## v0.11 — Bifurcar
Local persistent fixture branches, parent references, original source snapshots, cumulative structural impact and side-by-side comparison. No Lean mutation or verification. Browser testing pending.

## v0.12 — Encajar
Fixture-only candidate matching, pointer drag preview, keyboard alternative, reversible placement and trace. Exact fixture goal comparison is not Lean unification; no formal verification or branch repair. Browser testing pending.

## v0.13 — Proof Repair
Branch-local repair preview reuses Fit with removed hypotheses excluded. Missing premises remain open; no formal verification or source rewrite. Placement is temporary and resets when switching branches. Original branch and source remain unchanged.

## v0.14 — Flowfeel User Lab
Isolated fixture laboratory reusing Sweep, Tension and Fit. Confirmed events timestamped relative to session start; selectable event history and JSON export. Reset remounts the instrument. No pointer replay, parameter calibration, browser benchmarks or user study yet. Branching remains in Mesa. No formal verification implied.

## v0.15 — Acercar
- Spatial proximity of nonoverlapping cards, pair illumination, typed textual fixture matches and explicit visual alignment.
- No formal equivalence, semantic unification or magnetic physics. Browser validation pending.

## v0.16 — Structural Alignment
Restricted schematic token alignment with consistent bijective identifier renaming, repeated-symbol preservation, greedy one-to-one entity matching, visible bindings and unmatched entities in Acercar. Fixture-only; no Lean binder/type analysis, AST, graph isomorphism or formal equivalence. Browser validation pending.

## v0.17 — Observation Instruments
Four independent fixture projections (entity kind, operation skeleton, local variable repetition, reference dependencies), source IDs and paired selection in Acercar. Signature matches are not equivalences. No combined projections or Lean extraction. Browser validation pending.

## v0.18 — Plegar
Reversible graph projection for fixture fragments; preserves boundary edges and original graph. Engine tests passed; browser and full build pending.

## v0.19 — Structural Unification
Restricted ordered addition inequality anti-unification, paired substitutions, source-specific syntactic equalities and contextual candidate preview. No proof synthesis, formal typing, persistence or browser validation.

## v0.20 — Mathematical Library Index
Multi-file lexical indexing, source offsets, operator fingerprints, filters, pagination and opening declarations in Mesa. Session-only; no Lean verification or Mathlib corpus bundled.

## v0.21 Mathematical Atlas
SVG map of indexed declarations, regions by declaration kind, deterministic layout, selected lexical fingerprint links, pan/zoom and source opening. No formal dependency claims. Large-scale rendering and browser validation pending.

## v0.22 — Semantic Projections
Four atlas projections: declaration kind, lexical fingerprint, source file and directory-based suggested area. Stable declaration IDs and selected entry across projection changes; CSS point transitions with reduced-motion support. Region filter resets on projection change. Area classification is heuristic, links remain lexical and jump to target positions during point animation. Full browser/build validation pending.

## v0.23 — Macro Gestures
Atlas freehand lasso, identity-based selection, isolation, lexical histogram, JSON export and batch opening (30 limit). Polygon engine tested; browser and full build pending.

## v0.24 — Semantic Zoom
Four scale-dependent representations: territory, points, names, selected source preview. Cursor-anchored wheel zoom, center-anchored buttons, double-click/focus selected point, full source in inspector. Lasso remains available at territory scale. Thresholds provisional; no formal proof tree, pinch or viewport culling. Pure camera tests and TSX syntax checked; browser/build pending.

## v0.25 — Visual Mission Builder
Atlas selection or single declaration becomes a mission scope. Visual instrument cards configure an ordered plan; queued missions snapshot source and provenance. Local session only; no agent execution or formal verification. Scope illustration capped at 120 dots, full scope retained. Browser validation pending.

## v0.26 — Agent Execution
Local deterministic instrument runner; pause/cancel between steps, progress, candidate findings and trace. Runs live in mounted mission panels; navigation discards execution state. No LLM or formal verification. Engine tests and TSX syntax checked; browser/build pending.

## v0.27 — Discovery Inspector
Paginated candidate findings, evidence recovery from mission snapshots, original source preview and reversible human interest classification with trace. Review state is session-only and resets on rerun/unmount; no formal verification or cross-mission comparison. Pure engine tests and TSX syntax checked; full build/browser pending.

## v0.28 — Research Timeline
Structured session event log with timestamps, sequence, workspace, searchable/paginated timeline and JSON export. Mission start/pause/resume/cancel and review trace; Mesa reset preserves log. No state replay, durable storage or complete run snapshots. Existing run unmount limitation remains. Full browser/build pending.

## v0.29 — Formal Export
- JSON package includes mission snapshot, run, reviews and explicit unverified status. Lean excerpt export preserves source text with a warning. Session timeline remains separately exportable; no standalone proof or certificate is generated.

## v0.30 — Researcher Profiles
Session-local explorer dashboard derived from queued mission snapshots and actual event log. Unique declaration/file counts, planned instrument usage, activity distribution, recent trace and navigation. No authentication, durable profile, verified contributions, XP or ranking. Header profile entry is provisional. Pure statistics tests and TSX syntax checked; full build/browser pending.

## v0.31 — Public Missions
Local publication board, immutable scope copies, withdrawal and independent adoption with provenance. No networking or persistence. Engine and TSX syntax tested; browser build pending.

## v0.32 — Zones of Value
Session-local latest evidence per mission, deduplicated lexical patterns, reversible interest overlay in Atlas, source snapshot matching. No formal scoring or persistent history. Engine tests and TSX syntax checked; full build/browser pending.
