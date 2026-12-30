# Research 04: Store listing rules and ideal customer (Tabmoon)

Date of research: 2026-12-30. Every fact has a source. "Unconfirmed" means I could not check it against a primary source.

---

## A. Store listing rules

### A1. Chrome Web Store

| Field | Rule | Source |
|---|---|---|
| Name | Manifest `name`: "maximum of 75 characters", plain text. | https://developer.chrome.com/docs/extensions/reference/manifest/name |
| Short name | `short_name`: "maximum of 12 characters recommended" (used where space is tight). | https://developer.chrome.com/docs/extensions/reference/manifest/short-name |
| Summary (short description) | Taken from manifest `description`: "no more than 132 characters", plain text, no HTML. It is also shown on chrome://extensions. | https://developer.chrome.com/docs/extensions/reference/manifest/description |
| Summary guidance | "132 characters or less". It shows on the home page, category pages and search results, so put the most important words first. Avoid generic praise, superlatives and references to competing extensions. | https://developer.chrome.com/docs/webstore/best-listing |
| Detailed description | Required (a blank description is rejected). No character limit is given in the docs. A 16,000-character limit is often quoted: **unconfirmed**. Start with a short statement of what it does, then a short list of features. | https://developer.chrome.com/docs/webstore/cws-dashboard-listing , https://developer.chrome.com/docs/webstore/program-policies/listing-requirements |
| Store icon | 128x128 PNG inside the ZIP. Artwork 96x96 with 16 px transparent padding on each side. An icon with no alpha channel gets a rounded frame. | https://developer.chrome.com/docs/webstore/images |
| Screenshots | At least 1, at most 5 ("preferably the maximum allowed 5"). 1280x800 or 640x400. Square corners, no padding (full bleed). Everything is shown downscaled to 640x400. Can be localized. | https://developer.chrome.com/docs/webstore/images , https://developer.chrome.com/docs/webstore/cws-dashboard-listing |
| Small promo tile | 440x280, PNG or JPEG. Optional, but "Extensions that don't have a small promotional image will be shown after extensions that do". Not localized. | https://developer.chrome.com/docs/webstore/images , https://developer.chrome.com/docs/webstore/cws-dashboard-listing |
| Marquee promo tile | 1400x560, PNG or JPEG. Optional. Needed to be featured in the home-page carousel. Not localized. | same as above |
| Promo image design | Little or no text, works at half size, fills the whole area, saturated colours, avoid large white or light-grey areas, no misleading claims such as "Editor's Choice" or "Number One". | https://developer.chrome.com/docs/webstore/images , https://developer.chrome.com/docs/webstore/best-listing |
| Video | Optional YouTube link. Can be localized. No length limit is documented. The best-practices page recommends screenshots plus a video that shows how it works. | https://developer.chrome.com/docs/webstore/cws-dashboard-listing , https://developer.chrome.com/docs/webstore/best-practices |
| Other fields | Official URL (a verified site you own; verified publishers get it shown under the title), Homepage URL, Support URL, Mature content toggle. | https://developer.chrome.com/docs/webstore/cws-dashboard-listing |

**Category.** You pick one primary category. The current extension categories are: Accessibility, Art & Design, Communication, Developer Tools, Education, Entertainment, **Functionality & UI** ("Enhancements to the Chrome interface, such as tab managers and shortcut tools"), Games, Household, Just for Fun, News & Weather, Privacy & Security, Shopping, Social Media & Networking, Tools, Travel, Well-being, and **Workflow & Planning** (time tracking, focus tools, to-do lists). Source: https://developer.chrome.com/docs/webstore/best-practices (the change from 11 to 17 categories was announced on 2023-08-24: https://groups.google.com/a/chromium.org/g/chromium-extensions/c/YS-HD7Ta3EQ).
- **Fit for Tabmoon: Functionality & UI.** The docs name "tab managers" under it. Competitors split between the two: Auto Tab Discard, Tab Suspender and OneTab are in Functionality & UI, and The Marvellous Suspender is in Workflow & Planning (from their store pages, fetched 2026-12-30; URLs are in the competitor section).

**Single Purpose policy (exact text).** "An extension must have a single purpose that is narrow and easy to understand." "Don't create an extension that requires users to accept bundles of unrelated functionality." "If two pieces of functionality are clearly separate, they should be put into two different extensions." Examples of violations: ratings plus ad injection, toolbars with many services, an email notifier combined with a news aggregator, New Tab pages that change search. Source: https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines
- What this means for Tabmoon (my reading, not policy text): sleeping tabs, the memory limit, tab backup and the heavy-tab prompt need to be described as one purpose, for example "keep a browser with hundreds of tabs fast and safe". Backup should be presented as protection for slept tabs, not as a separate session-manager product.

**Privacy practices tab.** Source: https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- Single purpose description (a text field).
- Permission justification: one field for each permission in the manifest. Remove permissions you don't need first. Asking for broader permissions than needed "may cause your extension to be rejected".
- Data usage: the first group of checkboxes says which data types you collect. The second group certifies the disclosures, including the Limited Use policy. These are shown to users and must match your privacy policy.
- Privacy policy URL.
- No character limits are documented for these fields. Exact checkbox labels are not on the page: **unconfirmed** (check the dashboard).
- **Important for Tabmoon:** the User Data FAQ says products that handle user data must post a privacy policy, and disclosure applies "even when data is processed or stored locally on a user's device". Tab URLs and titles count as "Web browsing activity". So a local-only backup still needs a privacy policy and a disclosure. Source: https://developer.chrome.com/docs/webstore/program-policies/user-data-faq

**Keyword stuffing, misleading claims, other brands.** Source: https://developer.chrome.com/docs/webstore/program-policies/listing-requirements
- Metadata must not be "misleading, inaccurate, incomplete". This covers the description, title, icon, screenshots, promo images, developer name and category.
- Keyword spam means "irrelevant or excessive keywords". Examples: lists of sites or brands with little added value, lists of regional locations, and repeating the same keyword "more than 5 times".
- User testimonials in the description must be attributed. Anonymous ones are not allowed.
- Do not reference competing extensions in the summary: https://developer.chrome.com/docs/webstore/best-listing
- Repetitive or irrelevant keywords "can lead to suspension": https://developer.chrome.com/docs/webstore/best-listing
- Google trademarks: don't use "Chrome" or similar marks as the extension name or logo. To say it works with Chrome, write "for Google Chrome™" (use "for", "for use with" or "compatible with"). Source: https://developer.chrome.com/docs/webstore/branding
- Don't manipulate placement or inflate ratings or installs: https://developer.chrome.com/docs/webstore/program-policies/spam-and-abuse

**Badges (current as of late 2026).** Source: https://developer.chrome.com/docs/webstore/discovery
- "The Editors' Choice badge replaces the deprecated Featured badge". It is chosen by the editorial team for "quality, utility, and safety". "There is no self-nomination process." (The older Featured-badge nomination through One Stop Support is described in 2022 sources, but the current page says that badge is deprecated.)
- Established Publisher badge: given automatically once the publisher's identity is verified and it has a consistent good track record with Google services (a few months, no open violations).
- Ranking: user ratings, usage (installs compared with uninstalls over time), clear purpose, setup and onboarding flow, ease of use. Listing metadata feeds search. New items can take a few hours to be indexed.

### A2. Microsoft Edge Add-ons (Partner Center)

Main source: https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension (updated 2026-11-23)

| Field | Rule |
|---|---|
| Extension name | From the manifest. Read-only in Partner Center; to change it, re-upload the package. Edge points to Chrome's manifest reference, so the same 75-character limit applies (https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/manifest-format). |
| Short description | From the manifest `description` (same 132-character limit). Read-only; to change it, re-upload the package. Required for at least one language. |
| Description | Required for each language. **Minimum 250, maximum 10,000 characters.** Must describe all the functionality; nothing misleading. Partner Center has an optional "Generate with AI" button (up to 10 times per hour). |
| Extension logo | Required for each language. 1:1, **300x300 recommended, 128x128 minimum.** |
| Small promotional tile | Optional, **440x280**. |
| Large promotional tile | Optional, **1400x560** PNG. |
| Screenshots | Optional, **up to 6**, **640x480 or 1280x800**. (Note: Chrome's small size is 640x400; Edge's is 640x480. 1280x800 works in both stores.) |
| YouTube video URL | Optional. Turn off ads on the video. Content policies apply. |
| Search terms | Optional, hidden from users. **At most 7 terms, 30 characters each, 21 words in total.** Can be different for each language. Policy 1.1.4: "Search terms may not exceed seven unique terms, and should be relevant." |
| Properties | Category (required), Website, Support contact, Mature content. |
| Privacy page | Single Purpose Description, Permission justification, remote code (not allowed in MV3), Data usage disclosure plus certification, Privacy Policy URL. |
| Notes for certification | Optional. Certification "can take up to seven business days". |

**Edge policy points that differ from Chrome.** Source: https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies (updated 2026-08-13)
- 1.1.1 Single purpose: "single purpose with narrow functionality".
- 1.1.2: the extension "must not reference other browsers". **Do not mention Chrome in the Edge listing** (and do not use a name or icon similar to other extensions). "The value proposition of your extension must be clear during the first run experience."
- 1.5.2: the privacy policy "should primarily refer to the Microsoft Edge browser and not other browsers". Use a browser-neutral policy, or a separate Edge version.
- 1.6: no permissions requested "solely for the purpose of future proofing".
- Edge ranking uses name, description relevance, popularity (number of ratings and average rating) and user experience: https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/add-ons-store-curation
- Edge category list: **unconfirmed** (not on Learn, and the Add-ons site is rendered with JavaScript). "Productivity" is the likely fit.
- Note: Edge has its own built-in "Sleeping tabs", so the Edge listing must explain what Tabmoon adds (a memory limit, a backup, and the heavy-tab question). The claim that Edge ships Sleeping tabs is common knowledge and was not re-checked here: **unconfirmed** for this note.

### A3. One asset set that works in both stores
- Icon: 128x128 in the ZIP; upload a 300x300 logo to Edge.
- Screenshots: 1280x800 (works in both). Make 5; Edge allows a 6th.
- Small tile 440x280 and marquee/large tile 1400x560 (the same sizes in both stores).
- Summary: 132 characters or less (shared through the manifest). Chrome's detailed description has no documented limit; Edge needs 250 to 10,000 characters, so write about 1,500 to 3,000.
- Edge copy must not mention Chrome. Chrome copy says "for Google Chrome™" if it mentions Chrome at all.

---

## B. Who is the ideal customer?

### B0. Size of the niche (100+ tabs)
- Vivaldi user survey (about 4,000 respondents, 2019-04-09): **8.5% keep more than 100 tabs open**; nearly 40% have fewer than 10. https://vivaldi.com/blog/tab-management-for-wizards/ (fetched via https://vivaldi.com/?p=35811)
- Bitkom, a representative survey of German internet users (2025-03-21): **1% have more than 100 tabs**, 2% have 51 to 100, 65% have 2 to 10. https://www.bitkom.org/Presse/Presseinformation/So-viele-Tabs-haben-Deutsche-offen (English summary: https://euro-security.de/en/too-many-tabs-thats-how-many-browser-pages-germans-have-open)
- Opensource.com reader poll (1,514 votes, 2019): 45% usually have 20+ tabs. https://opensource.com/article/19/6/how-many-browser-tabs
- HackerNoon informal poll: 20% say they have had over 100 tabs (self-selected; reported in search results, page not read: **unconfirmed**). https://hackernoon.com/how-many-browser-tabs-do-you-currently-have-open
- Takeaway: 100+ tab users are about 1% of the general public but about 8.5% of power-user browser audiences. Tabmoon should target power users, not the mass market.

### B1. CMU tab overload study (Chang, Hahn, Kim, Coupland, Breneisen, Kim, Hwong, Kittur; CHI 2021, "When the Tab Comes Due: Challenges in the Cost Structure of Browser Tab Usage")
- 103 participants surveyed and interviewed, plus 7 more in design interviews: https://www.sciencealert.com/tab-overload-is-a-common-problem-for-people-browsing-the-internet-survey-finds
- More than half felt they could not close any tabs. 30% said they have a "tab hoarding problem". 28% struggled to find tabs. About 25% had a browser or computer crash because of too many tabs. Only 19% blamed laziness. (Same source.)
- Why people keep tabs: as reminders and external memory; fear of having to search again; the "blackhole effect" ("People feared that as soon as something went out of sight, it was gone", Kittur); feeling invested in the tabs they have. https://www.cmu.edu/news/stories/archives/2021/may/overcoming-tab-overload.html
- Participant quote: "It's the fear of missing something important or something that will lead to enlightenment." (ScienceAlert, above)
- Who: the press coverage does not give participants' jobs. One search summary mentioned an interview study with 10 researchers: **unconfirmed** (ACM DL https://dl.acm.org/doi/10.1145/3411764.3445585 returned 403).
- **Product implication:** the real fear is losing tabs, not RAM. Tabmoon's local backup and sleeping (rather than closing) speak directly to the "blackhole effect". Copy should promise "nothing is closed, nothing is lost".

### B2. Audience groups

**1. Software developers and technical people (strong evidence)**
- Chrome Web Store review of OneTab: "Being a developer I keep a ton of tabs open." https://chromewebstore.google.com/detail/chphlpgkkbolifaimnlloiipkdnihall/reviews
- Tab Suspender review: "having to test stuff in chrome = 1000 tabs later. this helps." https://chromewebstore.google.com/detail/fiabciakcmgepblmdkmemdbbkilneeeh/reviews
- The Marvellous Suspender reviews: "Currently I have 670 tabs opened. When I used Chrome it used to freeze above 500 tabs." and "Chrome 119 … on Linux Debian with 32 windows tabs and 543 tabs." https://chromewebstore.google.com/detail/noogafoofpebimajpfpamcfhoaifemoa/reviews
- Auto Tab Discard review: "saved me 40% of my 32 GB of RAM instantly… keep YouTube video timestamps on inactive ('killed') tabs" https://chromewebstore.google.com/detail/jhnleheckmknfcgijgkadoemagpecfol/reviews
- Hacker News: "ultra full stack … developer (lots of browsers, hundreds of tabs, IDEs, servers…)" https://news.ycombinator.com/item?id=8739176 ; "Chrome with 300 tabs open. Some VMware with several VMs" https://news.ycombinator.com/item?id=8862048 ; "I need 16GB because of lots of Chrome tabs + electron apps" https://news.ycombinator.com/item?id=15445643 ; "I'm also doing FE workloads … swap usage on the 16GB but mostly because of Chrome tabs" https://news.ycombinator.com/item?id=30786510
- Small vendor survey of 50 developers: an average of 42 tabs, a maximum of 247 (marketing source, not read: **unconfirmed**). https://gopeek-lovat.vercel.app/blog-developer-tab-survey.html
- Where they gather: Hacker News, r/webdev, r/chrome, r/browsers, r/ADHD_Programmers, GitHub, dev.to, Product Hunt. (Reddit blocked automated reading; subreddit sizes are **unconfirmed**.)
- Why they fit: they run an IDE, Docker or VMs and Electron apps alongside the browser, so RAM is contested. They value open source and local-only tools and read GitHub before installing.

**2. Researchers, PhD students, academics and journalists (strong qualitative evidence)**
- HN: "stopped browser hygiene during a few months while finishing their PhD and now still carries around about 900 open tabs … I have to re-start Firefox every 48 hours" https://news.ycombinator.com/item?id=7669484
- Health journalism session: a biomedical PhD candidate described facing 100+ open tabs and "hundreds of abandoned tabs and bookmarks" as a broken research system (from a search summary; page not read in full). https://m.healthjournalism.org/research-tips-and-tools
- GIJN: investigative reporters "often find their browsers crammed with dozens of open tabs" (from a search summary). https://gijn.org/2021/04/19/new-tools-to-organize-your-workspace-and-enhance-digital-reporting/
- HN: "great for research, when you have disparate bits of information spread out over dozens of sources … I also used 'New Tab Suspender' and 'Total Suspender'" https://news.ycombinator.com/item?id=28771066
- Fishbowl post title: "Drowning in Chrome tabs. I'm a strategist by trade so opening multiple tabs during research feels unavoidable…" (403 on fetch; title only) https://www.fishbowlapp.com/post/drowning-in-chrome-tabsim-a-strategist-by-trade-so-opening-multiple-tabs-during-research-feels-unavoidable-the-problem-becomes
- Why they fit: tabs are their reading queue and "external memory", which matches the CMU findings. Losing tabs costs them hours of work, so backup matters more to them than RAM.

**3. People with ADHD (medium evidence, emotionally strong)**
- HN: "I am also an ADHD 1000 tabs open person" https://news.ycombinator.com/item?id=44649908 ; "Am I the only one who regularly ends up a browsing session with 300 tabs?" (ADHD context) https://news.ycombinator.com/item?id=41739300 ; "I have hundreds of tabs open … It is an effect of my disorganised thinking" https://news.ycombinator.com/item?id=42114921
- An r/ADHD thread (2021, through a mirror) on hoarding tabs and screenshots: one user says the browser lags above about 100 tabs, another had out-of-memory crashes with hundreds. https://axebps-redlib.hf.space/r/ADHD/comments/motdce/i_have_this_habit_of_saving_posts_and_screenshots (mirror; **unconfirmed** against Reddit itself)
- CHADD (Attention magazine) on the working-memory load from many open windows: https://chadd.org/attention-article/the-downside-to-technology-for-students-with-adhd/
- Different Brains, "ADHD and tab hoarding": https://differentbrains.org/adhd-and-tab-hoarding/
- 2025 proof-of-concept paper, "Too Many Tabs Open? Using Everyday Computer Data to Support Focus for adults with ADHD": https://nafath.mada.org.qa/nafath-article/mcn2903/
- Where they gather: r/ADHD, r/ADHD_Programmers, the ADHD writers on Substack and Goodreads who appear in the search results.
- Caution: the evidence is anecdotal. Use it for tone (no guilt, "you don't have to close anything") rather than as the headline audience. Don't make health claims.

**4. Arc browser refugees (very timely, medium evidence)**
- Arc stopped development in May 2025 and was shut down on **2026-12-22** (8 days before this research). Accounts were deactivated, and data is deleted within 30 days. Users who did not export their tabs lost them. Arc peaked at over a million weekly active users. https://thenextweb.com/news/arc-browser-shut-down-browser-company-dia-data-deleted , https://9to5mac.com/2026/10/22/arc-browser-gets-a-sunset-date-and-users-have-two-months-to-move-on/
- Atlassian bought The Browser Company for $610M; the focus is now Dia (Chromium-based). https://dealroom.co/news/184305-the-browser-company-kills-arc-after-610m-atlassian-deal-bets-on-dia/
- Arc had "Auto Archive" of idle unpinned tabs after 12 hours by default; it could not be turned off. https://resources.arc.net/hc/en-us/articles/19228855311127
- Most-recommended replacements: Zen (Firefox-based, so not our store), Vivaldi, Dia, Edge, Brave. https://techpp.com/2026/12/08/best-arc-browser-alternatives/ , https://piunikaweb.com/2026/11/18/roundup-of-every-arc-browser-alternative-we-know/
- Google autocomplete shows "arc browser alternative chromium" and "arc browser alternative reddit" (fetched 2026-12-30, suggestqueries.google.com).
- People already search for "Arc tab archive Chrome equivalent": https://www.superchargebrowser.com/library/arc-tab-archive-chrome-equivalent/
- Why they fit: people moving to Chrome, Edge, Brave or Dia miss Arc's automatic tab clean-up, and they just lived through a tab-loss scare. Messaging: "auto-sleep and a local backup, so your tabs never vanish". Keep competitor and brand names out of the Chrome summary (best-listing rule); naming Arc in a blog post or a comparison page outside the store is safer.

**5. People on 8 to 16 GB laptops (supporting evidence; this is a setup, not a job)**
- Apple moved the base MacBook Air from 8 GB to 16 GB in Oct 2024, so a large installed base of 8 GB Macs exists. https://macrumors.com/2024/10/30/macbook-air-now-starts-with-16gb-ram
- HN: "For a normal user, 8 GB is mostly sufficient. If you have a lot of chrome tabs open, 16 GB makes your day." https://news.ycombinator.com/item?id=32743406 ; "30 tabs in Chrome is a lot if you're not using a tab suspender" (8 GB M1) https://news.ycombinator.com/item?id=27875819
- Google says Chrome Memory Saver can use "up to 40% and 10GB less memory" (2022-12-08), which shows the problem is recognized but doesn't explain it per tab. https://blog.google/products/chrome/new-chrome-features-to-save-battery-and-make-browsing-smoother/
- Auto Tab Discard review: "Very helpful in cases with many open tabs and a shortage of RAM!" (link in group 1)

**Weak or unconfirmed groups:** designers and product managers (no specific evidence found); traders (only an HN post about many tabs for charts and data, https://news.ycombinator.com/item?id=46983470 , so **unconfirmed** as a heavy-tab group).

### B3. Words people use (search phrasing)
Google autocomplete (US English, fetched 2026-12-30 from suggestqueries.google.com; these show phrasing, not volumes):
- "chrome using too much memory" (+ "windows 11", "mac"), "chrome using too much ram", "chrome using too much cpu", "chrome using too much battery"
- "chrome memory saver", "chrome memory saver on or off", "chrome memory usage high", "chrome memory limit", "chrome memory hog"
- "tab suspender", "tab suspender chrome", "tab suspender extension", "the great suspender 2026"
- "too many tabs open" (note: "too many tabs" is also a podcast with merch, so it is a crowded term)
- "how to save chrome tabs" (+ "for later", "when shutting down", "before restarting")
- "chrome tabs lost", "chrome lost tabs after crash / update / restart", "chrome recover lost tabs"
- "why is youtube tab using so much memory", "youtube tab using high memory", "youtube tab using 1gb ram"
- "chrome slow with multiple tabs", "chrome tabs taking forever to load"
- "arc browser alternative chromium", "chrome auto archive tabs"
Words from reviews and HN: "tab hoarder" / "tab hoarding", "suspend", "discard", "freeze", "sleeping tabs", "hibernate", "park", "RAM".

The YouTube and "lost tabs" queries back two Tabmoon features directly: the heavy-tab prompt and the local backup.

### B4. Recommended primary audience (my synthesis)
1. **Developers and technical power users with 100+ tabs on 8 to 32 GB machines.** This is the strongest evidence in store reviews and on HN. They value open source and local-only, and they use a lot of RAM alongside the browser.
2. **Research-heavy knowledge workers (PhD students, academics, journalists, strategists).** For them tabs are external memory; this matches the CMU "blackhole" fear. Lead with "never lose a tab".
3. **Arc refugees (time-limited channel, now to Q1 2027).** They have just been through tab loss and miss auto-archive.
ADHD is a cross-cutting tone (no shame, no forced closing) rather than a separate positioning.

---

## Competitor summary lines (exact text from the Chrome Web Store, fetched 2026-12-30)

| Extension | Summary (exact) | Category | URL |
|---|---|---|---|
| Auto Tab Discard | "Increase browser speed and reduce memory load when you have numerous open tabs." | Functionality & UI | https://chromewebstore.google.com/detail/jhnleheckmknfcgijgkadoemagpecfol |
| The Marvellous Suspender | "Free your memory. Suspend the tabs you don't need, right now." | Workflow & Planning | https://chromewebstore.google.com/detail/noogafoofpebimajpfpamcfhoaifemoa |
| Tab Suspender | "Automatically suspend, park, hibernate inactive tabs and save up to 80% of memory, reduce load on your device, battery and heat." | Functionality & UI | https://chromewebstore.google.com/detail/fiabciakcmgepblmdkmemdbbkilneeeh |
| OneTab (adjacent: tab saver) | "Save up to 95% memory and reduce tab clutter" | Functionality & UI | https://chromewebstore.google.com/detail/chphlpgkkbolifaimnlloiipkdnihall |

Patterns: all of them lead with "memory" and percentages (80%, 95%). None mentions backup, safety or the number of tabs (for example 200+), and none mentions a memory limit. Positioning gap for Tabmoon: "made for hundreds of tabs" plus "never lose a tab" plus "a memory limit you set". Avoid unverifiable "% saved" claims (misleading-metadata risk).

Review signals worth using: fear of loss ("Extensions suddenly stopped working, and all frozen tabs were lost", a Marvellous Suspender review) and CPU or RAM cost of the suspender itself ("it was taking about ~3GB of RAM!", a Tab Suspender review; "CPU usage for this plugin is insane", a Marvellous Suspender review). Both point to: lightweight, native discard, local backup.
