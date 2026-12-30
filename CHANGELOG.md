# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-30

First working version, for testing. Not in the stores yet.

### Added
- Sleeps tabs with the browser's own tab sleeping when the browser goes over its memory limit, heaviest unused tab first. Also sleeps tabs when the whole computer runs low on memory.
- Never sleeps the tab you're on, pinned tabs, tabs playing sound, tabs with unsent typing, tabs used in the last 30 minutes, or sites you choose. Learns to keep a site awake if you keep waking it.
- Heavy-tab card for video and social tabs over 1 GB: Refresh it (a video keeps its place) or Not now. Heavy background tabs go to sleep.
- One-line messages in the page with Undo for everything Tabmoon does by itself.
- Toolbar popup: estimated memory use against the limit, awake and asleep counts, Free memory with Undo, recent actions.
- Three-question setup after install, with answers already picked, and an offer to sleep tabs unused for 2+ days.
- Backups of every window and tab every 5 minutes, kept 30 days, with search, restore (tabs open asleep), export to a file, and import from a Tabmoon export or a OneTab list.
- Settings: memory limit (choices from the computer's memory), heavy-tab behaviour, sites that never sleep.
- Unit tests, a browser walk-through test, a check script and a pack script.
- Testing guide (TESTING.md), README screenshots and a script to take them again.

### Changed
- Working name changed from Tabrest to Tabmoon, because two existing extensions are already called TabRest.

## Design and research (before 0.1.0)

### Added
- Research on existing tools, browser limits, user pain and trust fears.
- First-run and everyday screen design (onboarding v3, everyday v2).
- Value proposition, ideal customer, and store listing drafts with screenshot and promo tile designs.
- Open-source project files: license, privacy, contributing, code of conduct, security, issue templates.

[Unreleased]: https://github.com/shamsbd71/tabmoon/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/shamsbd71/tabmoon/releases/tag/v0.1.0
