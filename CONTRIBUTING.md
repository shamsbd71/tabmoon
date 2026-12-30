# Contributing

Thanks for helping. This project is early: the design is done and the first build is starting.

## Ways to help

- **Try it and report problems** with an issue. Say your browser, its version, your operating system, roughly how many tabs you have, and how much memory your computer has.
- **Suggest ideas** with a feature request issue. Say what problem it solves for you.
- **Send code** with a pull request.

## Before a pull request

1. Open an issue first for anything bigger than a small fix, so we agree on the approach.
2. Keep each pull request to one change.
3. Test with many tabs (at least 100) in Chrome and in Edge.
4. Don't add permissions, network requests, analytics or remote code. Privacy is the core of this project; see [PRIVACY.md](PRIVACY.md).
5. Update [CHANGELOG.md](CHANGELOG.md) under "Unreleased".

## Rules the code must keep

- Never lose a tab. Use the browser's own tab sleeping (`chrome.tabs.discard`), not a replacement page.
- Never close a tab without the user asking.
- Every automatic action is shown and can be undone.
- Nothing leaves the user's computer.

## Code of Conduct

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
