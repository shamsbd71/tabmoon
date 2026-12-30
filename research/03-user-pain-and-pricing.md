# User pain, pricing and trust fears (research 2026-12-29)

Source: research agent, web. Reddit blocked automated reading, so there are no Reddit quotes; read r/chrome, r/ADHD, r/productivity by hand ("lost all my tabs", "Great Suspender").

## Top pain points
1. **"If I close it, it's gone forever."** CMU's Aniket Kittur: "People feared that as soon as something went out of sight, it was gone…" https://www.cmu.edu/news/stories/archives/2021/may/overcoming-tab-overload.html · Vice, a user with 1,314 tabs: https://www.vice.com/en/article/death-by-1000-tabs-confessions-of-a-tab-hoarder
2. **Crashes and forced updates wipe sessions.** HN thread "A tab hoarder's journey to sanity": https://hn.nuxt.dev/item/46529797 · Chromium group: https://groups.google.com/a/chromium.org/g/chromium-discuss/c/05NDc-pkwCY
3. **RAM ceiling on 16 GB machines.** "Chrome takes around 6Gb at around 78 tabs… current count is 119" (Oct 2026): https://community.frame.work/t/fitting-heavy-chrome-usage-into-16gb-ram/85612 · "over 200 tabs… crashes, RAM 100%… 16 gigs": https://forums.tomshardware.com/threads/google-chrome-crashes-with-over-200-tabs-open-do-i-need-more-ram.3480658
4. **Tabs are unfinished work, not bookmarks.** People use tabs as a to-do list and as outside memory, and this is common with ADHD. Sources: HN thread above, https://differentbrains.org/adhd-and-tab-hoarding/
5. **The tab bar UI doesn't scale.** With that many tabs it's easier to open a new tab than to find the old one (HN).
6. **An extension killed the tabs.** The Great Suspender (~2M users) was disabled as malware on 4 Feb 2021, and its suspended tabs were lost. https://www.slashgear.com/the-great-suspender-chrome-extension-removed-for-being-malware-tabs-lost-05658271/
7. **Current tools are unreliable.**
   - Marvellous Suspender (80K users, 3.3★): "all frozen tabs were lost" (Dec 2026).
   - Tab Suspender (100K, 3.2★): "memory leak… ~3GB".
   - Session Buddy: "lost 2+ years of saved sessions" (Apr 2026). https://groups.google.com/g/sessionbuddy-discuss/c/GdHHk0WxBcM
8. **Built-in sleeping tabs are not enough.** Tab unloading "helped a bit but still above the target".

## Stats
- About 25% of CMU study participants had a crash caused by too many tabs.
- A Hackernoon poll (self-selected) found 20% keep 100+ tabs and 21% keep 30–100.
- An estimated 5.8M users were hit by malicious extensions in 2024–25 (vendor estimate, Spin.ai).
- No representative survey of average tab counts was found.

## Pricing benchmarks
- **Toby:** free up to 60 tabs; $6/mo or $54/yr; Team $10/mo.
- **Workona Pro:** about $6–7/mo (unverified). It puts 90-day session backups behind paid, so people already pay for safety.
- **OneTab, Session Buddy, Tab Suspender:** free.
- **Arc:** reportedly shut down on 22 Dec 2026 (SiliconANGLE, not confirmed). Its power users may be looking for a new home.
- **Implied price:** about $4–6/mo or $40–60/yr for power users.

## Trust fears the product must answer
1. **Data loss if the extension dies.** Use native `chrome.tabs.discard` so tabs survive even if the extension is gone. Add continuous local and exportable backups.
2. **Sold extensions turning malicious.** Examples: The Great Suspender (2020–21), Save Image as Type (Nov 2025), QuickLens (Feb 2026). Answers: open source, a public "never sell" pledge, minimal permissions.
3. **Privacy:** the extension sees every URL. Keep data local-first, no analytics, no remote code.
4. **The fix becomes the problem:** the suspender itself leaks memory or ignores the user's settings.
5. **Update and migration safety:** Session Buddy v4 and OneTab 1.26 lost data. Back up before every migration and keep versioned restore points.
