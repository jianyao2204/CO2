#!/usr/bin/env python3
"""Build briefing.html: a self-contained (offline, emailable) HTML version of
content.md with every logo embedded as base64.

Usage: python3 build.py   (needs Pillow)
"""
import base64
import io
import pathlib
from datetime import date

from PIL import Image, ImageChops

HERE = pathlib.Path(__file__).resolve().parent
ICONS = HERE / "logos" / "icons"
WORDS = HERE / "logos" / "originals"


# --------------------------------------------------------------------------
# Logos
# --------------------------------------------------------------------------
def _b64png(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def _flatten(path: pathlib.Path) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    bg.alpha_composite(im)
    return bg.convert("RGB")


def _icon(name: str) -> str:
    im = _flatten(ICONS / f"{name}.png").resize((48, 48), Image.LANCZOS)
    return _b64png(im)


def _wordmark(file: str) -> str:
    im = _flatten(WORDS / file)
    # trim surrounding white space so all wordmarks sit at the same visual size
    diff = ImageChops.difference(im, Image.new("RGB", im.size, (255, 255, 255)))
    diff = diff.convert("L").point(lambda v: 255 if v > 18 else 0)
    box = diff.getbbox()
    if box:
        pad = 4
        box = (max(box[0] - pad, 0), max(box[1] - pad, 0),
               min(box[2] + pad, im.width), min(box[3] + pad, im.height))
        im = im.crop(box)
    im.thumbnail((360, 72), Image.LANCZOS)
    return _b64png(im)


# key -> (display name, icon file, wordmark file)
TOOLS = {
    "kadence": ("Kadence SpaceOps", "kadence", "kadence.png"),
    "officespace": ("OfficeSpace AI", "officespace", "officespace.png"),
    "serraview": ("Serraview", "serraview", "serraview.png"),
    "vergesense": ("VergeSense", "vergesense", "vergesense.png"),
    "qbiq": ("qbiq", "qbiq", "qbiq.png"),
    "laiout": ("laiout", "laiout", "laiout.png"),
    "forma": ("Autodesk Forma", "forma", "forma.png"),
    "motif": ("Motif", "motif", "motif.png"),
    "occupier": ("Occupier", "occupier", "occupier.png"),
    "visuallease": ("Visual Lease", "visuallease", "visuallease.png"),
    "costar": ("CoStar REM", "costar", "costar-rem.png"),
    "prophia": ("Prophia", "prophia", "prophia.png"),
    "procore": ("Procore AI", "procore", "procore.png"),
    "togal": ("Togal.AI", "togal", "togal.png"),
    "trebellar": ("Trebellar", "trebellar", "trebellar.png"),
    "cbre": ("CBRE", "cbre", "cbre.png"),
}
ICON = {k: _icon(v[1]) for k, v in TOOLS.items()}
WORD = {k: _wordmark(v[2]) for k, v in TOOLS.items()}


def logo(key: str, cls: str = "lg") -> str:
    return f'<img class="{cls}" src="{ICON[key]}" alt="{TOOLS[key][0]} logo">'


def badge(text: str) -> str:
    """Neutral two-letter badge, same footprint as a logo (events with no product)."""
    return f'<span class="lg badge">{text}</span>'


def tool(key: str, name: str | None = None) -> str:
    return f'<li>{logo(key)}<span>{name or TOOLS[key][0]}</span></li>'


# --------------------------------------------------------------------------
# Graphics
# --------------------------------------------------------------------------
def fig(title: str, subtitle: str, body: str, foot: str = "") -> str:
    foot_html = f'<p class="fig-foot">{foot}</p>' if foot else ""
    return (f'<figure class="fig"><figcaption><p class="fig-title">{title}</p>'
            f'<p class="fig-sub">{subtitle}</p></figcaption>{body}{foot_html}</figure>')


def g1_overview() -> str:
    cards = [
        ("Planning", "high", "High", ["kadence", "officespace", "serraview", "vergesense"], "Boost"),
        ("Workplace design", "high", "High", ["qbiq", "laiout", "forma"], "Pilot, then decide"),
        ("TM <span class='muted'>(transactions)</span>", "med", "Medium",
         ["occupier", "visuallease", "costar", "prophia"], "Buy"),
        ("PM <span class='muted'>(projects)</span>", "low", "Low", ["procore", "togal"], "Build lightly"),
    ]
    out = []
    for name, lvl, lbl, tools, appr in cards:
        lis = "".join(tool(t) for t in tools)
        out.append(f'''<div class="card ov">
  <p class="h15">{name}</p>
  <span class="pill {lvl}">{lbl} maturity</span>
  <ul class="tools">{lis}</ul>
  <div class="ov-foot"><p class="lbl">Approach</p><p class="h13">{appr}</p></div>
</div>''')
    return fig("Planning and workplace design are ready for AI; PM lags",
               "Our four workstreams by AI maturity, with representative tools and our approach",
               f'<div class="row4">{"".join(out)}</div>')


def g2_timeline() -> str:
    start, end = date(2026, 2, 1), date(2027, 1, 1)
    span = (end - start).days

    def pct(d: date) -> float:
        return (d - start).days / span * 100

    months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    ticks = "".join(
        f'<span class="tick" style="left:{pct(date(2026, i + 2, 1)):.2f}%">'
        f'<span>{m}</span></span>' for i, m in enumerate(months))

    events = [
        (badge("BR"), "Brokerage shares fall 19–24%", "Advisory and research seen as exposed",
         [date(2026, 2, 10)], "10 Feb", False),
        (badge("AI"), "AI labs launch enterprise ventures", "Custom AI becomes an option for big firms",
         [date(2026, 5, 4)], "4 May", False),
        (badge("DV"), "Data vendors plug into AI assistants", "Industry data usable inside general AI",
         [date(2026, 6, 16), date(2026, 10, 12)], "16 Jun – 12 Oct", False),
        (logo("motif"), "Motif launches AI-native design", "AI agents build editable design models",
         [date(2026, 9, 8)], "8 Sep", False),
        (logo("cbre"), "CBRE: AI a net positive for office", "Demand shifts in kind, not in size",
         [date(2026, 9, 9)], "9 Sep", False),
        (logo("trebellar"), "Trebellar raises $18M", "AI built for occupier teams like ours",
         [date(2026, 9, 24)], "24 Sep", True),
    ]
    rows = []
    for mark, name, impl, dates, dlabel, hi in events:
        if len(dates) == 2:
            a, b = pct(dates[0]), pct(dates[1])
            plot = (f'<span class="span-bar" style="left:{a:.2f}%;width:{b - a:.2f}%"></span>'
                    f'<span class="dia" style="left:{a:.2f}%"></span>'
                    f'<span class="dia" style="left:{b:.2f}%"></span>'
                    f'<span class="dlabel" style="left:{b:.2f}%">{dlabel}</span>')
        else:
            a = pct(dates[0])
            side = "dlabel left" if a > 70 else "dlabel"
            plot = (f'<span class="dia" style="left:{a:.2f}%"></span>'
                    f'<span class="{side}" style="left:{a:.2f}%">{dlabel}</span>')
        rows.append(f'''<div class="tl-row{' hi' if hi else ''}">
  <div class="tl-ev">{mark}<div><p class="h13">{name}</p><p class="s11">{impl}</p></div></div>
  <div class="tl-plot">{plot}</div>
</div>''')
    body = f'''<div class="card tl">
  {"".join(rows)}
  <div class="tl-row axis"><div class="tl-ev"></div><div class="tl-plot">{ticks}</div></div>
</div>'''
    return fig("In 2026 AI moved from a software feature to a structural shift",
               "Key market events, February to November 2026", body)


def g3_workflow() -> str:
    def row(label, steps):
        cells = []
        for i, (h, s, acc) in enumerate(steps):
            if i:
                cells.append('<span class="arrow" aria-hidden="true"></span>')
            cells.append(f'<div class="card step{" acc" if acc else ""}">'
                         f'<p class="h13">{h}</p><p class="s11">{s}</p></div>')
        return f'<div class="wf-row"><p class="wf-lbl">{label}</p><div class="wf-steps">{"".join(cells)}</div></div>'

    body = (row("Today", [("Brief", "Headcount, needs", False), ("Test fit", "About 2 weeks", False),
                          ("Revisions", "Several rounds", False), ("Drawings", "Manual CAD/BIM", False)])
            + row("With AI", [("Brief", "Same inputs", False), ("AI test fits", "Under 24 hours", True),
                              ("Refine", "Edit AI options", False), ("Drawings", "AI-assisted BIM", False)]))
    return fig("AI turns a two-week test fit into a next-day one",
               "Office design workflow, today versus with AI test-fit tools",
               f'<div class="wf">{body}</div>',
               "Vendor-reported timings; JLL Design reports 50% less test-fit time with laiout")


def g4_matrix() -> str:
    # (num, title, note, x%, y% from top, accent)
    dots = [
        (1, "Build our own tools", "Low cost, fits our processes", 4, 14, True),
        (2, "AI-generated design", "Motif, Autodesk Neural CAD", 4, 34, True),
        (3, "Occupier AI platforms", "For example, Trebellar", 38, 30, False),
        (4, "Shift in space demand", "Headcount ratios weaken", 70, 9, False),
        (5, "AI lease negotiation", "No credible product yet", 64, 74, False),
    ]
    pts = "".join(
        f'<div class="mx-pt{" acc" if acc else ""}" style="left:{x}%;top:{y}%">'
        f'<span class="num">{n}</span><div><p class="h13">{t}</p><p class="s11">{note}</p></div></div>'
        for n, t, note, x, y, acc in dots)
    body = f'''<div class="mx-wrap">
  <div class="mx-y"><span>Higher</span><span class="mx-yt">Impact on our team</span><span>Lower</span></div>
  <div class="mx-main">
    <div class="mx">
      <div class="q q1"><span class="ql">Act now</span></div>
      <div class="q q2"><span class="ql">Plan for</span></div>
      <div class="q q3"><span class="ql">Use as needed</span></div>
      <div class="q q4"><span class="ql">Monitor</span></div>
      {pts}
    </div>
    <div class="mx-x"><span style="left:0">Now</span><span style="left:50%;transform:translateX(-50%)">1–2 years</span><span style="right:0">3+ years</span></div>
    <p class="mx-xt">Time to impact</p>
  </div>
</div>'''
    return fig("Two shifts need action now; space demand is one to plan for",
               "Advisor's assessment of each shift by impact on our team and time to impact", body)


def g5_stats() -> str:
    tiles = [("23%", "already see AI shape<br>space planning", False),
             ("37%", "expect AI-driven<br>headcount cuts", False),
             ("4%", "of those plan big space<br>cuts in 3 years", True),
             ("50%", "in Asia Pacific expect<br>their space to grow", False)]
    out = "".join(f'<div class="card stat{" acc" if a else ""}"><p class="big">{n}</p><p class="s13">{l}</p></div>'
                  for n, l, a in tiles)
    return fig("AI is changing how space is used, not how much: few plan to cut",
               "CBRE 2026 occupier surveys, Americas and Asia Pacific", f'<div class="row4">{out}</div>')


def g6_watch() -> str:
    lanes = [
        ("Planning", "Space and seats",
         [("Behaviour-based seat planning", "AI agents plan from booking data", True),
          ("Headcount ratios weaken", "AI decouples output from headcount", False)]),
        ("Workplace design", "Test fits and BIM",
         [("Motif opens API and agents", "API, SDK and agent tools planned", True),
          ("Neural CAD reaches Forma", "Autodesk AI generates BIM elements", False)]),
        ("TM", "Transactions, leases",
         [("Lease data in AI assistants", "Vendors connect to Claude, ChatGPT", False),
          ("CoStar AI search expands", "Planned for CoStar and LoopNet", False)]),
        ("PM", "Fit-out projects",
         [("AI designs building systems", "Augmenta moves beyond electrical", False),
          ("Owner-side AI in Procore", "Concept and capital planning tools", False)]),
    ]
    rows = []
    for name, sub, cards in lanes:
        cs = "".join(f'<div class="card wcard{" acc" if a else ""}"><p class="h13">{t}</p><p class="s11">{d}</p></div>'
                     for t, d, a in cards)
        rows.append(f'<div class="lane"><div class="lane-lbl"><p class="h13">{name}</p>'
                    f'<p class="s11">{sub}</p></div>{cs}</div>')
    return fig("In 2027, AI moves from planning aids into our core systems",
               "What to watch next year, by workstream", f'<div class="lanes">{"".join(rows)}</div>',
               "Risk to watch: Gartner expects over 40% of agentic AI projects to be cancelled by end-2027")


def g7_spectrum() -> str:
    cards = [("Buy", "TM (transactions)", "Vendor runs it", "Standard, regulated", False),
             ("Boost", "Planning", "Tool plus our data", "Our rules on top", False),
             ("Pilot, then decide", "Workplace design", "Test before buying", "Fast-becoming standard", False),
             ("Build lightly", "PM workflows", "We own and maintain", "Unique to our work", True)]
    out = "".join(f'<div class="card sp{" acc" if a else ""}"><p class="h15">{h}</p>'
                  f'<span class="pill ws">{w}</span><p class="s13">{l1}</p><p class="s13">{l2}</p></div>'
                  for h, w, l1, l2, a in cards)
    body = f'''<div class="row4">{out}</div>
<div class="dbl"><span class="s11">Vendor carries more risk</span><span class="dbl-line" aria-hidden="true"><svg class="ah l" viewBox="0 0 8 10"><path d="M7 1 2 5l5 4"/></svg><span class="ln"></span><svg class="ah r" viewBox="0 0 8 10"><path d="M1 1l5 4-5 4"/></svg></span><span class="s11">We carry more risk</span></div>'''
    return fig("The further right, the more of the risk we own",
               "Recommended approach per workstream, from buy to build", body,
               f'Watch, not yet act: occupier AI platforms such as {logo("trebellar", "lg sm")} Trebellar for portfolio decisions')


def g8_roadmap() -> str:
    pilots = "".join(logo(k) for k in ["qbiq", "laiout", "motif", "kadence", "officespace"])
    body = f'''<div class="rm">
  <div class="card ph acc"><p class="lbl">Q1 2027</p><p class="h15">Decide and set up</p>
    <ul class="dots"><li>Approve budget and owner</li><li>Confirm data approvals</li></ul></div>
  <div class="gate"><span class="gdia"></span><p class="h13">Gate 1</p><p class="s11">Funding approved</p></div>
  <div class="card ph"><p class="lbl">Q2–Q3 2027</p><p class="h15">Run two pilots</p>
    <ul class="dots"><li>Test fit on two projects</li><li>Seat plan in one office</li></ul>
    <div class="logo-row">{pilots}</div></div>
  <div class="gate"><span class="gdia"></span><p class="h13">Gate 2</p><p class="s11">Pilot results in</p></div>
  <div class="card ph"><p class="lbl">Q4 2027</p><p class="h15">Review and scale</p>
    <ul class="dots"><li>Compare cost and speed</li><li>Scale, switch or stop</li></ul></div>
</div>
<div class="card band"><p class="lbl">Throughout 2027</p><p class="s13">Formalise internal AI builds · push lease vendor on AI roadmap · renegotiate provider fees</p></div>'''
    return fig("One decision now unlocks two pilots in 2027",
               "Proposed roadmap; quarters are indicative, pending management approval", body)


# --------------------------------------------------------------------------
# Tools table
# --------------------------------------------------------------------------
TABLE = [
    ("kadence", "Kadence SpaceOps", "https://kadence.co/", "Planning",
     "AI space planning built on real booking behaviour",
     "Ask “how many desks does this team need?” and get a seating plan drafted in plain language"),
    ("officespace", "OfficeSpace AI Canvas", "https://www.officespacesoftware.com/", "Planning",
     "Workplace platform with a team of AI planning agents",
     "Space Planning Agent builds stack plans from badge and booking data in minutes"),
    ("vergesense", "VergeSense", "https://www.vergesense.com/", "Planning",
     "Occupancy sensing plus predictive planning",
     "Forecasts space needs from measured occupancy and feeds an existing IWMS"),
    ("serraview", "Serraview by Eptura", "https://eptura.com/", "Planning",
     "Enterprise IWMS with AI agents",
     "Portfolio Insights Agent models consolidation scenarios from occupancy patterns"),
    ("qbiq", "qbiq", "https://www.qbiq.ai/", "Workplace design",
     "AI test fits with 3D tours and Revit files within 24 hours",
     "A full test-fit package per floor, to benchmark against our designers on cost and time"),
    ("laiout", "laiout", "https://www.laiout.co/", "Workplace design",
     "AI floor-plan generator used across all JLL Design studios",
     "Code-aware layout options in minutes, with capacity and cost per option"),
    ("motif", "Motif", "https://motif.io/", "Workplace design",
     "Browser-based BIM where AI agents build and check the model",
     "AI-generated walls, schedules and code checks for interior fit-outs"),
    ("forma", "Autodesk Forma", "https://www.autodesk.com/products/forma/overview", "Workplace design",
     "Autodesk's early-stage design platform",
     "Building Layout Explorer (experimental) generates floor-plan options"),
    ("occupier", "Occupier", "https://www.occupier.com/", "TM",
     "Lease administration, accounting and deal pipeline built for tenants",
     "AI extraction of 120+ lease clauses, reviewed by people, plus critical-date alerts"),
    ("visuallease", "Visual Lease", "https://visuallease.com/", "TM",
     "Lease administration and accounting for corporate portfolios",
     "AI lease abstraction and portfolio questions on top of our lease records"),
    ("costar", "CoStar Real Estate Manager", "https://www.costar.com/products/real-estate-manager", "TM",
     "Lease management and accounting with CoStar market data",
     "Market comps alongside our own leases when preparing renewals"),
    ("prophia", "Prophia", "https://www.prophia.com/", "TM",
     "AI lease abstraction and lease data management",
     "Fast abstraction of legacy leases; mainly landlord-focused, so check fit"),
    ("procore", "Procore AI", "https://www.procore.com/ai", "PM",
     "Construction platform with built-in AI agents",
     "RFI drafting and spec review; new owner tools for capital planning"),
    ("togal", "Togal.AI", "https://www.togal.ai/", "PM",
     "AI quantity take-off from drawings",
     "Independent check of contractor quantities in fit-out bids"),
    ("trebellar", "Trebellar", "https://trebellar.com/", "Portfolio",
     "AI decision platform for corporate occupiers",
     "One data layer for leases, occupancy and cost, with AI scenario modelling"),
]


def tools_table() -> str:
    rows = "".join(
        f'<tr><td class="tlogo"><img src="{WORD[k]}" alt="{n} logo"></td>'
        f'<td class="tname"><a href="{u}">{n}</a></td><td><span class="pill ws">{w}</span></td>'
        f'<td>{what}</td><td>{fn}</td></tr>'
        for k, n, u, w, what, fn in TABLE)
    return f'''<table class="tools-tbl">
<thead><tr><th>Logo</th><th>Tool</th><th>Workstream</th><th>What it is</th><th>AI function worth exploring for us</th></tr></thead>
<tbody>{rows}</tbody></table>'''


# --------------------------------------------------------------------------
# Page
# --------------------------------------------------------------------------
CSS = """
:root{--ink:#1b1f24;--mut:#5d6670;--line:#cfd5dc;--soft:#f5f7f9;--acc:#1f5fd6;--acc-bg:#ecf2fd;
--g:#1d7f46;--g-bg:#e5f3ea;--a:#a86400;--a-bg:#fcf1dc;--r:#b42828;--r-bg:#fbe7e7}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#fff;color:var(--ink);font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,"Helvetica Neue",Arial,sans-serif}
main{max-width:780px;margin:0 auto;padding:48px 28px 64px}
a{color:var(--acc);text-decoration:none}a:hover{text-decoration:underline}
h1{font-size:30px;line-height:1.2;margin:0 0 6px;letter-spacing:-.01em}
h2{font-size:20px;margin:40px 0 10px;padding-top:14px;border-top:1px solid var(--line)}
p{margin:0 0 12px}ul,ol{margin:0 0 14px;padding-left:22px}li{margin:4px 0}
.date{color:var(--mut);margin-bottom:28px}
.kicker{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--acc);font-weight:600;margin-bottom:10px}
.decision{border:1.25px solid var(--acc);background:var(--acc-bg);border-radius:8px;padding:12px 16px;margin:16px 0}
.sources{font-size:13px;color:var(--mut)}
.muted{color:var(--mut);font-weight:400}
/* figure system */
.fig{margin:22px 0 24px;break-inside:avoid;page-break-inside:avoid}
.fig-title{font-size:15px;font-weight:650;margin:0 0 2px}
.fig-sub{font-size:13px;color:var(--mut);margin:0 0 12px}
.fig-foot{font-size:11.5px;color:var(--mut);margin:10px 0 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.card{border:1.25px solid var(--line);border-radius:8px;background:#fff;padding:12px}
.card.acc{border-color:var(--acc);background:var(--acc-bg)}
.h15{font-size:15px;font-weight:650;margin:0 0 6px;line-height:1.3}
.h13{font-size:13px;font-weight:600;margin:0;line-height:1.35}
.s13{font-size:13px;margin:0;line-height:1.4;color:var(--ink)}
.s11{font-size:11.5px;margin:0;line-height:1.35;color:var(--mut)}
.lbl{font-size:11.5px;color:var(--mut);margin:0 0 2px;text-transform:uppercase;letter-spacing:.05em}
.pill{display:inline-block;font-size:11.5px;font-weight:600;padding:2px 9px;border-radius:999px;border:1px solid;white-space:nowrap}
.pill.high{color:var(--g);background:var(--g-bg);border-color:#a9d6b9}
.pill.med{color:var(--a);background:var(--a-bg);border-color:#ecc988}
.pill.low{color:var(--r);background:var(--r-bg);border-color:#e9a9a9}
.pill.ws{color:var(--ink);background:var(--soft);border-color:var(--line);font-weight:500}
.lg{width:24px;height:24px;flex:0 0 24px;border-radius:5px;border:1px solid #e3e7eb;object-fit:contain;background:#fff;display:inline-block;vertical-align:middle}
.lg.sm{width:18px;height:18px;flex-basis:18px;border-radius:4px}
.badge{display:inline-flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:700;letter-spacing:.02em;color:var(--mut);background:var(--soft);border-color:var(--line)}
.row4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
/* g1 */
.ov{display:flex;flex-direction:column}
.ov .pill{align-self:flex-start;margin-bottom:10px}
.tools{list-style:none;padding:0;margin:0 0 10px;flex:1}
.tools li{display:flex;align-items:center;gap:8px;font-size:13px;margin:0 0 7px;line-height:1.25}
.ov-foot{border-top:1px solid var(--line);padding-top:8px}
/* g2 timeline */
.tl{padding:6px 12px 4px}
.tl-row{display:grid;grid-template-columns:282px 1fr;align-items:center;gap:14px;border-bottom:1px dashed #e3e7eb;padding:7px 0}
.tl-row.axis{border-bottom:0;padding:0 0 18px}
.tl-row.hi .tl-ev .h13{color:var(--acc)}
.tl-row.hi{background:linear-gradient(var(--acc-bg),var(--acc-bg));background:var(--acc-bg);margin:0 -12px;padding:7px 12px;border-radius:6px;border-bottom-color:transparent}
.tl-ev{display:flex;align-items:center;gap:9px}
.tl-plot{position:relative;height:26px;border-left:1px solid var(--line)}
.tl-plot::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1px solid #e3e7eb}
.axis .tl-plot{height:1px;border-left:0}
.axis .tl-plot::before{border-top-color:var(--line)}
.tick{position:absolute;top:0;height:5px;border-left:1px solid var(--line)}
.tick span{position:absolute;top:6px;left:0;transform:translateX(-50%);font-size:11.5px;color:var(--mut)}
.dia{position:absolute;top:50%;width:11px;height:11px;background:#7b858f;transform:translate(-50%,-50%) rotate(45deg);border-radius:1px}
.tl-row.hi .dia{background:var(--acc)}
.span-bar{position:absolute;top:50%;height:4px;transform:translateY(-50%);background:#aab2ba;border-radius:2px}
.dlabel{position:absolute;top:50%;transform:translateY(-50%);margin-left:11px;font-size:11.5px;color:var(--mut);white-space:nowrap}
.dlabel.left{margin-left:0;transform:translate(calc(-100% - 11px),-50%)}
.tl-row.hi .dlabel{color:var(--acc);font-weight:600}
/* g3 workflow */
.wf-row{display:grid;grid-template-columns:62px 1fr;align-items:center;gap:8px;margin-bottom:10px}
.wf-lbl{font-size:13px;font-weight:600;margin:0;color:var(--mut)}
.wf-steps{display:flex;align-items:stretch;gap:0}
.step{flex:1 1 0;min-width:0;padding:10px}
.arrow{flex:0 0 22px;position:relative}
.arrow::before{content:"";position:absolute;left:3px;right:6px;top:50%;border-top:1.25px solid #8a939c}
.arrow::after{content:"";position:absolute;right:4px;top:50%;width:6px;height:6px;border-top:1.25px solid #8a939c;border-right:1.25px solid #8a939c;transform:translateY(-50%) rotate(45deg)}
/* g4 matrix */
.mx-wrap{display:grid;grid-template-columns:30px 1fr;gap:6px}
.mx-y{display:flex;flex-direction:column;justify-content:space-between;align-items:center;font-size:11.5px;color:var(--mut);padding:4px 0 46px}
.mx-y .mx-yt{writing-mode:vertical-rl;transform:rotate(180deg);font-weight:600;color:var(--ink)}
.mx-y span:first-child,.mx-y span:last-child{writing-mode:vertical-rl;transform:rotate(180deg)}
.mx{position:relative;height:330px;display:grid;grid-template-columns:34% 66%;grid-template-rows:56% 44%;border:1.25px solid var(--line);border-radius:8px;overflow:hidden}
.q{position:relative;border-color:var(--line);border-style:solid;border-width:0}
.q1{background:var(--acc-bg);border-right-width:1px;border-bottom-width:1px}
.q2{border-bottom-width:1px}.q3{border-right-width:1px}
.ql{position:absolute;font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}
.q1 .ql{color:var(--acc)}
.q1 .ql,.q2 .ql{right:10px;top:8px}.q3 .ql,.q4 .ql{right:10px;bottom:8px}
.mx-pt{position:absolute;display:flex;gap:7px;align-items:flex-start;max-width:30%}
.num{flex:0 0 22px;width:22px;height:22px;border-radius:50%;background:#fff;border:1.25px solid #7b858f;color:var(--ink);font-size:11.5px;font-weight:700;display:flex;align-items:center;justify-content:center}
.mx-pt.acc .num{background:var(--acc);border-color:var(--acc);color:#fff}
.mx-pt .h13{white-space:nowrap}
.mx-x{position:relative;height:20px;margin-top:4px}
.mx-x span{position:absolute;top:0;font-size:11.5px;color:var(--mut)}
.mx-xt{text-align:center;font-size:11.5px;font-weight:600;margin:2px 0 0}
/* g5 */
.stat{padding:14px}
.big{font-size:34px;font-weight:700;line-height:1;margin:0 0 8px;letter-spacing:-.02em}
.stat.acc .big{color:var(--acc)}
/* g6 */
.lane{display:grid;grid-template-columns:150px 1fr 1fr;gap:10px;align-items:stretch;margin-bottom:8px}
.lane-lbl{border-left:3px solid var(--line);padding:4px 0 4px 10px;display:flex;flex-direction:column;justify-content:center}
.wcard{padding:9px 11px}
.wcard .h13{margin-bottom:2px}
/* g7 */
.sp .pill{margin-bottom:8px}.sp .s13{margin-bottom:2px}
.dbl{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;margin-top:12px}
.dbl-line{display:flex;align-items:center}
.dbl-line .ln{flex:1;border-top:1.25px solid #8a939c;margin:0 -6px}
.ah{width:8px;height:10px;fill:none;stroke:#8a939c;stroke-width:1.25}
/* g8 */
.rm{display:grid;grid-template-columns:1fr 74px 1fr 74px 1fr;align-items:stretch}
.ph .h15{margin-bottom:6px}
.dots{margin:0;padding-left:16px;font-size:13px}.dots li{margin:2px 0}
.gate{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative}
.gate::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1.25px dashed #8a939c;z-index:0}
.gate>*{position:relative;z-index:1;background:#fff;padding:0 2px}
.gdia{width:14px;height:14px;background:var(--ink);transform:rotate(45deg);margin:0 0 8px;padding:0}
.logo-row{display:flex;gap:5px;flex-wrap:wrap;margin-top:10px}
.band{margin-top:10px;display:flex;gap:12px;align-items:baseline;background:var(--soft)}
.band .lbl{white-space:nowrap}
/* table */
.tools-tbl{width:100%;border-collapse:separate;border-spacing:0;font-size:13px;border:1.25px solid var(--line);border-radius:8px;overflow:hidden;margin:14px 0}
.tools-tbl th{text-align:left;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);font-weight:600;background:var(--soft);padding:8px 10px;border-bottom:1px solid var(--line)}
.tools-tbl td{padding:9px 10px;vertical-align:middle;border-bottom:1px solid #e6e9ed;line-height:1.4}
.tools-tbl tr:last-child td{border-bottom:0}
.tools-tbl tr{break-inside:avoid;page-break-inside:avoid}
.tlogo{width:104px}
.tlogo img{display:block;max-width:92px;max-height:30px;width:auto;height:auto}
.tname{font-weight:600;min-width:96px}
.tools-tbl .pill{white-space:nowrap}
@media (max-width:700px){
 .row4{grid-template-columns:repeat(2,minmax(0,1fr))}
 .tl-row{grid-template-columns:1fr}.tl-plot{margin:4px 0 0}
 .lane{grid-template-columns:1fr}
 .rm{grid-template-columns:1fr}.gate{padding:8px 0}
 .tools-tbl{display:block;overflow-x:auto}
}
@page{size:A4;margin:14mm 13mm}
@media print{
 main{max-width:none;padding:0}
 body{font-size:13.5px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 h1{font-size:26px}h2{font-size:18px;margin-top:26px;break-after:avoid}
 a{color:var(--ink)}
 .tools-tbl a{color:var(--acc)}
 .tools-tbl thead{display:table-header-group}
}
"""


def link(text, url):
    return f'<a href="{url}">{text}</a>'


def build() -> str:
    body = f"""
<p class="kicker">Internal briefing · for senior management</p>
<h1>AI in Corporate Real Estate: What Matters for Our Team</h1>
<p class="date">As of 2 December 2026</p>

<h2>Executive summary</h2>
<p>AI will not replace our team, but it will change how each of our four workstreams is done.</p>
<ul>
<li><strong>What's changing:</strong> vendors, AI labs and new design tools are reshaping how real estate work is done.</li>
<li><strong>Where we stand:</strong> Planning and Workplace design are ready now; TM is maturing; PM lags.</li>
<li><strong>What we ask:</strong> fund two pilots in 2027 and name an owner for our internal AI tools.</li>
</ul>
<p class="decision">The decision needed now is <strong>Gate 1</strong> on the roadmap: a budget and an owner.</p>
{g1_overview()}
<p>Readiness is uneven: we can act on seat allocation and design now, while fit-out tools are still built for contractors rather than owners.</p>

<h2>Why this matters now</h2>
<p>In 2026, investors, AI labs and our own service providers started treating AI as a structural shift for real estate, not a feature.</p>
{g2_timeline()}
<p class="sources">Sources: {link("brokerage sell-off", "https://www.globest.com/amp/2026/02/18/ai-jitters-slam-cre-brokerage-stocks/")},
{link("AI lab ventures", "https://www.bisnow.com/news/national/proptech/real-estate-giants-deals-openai-anthropic-enterprise-ai-partnerships-herald-end-plug-and-play-proptech-134751")},
{link("Motif", "https://aecmag.com/bim/inside-motif-the-agent-native-bim-platform/")},
{link("CBRE forecast", "https://www.cbre.com/press-releases/cbre-analysis-ais-growth-net-positive-us-office-market")},
{link("Trebellar", "https://commercialobserver.com/2026/10/trebellar-series-a/")}.</p>
<p>Our brokers, designers and project managers are automating too, so we should expect faster turnaround and lower fees, and negotiate for both.</p>

<h2>AI across our four workstreams</h2>
<p>Our four workstreams are TM (transaction management), PM (project management), Planning and Workplace design. The overview above shows AI maturity for each; Workplace design is where the way work gets done changes most.</p>
{g3_workflow()}
<p>Two more points for planning:</p>
<ul>
<li><strong>Planning</strong> tools allocate seats from real booking and badge data, not the org chart. We already collect that data.</li>
<li><strong>PM</strong> tools such as {link("Procore AI", "https://www.procore.com/press/new-procore-ai-experience-embeds-datagrid-into-procore")} are built for contractors; no AI tool yet targets occupier fit-outs.</li>
</ul>

<h2>The more disruptive shifts</h2>
<p>Five shifts go beyond adding AI features to existing software. Two need action now.</p>
{g4_matrix()}
<ol>
<li><strong>Build our own tools.</strong> One 55-person real estate firm replaced Salesforce with a custom AI-built app for about $300 a month. JLL warns fully in-house AI projects succeed about a third of the time.</li>
<li><strong>AI-generated design.</strong> {link("Motif", "https://aecmag.com/bim/inside-motif-the-agent-native-bim-platform/")} builds editable design models with AI agents, starting with office fit-outs, at $150 per user per month. It is not yet proven against Revit.</li>
<li><strong>Occupier AI platforms.</strong> {link("Trebellar", "https://commercialobserver.com/2026/10/trebellar-series-a/")} turns leases, utilisation and costs into portfolio recommendations for Meta, Uber and Merck. It is still early-stage.</li>
<li><strong>Shift in space demand.</strong> Planning seats by headcount and a fixed ratio will become less reliable (figures below).</li>
<li><strong>AI lease negotiation.</strong> No credible product exists; brokers use AI for summaries and notes, not negotiation.</li>
</ol>
{g5_stats()}
<p class="sources">Sources: {link("CBRE Americas survey", "https://www.cbre.com/press-releases/office-attendance-expectations-rise-faster-than-workplace-investment")},
{link("CBRE Asia Pacific survey", "https://www.cbre.com/insights/reports/2026-asia-pacific-office-occupier-survey")}.</p>
<p>For seat allocation, this means planning from how space is used, not from static headcount.</p>

<h2>Tools worth exploring</h2>
<p>Fifteen tools merit a closer look; the Planning and Workplace design tools map directly to our two proposed pilots.</p>
{tools_table()}

<h2>What to watch in 2027</h2>
<p>Next year, AI moves from stand-alone helpers into the systems we already use. The highlighted items bear directly on our two pilots.</p>
{g6_watch()}
<p>Each item comes from a vendor roadmap or market research cited in this doc; dates are not yet confirmed by the vendors.</p>

<h2>Our options: buy, boost or build</h2>
<p>No single platform covers all four workstreams, so the approach should differ for each.</p>
{g7_spectrum()}
<p>Whatever we build, someone must secure and maintain, so ownership has to be assigned explicitly.</p>

<h2>Recommendations</h2>
<p>We recommend five actions for 2027, with the two pilots as the decision for management now.</p>
<ol>
<li><strong>Pilot AI test fits (Workplace design)</strong> on two live projects: qbiq, laiout or Motif.</li>
<li><strong>Pilot AI seat planning (Planning)</strong> in one office: Kadence SpaceOps or OfficeSpace.</li>
<li><strong>Formalise internal AI tools:</strong> an owner, security rules, maintenance time.</li>
<li><strong>Press our TM vendor</strong> for its AI roadmap; keep the system.</li>
<li><strong>Renegotiate with providers</strong> as AI cuts their turnaround and cost.</li>
</ol>
{g8_roadmap()}
<p>The roadmap hinges on Gate 1: without funding and an owner in Q1, neither pilot can report results before year-end.</p>
<p>Open questions for management:</p>
<ul>
<li>Which budget line should fund the pilots and internal builds?</li>
<li>Do we have the data-sharing approvals to connect occupancy data to an external AI tool?</li>
<li>Are these overseas tools available and supported in our region? This review did not cover Asia Pacific or China-based alternatives.</li>
</ul>

<h2>Evidence and sources</h2>
<p>Funding rounds, launch dates and survey results come from trade press and the firms' own publications and are reliable. Performance figures, such as time or cost savings, are mostly vendor-reported and untested by us. All tools reviewed are North American, European or Israeli; regional availability is unverified.</p>
<ul class="sources">
<li>{link("Bisnow: Blackstone, Brookfield bet on custom AI", "https://www.bisnow.com/news/national/proptech/real-estate-giants-deals-openai-anthropic-enterprise-ai-partnerships-herald-end-plug-and-play-proptech-134751")}</li>
<li>{link("GlobeSt: AI jitters slam CRE brokerage stocks", "https://www.globest.com/amp/2026/02/18/ai-jitters-slam-cre-brokerage-stocks/")}</li>
<li>{link("CBRE: AI's impact on office demand", "https://www.cbre.com/insights/reports/ais-impact-on-office-demand")}</li>
<li>{link("CBRE: 2026 Americas office occupier sentiment survey", "https://www.cbre.com/press-releases/office-attendance-expectations-rise-faster-than-workplace-investment")}</li>
<li>{link("CBRE: 2026 Asia Pacific office occupier survey", "https://www.cbre.com/insights/reports/2026-asia-pacific-office-occupier-survey")}</li>
<li>{link("JLL: Where AI is changing jobs", "https://www.jll.com/en-ca/insights/artificial-intelligence-and-its-implications-for-real-estate")}</li>
<li>{link("JLL: Surviving the SaaSpocalypse", "https://www.jll.com/en-us/guides/surviving-the-saaspocalypse")}</li>
<li>{link("AEC Magazine: Inside Motif", "https://aecmag.com/bim/inside-motif-the-agent-native-bim-platform/")}</li>
<li>{link("Develop3D: Autodesk shows its AI hand", "https://develop3d.com/cad/autodesk-shows-its-ai-hand/")}</li>
<li>{link("Commercial Observer: Trebellar Series A", "https://commercialobserver.com/2026/10/trebellar-series-a/")}</li>
<li>{link("Procore: new AI experience", "https://www.procore.com/press/new-procore-ai-experience-embeds-datagrid-into-procore")}</li>
<li>{link("Kadence SpaceOps", "https://kadence.co/?p=39136")}</li>
<li>{link("OfficeSpace AI Canvas", "https://www.officespacesoftware.com/news/officespace-advances-ai-canvas/")}</li>
<li>{link("qbiq vs TestFit", "https://www.qbiq.ai/blog/qbiq-vs-testfit-which-ai-space-planning-tool-is-right-for-you")}</li>
<li>{link("Dezeen: laiout and JLL Design", "https://dezeen.com/2026/09/03/laiout-ai-floor-plan-generator-jll-design")}</li>
<li>{link("Construction Executive: Augmenta school project", "https://constructionexec.com/article/augmenta-designs-entire-elementary-school-electrical-system-with-ai/")}</li>
<li>{link("Fortune via Crypto Briefing: small firms replace Salesforce", "https://cryptobriefing.com/small-firms-replace-salesforce-hubspot-claude-code-ai/")}</li>
</ul>
"""
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI in Corporate Real Estate: What Matters for Our Team</title>
<style>{CSS}</style></head>
<body><main>{body}</main></body></html>"""


if __name__ == "__main__":
    out = HERE / "briefing.html"
    out.write_text(build(), encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size / 1024:.0f} KB)")
