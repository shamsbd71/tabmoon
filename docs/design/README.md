# Design

The screens were designed as a clickable canvas. The source files are in [canvas/](canvas/): `canvas.json` lists the boards, and each `*.dc.html` file is one screen.

| Page | Boards | Status |
|---|---|---|
| Audience & store listing | `Audience`, `VPCanvas`, `ListingCopy`, `Shot1`–`Shot5`, `TileSmall`, `Marquee` | **Draft for review.** Who it's for, the value proposition, store text, 5 screenshots and 2 promo tiles |
| Onboarding (v3) | `Onb*.dc.html` | **Chosen.** Opens in a new tab after install: hello, 3 one-tap questions, result |
| Simple (v2) | `Simple*.dc.html` | **Chosen for everyday use:** in-browser messages with Undo, toolbar popup. Its single setup screen is replaced by v3 |
| Detailed (v1) | all other boards | Kept for comparison: the longer setup and the heavy-tab overlay with more choices |

## Rules the design keeps

- One question per screen, with an answer already picked.
- It acts by itself and shows one line with Undo, and never closes a tab by itself.
- Sleeping tabs stay in the tab bar.
- Plain words, no jargon.

Look: Inter for text, Space Grotesk for headings, blue `#1D4FD8` for actions, amber `#C2620A` for anything it does without asking, green `#17703F` for done.
