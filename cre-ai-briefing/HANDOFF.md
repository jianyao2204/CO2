# Handoff brief for Claude Code

## The job
Build a polished, self-contained HTML version of an internal management briefing, **"AI in Corporate Real Estate: What Matters for Our Team"** (English, written from an internal advisor's point of view, for senior management). The full text and every graphic's spec are in `content.md`.

The main reason for the handoff: the original doc's graphics could not show images, so tools appear as two-letter circle badges (KS, QB, OC…). **In this version, replace every badge with the real product logo** from the `logos/` folder.

## Requirements
1. One self-contained HTML file (`briefing.html`): inline CSS, logos embedded as base64 so the file works offline and can be emailed.
2. Keep the content and section order in `content.md`. Don't add claims; every figure there is sourced.
3. Redraw the eight graphics (specs in `content.md`) as inline SVG or HTML/CSS in **one consistent visual language**:
   - Neutral outlined cards, rounded corners (8px), 1–1.25px grey borders, no shadows or gradients.
   - One accent colour (blue) for whatever each graphic highlights; status colours only for maturity (green high, amber medium, red low).
   - Logos at a fixed 22–24px square in place of the badges; text sizes 15 / 13 / 11.5.
4. Tools table: a logo column (wordmark logos from `logos/originals/` are fine here), linked tool name, workstream, what it is, AI function worth exploring.
5. Printable to A4 PDF without cut-off graphics.

## Logo files
- `logos/icons/`: square icon-only marks (96×96 PNG), use these inside graphics:
  kadence, officespace, vergesense, qbiq, laiout, forma (Autodesk Forma), occupier, visuallease, costar (CoStar Real Estate Manager).
- `logos/originals/`: full logos as supplied by the user: same nine plus serraview (Serraview by Eptura) and procore.
- **Serraview and Procore** have no separate icon: use the wordmark scaled down, or ask the user.
- **Missing, ask the user for files:** Motif, Prophia, Togal.AI, Trebellar. Until then, keep a neutral two-letter badge (MO, PH, TG, TR) in the same size as the logos.

## Workstream names (use these everywhere)
- **TM**: transaction management (leases, deals)
- **PM**: project management (fit-out projects)
- **Planning**: space and seat planning
- **Workplace design**: test fits and design
