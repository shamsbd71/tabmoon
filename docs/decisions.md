# Decisions

Owner decisions, newest last. Each line says when and why.

## 2026-12-29 to 2026-12-30
- Free on Chrome, Edge and every Chromium browser.
- The optional helper app for exact memory asks permission on Windows, macOS and Linux.
- Heavy tab clean-up: each site type gets a memory cap per tab (entertainment and social 1 GB). When one tab goes over, an overlay on that tab asks Refresh (frees most, keeps your place) / Sleep / Close (kept in Backups). In the background it's a corner toast instead. It never shows during calls, typing or full-screen video. There is also an on-demand "Clean tab memory" list in the popup.
- Simple version (v2, owner asked 2026-12-29: fewer decisions, less text): one setup screen with one tap. Smart defaults: limit set from RAM, all protections on, backups always on. It acts and shows one line with Undo, and never closes a tab by itself. It learns which sites to keep awake instead of asking. Only a heavy tab you are looking at gets one question (Refresh it / Not now). The helper is only offered through a small link in the popup. The detailed v1 is kept on the canvas for comparison.
- Onboarding (v3, owner asked 2026-12-30: v2 felt too simple, wants a short Deepstash-style onboarding with few questions): one question per screen, each with an answer already picked, so Continue or Skip always works. Questions: what matters most (sets the limit 4/6/8 GB), which sites never sleep (chips from open tabs), heavy tab: ask me or just fix it. Last screen shows the result and asks once: sleep the 61 unused tabs now, or not now. This replaces v2's single setup screen and its auto-sleep right after install.
- First-run journey design (clickable): https://claude.ai/artifact/RPjhFqCFSrT1XoAUdBWabr. Source files are in [design/canvas](design/canvas).
- 2026-12-30: owner approved the design direction (v3 onboarding + v2 everyday screens) and asked to prepare the repo as an open-source project and run a value proposition and audience check before building.

- 2026-12-30: value proposition and audience check done ([value-proposition.md](value-proposition.md)). Suggested main customer: developers and technical people with 100+ tabs; second: researchers, PhD students, journalists; Arc users as a launch channel; ADHD as tone, not a target. Store text and images drafted ([store-listing.md](store-listing.md)). Waiting for the owner to confirm the audience and the "never sell" promise.
