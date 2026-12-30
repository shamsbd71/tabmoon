# Privacy

Short version: **Tabrest keeps everything on your computer.** It has no servers, no accounts, no analytics and no tracking, and it loads no code from the internet.

## What it reads, and why

| Data | Why it's needed | Where it stays |
|---|---|---|
| The address and title of each open tab | To save your tabs in backups and show which tab uses memory | Your browser's local storage |
| When you last used each tab | To pick tabs you aren't using | Your browser's local storage |
| How much memory the browser and each tab use (an estimate) | To keep the browser under its limit | Not stored, only shown |
| Your settings (limit, sites that never sleep) | To remember your choices | Your browser's local storage |

Nothing in this table is sent anywhere. If you export a backup, the file is saved where you choose and nowhere else.

## Permissions (planned)

The final list is confirmed when the extension is built. Each permission will be explained here and on the store page.

| Permission | What it's for |
|---|---|
| `tabs` | See open tabs, put unused tabs to sleep with the browser's own sleeping, and wake them |
| `storage`, `unlimitedStorage` | Keep backups of hundreds of tabs and your settings on your computer |
| `alarms` | Check memory every few minutes and take regular backups |
| `system.memory` | Read how much memory the computer has, to suggest a limit |
| Access to the sites you open | Estimate a tab's memory, keep a video's place when it refreshes, and show the small heavy-tab card |
| `nativeMessaging` (optional, asked only if you choose it) | Talk to the optional desktop helper for exact memory numbers |

## Changes

Any change to this policy will be listed in [CHANGELOG.md](CHANGELOG.md) and the policy's git history.
