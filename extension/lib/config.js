// Everything a contributor might want to tune lives here.

export const NAME = 'Tabmoon';

export const MB = 1024 * 1024;
export const GB = 1024 * MB;

// A tab used in the last 30 minutes is never put to sleep.
export const RECENT_MS = 30 * 60 * 1000;
// Onboarding offers to sleep tabs not used for this long.
export const STALE_MS = 2 * 24 * 60 * 60 * 1000;

// When the browser goes over its limit, sleep tabs until it is under this share of the limit.
export const TARGET_SHARE = 0.9;
// If the computer itself has less than this share of memory free, sleep tabs even under the limit.
export const LOW_SYSTEM_SHARE = 0.08;

// A video or social tab over this size counts as heavy.
export const HEAVY_TAB_BYTES = 1 * GB;
// After "Not now", don't ask about the same tab again for this long.
export const SNOOZE_MS = 60 * 60 * 1000;

// Waking a slept site this many times in this many days keeps it awake from then on.
export const LEARN_WAKES = 3;
export const LEARN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const CHECK_MINUTES = 1;
export const BACKUP_MINUTES = 5;
export const BACKUP_KEEP_DAYS = 30;
export const LOG_SIZE = 30;

export const DEFAULT_SETTINGS = {
  limitGB: 6,
  awakeSites: [],
  heavyMode: 'ask', // 'ask' | 'auto'
  onboarded: false,
  learnBlock: [], // sites the user un-learned; never learn them again
};

// Sites that play sound, take calls or get messages. Picked in onboarding when open.
export const AWAKE_SUGGESTED = [
  ['mail.google.com', 'Gmail'],
  ['outlook.office.com', 'Outlook'],
  ['outlook.live.com', 'Outlook'],
  ['app.slack.com', 'Slack'],
  ['meet.google.com', 'Google Meet'],
  ['teams.microsoft.com', 'Teams'],
  ['zoom.us', 'Zoom'],
  ['open.spotify.com', 'Spotify'],
  ['music.youtube.com', 'YouTube Music'],
  ['web.whatsapp.com', 'WhatsApp'],
  ['web.telegram.org', 'Telegram'],
  ['discord.com', 'Discord'],
  ['messenger.com', 'Messenger'],
];

// Work sites offered in onboarding when open, but not picked.
export const WORK_OFFERED = [
  ['localhost', 'localhost'],
  ['127.0.0.1', '127.0.0.1'],
  ['github.com', 'GitHub'],
  ['gitlab.com', 'GitLab'],
  ['linear.app', 'Linear'],
  ['atlassian.net', 'Jira'],
  ['notion.so', 'Notion'],
  ['figma.com', 'Figma'],
  ['chatgpt.com', 'ChatGPT'],
  ['claude.ai', 'Claude'],
  ['calendar.google.com', 'Calendar'],
  ['trello.com', 'Trello'],
];

// Video and social sites. Only these can get the heavy-tab card.
export const HEAVY_SITES = [
  'youtube.com', 'facebook.com', 'instagram.com', 'tiktok.com', 'x.com', 'twitter.com',
  'reddit.com', 'twitch.tv', 'netflix.com', 'primevideo.com', 'disneyplus.com', 'hulu.com',
  'linkedin.com', 'pinterest.com', 'threads.net', 'vimeo.com', 'dailymotion.com', 'tumblr.com',
  'kick.com', 'bilibili.com',
];
