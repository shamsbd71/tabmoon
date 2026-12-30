# chrome-extension-memory-manage

R&D (2026-12-29) for a Chrome + Edge extension for people who keep 200+ tabs open and can't close them for fear of losing them. Goal: keep the browser under a RAM limit the user sets, show which tabs cost the most, warn about heavy tabs that aren't being used, suspend them, and never lose a tab.

## Decisions (owner, 2026-12-29)
- Free on Chrome, Edge and every Chromium browser.
- The optional helper app for exact memory asks permission on Windows, macOS and Linux.
- Heavy tab clean-up: each site type gets a memory cap per tab (entertainment and social 1 GB). When one tab goes over, an overlay on that tab asks Refresh (frees most, keeps your place) / Sleep / Close (kept in Backups). In the background it's a corner toast instead. It never shows during calls, typing or full-screen video. There is also an on-demand "Clean tab memory" list in the popup.
- Simple version (v2, owner asked 2026-12-29: fewer decisions, less text): one setup screen with one tap. Smart defaults: limit set from RAM, all protections on, backups always on. It acts and shows one line with Undo, and never closes a tab by itself. It learns which sites to keep awake instead of asking. Only a heavy tab you are looking at gets one question (Refresh it / Not now). The helper is only offered through a small link in the popup. The detailed v1 is kept on the canvas for comparison.
- Onboarding (v3, owner asked 2026-12-30: v2 felt too simple, wants a short Deepstash-style onboarding with few questions): one question per screen, each with an answer already picked, so Continue or Skip always works. Questions: what matters most (sets the limit 4/6/8 GB), which sites never sleep (chips from open tabs), heavy tab: ask me or just fix it. Last screen shows the result and asks once: sleep the 61 unused tabs now, or not now. This replaces v2's single setup screen and its auto-sleep right after install.
- First-run journey design (clickable): https://claude.ai/artifact/RPjhFqCFSrT1XoAUdBWabr. Build starts after the owner reviews it.

Details and links:
- [research/01-chrome-web-store.md](research/01-chrome-web-store.md): every relevant Chrome extension, with users, rating and gaps
- [research/02-edge-builtin-and-tech-limits.md](research/02-edge-builtin-and-tech-limits.md): Edge add-ons, what Chrome and Edge already do, and what an extension is allowed to do
- [research/03-user-pain-and-pricing.md](research/03-user-pain-and-pricing.md): real user complaints, stats, prices, and trust fears

## What already exists

**Closest to the idea, but tiny and unproven:**
- [RAM & CPU Tab Monitor](https://chromewebstore.google.com/detail/dokplncgegfmpcnlcaipbdhgmffjeikm) (45 users): per-tab estimate, RAM alert, emergency suspend when system RAM is high.
- [Tab Monitor – RAM & CPU](https://chromewebstore.google.com/detail/hohggacchdpanlgbklndifoppehgfdcd) (537 users): per-tab estimate; auto-suspend of heavy tabs only in Pro.
- [MemoryStats](https://chromewebstore.google.com/detail/bojiipmckkcpkdacjgpabfigbjagonlo) (2K users, 4.9★): per-tab memory, one-click free.
- [RAM Rescue](https://chromewebstore.google.com/detail/fdkddmgdhidmhhggcnmhdgldpembchbf) (316 users): RAM alerts 70/80/90% and auto-suspend for $4.99 one-time.
- [TabEngine](https://microsoftedge.microsoft.com/addons/detail/giijnoaanjpmjgfibfhdglljmipabibi) on Edge (6 users): cleanup above a system-RAM level.

**Big, trusted, but timer-only (they don't look at RAM):**
- [Auto Tab Discard](https://chromewebstore.google.com/detail/jhnleheckmknfcgijgkadoemagpecfol): 100K users, 4.2★. Uses native discard, so tabs survive.
- [The Marvellous Suspender](https://chromewebstore.google.com/detail/noogafoofpebimajpfpamcfhoaifemoa): 80K users, 3.3★. Reviews from Nov–Dec 2026 report lost tabs, and it struggles at 500+ tabs.
- [Tab Suspender](https://chromewebstore.google.com/detail/fiabciakcmgepblmdkmemdbbkilneeeh): 100K users, 3.2★. Memory leak reports.

**Savers, not suspenders:** OneTab (2M users), Session Buddy (900K), Toby, Workona, Tabs Outliner.

**The browsers themselves:**
- **Edge already has a RAM limit:** Settings > System and performance > Resource controls (since 2024). The admin policy `TotalMemoryLimitMb` does the same.
- **Chrome** has Memory Saver (3 levels), per-tab memory on the hover card, and "Fix now" alerts. It has no user-set limit.

## The gap

No product does all of this together:
1. A real RAM limit on Chrome (Edge has one; Chrome doesn't).
2. A rule that suspends the heaviest unused tab first when over the limit, instead of only "idle for X minutes".
3. A clear list: which tabs, which sites, and how much RAM each takes.
4. Proof that tabs are safe: native discard, so tabs stay even if the extension breaks or is removed, plus automatic backups and restore points.
5. Smooth at 500+ tabs, and open source, so it can't be sold and turned into malware like The Great Suspender (2021), Save Image as Type (2025) and QuickLens (2026).

## Hard technical limit (decides the design)

**Stable Chrome and Edge do not let an extension read real per-tab or per-process memory.** `chrome.processes` is Dev channel only. Every extension above shows estimates (JS heap). Options:

| Way | Accuracy | Cost |
|---|---|---|
| System RAM (`chrome.system.memory`) + per-tab JS heap estimate | rough | none; plain extension |
| `chrome.debugger` per tab | better JS heap | yellow "debugging" banner, scary permission; bad for trust |
| Small desktop helper (native messaging) reading the browser's process tree | exact browser total | an extra install; mapping process to tab is guesswork |

**Suggested v1:** plain extension.
- The limit is based on free system RAM ("keep at least 3 GB free") plus a per-tab estimate.
- The optional helper comes later, in a paid tier, for an exact browser total.

## Value proposition

**For:** people with 100–2000 tabs on 8–16 GB laptops, such as researchers, founders, developers, and people with ADHD who use tabs as a to-do list.

**Promise:** "Keep all your tabs open. Your browser stays fast, and you never lose a tab."

**Why they'd switch:**
1. **Never lose a tab.** It uses the browser's own discard, so tabs stay put even if the extension is removed. It also takes a backup every few minutes, keeps restore points, and exports. This answers the #1 fear, which comes from the Great Suspender loss and the lost-tab reviews of today's tools.
2. **Set a limit once and forget it.** "Keep Chrome under 6 GB" or "keep 3 GB free". When it gets close, it warns you first, then suspends the heaviest unused tab. This works the same on Chrome and Edge.
3. **See where your RAM goes.** A sorted list of tabs and sites by memory, with a one-click "sleep these".
4. **Your rules win.** Tabs it never touches: pinned tabs, audio, forms you're filling in, calls, and sites you mark.
5. **Trust by design.** Open source, data stays on your machine, no analytics, no remote code, minimum permissions, and a public promise never to sell.

**Pricing idea** (benchmarks: Toby $6/mo, Workona ~$6–7/mo, RAM Rescue $4.99 one-time):
- **Free:** limit, warnings, smart suspend, list, local backups.
- **Pro, ~$3/mo or ~$29 one-time:** desktop helper for the exact total, longer backup history, encrypted sync between computers, per-site rules and reports.

Keep the core safety features free, since trust is the whole sale.

**Timing:** Arc reportedly shut down on 22 Dec 2026 (not confirmed), and Marvellous Suspender users are complaining right now. Heavy-tab users are looking for a new tool.

## Before building, worth checking
- Try Edge Resource controls and Chrome Memory Saver Maximum with 200 tabs. If they already feel good enough, the product is mainly about safety and visibility, not the limit itself.
- Read Reddit by hand (r/chrome, r/ADHD, r/productivity: "lost all my tabs", "Great Suspender"). The research agents were blocked there.
- Prototype: how close is the JS-heap estimate to Chrome Task Manager on 50 real tabs?
