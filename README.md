# Tabrest

**Keep every tab. Keep your browser fast.**

Tabrest is a free, open-source browser extension for people who keep a lot of tabs open (100, 200, 1,000+) and are afraid to close them. It puts tabs you aren't using to sleep, keeps the browser under a memory limit, warns you about a tab that uses far too much (like a YouTube tab at 4 GB), and backs up every tab, so you never lose one.

> **Status: design done, build starting.** Nothing is in the stores yet. "Tabrest" is a working name and may change.

## Why

- Chrome and Edge get slow and crash when hundreds of tabs eat the memory of an 8–16 GB laptop.
- People keep those tabs because closing one feels like losing it.
- Today's tab suspenders sleep tabs on a timer, don't know which tab is heavy, and some have lost users' tabs. The Great Suspender was sold, turned into malware and removed in 2021, and its users lost their tabs.

The full research is in [docs/rnd-summary.md](docs/rnd-summary.md).

## What it will do

- **Sleeps the right tabs.** When the browser nears its limit, the heaviest tab you aren't using goes to sleep first. Sleeping tabs stay in your tab bar; click one to wake it.
- **Asks about heavy tabs.** If a video or social tab you're looking at uses far more memory than it should, a small card offers to refresh it (your video keeps its place).
- **Never loses a tab.** It uses the browser's own tab sleeping, so tabs stay even if the extension is removed. It also keeps local backups and restore points.
- **Keeps the right tabs awake.** Pinned tabs, music, calls, forms you're typing in, and sites you choose are never put to sleep.
- **Shows every action with Undo.** It never closes a tab by itself.
- **Short setup.** Three one-tap questions, about 20 seconds.

## Browsers

Chrome, Edge, Brave, Opera, Vivaldi and other Chromium browsers. A small optional desktop helper for exact memory numbers on Windows, macOS and Linux may come later.

## Privacy and trust

- Everything stays on your computer. No accounts, no analytics, no tracking, no remote code.
- Only the permissions it needs, each explained in [PRIVACY.md](PRIVACY.md).
- Open source under the MIT license, so anyone can check what it does.
- The project will never be sold to a company that changes what the extension does with your data.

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
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to help |
| [CHANGELOG.md](CHANGELOG.md) | Changes by version |

## Contributing

Ideas, bug reports and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
