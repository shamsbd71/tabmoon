# Value proposition and ideal customer

2026-12-30. Built with the Value Proposition Canvas method: first the customer (their jobs, pains and gains), then what Tabrest offers (features, pain relievers, gain creators), then a check that the two fit. Evidence is in [research/03](research/03-user-pain-and-pricing.md) and [research/04](research/04-store-rules-and-audience.md).

## 1. Who keeps 100+ tabs?

About 1% of all internet users keep more than 100 tabs (Bitkom 2025, Germany), but 8.5% of power-user browser audiences do (Vivaldi survey 2019). So this is a power-user product, not a mass-market one.

| Group | Evidence | Pain strength | Easy to reach | Fit with free and open source | Verdict |
|---|---|---|---|---|---|
| **Developers and technical power users** | Store reviews with 543, 670 and 1,000 tabs; "Being a developer I keep a ton of tabs open"; many HN posts about Chrome plus IDE plus Docker on 16 GB | High: the browser fights the IDE, Docker and VMs for memory | High: GitHub, Hacker News, r/webdev, r/chrome, dev.to, Product Hunt | Very high: they read the code before installing | **Main customer** |
| **Researchers, PhD students, journalists, strategists** | CMU study: over half felt they couldn't close tabs, 25% had crashes; HN PhD with 900 tabs | High: tabs are their memory, and losing them costs hours | Medium: academic Twitter/Bluesky, r/PhD, newsletters | High | **Second customer** |
| **Arc users who just lost their browser** | Arc shut down on 2026-12-22 and deleted accounts; it had over 1M weekly users; people search "arc browser alternative chromium" | High right now: they just went through a tab-loss scare and miss Arc's auto clean-up | High for about 3 months | High | **Launch channel**, not a separate product |
| People with ADHD | HN and r/ADHD posts ("ADHD 1000 tabs open person") | High but personal | Medium | High | **Tone for everyone:** no guilt, no forced closing. No health claims |
| 8–16 GB laptop owners | Many HN posts; 8 GB was the base Mac until Oct 2024 | Medium | Low (not a group, just a computer) | Medium | Supports the main customer |
| Designers, product managers, traders | No specific evidence found | Unknown | — | — | Not targeted |

## 2. Ideal customer profile

**A developer or technical person who keeps 100 to 1,000+ tabs open on a 8–32 GB laptop, next to an IDE, Docker or other heavy apps. Their tabs are their to-do list and their memory. They have lost tabs before, they don't trust closed-source extensions, and they want something that just works without setup.**

The second customer (researchers, PhD students, journalists) has the same profile with one difference: they care even more about never losing a tab, and less about exact memory numbers.

## 3. Customer profile

**Jobs (what they're trying to do)**
- Keep many lines of work open at once: tickets, docs, pull requests, research, reading for later.
- Come back to a tab days later and find it where they left it.
- Keep the laptop fast while the browser, IDE and Docker all run.
- Avoid the guilt and time cost of sorting and closing tabs.

**Pains**
1. Fear of losing tabs: after a crash, a forced update, or an extension breaking (The Great Suspender, Marvellous Suspender reviews, Arc shutting down).
2. The browser gets slow, the fan spins, the laptop swaps or crashes (25% in the CMU study had crashes).
3. One tab quietly eats gigabytes (search: "why is youtube tab using so much memory") and they can't tell which.
4. The suspender itself uses lots of memory or CPU ("it was taking about ~3GB of RAM!").
5. Closed-source extensions see every web address and can be sold.
6. Long setups and settings pages they'll never read.

**Gains (what would make them happy)**
- Never think about tabs or memory again.
- Proof that every tab is saved.
- Know which tab is the heavy one, and fix it with one tap.
- A light, trustworthy tool they can read on GitHub.
- Works the same on Chrome, Edge, Brave and other Chromium browsers, at work and at home.

## 4. Value map

| Their pain or gain | What Tabrest does about it |
|---|---|
| Fear of losing tabs | Uses the browser's own tab sleeping, so tabs stay even if Tabrest is removed. Backs up every tab locally, with restore points. Never closes a tab by itself |
| Slow browser, crashes | Keeps the browser under a memory limit by sleeping the heaviest unused tab first |
| One tab eats gigabytes | Spots heavy video and social tabs and offers one tap: refresh it (the video keeps its place) |
| The suspender itself is heavy | Light by design: no replacement pages, no heavy background work. Its own memory use is shown in the popup |
| Can't trust closed source | MIT open source, no network requests, no analytics, no accounts, a public promise never to sell |
| Long setups | Three one-tap questions with answers already picked, about 20 seconds |
| Works everywhere | One extension for all Chromium browsers |

## 5. Does it fit?

| Top pain | Covered? |
|---|---|
| Losing tabs | Yes, strongly: native sleeping plus local backup. This is our biggest difference; no competitor's store listing mentions backup |
| Slow browser | Yes: memory limit plus heaviest-first sleeping. Competitors only sleep tabs on a timer |
| Which tab is heavy | Partly: without the optional helper, memory per tab is an estimate. The copy must say "estimated" |
| Trust | Yes: open source and local only |

**Main message:** *Keep every tab. Keep your browser fast.*
Every competitor leads with "save X% memory". Tabrest leads with "never lose a tab" and "made for hundreds of tabs", and adds memory second.

**One-line positioning:** For people who keep hundreds of tabs open, Tabrest is a free, open-source tab sleeper that keeps the browser under a memory limit and backs up every tab. Unlike timer-based suspenders, it sleeps the heaviest unused tab first and uses the browser's own sleeping, so nothing is ever lost.

## 6. What this changes in the product

The design stays the same. These are the details tuned for the main customer:

| Part | Choice for this customer |
|---|---|
| Onboarding question 1 (limit) | Options come from the computer's memory: 8 GB → 3 / 4 / 5 GB, 16 GB → 4 / 6 / 8 GB, 32 GB → 8 / 12 / 16 GB. "A bit of both" stays picked |
| Onboarding question 2 (never sleep) | Pre-pick sites that play sound, take calls or get messages (Gmail, Slack, Meet, Spotify). Also offer `localhost` and other local dev servers, GitHub, Linear, Jira, Notion, Figma, ChatGPT and Claude when they're open |
| Onboarding question 3 (heavy tab) | "Ask me" stays picked. Developers like control at first; they can switch to "Just fix it" later |
| Tabs never slept | Pinned, playing sound, in a call, with unsaved typing, the active tab in each window, and tabs used in the last 30 minutes |
| Heavy-tab limits | Video and social tabs over 1 GB count as heavy. Work sites (docs, design, code) are never shown the card |
| Popup | Show Tabrest's own memory use in small text, to answer "is the suspender heavy?" |
| Backups | Local, automatic every few minutes, kept for 30 days, export to a file. Import from OneTab, Session Buddy and Arc's export later |
| Words | "Sleep", not "suspend" or "discard". "Estimated" next to per-tab memory. No guilt words ("hoarding", "clutter") |

## 7. What's still an assumption, and how to check it

| Assumption | Cheap check |
|---|---|
| Developers are the biggest and easiest group | Post the GitHub repo with a short demo on Hacker News (Show HN) and r/chrome, and see who stars and comments |
| Backup matters more than memory | In the store and on GitHub, compare clicks on two headlines: "Never lose a tab" and "Keep Chrome under 6 GB" (use the store's own stats and GitHub traffic) |
| The memory estimate is good enough | Before launch, compare the estimate with the browser's own Task Manager on 50 real tabs |
| Arc users will come | Post one short guide, "Arc's auto clean-up for any Chromium browser", outside the store and count installs from it |
| Edge users need it, though Edge has its own sleeping tabs and memory limit | Watch Edge installs and reviews; if they're low, keep Edge as a port without extra work |
