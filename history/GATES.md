# Gates: Rebate Hunter 9.0.0 on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/main.js, js/shell.js, js/view.js, js/story.js, js/glossary.js, js/keystore.js, js/source_health.js, js/live.js, js/estimate-worker.js, js/config.js, vici/**, tests/**, history/**, README.md, DEMO_SCRIPT.md, DESIGN.md, .github/workflows/tests.yml

Scope: Rebate Hunter rebuilt on Vici 2.0 (ViciDesign main bc5a0e6), the case unchanged, every gate of Victor's first-task message met and merged to main with the live site serving it.

Run every check from the repository's root, with a ViciDesign checkout of bc5a0e6 at ../ViciDesign and Playwright's global modules at /opt/node22/lib/node_modules.

- [ ] G1: vici/ is Vici 2.0's dist/ and assets/ unchanged, no 1.x name is left, and Vici's page check passes on index.html
  CHECK: node ../ViciDesign/integrations/claude/skills/vici/scripts/check-page.mjs index.html
  EXPECT: PAGE OK
  EVIDENCE: pending

- [ ] G2: the prototype's own 13 suites, brought to 2.0, all pass with Vici's checks required
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES PASSED \(13 of 13\)
  EVIDENCE: pending

- [ ] G3: no test file, suite or case of 8.0.0 was deleted or skipped (Play's case replaced, with its reason)
  CHECK: node history/no-test-dropped.mjs
  EXPECT: NO TEST DROPPED
  EVIDENCE: pending

- [ ] G4: the case is unchanged: engine, tools, agent, data and scripts are 7.2.0's, with 7.2.0's figures
  CHECK: node tests/fingerprint.mjs
  EXPECT: FINGERPRINT OK
  EVIDENCE: pending

- [ ] G5: nothing advances by itself: nine states held 30 s each, a planted auto-press caught
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/idle-gate.mjs
  EXPECT: IDLE GATE OK
  EVIDENCE: pending

- [ ] G6: Vici's checks (exhibits, counts, byline, writing, panels, short forms, names, live dialog, no advance, storage) hold on every rendered screen of every case and path
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/run-checks.mjs
  EXPECT: RUN CHECKS OK
  EVIDENCE: pending

- [ ] G7: the exhibit layout fits at 1280 × 720 and 1024 × 768: band on one row, claim in two lines, bar and byline in view, every option above the bar
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/layout.mjs
  EXPECT: LAYOUT OK
  EVIDENCE: pending

- [ ] G8: the How it works guide passes Vici's browser test
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/guide-check.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: pending

- [ ] G9: the page icon is the card's icon, search, as the website's card gives it
  CHECK: node tests/page-icon.mjs
  EXPECT: The page icon matches Rebate Hunter's card on the website\.
  EVIDENCE: pending

- [ ] G10: README, DEMO_SCRIPT and the guide agree with the engine, and name version 9.0.0
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: pending

- [ ] G11: the review skills (impeccable audit, accessibility review, UX heuristics) have run on the page and every finding is fixed or answered
  EVIDENCE: pending

- [ ] G12: an independent partner review of the page and the diff returns the verdict "ready"
  EVIDENCE: pending

- [ ] G13: screenshots at 1920 × 1080, 1280 × 720 and 375 px, light and dark, are on the pull request
  EVIDENCE: pending

- [ ] G14: CI is green on the pull request's head commit
  EVIDENCE: pending

- [ ] G15: merged by hand; GitHub Pages serves 9.0.0 and the Cisco case plays on the live site
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node tests/live_site.mjs
  EXPECT: LIVE SITE OK
  EVIDENCE: pending
