# Contributing

Thanks for helping. This project is early: version 0.1.0 works and is being tested before it goes to the stores.

## Ways to help

- **Try it and report problems** with an issue. [TESTING.md](TESTING.md) shows how to install it by hand and what to check. Say your browser, its version, your operating system, roughly how many tabs you have, and how much memory your computer has.
- **Suggest ideas** with a feature request issue. Say what problem it solves for you.
- **Send code** with a pull request.

## Set up

You need Node.js 20 or newer. The extension itself has no build step and no dependencies: the `extension/` folder is what gets loaded and packed.

```sh
npm install          # only installs the browser test driver
npm test             # unit tests for the logic in extension/lib
npm run check        # checks the manifest, file links, store limits, and that nothing uses the network
npm run e2e          # loads the extension in a real browser and walks through it (see below)
npm run pack         # makes dist/tabmoon-<version>.zip for the stores
```

To try your changes, open `chrome://extensions` (or `edge://extensions`), turn on Developer mode, click **Load unpacked** and pick the `extension/` folder. After a change, click the reload icon on Tabmoon's card.

`npm run e2e` needs Chrome for Testing or Chromium, because branded Chrome and Edge no longer load unpacked extensions from the command line. Run `npx playwright-core install chromium` once, or set `CHROME_PATH` to a Chromium-based browser that allows it.

## Where things are

| Path | What it does |
|---|---|
| `extension/background.js` | The background worker: the regular check, sleeping, Undo, backups, messages |
| `extension/lib/` | Logic with no browser calls (what may sleep, estimates, backups, learning), covered by `npm test` |
| `extension/content/content.js` | The small script in each page: memory number, typing, heavy-tab card, one-line messages |
| `extension/onboarding/` | The three-question setup that opens after install |
| `extension/popup/` | The toolbar popup |
| `extension/options/` | Settings and Backups |
| `extension/lib/config.js` | Every number and site list worth tuning |

## Before a pull request

1. Open an issue first for anything bigger than a small fix, so we agree on the approach.
2. Keep each pull request to one change.
3. Run `npm test` and `npm run check`. Test by hand with many tabs (at least 100) in Chrome and in Edge.
4. Don't add permissions, network requests, analytics or remote code. Privacy is the core of this project; see [PRIVACY.md](PRIVACY.md).
5. Update [CHANGELOG.md](CHANGELOG.md) under "Unreleased".

## Rules the code must keep

- Never lose a tab. Use the browser's own tab sleeping (`chrome.tabs.discard`), not a replacement page.
- Never close a tab without the user asking.
- Every automatic action is shown and can be undone.
- Nothing leaves the user's computer.

## Code of Conduct

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
