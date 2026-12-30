# Chrome Web Store: tab suspenders and RAM monitors (checked 2026-12-29)

User counts, ratings and update dates were read from the live store pages. Review complaints come only from the review pages of Marvellous Suspender and Auto Tab Discard.

## Big suspenders and tab managers

| Extension | Link | Users | Rating | Updated | Per-tab RAM | RAM cap | Notes / complaints |
|---|---|---|---|---|---|---|---|
| The Marvellous Suspender | https://chromewebstore.google.com/detail/noogafoofpebimajpfpamcfhoaifemoa | 80K | 3.3 (555) | 4 Nov 2026 | was on hover, a Dec review says removed | No | Open source fork of Great Suspender. Tabs lost after restart (Nov–Dec 2026), frozen pages, CPU spikes, unusable at 543 tabs |
| Auto Tab Discard | https://chromewebstore.google.com/detail/jhnleheckmknfcgijgkadoemagpecfol | 100K | 4.2 (410) | 12 Oct 2026 | No | No | Uses Chrome's native discard (tabs survive). Whitelist, form protection. "Needs Force discard on latest Chrome" |
| Tab Suspender (tab-suspender.com) | https://chromewebstore.google.com/detail/fiabciakcmgepblmdkmemdbbkilneeeh | 100K | 3.2 (762) | 26 Nov 2026 | No | "slow PC" detection only | 322 support issues; memory leak reports |
| Great Suspender Reloaded | https://chromewebstore.google.com/detail/hlofigcdgjlnalbkeeinfcjceabpamci | 40K | 4.0 (94) | 27 Dec 2026 | No | No | Snapshots, auto backups to Downloads, crash recovery |
| OneTab | https://chromewebstore.google.com/detail/chphlpgkkbolifaimnlloiipkdnihall | 2M | 3.8 (14.6K) | 11 Oct 2026 | No | No | Closes tabs into a list |
| Tab Wrangler | https://chromewebstore.google.com/detail/egnjhciaieeiiohknchakcodbpgjnchh | 50K | 4.3 (947) | 23 Dec 2026 | No | No | Auto-closes idle tabs |
| Workona | https://chromewebstore.google.com/detail/ailcmbgekjpnablpdkmaaccecekgdhlh | 100K | 4.2 (3.8K) | 9 Oct 2026 | No | No | Workspaces, freemium |
| Toby | https://chromewebstore.google.com/detail/hddnkoipeenegfoeaoibdmnaalmgkpip | 300K | 4.0 (3.4K) | 27 Nov 2026 | No | No | Collections, freemium |
| Tabs Outliner | https://chromewebstore.google.com/detail/eggkanocgddhmamlbiijnphhppkpkmkl | 100K | 3.2 (3.3K) | 23 Jul 2026 | No | No | Tree, crash recovery, paid Drive backup |
| Session Buddy | https://chromewebstore.google.com/detail/edacconmaakjimmfgnblocblbcdcpbko | 900K | 3.3 (25.2K) | 28 Apr 2026 | No | No | Best backup/export, no suspend |

## Small RAM-monitor extensions (newer, all under 2K users): closest to the idea

| Extension | Link | Users | Rating | What it does |
|---|---|---|---|---|
| RAM & CPU Tab Monitor | https://chromewebstore.google.com/detail/dokplncgegfmpcnlcaipbdhgmffjeikm | 45 | 5.0 (3) | **Closest match.** Per-tab JS heap, RAM/CPU alert limits, "Emergency Auto-Optimize" when system RAM passes a critical level, leak alerts, idle suspend, whitelist, Tab Stash |
| Tab Monitor – RAM & CPU | https://chromewebstore.google.com/detail/hohggacchdpanlgbklndifoppehgfdcd | 537 | 4.3 (11) | Per-tab RAM/CPU estimates every 3 s. Pro: leak detection, per-domain limits, offload idle heavy tabs |
| MemoryStats | https://chromewebstore.google.com/detail/bojiipmckkcpkdacjgpabfigbjagonlo | 2K | 4.9 (87) | Per-tab memory, one-click free heavy tabs, locked tabs |
| RAM Rescue | https://chromewebstore.google.com/detail/fdkddmgdhidmhhggcnmhdgldpembchbf | 316 | 5.0 (2) | Pro $4.99 one-time: RAM alerts 70/80/90%, auto-suspend |
| TabPulse | https://chromewebstore.google.com/detail/nlojddepbkadldbkkiaigliigopmibgi | 4 | – | Per-tab/site memory, heavy-tab threshold 50 MB–2 GB, manual sleep |
| Tab Manager & Resource Monitor | https://chromewebstore.google.com/detail/nmanlgjpgfeambcadbogabgdlhbielff | 457 | 3.0 (4) | Estimates; optional accurate mode via debugger permission |
| Tab Memory Monitor | https://chromewebstore.google.com/detail/dmagbhjbnllkmbhhjbpabmmfpiceidfk | 99 | – | Ranks tabs by JS heap; manual suspend |

## Great Suspender history
Sold in June 2020. v7.1.8 added remote code. Google removed it on 4 Feb 2021 and users lost their suspended tabs. The Marvellous Suspender is the clean fork.

## Gaps
1. No extension has a real total-RAM cap. Stable Chrome gives extensions no accurate per-process memory (`chrome.processes` is Dev/Canary only), so the figures they show are JS-heap estimates.
2. No rule like "over the cap, suspend the heaviest idle tab first". Big suspenders only use idle time; monitors mostly suspend by hand, or only in a paid Pro tier.
3. Reliability at 200+ tabs is the top complaint. Tools with strong backup don't suspend, and suspenders have weak backup.
4. No trusted, open-source MV3 tool combines memory figures, a cap with warnings, smart suspend, guaranteed recovery and smooth 500+ tab handling.
