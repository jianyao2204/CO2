# AI in Corporate Real Estate: briefing

**Source of truth:** `briefing.md`. Edit the text there, then run `python3 build.py`. The build needs Pillow, python-docx, pandoc, and node with playwright.

| Output | Use |
|---|---|
| `briefing.docx` | **Import into Lark:** Docs → New → Import → Word. Headings, tables, figures and logos come across. `[[placeholders]]` are highlighted yellow. |
| `briefing.html` | Self-contained page with all images embedded, for email or a browser. Prints to A4. |
| `briefing-preview.pdf` | A4 print of the HTML, for a quick look. It is a snapshot, so re-export it after edits. |
| `figures/fig-*.png` | The eight graphics, rendered at 2× resolution. If you edit the Lark doc directly, swap these in by hand. |
| `INTERNAL-AI-BRIEF.md` | Instructions for the internal AI that fills the placeholders and fact-checks the paper. |

## Placeholders

Every gap is marked `[[ID description]]`:

- **D**: internal data.
- **V**: external verification.
- **J**: author judgement.

`INTERNAL-AI-BRIEF.md` lists each placeholder ID with where to look. Running `python3 build.py` prints how many placeholders are still open.

## Graphics

The graphics are drawn in `build.py` (functions `g1_`…`g8_`) and rendered by `render_figures.js`. Figure titles, subtitles and footnotes are text in `briefing.md`, so they stay editable in Lark. If a fact inside a graphic changes, edit the matching function and rebuild.

## Logos

- `logos/icons/`: square marks used in the graphics.
- `logos/originals/`: wordmarks used in the tools table.

These logos were added beyond the original handoff pack (Dec 2026):

| Tool | Icon | Wordmark |
|---|---|---|
| Motif | motif.io header mark | motif.io header wordmark |
| Prophia | prophia.com favicon | prophia.com header logo |
| Togal.AI | togal.ai web clip icon | togal.ai header logo |
| Trebellar | trebellar.com symbol | trebellar.com header wordmark |
| Serraview | Eptura icon (eptura.com); Serraview has no separate mark | supplied |
| Procore | procore.com apple-touch icon | supplied |
| CBRE | white-on-green square made from the wordmark (CBRE has no separate symbol) | Wikimedia Commons `CBRE_Group.svg` (public domain); cbre.com blocks automated downloads |

Three timeline events have no single company behind them, so they keep neutral two-letter badges: the brokerage sell-off, AI labs and data vendors.
