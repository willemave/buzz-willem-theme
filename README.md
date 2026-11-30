# Willem's Theme for Buzz

A lightweight, self-contained Buzz theme plugin that blends **Slack's dense, scannable message rhythm** with **Codex's neutral surfaces, crisp borders, and colored markdown & syntax-highlighted code blocks** — in both Light and Dark modes.

## What it controls

All controls live under **Settings → Plugins → Willem's Theme** and apply immediately without reloading:

- **Disable message row hover color** (on by default) — stops message rows and bubbles from changing background color on mouse hover while keeping open-thread highlights and hover actions working (in compact mode this also hides the row highlight when the action bar is opened from the keyboard).
- **Hide top bar & dock usage rings in left rail** (on by default) — collapses the top bar so the main conversation panel sits flush edge-to-edge vertically, keeps macOS traffic-light clearance and a top-left window drag strip, keeps `⌘K` Search and `⌘F` Find working, and docks the coding-plan usage rings vertically at the bottom of the left rail with its hover card opening upward and to the right.
- **Composer flush with bottom edge** (on by default) — removes the gap, bottom border and rounded bottom corners under the message composer so it runs into the window's bottom edge.
- **Enter sends immediately, ⌘Enter queues** (on by default) — in Solo chats, `Enter` sends immediately, `⌘Enter` (`Ctrl+Enter` on non-macOS) queues the message until the agent finishes its current response, and `Shift+Enter` inserts a new line.
- **Font** — Inter (Buzz default), SF Pro, SF Rounded, Helvetica Neue, Avenir Next, New York or JetBrains Mono for the app's interface text. All are local macOS fonts.
- **Borderless agent thinking state** (on by default) — removes the box border and pill fill on agent thinking/activity previews so they render as clean text and dots.
- **Codex surfaces & crisp corners** (on by default) — clean neutral monochrome/slate panels, crisp `1px` borders, and tighter corners (`8px–12px`).
- **Codex colored markdown** (on by default) — blue links, stronger `H1–H3` hierarchy, colored blockquote accent bar, tinted inline `` `code` `` chips in your choice of coral, blue, green, teal, purple, pink, amber or neutral, or a two-tone set where the border hue differs from the text (ocean, sunset, grape, forest, ink). An **Inline code style** setting shows each chip with a border and fill, with fill only, or as colored monospace text with no box. Tables get crisp borders.
- **Slack message rhythm** (on by default) — tighter paragraph and list spacing, `600`-weight author names, and comfortable monospace sizing.
- **Syntax-highlighted code blocks** (on by default) — Codex-colored syntax highlighting and compact language header bars for fenced code blocks via Buzz's `conversation.registerCodeBlock` API, using an explicit language allowlist so `mermaid`, `buzz-chart`, and other diagram renderers remain untouched.

## Permissions & notes

- **Permissions:** None (`manifest.host` is empty). The plugin runs purely in the UI and removes its stylesheet, root attribute, and code-block renderer cleanly when disabled.
- **Compatibility note:** Buzz has no official theming API yet, so this plugin styles Buzz's CSS custom properties and message `data-*` attributes (`data-highlight-surface`, `data-message-action-anchor`, `data-message-density`). Future Buzz UI changes may require updating selectors.

## Install in Buzz

1. Open **Settings → Plugins → Manage plugins → Add → Git repository**.
2. Enter this repository URL and branch `main`, then select **Install plugin**.
3. Open **Settings → Plugins → Willem's Theme** to adjust any toggle live.

The plugin id is `buzz-willem-theme`. It replaces the earlier `buzz-slack-codex-theme` install, and it reads settings saved by that install the first time it loads.
