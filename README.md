<p align="center"><img src="extension/icons/128.png" width="96" height="96" alt=""></p>

<h1 align="center">Tabmoon</h1>

<p align="center"><b>Keep every tab. Keep your browser fast.</b></p>

<p align="center">
  <a href="https://github.com/shamsbd71/tabmoon/actions/workflows/test.yml"><img src="https://github.com/shamsbd71/tabmoon/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Brave-121%2B-1D4FD8" alt="Chrome, Edge and Brave 121+">
</p>

Tabmoon is a free, open-source browser extension for people who keep a lot of tabs open (100, 200, 1,000+) and are afraid to close them. It puts tabs you aren't using to sleep, keeps the browser under a memory limit, warns you about a tab that uses far too much (like a YouTube tab at 4 GB), and backs up every tab, so you never lose one.

> **Status: version 0.1.0 works and is being tested. It isn't in the stores yet.** "Tabmoon" is a working name.

## Why

- Chrome and Edge get slow and crash when hundreds of tabs eat the memory of an 8–16 GB laptop.
- People keep those tabs because closing one feels like losing it.
- Today's tab suspenders sleep tabs on a timer, don't know which tab is heavy, and some have lost users' tabs. The Great Suspender was sold, turned into malware and removed in 2021, and its users lost their tabs.

The full research is in [docs/rnd-summary.md](docs/rnd-summary.md).

## What it does

- **Sleeps the right tabs.** When the browser goes over its limit, the heaviest tab you aren't using goes to sleep first. If the whole computer runs low on memory, it sleeps tabs even under the limit. Sleeping tabs stay in your tab bar; click one to wake it.
- **Asks about heavy tabs.** If a video or social tab you're looking at uses more than 1 GB, a small card offers to refresh it, and a video keeps its place. A heavy tab in the background just goes to sleep.
- **Never loses a tab.** It uses the browser's own tab sleeping, so tabs stay even if Tabmoon is removed. It also backs up every window and tab every 5 minutes, keeps backups for 30 days, and can export them to a file.
- **Keeps the right tabs awake.** The tab you're on, pinned tabs, tabs playing sound, tabs you're typing in, tabs used in the last 30 minutes, and sites you choose never sleep. If you keep waking a site it put to sleep, it learns to keep that site awake.
- **Shows every action with Undo.** It never closes a tab by itself.
- **Short setup.** Three one-tap questions, with answers already picked.

## Screenshots

| Setup: three quick questions | When it's done | The toolbar popup |
|---|---|---|
| <img src="docs/screenshots/setup-2-question.png" width="260" alt="Setup question: what matters most, with three choices and one already picked"> | <img src="docs/screenshots/setup-4-ready.png" width="260" alt="Setup done: all tabs saved, and an offer to sleep 12 tabs not used in 2+ days"> | <img src="docs/screenshots/popup.png" width="260" alt="Popup: browser memory against the limit, awake and asleep tabs, and a recent action with Undo"> |

**A heavy tab, and a one-line message with Undo**

<img src="docs/screenshots/heavy-tab-card.png" width="820" alt="A video page with Tabmoon's card: this tab is using about 4.1 GB, Refresh it or Not now. A message at the bottom left says a tab was put to sleep, with Undo.">

| Settings | Backups |
|---|---|
| <img src="docs/screenshots/settings.png" width="400" alt="Settings: memory limit, heavy tabs, sites that never sleep"> | <img src="docs/screenshots/backups.png" width="400" alt="Backups: back up now, export, import, search, and a list of saved tabs"> |

## Install

Tabmoon isn't in the stores yet, so you load it by hand:

1. Download `tabmoon-<version>.zip` from the [latest release](https://github.com/shamsbd71/tabmoon/releases/latest) and unzip it. (Or clone this repository and use its `extension` folder.)
2. Open the extensions page: `chrome://extensions`, `edge://extensions`, `brave://extensions`, `opera://extensions` or `vivaldi://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).

Setup opens in a new tab. Keep the folder where it is: the browser loads Tabmoon from it.

Works in Chrome, Edge, Brave, Opera, Vivaldi and other Chromium browsers, version 121 or newer.

**How to test it, step by step:** see [TESTING.md](TESTING.md).

## How memory is measured

Stable Chrome and Edge don't tell extensions how much memory each tab uses. So Tabmoon **estimates** it, and says so on screen:

- Each awake page reports its JavaScript memory (`performance.memory`). Tabmoon adds a fixed cost per awake tab and for the browser itself. A sleeping tab counts as zero.
- The browser updates that page number only every few minutes, so a tab that grows quickly can take a while to show up as heavy.
- Tabs from the same site often share memory. Tabs of one site that report exactly the same number split it between them instead of counting it twice.
- The computer's free memory (`chrome.system.memory`) is exact, and Tabmoon uses it as a second signal.

The numbers are tuned in [extension/lib/memory.js](extension/lib/memory.js). Comparing them with the browser's own Task Manager is one of the checks before launch. An optional desktop helper for exact numbers may come later.

## Privacy and trust

- Everything stays on your computer. No accounts, no analytics, no tracking, no remote code. `npm run check` fails if code uses the network.
- Only the permissions it needs, each explained in [PRIVACY.md](PRIVACY.md).
- Open source under the MIT license, so anyone can check what it does.
- The project will never be sold to a company that changes what the extension does with your data.

## Development

No build step: the `extension/` folder is the extension.

```sh
npm install      # browser test driver only
npm test         # unit tests
npm run check    # manifest, file links, store limits, no network use
npm run e2e      # walks through the extension in a real browser
npm run pack     # dist/tabmoon-<version>.zip for the stores
```

More in [CONTRIBUTING.md](CONTRIBUTING.md) and [TESTING.md](TESTING.md).

## Project docs

| File | What's in it |
|---|---|
| [docs/decisions.md](docs/decisions.md) | Product decisions and why they were made |
| [docs/value-proposition.md](docs/value-proposition.md) | Who it's for and why they'd use it |
| [docs/store-listing.md](docs/store-listing.md) | Store text, images and privacy answers |
| [docs/rnd-summary.md](docs/rnd-summary.md) | Existing tools, the gap, technical limits |
| [docs/research/](docs/research/) | Detailed research notes with sources |
| [docs/design/](docs/design/) | First-run and everyday screens |
| [PRIVACY.md](PRIVACY.md) | What data it touches and where it stays |
| [TESTING.md](TESTING.md) | How to install it by hand and test it |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to help, set up, and where the code is |
| [CHANGELOG.md](CHANGELOG.md) | Changes by version |

## Contributing

Ideas, bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
