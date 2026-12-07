# Gates: Rebate Hunter 9.0.0 on Vici 2.0

OWNS: index.html, favicon.svg, css/**, js/main.js, js/shell.js, js/view.js, js/story.js, js/glossary.js, js/keystore.js, js/source_health.js, js/live.js, js/estimate-worker.js, js/config.js, vici/**, tests/**, history/**, README.md, DEMO_SCRIPT.md, DESIGN.md, .github/workflows/tests.yml

Scope: Rebate Hunter rebuilt on Vici 2.0 (ViciDesign main bc5a0e6), the case unchanged, every gate of Victor's first-task message met and merged to main with the live site serving it.

Run every check from the repository's root, with a ViciDesign checkout of bc5a0e6 at ../ViciDesign and Playwright's global modules at /opt/node22/lib/node_modules.

- [x] G1: vici/ is Vici 2.0's dist/ and assets/ unchanged, no 1.x name is left, and Vici's page check passes on index.html
  CHECK: node ../ViciDesign/integrations/claude/skills/vici/scripts/check-page.mjs index.html
  EXPECT: PAGE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=cbb4cfb886b43b725e56940cd302d0b311a9c83dcc82a05ce768cb9f82a528ac; exit=0; EXPECT=matched; output-sha256=c385fa7c2d422dbcf4c7ed44ce32ada63a5fdb4661b1457d4b385d9e1c528778; output-bytes=317; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G2: the prototype's own 13 suites, brought to 2.0, all pass with Vici's checks required
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node tests/run-all.mjs --require-vici
  EXPECT: ALL SUITES PASSED (13 of 13)
  EVIDENCE: automatic-evidence=v1; definition-sha256=d1b14801d9afaf554d541e2376b64cdbc269ee5abf3a708ebcc7cf585d153a9c; exit=0; EXPECT=matched; output-sha256=738e6c9e93e6fe6c531b29896a77946f9b25f7b64e5d4c1526de2d59a1dbb56b; output-bytes=37966; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G3: no test file, suite or case of 8.0.0 was deleted or skipped (Play's case replaced, with its reason)
  CHECK: node history/no-test-dropped.mjs
  EXPECT: NO TEST DROPPED
  EVIDENCE: automatic-evidence=v1; definition-sha256=b0cc095905e2e8d232424a9ed68dd5ecf61533802c9f68c7a239436760ad199a; exit=0; EXPECT=matched; output-sha256=b1daa7288d04d4472f06a5690f9c47553b4093945b6fbb7d06bce2ac5513d6a5; output-bytes=327; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G4: the case is unchanged: engine, tools, agent, data and scripts are 7.2.0's, with 7.2.0's figures
  CHECK: node tests/fingerprint.mjs
  EXPECT: FINGERPRINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=2414341ea46ed70af1da1a346d464dc5ae6581d83a65a4ce94f465e2c8d0c9f5; exit=0; EXPECT=matched; output-sha256=6aa914cd34b685c25d70a4a8fddf72003ce18dcce1b91107053fdd0245f5dba7; output-bytes=358; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G5: nothing advances by itself: nine states held 30 s each, a planted auto-press caught
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/idle-gate.mjs
  EXPECT: IDLE GATE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=f7e880c04fcf4d61babe86490835bcc093ea72b5611bad39e290132331ace89b; exit=0; EXPECT=matched; output-sha256=e7fdb2e4008ad8c9562105c1b0301f3b5b2a9740194db636ff5a0694eaa9ec02; output-bytes=724; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G6: Vici's checks (exhibits, counts, byline, writing, panels, short forms, names, live dialog, no advance, storage) hold on every rendered screen of every case and path
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/run-checks.mjs
  EXPECT: RUN CHECKS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=bbd0c1f55f470425aebf655c3201c1e139da70de5f947a95694d061f5825615d; exit=0; EXPECT=matched; output-sha256=107a6649b44ecd8c8bfe9f69151f8ea8c84f5fe36bab42acd220485ee03e315b; output-bytes=822; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G7: the exhibit layout fits at 1280 × 720 and 1024 × 768: band on one row, claim in two lines, bar and byline in view, every option above the bar
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/layout.mjs
  EXPECT: LAYOUT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=62971878c75b9d6b934a9f9842de69e8f8bc90d017d7eb5ac4842456a32723b7; exit=0; EXPECT=matched; output-sha256=e41566fed5f2c15f99e7c09171c8ff24a96b10137f5ed867dd566f69211dbebf; output-bytes=163; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G8: the How it works guide passes Vici's browser test
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node history/guide-check.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=7197b20bcd8b1d80fac4e3bad54787c80b8403d09bd9e8da8804aaaae7146731; exit=0; EXPECT=matched; output-sha256=66c963a4e2142900a64d7ccc7d2018ec66268c0f3d5f3f879075c927c42ce230; output-bytes=148; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G9: the page icon is the card's icon, search, as the website's card gives it
  CHECK: node tests/page-icon.mjs
  EXPECT: The page icon matches Rebate Hunter's card on the website.
  EVIDENCE: automatic-evidence=v1; definition-sha256=d7be80f826d63f8d598b5f505798c04058910545f4139302621b63ba7da6d990; exit=0; EXPECT=matched; output-sha256=29dd5bdd21d2b0a01cab15117bf6f70ceee2205d03cb9e01f8dbbfd684217c5d; output-bytes=901; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G10: README, DEMO_SCRIPT and the guide agree with the engine, and name version 9.0.0
  CHECK: node tests/docs.mjs
  EXPECT: DOCS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=da61df6a3d67e16fa71295ffae1ac3b8863afa03071572dbbbe9f55afd91b9b1; exit=0; EXPECT=matched; output-sha256=f74e05fe19471040eb1ed919567aacdb43afb3acc53b634ff324bb4c9ca85c3a; output-bytes=608; shell=/bin/sh; cwd=/home/user/PROC-Rebate-Hunter; path=84613eccf05d/16 entries

- [x] G11: the review skills (impeccable audit, accessibility review, UX heuristics) have run on the page and every finding is fixed or answered
  EVIDENCE: 2026-12-07. impeccable audit (detect on the URL and files, manual a11y pass) found no blocking item; its advisories (Vici token colours outside DESIGN.md's frontmatter, the simulation's hatch) are intentional, and the phone stepper's 15 px targets are Vici's own (For Vici). UX heuristics scored about 9 of 10 with no major issue; hover-only titles were removed and contrast misses (3.82 on data-rest, 1.4 on info borders) fixed.

- [x] G12: an independent partner review of the page and the diff returns the verdict "ready"
  EVIDENCE: 2026-12-07, commit 830f6fd: VERDICT ready on the sixth round. Rounds one to five returned not ready; every finding was fixed (stale claim after a rejection, "claimed", "None", one name for Session cost, options and drafts above the bar, a way back after rejecting all, millions one way on screen, garbled account names in letters) with tests added for each. One low item left: Apex's look-alike memo shortens the account's name to "Apex Robotics".

- [x] G13: screenshots at 1920 × 1080, 1280 × 720 and 375 px, light and dark, are on the pull request
  EVIDENCE: history/screenshots/propose-{1920x1080,1280x720,375}-{light,dark}.png, the lead case at Propose, embedded in the pull request's description.

- [x] G14: CI is green on the pull request's head commit
  EVIDENCE: PR #6, commit bae67ca: both check runs "Case, engine, story, Vici's checks, lean, docs, and the presenter in Chromium" completed with success (2026-12-07). The commit that records this evidence changes only this file and is checked again before the merge.

- [ ] G15: merged by hand; GitHub Pages serves 9.0.0 and the Cisco case plays on the live site
  CHECK: NODE_PATH=/opt/node22/lib/node_modules node tests/live_site.mjs
  EXPECT: LIVE SITE OK
  EVIDENCE: pending
