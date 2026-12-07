# Rebate Hunter: the five-minute demo

**For** a chief procurement officer, a head of procurement or a finance controller. **Goal:** after five minutes they can repeat one sentence: *"The agent found €2.14M in rebates nobody had claimed, corrected its own first count of €0, and a person approved the claim in minutes; nothing was sent."*

## The four figures beside the claim

| Figure | What it shows | In the demo |
|---|---|---|
| Rebate at stake | What is lost if nobody claims, then what is left after your decision | €2.14M, then €0 |
| Claim deadline | Days until the first claim lapses | 31 days, then none |
| Detection to decision | From the tip on screen to your approval, measured on the page | about 4 minutes |
| Session cost | What a live run would cost in model fees; the replay costs €0 | ≈ €0.14 on Sonnet 5.5 |

## Before the call

1. Chrome or Edge, full screen (F11), standard zoom, light theme, notifications off.
2. Walk the five steps once. The simulation needs no key and no network.
3. The guide opens on start; close it with Start. A link to a step, such as `?step=check`, opens that step.
4. For a live run, bring an Anthropic API (application programming interface) key from a workspace with a spend limit; the simulation is the fallback.

## The five minutes

The guide's last chapter, *How to present*. Nothing moves until you do: the decision bar under the exhibits always names the next button, → or a clicker moves on, ← goes back, and the numbers in the band jump to a step.

1. **Spot. Point at the four figures.** Close the guide with Start. (1 min)
   “€2.14M in rebates at stake, and the first claim lapses in 31 days.”
2. **Check. Press Next: Check.** Point at Splunk, found by the agent, in exhibit 2.1. (1 min)
   “The tip names two acquired companies. The register finds a third, Splunk.”
3. **Calculate. The first count was wrong.** Press Next: Calculate. Point at the struck-through €0 and the dashed first estimate on the bar. (1 min)
   “With the two from the tip, Cisco reaches €48M, short of €50M: €0. With Splunk, €52.4M: €1.05M owed for the closed year, €2.14M with this year's.”
4. **Propose. Press Approve option A.** It sits in the decision bar; the first figure falls to €0 and the clock stops. (1 min)
   “For €17,100 we claim all of it. A person decides, in about 4 min.”
5. **Prepare. Press Next: Prepare, then Approve both.** Then open the decision log. (1 min)
   “Two drafts wait for a person; nothing is sent. Live, this costs about €0.14.”

## Questions you will get

**Is this real data?** No. GlobalCorp SE and its purchases are invented; Cisco, its acquisitions and their dates are real. In production the accounts come from the enterprise resource planning (ERP) system and the groups from a corporate register.

**How does it know Splunk belongs to Cisco?** Only the subscription register joins an account to a group, never a similar name, and a second source confirms each company. The Apex case shows a look-alike that is another company.

**Why did the agent first say €0?** The two companies the tip named leave Cisco short of the threshold. Before accepting that, it checked the register, found Splunk and corrected the figure.

**Is the money recovered?** Not yet. Approving decides the claim; the rebate counts as recovered once Cisco pays.

**What does the AI decide?** Nothing. An engine computes every figure, the agent checks and drafts, a person approves.

## If something goes wrong

- **The page stays on its loading screen.** It was opened from a file; serve the folder over http.
- **A live run stops early.** The decision bar says why: the key, the network, 40 model calls or the cap. Back to the simulation replays the case.
- **You went one step too far.** Press ← to go back. Start this case again opens it afresh.
- **Someone asks about a close deadline.** Open Schneider and AVEVA from the case menu: its claim lapses in 9 days.
