// Starts Rebate Hunter on Vici 2.0's screen: the presenter's shell (js/shell.js) around one case at a time.
// The simulation plays the case's script at once through the agent's own tools (js/simulation.js at full
// speed), so every step is ready the moment the person asks for it; Run it live starts the same five steps
// with Claude on the visitor's key (js/live.js, loaded on demand). Both emit the same events, which js/run.js
// digests, js/story.js words and js/view.js draws.
//
// Nothing moves on by itself. Each step shows at once and waits: the decision bar says in words what to do
// next and holds the one action, Next names the step it opens, and only a click, a key or a clicker moves
// on. Keys: the arrow keys, a clicker's PageDown and PageUp, 1 to 5 and Home. Links:
// ?case=microsoft-look-back&step=calculate opens a step.

import { createShell, getParam, setParam } from "./shell.js";
import { bus, newRunId } from "./events.js";
import { createSimulationPlayer } from "./simulation.js";
import { getModel } from "./world.js";
import { digest, STEP_IDS } from "./run.js";
import { story, STEPS, caseList, slugOf } from "./story.js";
import { writeOut } from "./glossary.js";
import { renderStep } from "./view.js";
import { cents, eur, eurSpend, count } from "./plain.js";
import { MODELS, DEFAULT_MODEL, UI } from "./config.js";

const $ = (id) => document.getElementById(id);
const labelOf = (id) => MODELS.find((m) => m.id === id)?.label || id;
const NUDGE_MS = 6000;

try {
  start();
} catch (err) {
  console.error("[Rebate Hunter] start-up failed:", err);
  $("boot").dataset.state = "failed";
  $("boot-status").textContent = "Rebate Hunter could not start.";
  $("boot-detail").textContent = String(err?.message || err);
  $("boot-detail").hidden = false;
}

function start() {
  for (const name of ["WORLD", "SCENARIOS", "REFERENCE_CASES", "SIM_RUNS"]) {
    if (!globalThis[name]) throw new Error(`A data file did not load (${name}). Deploy data/ next to index.html and reload.`);
  }
  const CASES = window.SCENARIOS;
  const SCRIPTS = window.SIM_RUNS;
  const model = getModel();
  const player = createSimulationPlayer({ getSpeed: () => Infinity });
  const guide = $("guide");
  const S = { scenario: null, mode: "simulation", modelId: DEFAULT_MODEL, runId: null, events: [], view: null, run: null, step: 0, live: null, frame: 0, clockOn: false };
  /** The live-run estimate of each case: { [scenario id]: { [model id]: { eur, calls } } }. */
  const estimates = new Map();

  const shell = createShell({
    steps: STEPS,
    onStep(id, how) {
      S.step = STEP_IDS.indexOf(id);
      render();
      const shown = S.view.steps[S.step];
      if (how !== "code") shell.announce(`Step ${S.step + 1} of 5, ${shown.label}: ${shown.claim.text}.${shown.turn ? ` Your turn: ${shown.turn}` : ""}`);
      if (how !== "code") $("claim").focus({ preventScroll: true });
      quiet();
    },
    onLive: (opts) => startLive(opts),
    onCase: (slug) => openCase(CASES.find((c) => slugOf(c) === slug) || CASES[0]),
    estimate: (modelId) => {
      const e = estimates.get(S.scenario?.id)?.[modelId];
      return e ? `Estimate for this case with ${labelOf(modelId)}: about ${cents(e.eur)} for ${count(e.calls)} model calls.` : "";
    }
  });

  // Detection to decision: from the tip on screen (the guide closed) to the person's approval.
  const clock = shell.createClock((text) => shell.setKpi("Detection to decision", {
    value: text.replace(/^0(\d:)/, "$1"),
    note: !S.clockOn ? "starts with the tip" : S.view?.kpis.clockNote || "running since the tip"
  }));
  const startClock = () => { if (S.clockOn || guide.open) return; S.clockOn = true; clock.start(); };

  // ---- a case ---------------------------------------------------------------------------------------
  function openCase(scenario) {
    stopRun();
    S.scenario = scenario;
    S.mode = "simulation";
    S.events = [];
    shell.setMode("simulation");
    shell.setCases(caseList(CASES), slugOf(scenario));
    setParam("case", scenario.id === UI.defaultScenario ? null : slugOf(scenario));
    S.runId = newRunId();
    bus.beginRun({ run_id: S.runId, mode: "simulation" });
    bus.emit("run_start", { run_id: S.runId, mode: "simulation", entry: "scenario", scenario_id: scenario.id, title: scenario.title, seed: scenario.seed, sim_source: SCRIPTS[scenario.id].source || "authored" });
    player.play(SCRIPTS[scenario.id], { scenario: scenario.id });
    clock.reset();
    S.clockOn = false;
    startClock();
    S.step = 0;
    render();
    shell.go(STEP_IDS[0], "code");
  }

  function stopRun() {
    if (player.isActive()) player.abort("Another case was opened.");
    if (S.live?.isActive()) S.live.abort("Back to the simulation.");
    S.live = null;
    bus.endRun();
  }

  bus.onAny((ev) => {
    if (!ev.run_id || ev.run_id !== S.runId) return;
    S.events.push(ev);
    if (ev.type === "option_decision" && ev.payload.decision === "approved") clock.stop();
    schedule();
  });

  /** Resolves once the run waits for the person or has ended, so the first screen shows every figure. */
  const rested = (limit = 10000) => new Promise((resolve) => {
    const t0 = Date.now();
    const check = () => {
      const r = digest(S.events);
      if (r.options || r.end || Date.now() - t0 > limit) resolve(); else setTimeout(check, 20);
    };
    check();
  });

  function schedule() {
    if (S.frame) return;
    S.frame = requestAnimationFrame(() => { S.frame = 0; render(); });
  }

  // ---- drawing --------------------------------------------------------------------------------------
  function render() {
    const run = digest(S.events);
    const view = story({ model, scenario: S.scenario, run, mode: S.mode });
    S.run = run;
    S.view = view;
    const last = view.steps.findLastIndex((s) => s.ready);
    shell.setReached(STEP_IDS[Math.max(0, last)]);
    // A live run never moves the page: when the agent reaches a step, the decision bar offers it (Vici: nothing
    // moves on by itself).
    view.steps.forEach((st) => { const li = document.querySelector(`#steps [data-step="${st.id}"]`); li.dataset.waits = String(!!st.waits); });
    const step = view.steps[S.step];
    renderStep(step, { mode: S.mode, act: { decide, decideDraft }, log: view.log, index: S.step });
    kpis(view, run);
    drawMove();
    document.body.dataset.step = step.id;
  }

  function kpis(view, run) {
    const k = view.kpis;
    for (const [name, v] of [["Rebate at stake", k.stake], ["Claim deadline", k.deadline]]) {
      if (v) shell.setKpi(name, { value: v.value, was: v.was || undefined, note: v.note, mark: !!run.decision });
    }
    shell.setKpi("Detection to decision", { note: !S.clockOn ? "starts with the tip" : k.clockNote });
    if (S.mode === "live") {
      shell.setKpi("Session cost", { label: "Session cost", value: cents(run.cost?.eur || 0), note: `measured, ${labelOf(S.modelId)}` });
    } else {
      // Session cost in a replay: the page is written with the lead case's estimate; another case waits for its own.
      const e = estimates.get(S.scenario.id)?.[DEFAULT_MODEL];
      const value = e ? `≈ ${cents(e.eur)}` : S.scenario.id === UI.defaultScenario ? undefined : "…";
      shell.setKpi("Session cost", { label: "Session cost", value, note: "per live run; replay €0" });
    }
  }

  // ---- the decision bar -------------------------------------------------------------------------------
  /** What the bar says and offers; the one action the page waits for draws the eye. */
  function moveFor() {
    const v = S.view;
    const run = S.run;
    const here = v.steps[S.step];
    const next = v.steps[S.step + 1];
    const live = S.mode === "live";
    const goTo = (i, label, extra = {}) => ({ id: "go", label, icon: i < S.step ? "chevron-left" : "chevron-right", onClick: () => goStep(i), ...extra });
    if (live && !run.end) {
      const wait = v.steps.findIndex((s) => s.waits);
      if (wait >= 0 && wait !== S.step) return { tone: "move", text: `Claude waits for your ${wait === 3 ? "decision" : "approval"} in step ${wait + 1}.`, actions: [goTo(wait, `Go to step ${wait + 1}`, { attention: "now" })] };
      if (wait < 0) {
        const now = STEPS[Math.min(run.reached, 4)];
        const stop = { id: "stop", label: "Stop the live run", icon: "stop", kind: "secondary", onClick: () => S.live?.abort("You stopped the live run.") };
        const ahead = Math.min(run.reached, v.steps.findLastIndex((s) => s.ready));
        if (ahead > S.step) return { tone: "working", title: "Claude is working", text: `Claude reached step ${ahead + 1}, ${STEPS[ahead].label}: ${STEPS[ahead].doing}.`, actions: [goTo(ahead, `Go to step ${ahead + 1}: ${STEPS[ahead].label}`, { attention: "now" }), stop] };
        return { tone: "working", title: "Claude is working", text: `Step ${STEPS.indexOf(now) + 1}, ${now.label}: ${now.doing}.`, actions: [stop] };
      }
    }
    if (live && run.end && !here.waits) {
      const ok = ["done", "no_findings"].includes(run.end.status);
      return { tone: "done", title: ok ? "Done" : "The live run stopped", text: ok ? "Nothing was sent. The simulation is one click away." : `${v.ended?.text || "It ended early."}`,
        actions: [{ id: "replay", label: "Back to the simulation", icon: "refresh", kind: "secondary", onClick: () => openCase(S.scenario) }] };
    }
    if (!run.options && !run.end && !live && S.events.length < 5) return { tone: "working", title: "Starting", text: "The agent reads the tip.", actions: [] };
    if (here.waits && here.id === "propose") {
      const open = (run.options?.options || []).filter((o) => !run.rejected.includes(o.id));
      const pick = open.find((o) => o.recommended) || open.slice().sort((p, q) => p.total_cost_eur - q.total_cost_eur)[0] || null;
      return { tone: "move", text: here.turn, actions: [pick
        ? { id: "approve-option", label: `Approve option ${pick.letter}`, icon: "check", attention: "now", onClick: () => decide(pick.id, "approved") }
        : { id: "accept-loss", label: "Accept the loss", icon: "check", attention: "now", onClick: () => decide("baseline", "approved") },
        pick ? null : { id: "again", label: "Start this case again", icon: "refresh", kind: "secondary", onClick: () => openCase(S.scenario) }].filter(Boolean) };
    }
    if (here.waits && here.id === "prepare") {
      const drafts = run.drafts;
      const open = drafts.filter((d) => (d.status || "pending") === "pending").length;
      const label = open === drafts.length ? (open === 2 ? "Approve both" : open === 1 ? "Approve the draft" : "Approve all") : `Approve the other ${count(open)}`;
      return { tone: "move", text: here.turn, actions: [{ id: "approve-all", label, icon: "check", attention: "now", onClick: approveAll }] };
    }
    if (here.id === "prepare" && !run.decision) {
      return { tone: "move", text: "The agent drafts only for an option you approve. Decide in step 4 first.", actions: [goTo(3, "Back to step 4: Propose", { attention: "now" })] };
    }
    if (next && next.ready) {
      const decided = here.id === "propose" && run.decision;
      const text = decided ? `Decided. Next, step 5: ${next.next}.` : `Next, step ${S.step + 2}: ${next.next}.`;
      return { tone: "move", text, actions: [goTo(S.step + 1, `Next: ${next.label}`, { attention: decided ? "now" : "nudge" })] };
    }
    if (!next || here.id === "prepare") {
      const elapsed = run.decision ? document.querySelector('[data-vc-kpi="Detection to decision"] .vc-stat__value')?.textContent.trim() || "" : "";
      const accepted = run.decision?.option_id === "baseline";
      return { tone: "done", title: "Done", text: `${elapsed ? `Tip to decision in ${elapsed}. ` : ""}${accepted ? "You accepted the loss; nothing goes to the supplier." : "Nothing was sent."}`,
        actions: [{ id: "cases", label: "Another case", icon: "chevron-down", kind: "secondary", onClick: () => shell.openCases() },
          { id: "again", label: "Start this case again", icon: "refresh", kind: "ghost", onClick: () => openCase(S.scenario) }] };
    }
    return { tone: "working", title: "The agent is working", text: `Step ${S.step + 2}, ${next.label}, opens when it is ready.`, actions: [] };
  }

  /** The bar, through the shell; then Vici's vc-attention on the action the page waits for: at once where
   * the person decides or approves, after six quiet seconds where Next is all that is left. It only draws the
   * eye: nothing presses the button but the person. */
  let idle = 0;
  function drawMove() {
    const m = moveFor();
    shell.setMove({ ...m, title: m.title || "Your turn", actions: m.actions.map((a) => ({ ...a, attention: !!a.attention })) });
    // Every short form written out where it first appears on the step: the claim, the exhibits, then the bar.
    writeOut([document.querySelector(".vc-screen__head"), document.querySelector(".vc-screen__body"), $("move")]);
    const want = m.actions.find((a) => a.attention);
    const button = document.querySelector("#move [data-attention]");
    if (!button || !want) return;
    if (want.attention === "now") button.classList.add("vc-attention");
    else if (!button.classList.contains("vc-attention") && !idle) {
      idle = setTimeout(() => { idle = 0; if (!covered()) document.querySelector("#move [data-attention]")?.classList.add("vc-attention"); }, NUDGE_MS);
    }
  }
  /** A click, a key or a scroll starts the six seconds again. */
  function quiet() {
    clearTimeout(idle);
    idle = 0;
    if (moveFor().actions.find((a) => a.attention)?.attention === "nudge") document.querySelector("#move [data-attention]")?.classList.remove("vc-attention");
    drawMove();
  }
  for (const t of ["pointerdown", "keydown", "wheel"]) document.addEventListener(t, () => { if (S.view) requestAnimationFrame(quiet); }, { capture: true, passive: true });
  const covered = () => !!document.querySelector("dialog[open]") || !$("case-menu").hidden;

  function goStep(i) {
    const id = STEP_IDS[Math.max(0, Math.min(4, i))];
    if (!shell.go(id, "click")) render();
  }

  // ---- the person's decisions, on the bus as the agent and the player expect them -------------------
  function decide(optionId, decision) {
    const o = S.run?.options;
    if (!o || S.run.decision) return;
    const opt = o.options.find((x) => x.id === optionId);
    bus.emit("option_decision", { options_seq: o.options_seq, option_id: optionId, option_label: opt ? `Option ${opt.letter}: ${opt.title}` : "Do nothing", decision, by: "user" });
    shell.announce(decision === "rejected" ? `You rejected option ${opt?.letter}.` : optionId === "baseline" ? "You accepted the loss." : `You approved option ${opt?.letter}. The agent drafts what it allows.`);
  }
  function decideDraft(id, decision) {
    bus.emit("action_decision", { action_id: id, decision, by: "user" });
  }
  function approveAll() {
    for (const d of S.run?.drafts || []) if ((d.status || "pending") === "pending") decideDraft(d.action_id, "approved");
    shell.announce("You approved every draft. Nothing was sent.");
  }

  // ---- a live run on the visitor's key ----------------------------------------------------------------
  async function startLive({ modelId = DEFAULT_MODEL, capEur } = {}) {
    stopRun();
    const live = await import("./live.js");
    S.mode = "live";
    S.modelId = modelId;
    S.events = [];
    // The simulation's run is gone: the page starts at step 1, and the bar offers each step the agent reaches.
    S.run = null;
    S.runId = newRunId();
    shell.setMode("live");
    bus.beginRun({ run_id: S.runId, mode: "live" });
    bus.emit("run_start", { run_id: S.runId, mode: "live", entry: "scenario", scenario_id: S.scenario.id, title: S.scenario.title, seed: S.scenario.seed, model: modelId, model_label: labelOf(modelId) });
    clock.reset();
    S.clockOn = false;
    startClock();
    S.step = 0;
    shell.go(STEP_IDS[0], "code");
    shell.announce("The live run started. You are interacting with an AI system.");
    S.live = live.startLive({
      scenario: S.scenario,
      modelId,
      capEur,
      onEnd: () => schedule(),
      onWebSearchOff: () => bus.emit("notice", { level: "warn", text: "Web search is switched off for this key's organisation, so the agent can confirm less on its own." })
    });
    render();
  }

  // ---- the live-run estimate, worked out in a worker for every case and model ---------------------------
  function estimateAll() {
    const order = [S.scenario, ...CASES.filter((c) => c !== S.scenario)];
    try {
      const w = new Worker(new URL("./estimate-worker.js", import.meta.url), { type: "module" });
      w.onmessage = ({ data }) => {
        if (data.error) return console.warn("[Rebate Hunter] estimate:", data.error);
        estimates.set(data.id, data.models);
        fillEstimate();
        shell.refreshLive();
        schedule();
      };
      w.postMessage({ world: window.WORLD, referenceCases: window.REFERENCE_CASES, scripts: SCRIPTS, scenarios: order, models: MODELS.map((m) => m.id), today: new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) });
    } catch (err) {
      console.warn("[Rebate Hunter] no estimate worker:", err);
    }
  }
  function fillEstimate() {
    const lead = estimates.get(UI.defaultScenario)?.[DEFAULT_MODEL];
    for (const el of document.querySelectorAll('[data-fig="lead-estimate"]')) if (lead) el.textContent = cents(lead.eur);
  }

  // ---- the guide: the lead case's figures, from the same run the page shows ---------------------------
  function fillGuide(view, run) {
    const lead = CASES.find((c) => c.id === UI.defaultScenario) || CASES[0];
    const v = view.case.id === lead.id ? view : null;
    if (!v) return;
    const calc = v.steps[2].card?.figs || [];
    const rec = run.options?.options.find((o) => o.recommended);
    const fin = [...run.estimates].reverse().find((x) => x.result.variants?.length)?.result;
    const ay = fin?.years.find((y) => y.year === (fin.baseline.first_loss_year || "AY"));
    const firstAy = run.estimates[0]?.result?.years?.find((y) => y.year === ay?.year);
    const minutes = [...document.querySelectorAll("#guide .vc-guide__path .vc-guide__time")].map((t) => parseFloat(t.textContent));
    const figs = {
      stake: v.kpis.stake?.value, "first-stake": calc[0]?.value, deadline: v.kpis.deadline?.value,
      owed: ay ? eur(ay.owed_eur) : "", spend: ay ? eurSpend(ay.spend_eur) : "", "first-spend": firstAy ? eurSpend(firstAy.spend_eur) : "", threshold: eurSpend(fin?.years?.[0] ? model.agreements.get(lead.agreement_id).tiers[0].from_eur : 0),
      "rec-letter": rec?.letter, "rec-cost": rec ? eur(rec.response_cost_eur) : "", "rec-left": rec ? eur(rec.residual_var_eur) : "",
      found: v.steps[1].foundNames?.join(" and ") || "", drafts: count(run.drafts.length || 2),
      "decision-min": `${minutes.slice(0, 4).reduce((a, b) => a + b, 0)} min`
    };
    document.querySelectorAll("#guide [data-fig]").forEach((el) => { const x = figs[el.dataset.fig]; if (x !== undefined && x !== null && x !== "") el.textContent = x; });
  }

  // The clock starts when the guide closes, with the tip on screen. Closing the guide moves nothing.
  guide.addEventListener("vc:guideclose", () => {
    startClock();
    if (document.activeElement === document.body) $("main").focus({ preventScroll: true });
  });

  // ---- go -----------------------------------------------------------------------------------------------
  const first = CASES.find((c) => slugOf(c) === getParam("case")) || CASES.find((c) => c.id === UI.defaultScenario) || CASES[0];
  const asked = STEP_IDS.includes(getParam("step")) ? getParam("step") : null;
  openCase(first);
  estimateAll();
  rested().then(() => {
    render();
    // The guide tells the lead case; its figures are written in the page and filled again here from the
    // run on screen when that is the lead case (tests/docs.mjs checks the written ones against the engine).
    if (first.id === UI.defaultScenario) fillGuide(S.view, S.run);
    fillEstimate();
    // A link to a step opens it once the run has come that far, or the furthest step it reached.
    if (asked) {
      const i = Math.min(STEP_IDS.indexOf(asked), S.view.steps.findLastIndex((st) => st.ready));
      shell.go(STEP_IDS[i], "code");
    }
    document.documentElement.dataset.boot = "ready";
    $("boot").dataset.state = "done";
    setTimeout(() => $("boot")?.remove(), 400);
  });
}
