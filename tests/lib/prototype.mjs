// What differs between the prototypes in the shared Vici tests (tests/tokens.mjs, tests/hexagon.mjs and
// tests/page-icon.mjs). Those files are the same in Rebate Hunter, Navigator, Timetable Translator and
// Repack Pilot; this file is the one place that is not. Everything here is Rebate Hunter's.

/** The prototype's name, as on its page and on its card on Victor's website. */
export const NAME = "Rebate Hunter";

/**
 * Colour pairs only this prototype draws (the shared shell's pairs are in tests/tokens.mjs):
 * [what, foreground token, background token, kind]. kind "text" needs 4.5:1, "mark" (a line, an icon,
 * a control's border, a bar) 3:1 (WCAG 2.2, 1.4.3 and 1.4.11). Tokens are Vici's, without "--vc-".
 */
export const COLOUR_PAIRS = [
  // The threshold race: its card (surface), its track (bg-subtle), the segments on the track.
  ["Race: what the year-end report counted, on the track", "data-rest", "bg-subtle", "mark"],
  ["Race: what it missed, on the track", "data-point", "bg-subtle", "mark"],
  ["Race: counted against missed, side by side", "data-rest", "data-point", "mark"],
  ["Race: an account's name on what was counted", "text", "data-rest", "text"],
  ["Race: an account's name on what was missed", "on-accent", "data-point", "text"],
  ["Race: a rebate tier's line, on the card", "text-muted", "surface", "mark"],
  ["Race: a tier reached, its line, on the card", "text", "surface", "mark"],
  ["Race: a tier's threshold and rate", "text-muted", "surface", "text"],
  ["Race: the first estimate's mark, on the track", "info-text", "bg-subtle", "mark"],
  ["Race: the first estimate's label", "info-text", "info-bg", "text"],
  ["Race: the bar's total, on its label", "text", "bg", "text"],
  ["Race: what a year is worth, the figure at stake", "point", "surface", "text"],
  ["Race: what a year is worth, the small print", "text-muted", "surface", "text"],
  // Who belongs: the members table on its card.
  ["Members: an account the report counts, its swatch", "data-rest", "surface", "mark"],
  ["Members: an account the report misses, its swatch", "data-point", "surface", "mark"],
  ["Members: a look-alike in another group, its outline", "border-strong", "surface", "mark"],
  ["Members: missed, in the report's column", "point", "surface", "text"],
  ["Members: named in the tip, its tag", "info-text", "info-bg", "text"],
  // The story: the figures at Calculate, the options, the drafts, the bar that asks.
  ["Calculate: the first estimate, struck through", "info-text", "bg-subtle", "text"],
  ["Calculate: the verified count", "point", "bg-subtle", "text"],
  ["Calculate: the notes under both", "text-muted", "bg-subtle", "text"],
  ["Calculate: the first estimate's rule", "info-solid", "bg-subtle", "mark"],
  ["Propose: the recommended option's frame", "info-solid", "surface", "mark"],
  ["Prepare: a draft waiting, its frame", "info-solid", "surface", "mark"],
  ["Calculate: the verified count's rule", "data-point", "bg-subtle", "mark"],
  ["Propose: the option approved, on its tint", "text", "surface-selected", "text"],
  ["Propose: the option approved, its frame", "accent", "surface", "mark"],
  ["Propose: the approved option's letter", "on-accent", "accent", "text"],
  ["Propose: an option's letter", "text", "bg-subtle", "text"],
  ["Propose: an option not chosen", "text-muted", "surface", "text"],
  ["Prepare: a draft approved, on its tint", "text", "surface-selected", "text"],
  ["Prepare: a draft's icon", "info-text", "surface", "mark"],
  ["The agent's summary on its tint", "text", "info-bg", "text"],
  ["The bar while the agent works, its title", "info-text", "surface", "text"],
  // The key figures.
  ["A key figure: the marked figure", "point", "surface", "text"],
  ["A key figure: its label and note", "text-muted", "surface", "text"]
];

/**
 * Colours that must stay apart, beyond the shared ones in tests/tokens.mjs: [what, token, token].
 * The test reports how far apart they stay under colour-vision deficiency; it does not fail on them.
 */
export const SEPARATIONS = [
  ["Race: counted (data at rest) vs missed (the point)", "data-rest", "data-point"],
  ["Race: the first estimate (info) vs missed (the point)", "info-text", "data-point"]
];

/**
 * The hexagon test's tour of the app (tests/hexagon.mjs): the guide, every step of the lead case, its
 * decision and drafts, the end, the case menu and the live-run dialog. The page has just been opened, so
 * the guide opens on start. visit(name, { settle }) checks the page as it is, settle ms (250) after the step.
 */
export async function hexagonTour(page, visit) {
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await page.waitForSelector("dialog.vc-guide[open]", { timeout: 10000 });
  await visit("the guide, opened on start");
  await page.click("dialog.vc-guide .vc-guide__rail .vc-step__button >> nth=-1");
  await visit("the guide's talk track");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog.vc-guide")?.open, null, { timeout: 5000 }).catch(() => {});
  for (const [i, id] of ["spot", "check", "calculate", "propose"].entries()) {
    await page.click(`#steps .vc-step:nth-child(${i + 1}) .vc-step__button`);
    await visit(`step ${i + 1}, ${id}`);
  }
  await page.click("#move button.vc-attention");
  await visit("step 4, decided");
  await page.click("#move button.vc-attention");
  await page.waitForFunction(() => document.querySelector("#steps .vc-step--current")?.dataset.step === "prepare", null, { timeout: 15000 });
  await visit("step 5, the drafts waiting");
  await page.click("#move button.vc-attention");
  await page.waitForFunction(() => document.querySelector("#move-title")?.textContent.trim() === "Done", null, { timeout: 15000 });
  await page.evaluate(() => document.querySelectorAll("#story details").forEach((d) => { d.open = true; }));
  await visit("the end, the summary and the log open");
  await page.click("#case-button");
  await visit("the case menu");
  await page.keyboard.press("Escape");
  await page.click("#run-live");
  await page.waitForSelector("#live[open]", { timeout: 5000 });
  await visit("the live-run dialog");
  await page.keyboard.press("Escape");
}

/**
 * The page icon (tests/page-icon.mjs): the icon and kind of this prototype's card on Victor's website
 * (VictorPflueger/VIP, data/prototypes.js), and favicon.svg exactly: that icon, as Vici 2.0 draws it,
 * on the merlot tile of Vici's own favicon, drawn for small sizes. Vici 2.0 has no hexagon cell; the
 * band and the loading screen show the icon itself beside the name.
 */
export const PAGE_ICON = {
  icon: "search",
  kind: "prototype",
  path: "M3.5 3.5 H15.5 V15.5 H3.5 Z M15.5 15.5 L20.5 20.5",
  favicon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- Rebate Hunter's page icon: Vici 2.0's search icon, the icon of its card on Victor Pflüger's
       website (VictorPflueger/VIP, data/prototypes.js), on the merlot tile of Vici's own favicon
       (#250010, its icon in cream #f3ebe7). Drawn larger and bolder than in the band so that it
       still reads at 16 px. -->
  <path d="M0 0H120V120H0Z" fill="#250010"/>
  <g transform="translate(7.2 7.2) scale(4.4)" fill="none" stroke="#f3ebe7" stroke-width="2.6" stroke-linecap="butt" stroke-linejoin="miter">
    <path d="M3.5 3.5 H15.5 V15.5 H3.5 Z M15.5 15.5 L20.5 20.5"/>
  </g>
</svg>
`
};
