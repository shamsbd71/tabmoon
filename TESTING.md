# Testing Tabmoon

Two kinds of testing: trying it by hand in your own browser (anyone can do this), and the automatic tests (for code changes).

## 1. Install it by hand

Tabmoon isn't in the stores yet, so you load it yourself. It takes a minute.

**Get the files**

- Easiest: download `tabmoon-<version>.zip` from the [latest release](https://github.com/shamsbd71/tabmoon/releases/latest) and unzip it. You get a folder with `manifest.json` inside.
- Or clone the repository. The folder to load is `extension/`.

Keep that folder where it is. The browser loads Tabmoon from it each time it starts, so deleting or moving the folder removes Tabmoon.

**Load it**

| Browser | Open this address |
|---|---|
| Chrome | `chrome://extensions` |
| Edge | `edge://extensions` |
| Brave | `brave://extensions` |
| Opera | `opera://extensions` |
| Vivaldi | `vivaldi://extensions` |

1. Turn on **Developer mode** (a switch at the top right, or on the left in Edge).
2. Click **Load unpacked**.
3. Pick the unzipped folder (the one with `manifest.json` in it).
4. Setup opens in a new tab. Pin Tabmoon to the toolbar from the puzzle-piece menu so you can see its number.

You need version 121 or newer of the browser. The browser may remind you that an extension loaded by hand is on. That's normal.

**Update to a new version:** replace the folder's contents with the new version, then click the reload icon on Tabmoon's card in the extensions page. Settings and backups stay.

**Remove it:** click **Remove** on its card. Sleeping tabs stay in your tab bar, because they use the browser's own sleeping.

## 2. A 10-minute check

The best test is your normal browser with your real tabs. Tabmoon never closes a tab, and it backs up every tab before it does anything. If you'd rather keep it apart, make a new browser profile and open some tabs there.

Tabs used in the last 30 minutes never sleep, so tabs you open just for the test won't sleep until 30 minutes have passed. Tabs you've had open for days can sleep right away.

| # | Do this | You should see |
|---|---|---|
| 1 | Load Tabmoon | Setup opens in a new tab and says how much memory your computer has |
| 2 | Go through the 3 questions (or press Skip) | "You're set", with how many tabs were saved. If some tabs haven't been used in 2+ days, it offers to sleep them |
| 3 | Press **Sleep them now**, then **Undo** | The tabs go grey in the tab bar, then wake up again after Undo |
| 4 | Look at the toolbar button | A number like `5.2`: about how many GB the browser uses |
| 5 | Open the popup and press **Free memory** | Tabs you haven't used for 30+ minutes go to sleep. It says how much it freed, with Undo |
| 6 | Click a sleeping tab | It wakes up and loads where it was |
| 7 | Type something in a form or a long text box, then switch away and press **Free memory** | That tab stays awake |
| 8 | Play music in a tab, then press **Free memory** | That tab stays awake |
| 9 | In **Settings**, pick the smallest limit | Within a minute, tabs start sleeping, and a one-line message with Undo appears at the bottom left of the page you're on |
| 10 | Open **Backups** | A backup from the last few minutes. **Show tabs** lists them, **Open all** opens them in a new window with the tabs asleep |
| 11 | Press **Export to a file** | A `.json` file downloads with all your backups |
| 12 | Wake the same site 3 times after Tabmoon slept it | A message says it'll keep that site awake from now on, with Undo |

**The heavy-tab card** shows on video and social sites (YouTube, Facebook, Instagram, TikTok, X, Reddit, Twitch and others) when a tab you're looking at uses more than 1 GB. It's hard to trigger on purpose. A long YouTube session or a long scroll on Facebook can get there, and the browser updates the number only every few minutes. When it shows: **Refresh it** reloads the tab, and a video picks up where it was. **Not now** hides it for an hour.

## 3. What to report

Open an [issue](https://github.com/shamsbd71/tabmoon/issues/new/choose) with:

- your browser and its version, your operating system, roughly how many tabs, and how much memory your computer has;
- what you did, what you expected, and what happened;
- for a wrong memory number: Tabmoon's number next to the browser's own Task Manager (Chrome and Edge: **Shift+Esc**, or Menu › More tools › Task manager). Add up the Memory column. This comparison helps a lot, because Tabmoon can only estimate.

Never paste your backup file into an issue: it lists the addresses of your tabs.

## 4. Automatic tests

You need Node.js 20 or newer.

```sh
npm install        # installs the browser test driver
npm test           # unit tests for the logic in extension/lib
npm run check      # manifest, file links, store limits, and no network use
npm run e2e        # loads Tabmoon in a real browser and walks through it
```

`npm run e2e` opens a hidden browser and checks:
- setup;
- memory measuring;
- that tabs you're typing in stay awake;
- backups;
- **Free memory** and **Undo**;
- sleeping when over the limit;
- noticing when you wake a tab;
- importing a OneTab list;
- restoring a backup with its tabs asleep.

It saves screenshots to `test/e2e/shots/`.

Branded Chrome and Edge no longer load unpacked extensions from the command line, so the test uses Chrome for Testing. Run `npx playwright-core install chromium` once. Or set `CHROME_PATH` to another Chromium build that allows it.

`npm run screenshots` takes the README screenshots again (into `docs/screenshots/`).
