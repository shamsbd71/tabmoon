# Tabmoon

**Keep every tab. Keep your browser fast.**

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

## Try it

It isn't in the stores yet, so load it by hand:

1. Download or clone this repository.
2. Open `chrome://extensions` (Edge: `edge://extensions`, Brave: `brave://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and pick the `extension` folder.

Setup opens in a new tab. Tabmoon's button in the toolbar shows about how much memory the browser uses.

Needs Chrome, Edge, Brave, Opera, Vivaldi or another Chromium browser, version 121 or newer.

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

More in [CONTRIBUTING.md](CONTRIBUTING.md).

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
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to help, set up, and where the code is |
| [CHANGELOG.md](CHANGELOG.md) | Changes by version |

## Contributing

Ideas, bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
