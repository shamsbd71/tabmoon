# Edge Add-ons, built-in browser features, and what an extension can do (checked 2026-12-29)

## A. Edge Add-ons store
Numbers come from the store's JSON endpoint. Review text could not be read.

| Add-on | Users | Rating | Updated | What it does |
|---|---|---|---|---|
| [OneTab](https://microsoftedge.microsoft.com/addons/detail/onetab/hoimpamkkoehapgenciaoajfkfkpgfop) | 514k | 4.2 (188) | 2026-10-11 | Collapses tabs into a list |
| [Auto Tab Discard](https://microsoftedge.microsoft.com/addons/detail/auto-tab-discard/nfkkljlcjnkngcmdpcammanncbhkndfe) | 36k | 4.6 (40) | 2026-10-12 | Native discard, allowlist, survives restarts |
| [Workona](https://microsoftedge.microsoft.com/addons/detail/gdfnelpciiajgjenlapgkdcjpcfpfpob) | 34k | 4.4 (102) | 2024-09 (stale) | Workspaces, suspends as a side feature |
| [Tabs aside](https://microsoftedge.microsoft.com/addons/detail/tabs-aside/kmnblllmalkiapkfknnlpobmjjdnlhnd) | 9.9k | 4.3 (111) | 2026-11-27 | Saved tab sets |
| [TabXpert](https://microsoftedge.microsoft.com/addons/detail/tabxpert-session-and-ta/gbhfliieaebpiaocbfkhnpmmacakjeko) | 3.4k | 4.1 (33) | 2026-11-17 | Sessions, cloud backup |
| [Smart Tab Suspender](https://microsoftedge.microsoft.com/addons/detail/smart-tab-suspender-%E2%80%93-sav/fjgcnfefjfaaeeakjpjdbcnahnacofef) | 339 | 4.0 (2) | 2026-04 | Alert when system memory is high, timer suspend |
| [TabEngine](https://microsoftedge.microsoft.com/addons/detail/giijnoaanjpmjgfibfhdglljmipabibi) | 6 | – | 2026-08 | "RAM Overload Protection" (system-RAM threshold) |
| [Tabwright](https://microsoftedge.microsoft.com/addons/detail/lhkfnaflbdeogdmlbnfjhojkeilcljje) | 11 | 5.0 (1) | 2026-12-12 | Backups and crash snapshots; suspend is Pro only ($6.99) |

No Edge listing was found for Marvellous Suspender, Session Buddy or Tab Wrangler.

## B. Built-in browser features
**Chrome** (https://support.google.com/chrome/answer/12929150)
- Memory Saver has three modes: Moderate, Balanced and Maximum.
- "Always keep these sites active" list.
- The tab hover card shows memory use.
- Performance issue alerts have a "Fix now" button.
- No user-set RAM cap.

**Edge**
- **Resource controls** (since Edge 125, May 2024): a RAM limit slider that applies "when PC gaming" or "Always". The limit is reached by sleeping and discarding more tabs. https://blogs.windows.com/msedgedev/2024/05/02/control-edge-memory-usage-with-resource-controls/
- **Admin policy [TotalMemoryLimitMb](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-browser-policies/totalmemorylimitmb)** (min 1024 MB): discards tabs when over the limit, "no guarantee".
- **Sleeping tabs:** the default dropped to 15 min from Edge 152 (https://blogs.windows.com/msedgedev/2026/12/16/edge-makes-the-most-of-your-memory-with-improved-sleeping-tabs/).
- **Performance detector:** flags heavy background tabs.
- **Hover-card per-tab memory:** roadmap RM571692, said to be live in Edge 157 (unverified).

**Others**
- Opera GX: GX Control has a hard RAM limiter.
- Vivaldi: Memory Saver and hibernate, no cap.
- Brave: inherits Chromium's Memory Saver.

## C. What an extension can actually do (stable Chrome/Edge)
- **`chrome.processes`** is Dev channel only. It is the only API with real per-process memory, so stable browsers can't use it. https://developer.chrome.com/docs/extensions/reference/api/processes
- **`chrome.system.memory`** gives total and available system RAM only. That is enough for a "system RAM high" trigger.
- **`chrome.tabs.discard()`** unloads a tab natively and keeps it in the tab strip, so it survives if the extension is removed.
  - `autoDiscardable` protects a tab from the browser's own discarding.
  - `discarded` and `frozen` show up in `onUpdated`.
  - Tabs have no memory fields.
- **`performance.memory`** in a content script measures JS heap only, in coarse steps.
- **`measureUserAgentSpecificMemory`** needs cross-origin isolation, so it doesn't work on most sites.
- **`chrome.debugger` + `Performance.getMetrics`** gives per-tab JSHeapUsedSize, but shows a "debugging this browser" banner and a scary permission.

**Native messaging helper (small desktop app):**
- It can read real RAM for the whole browser process tree, which makes an accurate total for the cap.
- Mapping renderer processes to tabs is hard: there is no tab ID on the command line, and site isolation shares processes. Needs a prototype.

**Practical design:**
- The helper (optional) supplies the true total; without it, fall back to system RAM.
- The extension supplies per-tab estimates.
- The extension discards the heaviest, oldest inactive tabs until the total is under the cap.
