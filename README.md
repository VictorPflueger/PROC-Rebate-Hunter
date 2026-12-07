# Rebate Hunter

An AI agent for procurement that finds supplier rebates a company earned but never claimed. It takes a tip, checks who belongs to the supplier group, lets an engine count what is owed and by when, and proposes costed ways to claim it for a person to approve.

Live site: <https://victorpflueger.github.io/PROC-Rebate-Hunter/> · Version 9.0.0, on Vici 2.0

**Fictional company, no client data.** GlobalCorp SE, its supplier accounts, purchases and agreements are invented. The supplier groups, their acquisitions and the dates are public facts.

## The four figures

Beside the claim, each explained in the guide.

| Figure | What it measures | Cisco case |
|---|---|---|
| Rebate at stake | Lost if nobody claims; after your decision, what is left | €2.14M, then €0 |
| Claim deadline | Days until the first claim lapses | 31 days |
| Detection to decision | Time from the tip to your approval, measured on the page | about 4 minutes |
| Session cost | Model fees: estimated for the simulation, measured in a live run | ≈ €0.14 on Sonnet 5.5 |

## The talk track

The guide, *How the prototype works*, opens on start. Nothing moves by itself: you move with the steps in the band, the button in the decision bar, or → and ← (a clicker works). Each step is one screen: the claim, the key figures, two numbered exhibits with their sources, the decision bar and the byline. The guide's last chapter is the presenter's timed script; [DEMO_SCRIPT.md](DEMO_SCRIPT.md) adds what to do and the questions that come.

The five steps are Spot (the tip), Check (who belongs to the group), Calculate (what is owed), Propose (your decision) and Prepare (the drafts). The page opens on Cisco, the biggest stake: with the two acquisitions the tip names, Cisco stays at €48M, short of the €50M threshold, so the first estimate is €0. The register finds a third, Splunk, and the count reaches €52.4M: €1.05M owed for the closed year, €2.14M with this year's.

The case menu holds five more, from Microsoft's look-back year to Salesforce's invoices in pounds. A link opens a case at a step: `?case=microsoft-look-back&step=calculate`.

## The simulation or a live run

The page opens on the simulation, a replay in which the company's records and the engine answer for real and no model is called; the band says SIMULATION. **Run it live** opens Vici's live-run dialog: your own Anthropic API (application programming interface) key, the model (Haiku, Sonnet or Opus 5.5), a spending cap of up to €3, your agreement and an estimate. "You are interacting with an AI system" stands beside both buttons that start one, and the band then says LIVE. The key is held in the page's memory only, never stored, and goes only to api.anthropic.com; a reload forgets it. A run stops at 40 model calls or at the cap.

The page connects to the model API alone, so the agent's open-data tools (the Global Legal Entity Identifier Foundation (GLEIF), Wikidata, the European Central Bank's rates) report their source unavailable, and the agent confirms what it finds with Claude's web search.

## What is real

| | |
|---|---|
| Fictional | GlobalCorp SE: 3 sites, 161 supplier accounts, 1,320 orders, 8 rebate agreements, 6 cases |
| Real | The supplier groups and their acquisitions, the engine's arithmetic and, on your key, Claude |
| Written for the replay | The agent's words and its web sources, marked as representative |
| Nothing is sent | Claims and changes stay drafts, approved or not |

## How it works

A deterministic engine adds each agreement year's purchases at the contract's rates, finds the tier, what is owed and when each claim lapses, and costs three options. Only the subscription register joins an account to a group, never a similar name. The agent checks, explains and drafts; a person decides. Colour never carries a state alone: missed accounts are also named in words.

The engine, the twenty tools, the agent and the six scripts are 7.2.0's files, byte for byte (`tests/fingerprint.mjs`), but for two that now keep nothing in storage: the key and the memory of failed sources. Version 9.0.0 rebuilt the screen on Vici 2.0, Victor's design system (`vici/`, see [DESIGN.md](DESIGN.md)), removed Play and its timers, and added the live-run dialog:

`js/main.js` runs the steps, keys, links and the live run; `js/shell.js` draws the frame (stepper, key figures, decision bar, case menu, live-run dialog); `js/run.js` sorts a run's events into the five steps; `js/story.js` words each step from the engine's results; `js/view.js` draws the exhibits; `js/plain.js` turns record ids into names.

## Run it

No build step. Serve the folder over http:

```
python -m http.server 8000
```

then <http://localhost:8000>. GitHub Pages publishes `main`; the *live site* workflow checks the published page.

## Tests

`node tests/run-all.mjs` runs every suite, listed in [tests/README.md](tests/README.md); GitHub Actions runs them on every push, Vici's own checks included. No test calls the real API.

## History

Version 8.0.0 was a presenter on Vici 1.x that played each step by itself. Version 7.2.0 was a console with a rebate board, a drawer and Diagnostics. Its notes are in the git history (commit `73c00f8`), which the unchanged files still cite.

## Author

Built by Victor Pflüger, on [Vici](https://victorpflueger.github.io/ViciDesign/).
