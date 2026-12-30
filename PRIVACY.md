# Privacy

Short version: **Tabmoon keeps everything on your computer.** It has no servers, no accounts, no analytics and no tracking, and it loads no code from the internet.

## What it reads, and why

| Data | Why it's needed | Where it stays |
|---|---|---|
| The address and title of each open tab | To save your tabs in backups and show which tab uses memory | Your browser's local storage |
| When you last used each tab | To pick tabs you aren't using | Your browser's memory, cleared when it closes |
| Whether a page has text you typed and haven't sent (yes or no, never the text) | So that tab is never put to sleep | Your browser's memory, cleared when it closes |
| How much memory each page and the computer use (an estimate) | To keep the browser under its limit | Your browser's memory, cleared when it closes |
| A video's current time, only when it refreshes a heavy tab | So the video picks up where it was | That tab's own session storage, removed right after |
| Which sites you woke after Tabmoon slept them | To learn which sites to keep awake | Your browser's local storage, last 7 days only |
| What Tabmoon did recently (the last 30 actions, which can name a tab) | To show them in the popup with Undo | Your browser's local storage |
| Your settings (limit, sites that never sleep) | To remember your choices | Your browser's local storage |

Nothing in this table is sent anywhere. Tabmoon never stores or sends what a page says or what you type. Incognito windows are never backed up. If you export a backup, the file is saved where you choose and nowhere else.

## Permissions

These are the permissions in version 0.1.0 (`extension/manifest.json`).

| Permission | What it's for |
|---|---|
| `tabs` | See open tabs, put unused tabs to sleep with the browser's own sleeping, and wake them |
| `storage`, `unlimitedStorage` | Keep backups of hundreds of tabs and your settings on your computer |
| `alarms` | Check memory every minute and take a backup every 5 minutes |
| `system.memory` | Read how much memory the computer has and how much is free, to suggest a limit |
| `scripting` | Add Tabmoon's small page script to tabs that were already open when it was installed |
| Access to the sites you open (`http://*/*`, `https://*/*`) | Estimate a page's memory, notice unsent typing, keep a video's place when it refreshes, and show the heavy-tab card and the one-line messages |

An optional desktop helper for exact memory numbers may come later. It would ask for `nativeMessaging` only when you choose to install it.

## Changes

Any change to this policy will be listed in [CHANGELOG.md](CHANGELOG.md) and the policy's git history.
