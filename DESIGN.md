---
name: Rebate Hunter
description: One screen per step of an AI agent's run, read like a page of a deck, on Vici 2.0.
system: Vici 2.0 (VictorPflueger/ViciDesign, main bc5a0e6), copied unchanged into vici/
colors:
  bg: "#ffffff"
  bg-subtle: "#faf5f5"
  surface: "#ffffff"
  text: "#250010"
  text-muted: "#5b4b4e"
  border: "#d6c9c6"
  accent: "#250010"
  band: "#250010"
  on-band: "#faf5f5"
  point: "#5c1230"
  highlight: "#f3cfc9"
  surface-selected: "#f3cfc9"
  data-rest: "#8e7f80"
  data-point: "#5c1230"
  info-text: "#214771"
  info-solid: "#2f6197"
typography:
  display: Source Serif 4 (the claim, the key figures, the race's totals)
  text: Source Sans 3
  mono: Source Code Pro (the API key field)
---

# Rebate Hunter: design

Version 9.0.0, on Vici 2.0.

Rebate Hunter is built on Vici 2.0 and adds no design system of its own. Every colour is one of Vici's role tokens, so the dark theme follows without a rule of the app's; corners stay square, as Vici's are. This file records what the app does with Vici, so a later change keeps it.

## The screen

One screen per step, `body.vc-screen`, from top to bottom:

1. **The band** (`vc-header`): the card's icon (search) and the name, SIMULATION or LIVE with a tooltip that says what is real, the stepper with the five steps (Spot, Check, Calculate, Propose, Prepare), How it works and the theme.
2. **The head** (`vc-screen__head`): the step's claim, `h1.vc-claim` with its one figure under `<mark>`, one sentence under it ("An AI agent finds rebates a fictional company never claimed. You decide."), the case menu and Run it live with the AI notice beside it. On the right, four key figures (`vc-stat`, `data-vc-kpi`): Rebate at stake, Claim deadline, Detection to decision, Session cost. A figure that changes keeps its old value struck through (`vc-stat__was`), and the one the claim names is marked.
3. **The body** (`vc-screen__body`): two panels, each a numbered exhibit (`figure.vc-exhibit`, "Exhibit n.1" and "n.2") with a source line. Left, "What the records show": the threshold race or who belongs to the group. Right, "What the agent does": the agent's words, its result, its log. One sentence (`data-vc-relation`) on the first step says how they relate. The split is 7:5, and 2:1 at Propose, so all four options, doing nothing included, stand above the decision bar at 1280 × 720.
4. **The decision bar** (`vc-turn`, "Your turn"): one ask of 75 characters at most and the one button that answers it. It never acts by itself; a button that is the next move is marked with `vc-attention`.
5. **The byline** (`vc-screen__foot`), and the note that the company is fictional.

## Colour

| Meaning | Token | Where |
|---|---|---|
| What the year-end report counted | `data-rest` | The race's segments, the members' swatches |
| What it missed, the point of the step | `data-point`, `point` | The missed segments and swatches, the verified figure, the figure at stake |
| What the agent wrote, estimated or drafted | `info-*` | The dashed first estimate, the struck-through estimate, the recommended option's frame, the drafts, the agent's summary |
| Your decision | `surface-selected` with an `accent` frame | The option and the drafts you approved |
| The claim's figure | `highlight` | `<mark>` in the claim and the marked key figure |

Colour never carries a state alone: missed accounts are named in words, the first estimate is dashed and labelled, a what-if account is hatched, a decision says "Approved".

## Motion and pace

Nothing advances by itself. Vici 2.0 has no Play; the app has no timers that move a step, open a dialog or decide. The person moves with the stepper, the decision bar, → and ← (a clicker's PageDown and PageUp), 1 to 5 and Home. A 30-second idle test on every step proves it (history/idle-gate.mjs).

## The live run

`dialog.vc-live`: the key (held in memory only, never stored), the model, a spending cap of up to €3, the agreement, the estimate and the start button, disabled until the agreement is ticked. The AI notice stands beside both buttons that start a run.

## Storage

Vici's rule, Nothing is kept: the page stores only the theme (`vc-theme`) and whether the guide was seen (`vc-guide`).
