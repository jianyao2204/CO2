---
title: "AI in Corporate Real Estate: What Our Peers Use and What It Means for Our Systems"
---

**Status:** Draft v3, for internal check · **As of:** 3 December 2026 · **Prepared by:** [[D01 author name and team]] · **For:** senior management · **Purpose:** for information; no decision requested

> **For information.** This is a directional study. It sets out how AI is changing corporate real estate work, which tools our peers use, and what that means for our own systems. Our principle is that **transaction management, planning and project management stay inside our own ecosystem**; outside tools are benchmarks we learn from, not systems we hand our work to. Section 7 lists the team's next steps.

# Executive summary

Our team runs four workstreams: transaction management (TM), project management (PM), Planning, and Workplace design. Each year we handle [[D02 annual volume: number of leases managed, fit-out projects, test fits, seats planned]].

In 2026, AI stopped being a software feature and became a structural shift for real estate. Brokerage shares fell 19–24% in February, and AI labs launched enterprise ventures. Many occupiers now use third-party AI platforms for leases and seat plans. We will not: our lease and space data, and the decisions built on them, stay inside our own systems. The question is what we should learn from these tools, and which of their capabilities we should build into our own systems.

Our answer: **study how peers use AI, then build the capabilities that matter into our own systems, starting with TM and Planning. Workplace design is the one area where trying outside tools is sensible, because a test fit is a design output, not a core record.**

1. **The tools are maturing fastest where our core data sits.** Planning and TM tools are already used by large occupiers. We see this as a benchmark of what our own systems should be able to do, not as a reason to adopt them.
2. **Four capabilities matter most for our systems:** AI lease abstraction and critical-date alerts (TM); seat plans built from booking and badge data rather than headcount ratios (Planning); owner-side checks of contractor costs and quantities (PM); and AI test fits (Workplace design).
3. **We have most of the data these capabilities need.** We already hold lease records, booking and badge data, and floor plans. The gap is in our systems, not our data: [[D03 one-line summary of what our TM and Planning systems can and cannot do today]].
4. **Workplace design can trial outside tools now.** AI test-fit tools cut a two-week task to under 24 hours, by the vendors' own account. A trial on live projects would tell us whether that holds for our work.
5. **Our providers are automating, so our fees should fall.** We will raise this as contracts renew; we spend [[D04 annual spend with brokers, designers and project managers]] with them a year.

**Figure 1. Planning and Workplace design are the most mature for AI; PM lags**

*Our four workstreams by market AI maturity, with tools peers use and our approach*

![](figures/fig-01-overview.png){width=100%}

# 1. Why this matters now

In 2026, investors, AI labs and our own service providers started treating AI as a structural shift for real estate, not a feature.

**Figure 2. In 2026 AI moved from a software feature to a structural shift**

*Key market events in 2026*

![](figures/fig-02-timeline.png){width=100%}

Sources: [brokerage sell-off](https://www.globest.com/amp/2026/02/18/ai-jitters-slam-cre-brokerage-stocks/), [AI lab ventures](https://www.bisnow.com/news/national/proptech/real-estate-giants-deals-openai-anthropic-enterprise-ai-partnerships-herald-end-plug-and-play-proptech-134751), [Motif](https://aecmag.com/bim/inside-motif-the-agent-native-bim-platform/), [CBRE forecast](https://www.cbre.com/press-releases/cbre-analysis-ais-growth-net-positive-us-office-market), [Trebellar](https://commercialobserver.com/2026/10/trebellar-series-a/). [[V01 Source for "data vendors plug into AI assistants, 16 Jun – 12 Oct 2026": find and cite]]

**So what for us:** the market is moving whether or not we adopt outside tools. If our own systems stand still, the gap between what we can do and what peers can do will widen each year.

# 2. Our principle: core work stays in our ecosystem

TM, Planning and PM hold our most sensitive data: lease terms, costs, headcount, and how people use our buildings. That data, and the decisions made from it, stay inside our own systems. We use outside tools in three ways only.

| Route | What it means | Where we use it | Does our data leave our systems? |
|---|---|---|---|
| **Learn** | Study what outside tools and peers do, and turn the best ideas into requirements for our own systems | TM, Planning, PM | No |
| **Build or integrate** | Add the capability to our own systems, either by building it or by connecting an AI component that runs inside our environment | TM, Planning, PM | No [[J01 IT to confirm which AI components can run inside our environment]] |
| **Trial** | Use an outside tool for a bounded task whose output is a design, not a core record | Workplace design only | Only the inputs for that task, such as a floor plan and a brief [[J02 legal and IT security to confirm floor plans may be shared]] |

**Figure 3. Three workstreams stay inside our systems; only design trials outside tools**

*Our approach per workstream*

![](figures/fig-03-approach.png){width=100%}

# 3. What our peers are using

Readiness in the market is uneven. Planning and Workplace design tools are in live use; lease tools are maturing; fit-out tools are still built for contractors rather than occupiers.

We rated market maturity in each workstream against four criteria. A workstream is **High** if it meets at least three, **Medium** if two, **Low** if one or none.

| Criterion | Planning | Workplace design | TM | PM |
|---|---|---|---|---|
| AI products in live use by corporate occupiers | Yes | Yes | Yes | No [[V02 confirm]] |
| Independent (non-vendor) evidence of results | [[V03]] | Yes: JLL Design uses laiout in all studios | [[V04]] | No |
| Works with data occupiers already hold | Yes: booking and badge data | Yes: floor plans, briefs | Yes: lease records | Partly |
| Built for occupiers rather than landlords or contractors | Yes | Yes | Mostly (Prophia is landlord-focused) | No: built for contractors |
| **Market maturity** | **High** | **High** | **Medium** | **Low** |

[[J03 Author to confirm each cell; ratings may move once V02–V04 are checked]]

What peers use the tools for, and what we can learn from them:

| Workstream | What peers use | What the tools do | What we learn for our own system |
|---|---|---|---|
| Planning | Kadence SpaceOps, OfficeSpace, Serraview, VergeSense | Plan seats from booking, badge and sensor data; AI agents draft stack plans in minutes; forecast space needs | Seat plans should start from measured use, not headcount ratios. Our booking and badge data can do this inside our system. |
| TM | Occupier, Visual Lease, CoStar Real Estate Manager, Prophia | AI extraction of 120+ lease clauses, reviewed by people; critical-date alerts; market comps beside our own leases | Lease abstraction and alerts are now standard. Our lease system should offer them, with a person checking every output. |
| PM | Procore AI, Togal.AI | Draft RFIs, review specifications, take quantities off drawings | An owner-side check of contractor quantities is the gap; no tool yet does this for occupiers. |
| Workplace design | qbiq, laiout, Motif, Autodesk Forma | Generate test fits, layouts and editable design models from a brief | Test fits are becoming fast and cheap. This is where a trial with outside tools makes sense. |

**Which of our peers use which tools.** [[V05 For each company in our peer group (D05), list the AI tools it uses in TM, Planning, PM and Workplace design, with results where published, and a source for each]]

# 4. What it means for our systems

The four capabilities below matter most. For TM, Planning and PM we would build them into our own systems; for Workplace design we would trial outside tools first.

| Capability | Workstream | How peers get it | Our system today | How we would get it |
|---|---|---|---|---|
| AI lease abstraction and critical-date alerts | TM | Lease platforms (Occupier, Visual Lease) | [[D06 does our lease system abstract leases or flag critical dates today?]] | Build or integrate into our lease system |
| Seat plans from booking and badge data | Planning | Workplace platforms (Kadence, OfficeSpace) | [[D07 how seat plans are made today, and what booking and badge data we hold]] | Build or integrate into our planning system |
| Owner-side check of contractor quantities and costs | PM | Contractor tools (Togal.AI, Procore AI) | [[D08 how we check contractor bids today]] | Build lightly in our own tools |
| AI test fits | Workplace design | Test-fit tools (qbiq, laiout, Motif) | Test fits done by designers in about 2 weeks [[D09 confirm]] | Trial outside tools on live projects |

Where the value would come from, using our own volumes. We cut vendor-reported savings by half, because none has been tested by us.

| Capability | Our baseline today | What AI changes (vendor-reported) | Annual value for us (after 50% cut) | Confidence |
|---|---|---|---|---|
| Test fits | [[D10 test fits per year]] at [[D11 average cost and weeks per test fit]] | From about 2 weeks to under 24 hours; JLL Design reports 50% less test-fit time with laiout | [[D12]] | Low until the trial |
| Seat planning | [[D13 seats, average utilisation %, annual cost per seat]] | Seats allocated from booking and badge data, not headcount ratios | [[D14 value of seats freed or space avoided]] | Low |
| Lease abstraction | [[D15 leases managed, staff hours a year on abstraction and critical dates]] | AI abstraction of 120+ clauses, reviewed by people | [[D16]] | Medium |
| Provider fees | [[D04]] | Providers' own costs fall as they automate | [[D17 target fee reduction %, to be set by procurement]] | Low |
| **Total** | | | **[[D18 total, as a range]]** | |

Method: value = our annual volume × saving per unit × 50%. [[J04 Author to confirm the 50% cut, or replace it with a figure from finance]]

**Figure 4. AI turns a two-week test fit into a next-day one**

*Office design workflow, today versus with AI test-fit tools*

![](figures/fig-04-workflow.png){width=100%}

*Vendor-reported timings; JLL Design reports 50% less test-fit time with laiout.*

# 5. The more disruptive shifts

Five shifts go beyond adding AI features to existing software. Two need attention now, and the first supports our in-house principle.

**Figure 5. Two shifts need attention now; space demand is one to plan for**

*Our assessment of each shift by impact on our team and time to impact*

![](figures/fig-05-matrix.png){width=100%}

1. **Build our own tools.** AI has made it much cheaper to build software. One 55-person real estate firm replaced Salesforce with a custom AI-built app for about $300 a month. [[V06 replace the current source (Crypto Briefing) with the original Fortune article, or drop the example]] JLL warns that fully in-house AI projects succeed about a third of the time, so we should build in small steps.
2. **AI-generated design.** [Motif](https://aecmag.com/bim/inside-motif-the-agent-native-bim-platform/) builds editable design models with AI agents, starting with office fit-outs, at $150 per user per month. It is not yet proven against Revit.
3. **Occupier AI platforms.** [Trebellar](https://commercialobserver.com/2026/10/trebellar-series-a/) turns leases, utilisation and costs into portfolio recommendations for Meta, Uber and Merck. It is still early-stage; for us it is a model of how our own data could be joined up.
4. **Shift in space demand.** Planning seats by headcount and a fixed ratio will become less reliable (Figure 6).
5. **AI lease negotiation.** No credible product exists; brokers use AI for summaries and notes, not negotiation.

**Figure 6. AI is changing how space is used, not how much: few plan to cut**

*CBRE 2026 occupier surveys, Americas and Asia Pacific*

![](figures/fig-06-stats.png){width=100%}

Sources: [CBRE Americas survey](https://www.cbre.com/press-releases/office-attendance-expectations-rise-faster-than-workplace-investment), [CBRE Asia Pacific survey](https://www.cbre.com/insights/reports/2026-asia-pacific-office-occupier-survey).

**So what for us:** our planning system should plan seats from how space is used, not from static headcount.

# 6. Risks of our approach

Keeping core work in-house protects our data, but it puts the pace of change in our own hands. [[J05 likelihood ratings are the author's judgement; confirm]]

| Risk | Likelihood | Impact | How we manage it | Owner |
|---|---|---|---|---|
| Our systems fall behind what peers get from outside platforms | Medium | High | Review peers each year (Section 7); keep a prioritised list of capabilities to build | [[D19]] |
| We lack the people or budget to build AI into our systems | Medium | High | Start with one capability each in TM and Planning; integrate proven AI components rather than build from scratch | [[D19]] |
| Our own data is not clean enough for AI (for example, gaps in lease records or badge data) | Medium | Medium | Check data quality as part of the gap review | [[D19]] |
| AI output is wrong (for example, a misread lease clause) | Medium | Medium | A person reviews every AI output; no AI output goes straight into a contract | System owners |
| Floor plans shared in the design trial are misused | Low | Medium | Legal and IT security approval before the trial; contracts that bar reuse of our data | [[D20]] |
| Internal AI tools multiply with no owner | High | Medium | Name one owner and set build rules | [[D19]] |
| AI projects get cancelled: Gartner expects over 40% of agentic AI projects to be cancelled by end-2027 | Medium | Low | Build in small steps with checkpoints | Team lead |

# 7. Next steps

No decision is requested. The team plans the following in 2027. [[J06 Author to confirm these fit within existing resources; if not, they become a request in a later paper]]

1. **Study our peers (Q1).** Talk to [[D05 peer companies]] about the AI tools they use in each workstream, what results they see, and what they would do differently.
2. **Review our own systems against the capability map (Q1).** For TM, Planning and PM, list which of the capabilities in Section 4 our systems lack, and what it would take to add them.
3. **Trial AI test fits in Workplace design (Q2–Q3).** Run qbiq, laiout or Motif alongside our designers on [[D21 one or two live projects]], once legal and IT security approve.
4. **Build or integrate the first capabilities (Q3–Q4).** Start with one in TM and one in Planning, chosen from the gap review.
5. **Formalise internal AI tools and raise fees with providers (throughout).** Name an owner for internal AI tools, and use providers' falling costs in fee talks.

**Figure 7. A 2027 path from studying peers to building into our own systems**

*Indicative plan; for information*

![](figures/fig-07-roadmap.png){width=100%}

Points for discussion:

- Which of our peers should the study cover, and can we get introductions?
- Who should own AI in our systems: our team, IT, or a shared role?
- Do we already have the approvals to share floor plans with an outside test-fit tool?

# Appendix A. What to watch in 2027

Next year, AI moves from stand-alone helpers into the systems occupiers already use. The highlighted items bear directly on the capabilities in Section 4.

**Figure 8. In 2027, AI moves from planning aids into core systems**

*What to watch next year, by workstream*

![](figures/fig-08-watch.png){width=100%}

*Risk to watch: Gartner expects over 40% of agentic AI projects to be cancelled by end-2027.* [[V07 add the Gartner source link]] Each item comes from a vendor roadmap or market research cited in this paper; dates are not yet confirmed by the vendors.

# Appendix B. Tools reviewed

Fifteen tools show what AI can now do in our four workstreams. For TM, Planning and PM they are benchmarks for our own systems. Only the Workplace design tools are candidates for a trial.

| Logo | Tool | Workstream | Role for us | What it is | Capability worth learning from |
|--------------------|--------------|----------------|---------------|----------------|-------------------|
| ![](figures/wordmarks/kadence.png){width=1.0in} | [Kadence SpaceOps](https://kadence.co/) | Planning | Benchmark | AI space planning built on real booking behaviour | Ask "how many desks does this team need?" and get a seating plan drafted in plain language |
| ![](figures/wordmarks/officespace.png){width=1.0in} | [OfficeSpace AI Canvas](https://www.officespacesoftware.com/) | Planning | Benchmark | Workplace platform with a team of AI planning agents | Space Planning Agent builds stack plans from badge and booking data in minutes |
| ![](figures/wordmarks/vergesense.png){width=1.0in} | [VergeSense](https://www.vergesense.com/) | Planning | Benchmark | Occupancy sensing plus predictive planning | Forecasts space needs from measured occupancy and feeds an existing IWMS |
| ![](figures/wordmarks/serraview.png){width=1.0in} | [Serraview by Eptura](https://eptura.com/) | Planning | Benchmark | Enterprise IWMS with AI agents | Portfolio Insights Agent models consolidation scenarios from occupancy patterns |
| ![](figures/wordmarks/qbiq.png){width=1.0in} | [qbiq](https://www.qbiq.ai/) | Workplace design | Trial candidate [[V10 available in our region?]] | AI test fits with 3D tours and Revit files within 24 hours | A full test-fit package per floor, to benchmark against our designers on cost and time |
| ![](figures/wordmarks/laiout.png){width=1.0in} | [laiout](https://www.laiout.co/) | Workplace design | Trial candidate [[V11 available in our region?]] | AI floor-plan generator used across all JLL Design studios | Code-aware layout options in minutes, with capacity and cost per option |
| ![](figures/wordmarks/motif.png){width=1.0in} | [Motif](https://motif.io/) | Workplace design | Trial candidate [[V12 available in our region?]] | Browser-based BIM where AI agents build and check the model | AI-generated walls, schedules and code checks for interior fit-outs |
| ![](figures/wordmarks/forma.png){width=1.0in} | [Autodesk Forma](https://www.autodesk.com/products/forma/overview) | Workplace design | Watch | Autodesk's early-stage design platform | Building Layout Explorer (experimental) generates floor-plan options |
| ![](figures/wordmarks/occupier.png){width=1.0in} | [Occupier](https://www.occupier.com/) | TM | Benchmark | Lease administration, accounting and deal pipeline built for tenants | AI extraction of 120+ lease clauses, reviewed by people, plus critical-date alerts |
| ![](figures/wordmarks/visuallease.png){width=1.0in} | [Visual Lease](https://visuallease.com/) | TM | Benchmark | Lease administration and accounting for corporate portfolios | AI lease abstraction and portfolio questions on top of lease records |
| ![](figures/wordmarks/costar.png){width=1.0in} | [CoStar Real Estate Manager](https://www.costar.com/products/real-estate-manager) | TM | Benchmark | Lease management and accounting with CoStar market data | Market comps alongside a firm's own leases when preparing renewals |
| ![](figures/wordmarks/prophia.png){width=1.0in} | [Prophia](https://www.prophia.com/) | TM | Benchmark | AI lease abstraction and lease data management | Fast abstraction of legacy leases; mainly landlord-focused |
| ![](figures/wordmarks/procore.png){width=1.0in} | [Procore AI](https://www.procore.com/ai) | PM | Benchmark | Construction platform with built-in AI agents | RFI drafting and spec review; new owner tools for capital planning |
| ![](figures/wordmarks/togal.png){width=1.0in} | [Togal.AI](https://www.togal.ai/) | PM | Benchmark | AI quantity take-off from drawings | Independent check of contractor quantities in fit-out bids |
| ![](figures/wordmarks/trebellar.png){width=1.0in} | [Trebellar](https://trebellar.com/) | Portfolio | Benchmark | AI decision platform for corporate occupiers | One data layer for leases, occupancy and cost, with AI scenario modelling |

**Regional alternatives for the design trial.** This review did not cover Asia Pacific or China-based tools. [[V13 Name one or two regional AI test-fit tools that are available in our region and store data where our rules require, with a one-line description and source]]

# Appendix C. Method and evidence

We graded every figure in this paper by how far it can be relied on.

| Grade | Meaning | Examples in this paper |
|---|---|---|
| A: reliable | Reported facts from trade press, company filings or the firms' own announcements | Funding rounds, launch dates, share-price moves, CBRE survey results |
| B: indicative | Third-party reports of results at named firms | JLL Design's 50% reduction in test-fit time |
| C: vendor claim | Performance figures from the vendor, untested by us | "Under 24 hours" test fits, "in minutes" stack plans |

Maturity ratings in Section 3 and placements in Figure 5 are our own judgement, using the criteria stated. All tools reviewed are North American, European or Israeli. [[V14 Every source below re-checked: link works, date and figure match the text]]

Sources:

- [Bisnow: Blackstone, Brookfield bet on custom AI](https://www.bisnow.com/news/national/proptech/real-estate-giants-deals-openai-anthropic-enterprise-ai-partnerships-herald-end-plug-and-play-proptech-134751)
- [GlobeSt: AI jitters slam CRE brokerage stocks](https://www.globest.com/amp/2026/02/18/ai-jitters-slam-cre-brokerage-stocks/)
- [CBRE: AI's impact on office demand](https://www.cbre.com/insights/reports/ais-impact-on-office-demand)
- [CBRE: 2026 Americas office occupier sentiment survey](https://www.cbre.com/press-releases/office-attendance-expectations-rise-faster-than-workplace-investment)
- [CBRE: 2026 Asia Pacific office occupier survey](https://www.cbre.com/insights/reports/2026-asia-pacific-office-occupier-survey)
- [JLL: Where AI is changing jobs](https://www.jll.com/en-ca/insights/artificial-intelligence-and-its-implications-for-real-estate)
- [JLL: Surviving the SaaSpocalypse](https://www.jll.com/en-us/guides/surviving-the-saaspocalypse)
- [AEC Magazine: Inside Motif](https://aecmag.com/bim/inside-motif-the-agent-native-bim-platform/)
- [Develop3D: Autodesk shows its AI hand](https://develop3d.com/cad/autodesk-shows-its-ai-hand/)
- [Commercial Observer: Trebellar Series A](https://commercialobserver.com/2026/10/trebellar-series-a/)
- [Procore: new AI experience](https://www.procore.com/press/new-procore-ai-experience-embeds-datagrid-into-procore)
- [Kadence SpaceOps](https://kadence.co/?p=39136)
- [OfficeSpace AI Canvas](https://www.officespacesoftware.com/news/officespace-advances-ai-canvas/)
- [qbiq vs TestFit](https://www.qbiq.ai/blog/qbiq-vs-testfit-which-ai-space-planning-tool-is-right-for-you)
- [Dezeen: laiout and JLL Design](https://dezeen.com/2026/09/03/laiout-ai-floor-plan-generator-jll-design)
- [Construction Executive: Augmenta school project](https://constructionexec.com/article/augmenta-designs-entire-elementary-school-electrical-system-with-ai/)
- [Fortune via Crypto Briefing: small firms replace Salesforce](https://cryptobriefing.com/small-firms-replace-salesforce-hubspot-claude-code-ai/) [[V06]]
