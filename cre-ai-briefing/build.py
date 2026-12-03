#!/usr/bin/env python3
"""Build the briefing from briefing.md (the single source of text).

Outputs:
  figures/fig-*.png       the eight graphics, rendered at 2x for Lark/Word
  figures/wordmarks/*.png trimmed wordmark logos for the tools table
  briefing.docx           import into Lark (Docs > New > Import > Word); [[placeholders]] highlighted
  briefing.html           self-contained page (images embedded), for email or browser

Usage: python3 build.py   (needs Pillow, python-docx, pandoc, node with playwright)
"""
import base64
import copy
import io
import pathlib
import re
import subprocess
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


def _trimmed(file: str) -> Image.Image:
    """Full wordmark with surrounding white space removed."""
    im = _flatten(WORDS / file)
    diff = ImageChops.difference(im, Image.new("RGB", im.size, (255, 255, 255)))
    box = diff.convert("L").point(lambda v: 255 if v > 18 else 0).getbbox()
    return im.crop(box) if box else im


def _logo_tile(file: str, size=(600, 200), pad=24, area=46000) -> Image.Image:
    """The full wordmark centred on a fixed 3:1 white tile, so every logo shows
    whole at the same width in a table and wide and square logos look balanced."""
    im = _trimmed(file)
    w, h = im.size
    scale = min((size[0] - 2 * pad) / w, (size[1] - 2 * pad) / h, (area / (w * h)) ** 0.5)
    im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
    tile = Image.new("RGB", size, (255, 255, 255))
    tile.paste(im, ((size[0] - im.width) // 2, (size[1] - im.height) // 2))
    return tile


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
        ("Planning", "high", "High", ["kadence", "officespace", "serraview", "vergesense"], "Learn, then build in"),
        ("Workplace design", "high", "High", ["qbiq", "laiout", "forma"], "Trial outside tools"),
        ("TM <span class='muted'>(transactions)</span>", "med", "Medium",
         ["occupier", "visuallease", "costar", "prophia"], "Learn, then build in"),
        ("PM <span class='muted'>(projects)</span>", "low", "Low", ["procore", "togal"], "Build lightly"),
    ]
    out = []
    for name, lvl, lbl, tools, appr in cards:
        lis = "".join(tool(t) for t in tools)
        out.append(f'''<div class="card ov">
  <p class="h15">{name}</p>
  <span class="pill {lvl}">{lbl} maturity</span>
  <p class="lbl">Tools peers use</p>
  <ul class="tools">{lis}</ul>
  <div class="ov-foot"><p class="lbl">Our approach</p><p class="h13">{appr}</p></div>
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
        (3, "Occupier AI platforms", "Trebellar: a model for our data", 38, 30, False),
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


def g7_approach() -> str:
    cards = [
        ("TM", "Learn, then build in", ["Lease data stays in our system", "Add AI abstraction and alerts"],
         ["occupier", "visuallease", "costar", "prophia"], False),
        ("Planning", "Learn, then build in", ["Booking and badge data stay in", "Plan seats from real use"],
         ["kadence", "officespace", "serraview", "vergesense"], False),
        ("PM", "Build lightly", ["Our tools, our rules", "Owner-side quantity checks"],
         ["procore", "togal"], False),
        ("Workplace design", "Trial outside tools", ["Bounded trial on live projects", "Only plans and brief shared"],
         ["qbiq", "laiout", "motif"], True),
    ]

    def card(name, route, lines, tools, acc):
        ls = "".join(f'<p class="s13">{l}</p>' for l in lines)
        lg = "".join(logo(t) for t in tools)
        what = "Trial candidates" if acc else "Learn from"
        return (f'<div class="card sp{" acc" if acc else ""}"><p class="h15">{name}</p>'
                f'<span class="pill ws">{route}</span>{ls}'
                f'<p class="lbl sp-lbl">{what}</p><div class="logo-row">{lg}</div></div>')

    inside = "".join(card(*c) for c in cards[:3])
    return f'''<figure class="fig"><div class="ap">
  <div class="ap-grp"><p class="ap-h">Inside our ecosystem: our data and workflows stay with us</p><span class="brk"></span>
    <div class="ap-row3">{inside}</div></div>
  <div class="ap-grp"><p class="ap-h acc">Outside tools, bounded trial</p><span class="brk acc"></span>{card(*cards[3])}</div>
</div></figure>'''


def g8_roadmap() -> str:
    trial = "".join(logo(k) for k in ["qbiq", "laiout", "motif"])
    body = f'''<div class="rm">
  <div class="card ph acc"><p class="lbl">Q1 2027</p><p class="h15">Study</p>
    <ul class="dots"><li>Talk to peers about the tools they use</li><li>Review our systems against the capability map</li></ul></div>
  <div class="gate"><span class="gdia"></span><p class="h13">Checkpoint</p><p class="s11">Gaps agreed</p></div>
  <div class="card ph"><p class="lbl">Q2–Q3 2027</p><p class="h15">Specify and trial</p>
    <ul class="dots"><li>Prioritise capabilities for TM and Planning</li><li>Trial AI test fits on live projects</li></ul>
    <div class="logo-row">{trial}</div></div>
  <div class="gate"><span class="gdia"></span><p class="h13">Checkpoint</p><p class="s11">Trial results in</p></div>
  <div class="card ph"><p class="lbl">Q3–Q4 2027</p><p class="h15">Build and integrate</p>
    <ul class="dots"><li>First AI capability in our TM system</li><li>First AI capability in our planning system</li></ul></div>
</div>
<div class="card band"><p class="lbl">Throughout 2027</p><p class="s13">Track peers and vendors · formalise internal AI tools · use providers' falling costs in fee talks</p></div>'''
    return fig("A 2027 path from studying peers to building into our own systems",
               "Indicative plan; for information", body)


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
.ap{display:grid;grid-template-columns:3fr 1fr;gap:12px;align-items:stretch}
.ap-grp{display:flex;flex-direction:column}
.ap-h{font-size:11.5px;font-weight:600;color:var(--mut);margin:0 0 4px;text-align:center}
.ap-h.acc{color:var(--acc)}
.brk{display:block;height:7px;border:1.25px solid #8a939c;border-bottom:0;border-radius:3px 3px 0 0;margin-bottom:8px}
.brk.acc{border-color:var(--acc)}
.ap-row3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;flex:1}
.ap .sp{display:flex;flex-direction:column;flex:1}
.sp-lbl{margin-top:auto;padding-top:10px}
.sp .logo-row{margin-top:4px}
/* g8 */
.rm{display:grid;grid-template-columns:1fr 88px 1fr 88px 1fr;align-items:stretch}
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


# --------------------------------------------------------------------------
# Pipeline
# --------------------------------------------------------------------------
FIGURES = [
    ("fig-01-overview", g1_overview), ("fig-02-timeline", g2_timeline),
    ("fig-03-approach", g7_approach), ("fig-04-workflow", g3_workflow),
    ("fig-05-matrix", g4_matrix), ("fig-06-stats", g5_stats),
    ("fig-07-roadmap", g8_roadmap), ("fig-08-watch", g6_watch),
]
# Titles, subtitles and footnotes live in briefing.md as editable text,
# so the PNGs carry only the graphic itself.
EXPORT_CSS = "figcaption,.fig-foot{display:none}.fig{margin:0 0 40px}main{max-width:760px;padding:16px}"
PLACEHOLDER = re.compile(r"\[\[[^\]]+\]\]")
BUILD = HERE / ".build"

DOC_CSS = """
body{margin:0;color:#1b1f24;font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Arial,sans-serif}
main{max-width:780px;margin:0 auto;padding:48px 28px 64px}
h1.title{font-size:30px;line-height:1.2;border-top:0;padding-top:0;margin-top:0}
h1{font-size:21px;margin:40px 0 10px;padding-top:14px;border-top:1px solid #cfd5dc}
a{color:#1f5fd6;text-decoration:none}
blockquote{margin:16px 0;border:1.25px solid #1f5fd6;background:#ecf2fd;border-radius:8px;padding:12px 16px}
blockquote p{margin:0}
img{max-width:100%}
table{border-collapse:collapse;width:100%;font-size:13px;margin:12px 0 18px}
th,td{border:1px solid #cfd5dc;padding:7px 9px;vertical-align:top;text-align:left}
th{background:#f5f7f9;font-weight:600}
td img{width:120px;height:auto;display:block}
mark{background:#fff1a8;padding:0 2px;border-radius:3px}
@page{size:A4;margin:14mm 13mm}
@media print{main{max-width:none;padding:0}tr,img{break-inside:avoid}h1{break-after:avoid}}
"""


def render_figures() -> None:
    out = HERE / "figures"
    (out / "wordmarks").mkdir(parents=True, exist_ok=True)
    BUILD.mkdir(exist_ok=True)
    for key, (_, _, file) in TOOLS.items():
        _logo_tile(file).save(out / "wordmarks" / f"{key}.png", optimize=True)
    figs = "".join(f'<div class="exp" data-name="{n}">{fn()}</div>' for n, fn in FIGURES)
    page = BUILD / "figures.html"
    page.write_text(f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}{EXPORT_CSS}</style>'
                    f'</head><body><main>{figs}</main></body></html>', encoding="utf-8")
    subprocess.run(["node", str(HERE / "render_figures.js"), str(page), str(out)], check=True)


def build_docx() -> pathlib.Path:
    from docx import Document
    from docx.enum.text import WD_COLOR_INDEX
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    from docx.shared import Pt
    from docx.text.run import Run

    out = HERE / "briefing.docx"
    subprocess.run(["pandoc", "briefing.md", "-o", out.name, "--resource-path=."], cwd=HERE, check=True)
    doc = Document(out)

    def paragraphs():
        yield from doc.paragraphs
        for t in doc.tables:
            for row in t.rows:
                for cell in row.cells:
                    yield from cell.paragraphs

    # highlight every [[placeholder]] (and only it) so the internal check can find them in Lark
    for p in paragraphs():
        text = "".join(r.text for r in p.runs)
        matches = [(m.start(), m.end()) for m in PLACEHOLDER.finditer(text)]
        if not matches:
            continue
        pos = 0
        for r in list(p.runs):
            a, b = pos, pos + len(r.text)
            pos = b
            cuts = sorted({c for s, e in matches for c in (s, e) if a < c < b} | {a, b})
            pieces = []
            for s, e in zip(cuts, cuts[1:]):
                el = copy.deepcopy(r._r) if pieces else r._r
                pieces.append((s, e, el))
            full = r.text
            for s, e, el in pieces:
                run = Run(el, p)
                run.text = full[s - a:e - a]
                if any(ms <= s and e <= me for ms, me in matches):
                    run.font.highlight_color = WD_COLOR_INDEX.YELLOW
            prev = r._r
            for _, _, el in pieces[1:]:
                prev.addnext(el)
                prev = el

    # visible table borders and a bold header row (pandoc's default table has none)
    for t in doc.tables:
        borders = OxmlElement("w:tblBorders")
        for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
            el = OxmlElement(f"w:{edge}")
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), "6")
            el.set(qn("w:color"), "CFD5DC")
            borders.append(el)
        t._tbl.tblPr.append(borders)
        for cell in t.rows[0].cells:
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.bold = True
        # slightly smaller table text (links included) so narrow columns don't split words
        for el in t._tbl.iter(qn("w:r")):
            Run(el, None).font.size = Pt(9.5)
    doc.save(out)
    return out


def build_html() -> pathlib.Path:
    out = HERE / "briefing.html"
    css = BUILD / "doc.css"
    css.write_text(DOC_CSS, encoding="utf-8")
    html = subprocess.run(
        ["pandoc", "briefing.md", "-t", "html5", "--standalone", "--embed-resources",
         "--css", str(css), "--resource-path=.", "--metadata", "lang=en"],
        cwd=HERE, check=True, capture_output=True, text=True).stdout
    html = html.replace("<body>", "<body><main>").replace("</body>", "</main></body>")
    # mark placeholders in text only (never inside tags or data URIs)
    parts = re.split(r"(<[^>]+>)", html)
    html = "".join(p if p.startswith("<") else PLACEHOLDER.sub(lambda m: f"<mark>{m.group(0)}</mark>", p)
                   for p in parts)
    out.write_text(html, encoding="utf-8")
    return out


if __name__ == "__main__":
    render_figures()
    for f in (build_docx(), build_html()):
        print(f"wrote {f.name} ({f.stat().st_size / 1024:.0f} KB)")
    left = sorted(set(PLACEHOLDER.findall((HERE / "briefing.md").read_text(encoding="utf-8"))))
    print(f"{len(left)} placeholders still open in briefing.md")


