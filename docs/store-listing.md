# Store listing (Chrome Web Store and Edge Add-ons)

2026-12-30. Draft copy and assets, written for the main customer in [value-proposition.md](value-proposition.md). Limits and rules come from [research/04](research/04-store-rules-and-audience.md). Each store's rules are noted next to the copy they affect.

## Shared by both stores (from the manifest)

| Field | Text | Length |
|---|---|---|
| Name (max 75) | **Tabmoon: sleep heavy tabs, back up every tab** | 44 |
| Short name (12 recommended) | Tabmoon | 7 |
| Summary (max 132) | **Made for hundreds of tabs. Sleeps heavy tabs you aren't using, keeps memory under your limit, and backs up every tab.** | 117 |

Rules followed: no "Chrome" in the name, no other extension names, no "% saved" claims, most important words first.

## Detailed description (Chrome Web Store)

> Keep every tab. Keep your browser fast.
>
> Tabmoon is for people who keep hundreds of tabs open and are afraid to close them. It puts tabs you aren't using to sleep, keeps the browser under a memory limit you choose, and keeps a backup of every tab on your computer. Nothing is closed, and nothing is lost.
>
> WHAT IT DOES
> • Sleeps the right tabs: when the browser nears its limit, the heaviest tab you aren't using sleeps first. Sleeping tabs stay in your tab bar. Click one to wake it.
> • Never loses a tab: it uses the browser's own tab sleeping, so your tabs stay even if you remove Tabmoon. Every tab is also backed up locally, with restore points.
> • Finds the heavy one: if a video or social site grows to gigabytes, one tap refreshes it, and your video keeps its place.
> • Keeps the right tabs awake: pinned tabs, music, calls, forms you're typing in, and sites you choose are never put to sleep.
> • Shows every action with Undo, and never closes a tab by itself.
> • Set up in about 20 seconds: three one-tap questions.
>
> PRIVATE BY DESIGN
> • Everything stays on your computer. No account, no analytics, no tracking.
> • Open source (MIT). Read the code on GitHub.
> • No code is loaded from the internet.
> • We will never sell this extension.
>
> GOOD TO KNOW
> • Memory per tab is an estimate. Browsers don't let extensions read exact numbers.
> • Works on Brave, Opera, Vivaldi and other Chromium browsers too.
>
> Free.

About 1,300 characters. Check before publishing: the copy uses "tab" naturally many times. The keyword rule is about stuffing (repeating a word more than 5 times as a list), but read it once more against the policy page.

## Edge Add-ons version

Same text, with two changes, because Edge doesn't allow mentioning other browsers:
- Remove the line "Works on Brave, Opera, Vivaldi and other Chromium browsers too."
- After the first paragraph, add: "Your browser already sleeps some tabs. Tabmoon adds a backup of every tab, a memory limit you set, and a one-tap fix for the one tab that uses far too much."

Edge needs 250 to 10,000 characters, so this fits.

**Edge search terms** (max 7, 30 characters each, 21 words in total): `tab suspender`, `too many tabs`, `sleeping tabs`, `save tabs`, `tab backup`, `high memory usage`, `memory saver`. That's 7 terms and 14 words.

## Category

- Chrome: **Functionality & UI** (the store says this is for tab managers; Auto Tab Discard, Tab Suspender and OneTab are there).
- Edge: **Productivity** (Edge's category list isn't confirmed; check in Partner Center).

## Privacy tab (both stores)

**Single purpose:** Keep a browser with many tabs fast and safe: it sleeps unused tabs to stay under a memory limit, and keeps a local backup of those tabs so none are lost.

**Permission reasons**

| Permission | Reason to give |
|---|---|
| `tabs` | Read open tabs' addresses and titles to back them up, find unused tabs, and sleep or wake them |
| `storage`, `unlimitedStorage` | Keep the backup of hundreds of tabs and the user's settings on the device |
| `alarms` | Check memory every few minutes and take regular backups |
| `system.memory` | Read the computer's total memory to suggest a limit |
| `scripting` | Add Tabmoon's small page script to tabs that were already open when it was installed |
| Host access (all sites) | Estimate each tab's memory, notice unsent typing so that tab is never slept, keep a video's place when it refreshes, and show the heavy-tab card and the one-line messages on that page |

These match `extension/manifest.json` in version 0.1.0. The helper's `nativeMessaging` permission is left out until the helper exists.

**Data use:** declare "Web history" (tab addresses and titles). It's stored only on the device, never sent, never sold, and not used for anything else. The store needs this even for data that stays on the device. Check the exact checkbox names in the dashboard (not confirmed).

**Privacy policy link:** PRIVACY.md on GitHub (browser-neutral wording, so it works for Edge too).

## Images

The same set works in both stores. The designs are on the "Store listing" page of the design canvas.

| Asset | Size | Content |
|---|---|---|
| Icon | 128×128 PNG (96×96 artwork, 16 px clear edge); Edge logo 300×300 | The tab with a moon, blue |
| Screenshot 1 | 1280×800 | **Made for hundreds of tabs:** tab bar with sleeping tabs and the popup "5.2 GB of 6 GB · 153 awake · 61 asleep" |
| Screenshot 2 | 1280×800 | **Never lose a tab:** backups with restore points, "All 214 tabs saved" |
| Screenshot 3 | 1280×800 | **Fix the heavy tab in one tap:** "This tab is using 4.1 GB", Refresh it |
| Screenshot 4 | 1280×800 | **Set up in 20 seconds:** the "What matters most?" question |
| Screenshot 5 | 1280×800 | **Private and open source:** no account, no tracking, nothing leaves your computer, MIT |
| Small tile | 440×280 | Logo and "Keep every tab." on blue. Listings without one are shown lower, so make it |
| Marquee | 1400×560 | Logo, "Keep every tab. Keep your browser fast.", and a strip of sleeping tabs |
| Video (optional) | YouTube | 30 seconds: 200 tabs, the browser slows down, install, 3 taps, memory drops, a slept tab wakes |

Image rules followed: full bleed, square corners, little text on the tiles, strong colour, no "Number one" or badge claims.

## Other fields

- Homepage and support: the GitHub repository and its Issues page.
- Official URL: only if a website is verified for the publisher account.
