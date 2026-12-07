# From the 1.x presenter to Vici 2.0: the map

Rebate Hunter 8.0.0 ran on Vici 1.x (ViciDesign main `4bf5d68`) with "Navigator's shell": a header with
the key figures, a strip with one sentence and the byline, a talk track with Play, a stage and a story, and a
bar under the story. Version 9.0.0 puts the same case on Vici 2.0's screen (ViciDesign main `bc5a0e6`).
Price Variance and Data Quality share that shell, so this map is meant to be reused: each row says what the
1.x markup was, what replaces it, and where it bit.

## The frame

| 8.0.0 (Vici 1.x) | 9.0.0 (Vici 2.0) | Notes |
|---|---|---|
| `body.app-shell` | `body.vc-screen` | Vici lays out the band, `main.vc-screen__main` (head, body, bar) and `footer.vc-screen__foot`. Only the body scrolls on a desk. |
| `header.app-header` with `.brand`, `.header-actions`, `.kpis` | `header.vc-header > .vc-header__inner`: `.vc-header__brand`, the mode tag, `ol.vc-stepper`, `.vc-header__actions` | The key figures leave the band and stand beside the claim. |
| `.brand` with `span.vc-cell.vc-cell--lilac > .vc-icon--search` and `.brand-name` | `span.vc-header__brand > .vc-icon--search` + the name | 2.0 has no hexagon cell and no lilac. The favicon becomes the card's icon on Vici's merlot tile (`#250010`, icon in `#f3ebe7`), drawn with Vici's own path for the icon. |
| `.kpis > .kpi.vc-stat` with `.kpi-value`, `.kpi-note`, `data-tone` | `.vc-figures > .vc-stat` with `.vc-stat__value`, `.vc-stat__note`, `data-vc-kpi` | Units in `<span class="vc-stat__unit">` (`31<span class="vc-stat__unit">days</span>`). A changed figure keeps its old value in `s.vc-stat__was`; `Vici.figure(el, text, { mark })` writes both. Tones go: the highlighter marks the one figure the claim names. |
| `Detection → decision` | `Detection to decision` | An arrow in a label reads as a dash to the writing check; words instead. Renames the figure on the website card too. |
| `Session cost` "estimated for a live run" | label "Session cost", note "per live run; replay €0" | One name in the tile and the guide; the note says the figure is a live run's estimate and the replay costs nothing. |
| `.intro > p.intro-text` + `.vc-byline` under the header | `h1.vc-claim` with one `<mark>` + one `p` under it, in `.vc-screen__head`; the byline in `footer.vc-screen__foot` | Vici's `.vc-screen__head .vc-claim + p` styles the sentence. The claim changes per step (js/story.js `claim: { text, mark }`). |
| `nav.talk-track` with the steps and Play | `ol.vc-stepper#steps > li.vc-step[data-step] > button.vc-step__button` in the band | Play, Pause, Replay, the reading time per step (`s.read`), `--vc-step-fill` and the countdown are gone. |
| `section.stage` + `h2.stage-title` | `figure.vc-exhibit` in a `data-vc-panel` with `p.vc-panel-label` "What the records show"; `figcaption` with `span.vc-exhibit__no` "Exhibit n.1" and the title; `p.vc-exhibit__source` | One `data-vc-relation` sentence, shown on step 1, says how the two panels relate. |
| `section.story` + `h2.story-title` + `.story-lead` | the second exhibit, "What the agent does", "Exhibit n.2", the lead as its first paragraph | The step's title became the claim; the caption names the exhibit. |
| `.story-foot > .move` with `.move-text`, `.move-note`, `.move-fill` | `.vc-turn#move` (`role="region"`, `aria-label="Your turn"`) with `.vc-turn__title`, text, actions, after the body | The bar sits under both exhibits, not inside the story. Ask in 75 characters at most. `vc-attention` only draws the eye; nothing presses a button but the person. |
| `#start-dialog` with two `.start-card`s (simulation, live) | `button#run-live[data-vc-live]` "Run it live" + `dialog.vc-live#live` | The simulation is the page itself; "Run it live" opens Vici's dialog: `__key` (field, Show, Forget, Get a key), `__setting` (model radios), `__cap` (range and value), `__ack` (unticked), `__estimate` (aria-live), `__start` (disabled, AI notice beside it). No `<form>`. |
| AI notice `.vc-tag--feature.ai-notice` beside Start agent | `.vc-tag--feature` beside "Run it live" and beside the dialog's start | Same words, "You are interacting with an AI system". |
| `js/theme.js` | `vici/dist/vici-theme.js` | Vici sets the theme before the page draws. |

## Colour

| 1.x token | 2.0 token | Where |
|---|---|---|
| `feature-*` (lilac, the AI's colour) | `info-*` | The agent's estimate, the recommended option's frame, drafts, the agent's summary |
| `accent-soft`, `on-accent-soft` | `surface-selected` + an `accent` frame, text in `text` | Your decision: the approved option and drafts |
| `neutral-solid` for counted, `danger-solid` for missed | `data-rest`, `data-point` (and `point` for the figure) | The race and the members' swatches. Text on `data-rest` is `text`: `neutral-on-solid` fails 4.5:1 there. |
| `info-border` as a meaningful frame | `info-solid` | `info-border` is 1.5:1 on white: fine for decoration, too faint for a frame that means "the agent drafted this". |

## Behaviour

- **Nothing moves by itself.** No Play, no timers that change the step, no follow mode in a live run: when
  the agent reaches a step, the bar offers "Go to step n" and the page waits. After a decision the page stays
  and offers "Next: Prepare". `history/idle-gate.mjs` holds nine states for 30 s each.
- **Nothing is kept.** The API key and the memory of failed sources moved from `sessionStorage` into the
  module's memory (`js/keystore.js`, `js/source_health.js`); only `vc-theme` and `vc-guide` persist.
- **Short forms.** `js/glossary.js` writes each short form out where it first appears on a step (claim,
  exhibits, bar, in that order); company names that only look like short forms (VMware, AVEVA, GlobalCorp)
  are listed as names. Country codes are written as country names. Hover-only `title`s are gone.
- **Fit at 1280 × 720.** Claims are 56 characters at most so they keep to two lines; at a decision the split
  goes 2:1 and options are compact rows so all four stand above the bar; a changed key figure shows its old
  value above the new one so the figures keep their width. Below 1200 px the key figures stand under the claim.

## The tests that changed, and how (recurring for the shared shell)

| Suite | 1.x expectation | 2.0 expectation |
|---|---|---|
| tokens | pairs on `feature-*`, `accent-soft` | pairs on `info-*`, `surface-selected`, `data-rest`, `data-point`, `point`, `highlight`, the band |
| page-icon | `vc-cell vc-cell--lilac` in the header and the boot screen; a lilac hexagon favicon | `vc-icon--search` beside the name (and `vc-icon--xl` on the boot screen); the merlot-tile favicon with Vici's path |
| fingerprint | every agent file 7.2.0's | the same, but the two storage files pinned to their 9.0.0 hashes with the reason (`CHANGED_ON_PURPOSE`) |
| story | Play reads a step 7 to 14 s | each step has a claim with its mark (56 characters at most), a caption, no reading time, an ask of 75 at most |
| vici | `.app-header`, `.intro`, Start agent's notice | `.vc-header`, the claim and its sentence, the byline in the foot, the notice beside Run it live and the dialog's start, DESIGN.md's colours |
| docs | tiles as written, `Detection → decision` | units in their span, `Detection to decision`, 9.0.0 |
| lean | three documents | adds DESIGN.md and history/ |
| showcase | `play` case | `still`: no Play, holds 12 s, keys move; `turn` stays after a decision; layout at three sizes incl. 375 px |
| hexagon | tour clicks `#play`, `#start` | tour uses the stepper, the bar, `#case-button`, `#run-live` |
| live | `#start` → `#start-dialog` → `#key-input`; key in `sessionStorage`; page follows the agent | `#run-live` → `#live` → `#live-key`, tick `#live-ack`; the key in no storage; the presenter goes to each step the bar offers |
| live_site | Play reads Pause | version 9.0.0, the page stays on Spot for 5 s |

## The oracles here

| File | Proves | Ends on |
|---|---|---|
| `idle-gate.mjs` | Nothing moves in 30 s, in nine states | `IDLE GATE OK` |
| `run-checks.mjs` | Vici's pure checks on 170 rendered screens (every case, every path) | `RUN CHECKS OK` |
| `layout.mjs` | 672 screens at 1280 × 720 and 1024 × 768 fit as Vici's layout asks | `LAYOUT OK` |
| `no-test-dropped.mjs` | No test file, suite or case removed or skipped since 8.0.0 | `NO TEST DROPPED` |

Each first proves it fails on a planted mistake. Run them from the repository's root with Playwright on
`NODE_PATH` and a ViciDesign checkout at `../ViciDesign`.
