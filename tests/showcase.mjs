// The presenter in Chromium, case by case, on Vici 2.0's screen. Every page is served from this folder;
// any request to another host is blocked and fails the case.
//   first    the first screen: the guide opens on start (Vici's own render check), the four key figures
//            answer before anything runs, the band (the card's icon and name, SIMULATION, the five steps,
//            How it works, the theme) on one row, the claim with its figure marked and one sentence under
//            it, the byline in the foot, Run it live opening Vici's live dialog with its start disabled,
//            no link to the repository
//   still    nothing advances by itself: no Play, the step holds behind the open guide and for 12 s
//            after it closes (history/idle-gate.mjs holds every step for 30 s), and it moves only with
//            → ← 1 to 5 and Home
//   turn     the decision bar under the exhibits says Your turn and holds one primary action with
//            vc-attention where the person decides or approves; after a decision it stays and offers
//            Next: Prepare; the end offers another case; the decision of every case
//   cases    six cases on every decision path: options A, B, C and doing nothing approved, every
//            draft approved, the key figures moved with the old value struck through, the log, no record
//            id and no broken word on any screen, nothing sent
//   keeps    the threshold race at Calculate, the AI notice beside both live controls, nothing sent
//            without approval, the decision log with times
//   layout   every step at 1920 × 1080 and 1280 × 720 in both themes: no overflow, no cut-off or small
//            text, the bar and the byline in view, the exhibits above the bar, at Propose every option
//            above it; and 375 px wide, where the screen flows as a page and the stepper shows its
//            numbers alone (Vici's phone stepper); screenshots for a look
// Usage: node tests/showcase.mjs [case…]
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { APP_ROOT, ONLY, launchBrowser, serveStatic, openApp, outDir, viciDir, REQUIRE_VICI } from "./lib/harness.mjs";

const run = (name) => ONLY.length === 0 || ONLY.includes(name);
const OUT = await outDir("showcase");
const { base: BASE, close } = await serveStatic(APP_ROOT, 0);
const browser = await launchBrowser();
const results = [];
const result = (name, problems, note) => { results.push({ name, problems, note }); console.log(`${problems.length ? "FAIL" : "PASS"}  ${name}${problems.length ? "" : `: ${note}`}`); for (const p of problems) console.log(`        - ${p}`); };

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ["world.js", "scenarios.js", "reference_cases.js"]) vm.runInContext(readFileSync(path.join(APP_ROOT, "data", f), "utf8"), sandbox);
const { WORLD, SCENARIOS, REFERENCE_CASES } = sandbox.window;
const slug = (sc) => sc.short.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const IDS = new Set(["KONZS"]);
for (const v of WORLD.vendors) { IDS.add(v.id); if (v.tax_id) IDS.add(v.tax_id); }
for (const x of [...WORLD.agreements, ...WORLD.groups, ...WORLD.company_codes]) IDS.add(x.id);
for (const x of [...WORLD.groups, ...(WORLD.register || [])]) if (x.lei) IDS.add(x.lei);
const ID = new RegExp(`(?<![\\w-])(${[...IDS].map(String).filter((s) => s.length >= 4).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}|L-\\d{5})(?![\\w-])`);
const current = (p) => p.evaluate(() => document.querySelector("#steps .vc-step--current")?.dataset.step);
const waitStep = (p, id, ms = 15000) => p.waitForFunction((s) => document.querySelector("#steps .vc-step--current")?.dataset.step === s, id, { timeout: ms });
const closeGuide = async (p) => { if (await p.evaluate(() => document.querySelector("dialog.vc-guide")?.open)) { await p.keyboard.press("Escape"); await p.waitForTimeout(250); } };
/** The decision bar: its title and words, its buttons (which is primary, which draws attention), where it sits. */
const bar = (p) => p.evaluate(() => {
  const m = document.querySelector("#move");
  const r = m.getBoundingClientRect();
  return {
    title: document.querySelector("#move-title").innerText.trim(), text: m.innerText.replace(/\s+/g, " ").trim(), visible: r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + 1,
    buttons: [...m.querySelectorAll("button")].map((b) => ({ text: b.innerText.trim(), primary: !/vc-button--(secondary|ghost|outline|danger)/.test(b.className), attention: b.classList.contains("vc-attention") }))
  };
});
/** On a desk the exhibits scroll inside the body, which ends above the bar; at Propose every option and the exhibit's source line stand above it, at Prepare every draft. */
const aboveBar = (p) => p.evaluate(() => {
  const out = [];
  const top = document.querySelector("#move").getBoundingClientRect().top;
  const body = document.querySelector(".vc-screen__body").getBoundingClientRect();
  if (body.bottom > top + 1) out.push(`the exhibits run under the bar (${Math.round(body.bottom)} > ${Math.round(top)})`);
  const opts = [...document.querySelectorAll(".option")];
  const low = opts.filter((o) => o.getBoundingClientRect().bottom > top + 1);
  if (opts.length && low.length) out.push(`${low.length} of ${opts.length} options under the bar (${low.map((o) => o.dataset.option).join(", ")})`);
  const drafts = [...document.querySelectorAll(".draft")].filter((d) => d.getClientRects().length);
  const under = drafts.filter((d) => d.getBoundingClientRect().bottom > top + 1);
  if (drafts.length && under.length) out.push(`${under.length} of ${drafts.length} drafts under the bar`);
  const source = opts.length ? opts[0].closest("figure")?.querySelector(".vc-exhibit__source") : null;
  if (source && source.getBoundingClientRect().bottom > top + 1) out.push(`the options' source line under the bar (${Math.round(source.getBoundingClientRect().bottom)} > ${Math.round(top)})`);
  return out;
});
const tileOf = (p, name) => p.evaluate((n) => {
  const v = document.querySelector(`[data-vc-kpi="${n}"] .vc-stat__value`).cloneNode(true);
  v.querySelectorAll(".vc-stat__was").forEach((x) => x.remove());
  v.querySelectorAll(".vc-stat__unit").forEach((x) => x.prepend(" "));
  return v.textContent.replace(/\s+/g, " ").trim();
}, name);

// ---- first: the first screen ------------------------------------------------------------------------
if (run("first")) {
  const problems = [];
  const dir = viciDir();
  if (dir) {
    // Run beside this process, not blocking it: the page is served from here.
    const out = await new Promise((resolve) => {
      const child = spawn(process.execPath, [path.join(dir, "scripts", "check-guide-render.mjs"), BASE], { env: process.env });
      let text = "";
      child.stdout.on("data", (d) => { text += d; });
      child.stderr.on("data", (d) => { text += d; });
      child.on("close", () => resolve(text));
    });
    if (!/GUIDE BEHAVIOUR OK/.test(out)) problems.push(`Vici's guide check: ${out.trim().split("\n").slice(-4).join(" | ")}`);
  } else if (REQUIRE_VICI) problems.push("no ViciDesign checkout for Vici's guide check");
  const p = await openApp(browser, BASE, {});
  const tiles = [];
  for (const n of ["Rebate at stake", "Claim deadline", "Detection to decision", "Session cost"]) tiles.push(`${n}=${await tileOf(p, n)}`);
  const f = await p.evaluate(() => {
    const band = document.querySelector("header.vc-header");
    const brand = band.querySelector(".vc-header__brand");
    const foot = document.querySelector("footer.vc-screen__foot");
    const claim = document.querySelector("h1.vc-claim");
    return {
      guideOpen: document.querySelector("dialog.vc-guide").open,
      name: brand?.textContent.trim(), icon: !!brand?.querySelector(".vc-icon--search"),
      mode: document.querySelector("#mode-text")?.textContent.trim(), how: band.querySelector("[data-vc-guide-open]")?.innerText.trim(),
      toggle: !!band.querySelector("[data-vc-theme-toggle]"),
      rows: (() => { const mids = [".vc-header__brand", "#mode-tag", "#steps", "[data-vc-guide-open]", "[data-vc-theme-toggle]"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return (r.top + r.bottom) / 2; }); return Math.max(...mids) - Math.min(...mids) <= 16 ? 1 : 2; })(),
      claim: claim?.innerText.trim(), mark: claim?.querySelector("mark")?.innerText.trim(),
      sentence: claim?.nextElementSibling?.innerText.trim(), byline: foot?.querySelector(".vc-byline")?.innerText.replace(/\s+/g, " ").trim(),
      footInView: foot ? foot.getBoundingClientRect().bottom <= innerHeight + 1 : false,
      steps: [...band.querySelectorAll("#steps .vc-step")].map((li) => li.querySelector(".vc-step__label").textContent.trim()),
      play: !!document.querySelector("#play, [data-play]"),
      links: [...document.querySelectorAll("a[href]")].map((a) => a.href)
    };
  });
  if (!f.guideOpen) problems.push("the guide did not open on start");
  const wantTiles = ["Rebate at stake=€2.14M", "Claim deadline=31 days", "Detection to decision=0:00", "Session cost=≈ €0.14"];
  if (tiles.join("|") !== wantTiles.join("|")) problems.push(`the key figures read ${tiles.join(", ")}`);
  if (f.name !== "Rebate Hunter" || !f.icon) problems.push(`the band shows "${f.name}" ${f.icon ? "with" : "without"} the search icon`);
  if (f.mode !== "SIMULATION") problems.push(`the mode reads "${f.mode}"`);
  if (f.how !== "How it works" || !f.toggle) problems.push(`How it works reads "${f.how}", theme toggle ${f.toggle}`);
  if (f.rows > 1) problems.push("the band's parts sit on more than one row");
  if (!f.mark || !f.claim.includes(f.mark) || !/€/.test(f.mark)) problems.push(`the claim reads "${f.claim}" with "${f.mark}" marked`);
  if (!/rebate/i.test(f.sentence || "") || !/fictional/i.test(f.sentence || "")) problems.push(`the sentence under the claim reads "${f.sentence}"`);
  if (!/^Built by Victor Pflüger/.test(f.byline || "") || !f.footInView) problems.push(`the byline reads "${f.byline}", in view ${f.footInView}`);
  if (f.steps.join("|") !== "Spot|Check|Calculate|Propose|Prepare") problems.push(`the band's steps read ${f.steps.join(", ")}`);
  if (f.play) problems.push("a Play control is on the page");
  const own = f.links.filter((h) => /github\.com|PROC-Rebate-Hunter/i.test(h));
  if (own.length) problems.push(`links to ${own.join(", ")}`);
  await closeGuide(p);
  await p.click("#run-live");
  await p.waitForSelector("#live[open]");
  const d = await p.evaluate(() => {
    const dlg = document.querySelector("#live");
    return { start: dlg.querySelector("#live-start")?.disabled, key: dlg.querySelector("#live-key")?.type, text: dlg.innerText, form: !!dlg.querySelector("form") };
  });
  if (d.start !== true || d.key !== "password" || d.form) problems.push(`the live dialog: start disabled ${d.start}, key field ${d.key}, form ${d.form}`);
  if (!/You are interacting with an AI system/.test(d.text) || !/€/.test(d.text)) problems.push("the live dialog lacks the AI notice or the estimate");
  await p.keyboard.press("Escape");
  await p.screenshot({ path: path.join(OUT, "first-1280.png") });
  if (p.external.length) problems.push(`requests to other hosts: ${p.external.join(", ")}`);
  if (p.errors.length) problems.push(`page errors: ${p.errors.join(" | ")}`);
  await p.context().close();
  result("first", problems, "the guide opens on start, four key figures before anything runs, the band on one row, the claim with its figure, the byline in view, the live dialog with its start disabled");
}

// ---- still: nothing advances by itself -----------------------------------------------------------------
let held = 0;
if (run("still")) {
  const problems = [];
  const p = await openApp(browser, BASE, {});
  await p.waitForTimeout(3000);
  if ((await current(p)) !== "spot") problems.push("the page moved while the guide was open");
  await closeGuide(p);
  const t0 = Date.now();
  await p.waitForTimeout(12000);
  held = (Date.now() - t0) / 1000;
  if ((await current(p)) !== "spot") problems.push(`the page left step 1 by itself within ${held.toFixed(0)} s`);
  if (await p.evaluate(() => !!document.querySelector("#play, [data-play]"))) problems.push("a Play control is on the page");
  const keys = [["ArrowRight", "check"], ["PageDown", "calculate"], ["ArrowLeft", "check"], ["PageUp", "spot"], ["4", "propose"], ["Home", "spot"]];
  for (const [key, want] of keys) {
    await p.keyboard.press(key);
    await p.waitForTimeout(250);
    const now = await current(p);
    if (now !== want) problems.push(`${key} went to ${now}, not ${want}`);
  }
  await p.keyboard.press("Space");
  await p.waitForTimeout(3000);
  if ((await current(p)) !== "spot") problems.push("Space moved the page");
  if (p.external.length || p.errors.length) problems.push(`requests ${p.external.join(", ")} errors ${p.errors.join(" | ")}`);
  await p.context().close();
  result("still", problems, `no Play; step 1 held behind the guide and ${held.toFixed(0)} s after it; → ← PageDown PageUp 4 and Home move, Space does not`);
}

// ---- turn: the decision bar ----------------------------------------------------------------------------
if (run("turn")) {
  const problems = [];
  const expectTurn = async (p, where, ms = 600) => {
    await p.waitForTimeout(ms);
    const b = await bar(p);
    const primaries = b.buttons.filter((x) => x.primary);
    const outside = await p.evaluate(() => [...document.querySelectorAll("button.vc-button")].filter((x) => !x.closest("#move, dialog") && x.getClientRects().length && !/vc-button--(secondary|ghost|outline|danger)/.test(x.className)).map((x) => x.innerText.trim()));
    if (b.title !== "Your turn") problems.push(`${where}: the bar's title is "${b.title}"`);
    if (primaries.length !== 1 || !primaries[0].attention) problems.push(`${where}: ${primaries.length} primary actions, attention ${primaries[0]?.attention}`);
    if (outside.length) problems.push(`${where}: a primary button outside the bar: ${outside.join(", ")}`);
    if (!b.visible) problems.push(`${where}: the bar is out of view`);
    for (const x of await aboveBar(p)) problems.push(`${where}: ${x}`);
    return b;
  };
  {
    const p = await openApp(browser, BASE, { query: "?guide=0&step=propose" });
    const b = await expectTurn(p, "lead case, the decision");
    if (!/Approve option A/.test(b.text)) problems.push(`the decision's bar reads "${b.text}"`);
    await p.click("#move button.vc-attention");
    await p.waitForTimeout(1500);
    if ((await current(p)) !== "propose") problems.push("the page left Propose by itself after the decision");
    const after = await expectTurn(p, "lead case, decided");
    if (!/Next: Prepare/.test(after.text)) problems.push(`after the decision the bar reads "${after.text}"`);
    await p.click("#move button.vc-attention");
    await waitStep(p, "prepare");
    await expectTurn(p, "lead case, the drafts");
    await p.click("#move button.vc-attention");
    await p.waitForTimeout(800);
    const done = await bar(p);
    if (done.title !== "Done" || !/Another case/.test(done.text) || done.buttons.some((x) => x.attention)) problems.push(`after the drafts the bar reads "${done.title}: ${done.text}"`);
    await p.context().close();
  }
  for (const sc of SCENARIOS) {
    const p = await openApp(browser, BASE, { query: `?guide=0&case=${slug(sc)}&step=propose` });
    if ((await current(p)) !== "propose") problems.push(`${sc.short}: ?step=propose shows ${await current(p)}`);
    else {
      await expectTurn(p, `${sc.short}, the decision`);
      await p.click("#move button.vc-attention");
      await p.waitForTimeout(600);
      await p.click("#move button.vc-attention");
      await waitStep(p, "prepare").catch(() => problems.push(`${sc.short}: Next did not lead to Prepare`));
      await expectTurn(p, `${sc.short}, the drafts`);
    }
    if (p.errors.length) problems.push(`${sc.short}: ${p.errors.join(" | ")}`);
    await p.context().close();
  }
  result("turn", problems, `Your turn with one primary action and vc-attention at the decision, after it (it stays) and at the drafts, the end, and at the decision and the drafts of ${SCENARIOS.length} cases`);
}

// ---- cases: every decision path ------------------------------------------------------------------------
if (run("cases")) {
  const problems = [];
  let screens = 0;
  for (const sc of SCENARIOS) {
    for (const choice of [...REFERENCE_CASES[sc.id].finding.variants.map((v) => v.variant_id), "baseline"]) {
      const where = `${sc.short}, ${choice}`;
      const p = await openApp(browser, BASE, { query: `?guide=0&case=${slug(sc)}&step=propose` });
      const before = await tileOf(p, "Rebate at stake");
      await p.click(`[data-option="${choice}"] button[data-action="approve"]`);
      await p.waitForTimeout(300);
      await p.click("#move button.vc-attention").catch(() => problems.push(`${where}: no Next after the decision`));
      await waitStep(p, "prepare").catch(() => problems.push(`${where}: Next did not lead to Prepare`));
      await p.waitForTimeout(300);
      for (let k = 0; k < 3; k++) { const a = p.locator("#move button.vc-attention"); if (!(await a.count())) break; await a.first().click(); await p.waitForTimeout(400); }
      const after = await p.evaluate(() => ({
        was: document.querySelector('[data-vc-kpi="Rebate at stake"] .vc-stat__was')?.textContent.trim() || null,
        drafts: [...document.querySelectorAll(".draft")].map((d) => d.dataset.status), log: document.querySelectorAll(".log li").length, bar: document.querySelector("#move").innerText
      }));
      const tile = await tileOf(p, "Rebate at stake");
      if (choice !== "baseline" && after.was !== before) problems.push(`${where}: the stake does not strike through ${before} (${tile}, was ${after.was})`);
      if (after.drafts.some((x) => x !== "approved")) problems.push(`${where}: drafts left ${after.drafts.join(", ")}`);
      if (after.log < 1 + after.drafts.length) problems.push(`${where}: ${after.log} log entries`);
      if (!/Nothing was sent|nothing goes to/i.test(after.bar)) problems.push(`${where}: the end does not say nothing was sent`);
      for (const [i] of ["spot", "check", "calculate", "propose", "prepare"].entries()) {
        await p.click(`#steps .vc-step:nth-child(${i + 1}) .vc-step__button`);
        await p.waitForTimeout(120);
        await p.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
        const text = await p.evaluate(() => document.body.innerText);
        screens += 1;
        const id = text.match(ID);
        if (id) problems.push(`${where}, step ${i + 1}: record id ${id[1]} on screen`);
        if (/\b(undefined|NaN|null)\b|\{\{/.test(text)) problems.push(`${where}, step ${i + 1}: a broken word on screen`);
      }
      if (p.external.length || p.errors.length) problems.push(`${where}: requests ${p.external.join(", ")} errors ${p.errors.join(" | ")}`);
      await p.context().close();
    }
  }
  result("cases", problems, `${screens} screens of ${SCENARIOS.length} cases on every decision path: key figures moved, drafts approved, logged, nothing sent, no record id`);
}

// ---- keeps: the race, the AI notice, nothing sent, the log ----------------------------------------------
if (run("keeps")) {
  const problems = [];
  const p = await openApp(browser, BASE, { query: "?guide=0&step=calculate" });
  const race = await p.evaluate(() => [...document.querySelectorAll(".race .race-row")].map((r) => ({ text: r.innerText.replace(/\s+/g, " "), counted: r.querySelectorAll(".seg--counted").length, missed: r.querySelectorAll(".seg--missed").length, tiers: r.querySelectorAll(".race-tier").length, first: r.querySelectorAll(".race-first").length })));
  const closed = race.find((r) => /Closed year/.test(r.text));
  if (!closed || closed.counted !== 2 || closed.missed !== 3 || closed.tiers !== 1 || closed.first !== 1 || !/€52\.4M/.test(closed.text) || !/€1\.05M owed/.test(closed.text)) problems.push(`the closed year's race reads ${JSON.stringify(closed)}`);
  const live = await p.evaluate(() => [...document.querySelectorAll("[data-vc-live]")].map((el) => ({ id: el.id, notice: [...el.parentElement.children].some((x) => x.matches(".vc-tag--feature") && /You are interacting with an AI system/.test(x.textContent)) })));
  if (live.length < 2 || live.some((l) => !l.notice)) problems.push(`live controls and their notices: ${JSON.stringify(live)}`);
  await p.click("#steps .vc-step:nth-child(4) .vc-step__button");
  await p.click("#move button.vc-attention");
  await p.waitForTimeout(300);
  await p.click("#move button.vc-attention");
  await p.waitForSelector(".draft", { timeout: 10000 });
  await p.waitForTimeout(300);
  const pending = await p.evaluate(() => [...document.querySelectorAll(".draft")].map((d) => d.dataset.status));
  if (!pending.length || pending.some((x) => x !== "pending")) problems.push(`the drafts do not wait: ${pending.join(", ")}`);
  await p.click("#move button.vc-attention");
  await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelector(".log").open = true; });
  const log = await p.evaluate(() => [...document.querySelectorAll(".log li")].map((li) => ({ text: li.innerText.trim(), time: !!li.querySelector("time") })));
  if (log.length < 3 || log.some((l) => !l.time) || !/approved option A/.test(log[0]?.text || "")) problems.push(`the log reads ${JSON.stringify(log)}`);
  if (p.external.length || p.errors.length) problems.push(`requests ${p.external.join(", ")} errors ${p.errors.join(" | ")}`);
  await p.context().close();
  result("keeps", problems, "the threshold race with the first estimate, the AI notice beside both live controls, drafts that wait, nothing sent, a log with times");
}

// ---- layout: three sizes, two themes --------------------------------------------------------------------
if (run("layout")) {
  const problems = [];
  for (const [width, height] of [[1920, 1080], [1280, 720], [375, 812]]) {
    const desk = width >= 1000;
    for (const dark of [false, true]) {
      const at = `${width}x${height} ${dark ? "dark" : "light"}`;
      const p = await openApp(browser, BASE, { width, height, dark, query: "?guide=0" });
      if ((await p.evaluate(() => document.documentElement.dataset.theme)) !== (dark ? "dark" : "light")) problems.push(`${at}: the theme is not ${dark ? "dark" : "light"}`);
      for (const [i, id] of ["spot", "check", "calculate", "propose", "prepare"].entries()) {
        if (id === "prepare") { await p.click("#move button.vc-attention"); await p.waitForTimeout(300); await p.click("#move button.vc-attention"); await waitStep(p, "prepare"); await p.waitForTimeout(500); }
        else { await p.click(`#steps .vc-step:nth-child(${i + 1}) .vc-step__button`); await p.waitForTimeout(350); }
        const r = await p.evaluate((onDesk) => {
          const out = [];
          if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`the page is ${document.documentElement.scrollWidth} px wide`);
          if (onDesk && document.documentElement.scrollHeight > innerHeight + 1) out.push(`the page scrolls to ${document.documentElement.scrollHeight} px`);
          const visible = (el) => { const cs = getComputedStyle(el); return el.getClientRects().length && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("dialog:not([open]), [hidden], .vc-visually-hidden, details:not([open]) > :not(summary)"); };
          for (const el of document.querySelectorAll("body *")) {
            if (!visible(el) || el.closest("dialog, svg") || el.matches("script, style")) continue;
            if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
            const cs = getComputedStyle(el);
            const size = parseFloat(cs.fontSize);
            if (size < 12) out.push(`${size} px text: "${el.textContent.trim().slice(0, 40)}"`);
            if ((cs.overflowX === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 1 && !el.closest(".seg") && !(innerWidth < 600 && el.closest(".vc-step__label"))) out.push(`cut off: "${el.textContent.trim().slice(0, 40)}"`);
            if (el.closest("#story") && !el.closest(".vc-tag, .log, figcaption, .vc-exhibit__source, button") && size < 14) out.push(`story text at ${size} px: "${el.textContent.trim().slice(0, 40)}"`);
          }
          for (const el of document.querySelectorAll("main *")) if (visible(el) && el.getBoundingClientRect().right > innerWidth + 1 && !el.closest(".vc-table-wrap, .vc-stepper")) { out.push(`spills past the window: ${el.className || el.tagName}`); break; }
          if (onDesk) {
            const m = document.querySelector("#move").getBoundingClientRect();
            if (m.bottom > innerHeight + 1 || m.top < 0) out.push("the bar is out of view");
            const f = document.querySelector(".vc-screen__foot").getBoundingClientRect();
            if (f.bottom > innerHeight + 1) out.push("the byline is out of view");
          }
          return [...new Set(out)];
        }, desk);
        for (const x of r) problems.push(`${at}, ${id}: ${x}`);
        if (desk) for (const x of await aboveBar(p)) problems.push(`${at}, ${id}: ${x}`);
        await p.screenshot({ path: path.join(OUT, `${width}-${dark ? "dark" : "light"}-${i + 1}-${id}.png`), fullPage: !desk });
      }
      if (p.external.length || p.errors.length) problems.push(`${at}: requests ${p.external.join(", ")} errors ${p.errors.join(" | ")}`);
      await p.context().close();
    }
  }
  result("layout", problems, `five steps at 1920 × 1080, 1280 × 720 and 375 px, light and dark: nothing overflows, no cut-off or small text, the bar, the byline and every option in view on a desk; screenshots in ${OUT}`);
}

await browser.close();
await close();
const failed = results.filter((r) => r.problems.length);
console.log(`\n${results.length - failed.length} of ${results.length} showcase cases passed.`);
if (failed.length) process.exit(1);
console.log("SHOWCASE OK");
