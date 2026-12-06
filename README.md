# Willem's Theme for Buzz

A lightweight, self-contained Buzz theme plugin that blends dense, scannable message rhythm with neutral Codex or Claude surfaces, crisp borders, colored markdown, and syntax-highlighted code blocks in both Light and Dark modes.

## What it controls

All controls live under **Settings → Plugins → Willem's Theme** and apply immediately without reloading:

- **Theme palette** — switch between Codex (neutral monochrome/slate) and Claude (neutral graphite dark and clean neutral light) palettes.
- **Disable message row hover color** (on by default) — stops message rows and bubbles from changing background color on mouse hover while keeping open-thread highlights and hover actions working (in compact mode this also hides the row highlight when the action bar is opened from the keyboard).
- **Hide top bar & dock usage rings in left rail** (on by default) — collapses the top bar so the main conversation panel sits flush edge-to-edge vertically, keeps macOS traffic-light clearance and a top-left window drag strip, keeps `⌘K` Search and `⌘F` Find working, and adapts to both Buzz's floating-card sidebar (1.0.13+: keeps Community Picker, Profile, and launchers beside the traffic lights above the sidebar cards while preserving left/bottom sidebar gaps) and the legacy left icon rail (≤ 1.0.12: stacks coding-plan usage rings vertically at bottom-left).
- **Composer flush with bottom edge** (on by default) — removes the gap, bottom border and rounded bottom corners under the message composer so it runs into the window's bottom edge.
- **Enter sends immediately, ⌘Enter queues** (on by default) — in Solo chats, `Enter` sends immediately, `⌘Enter` (`Ctrl+Enter` on non-macOS) queues the message until the agent finishes its current response, and `Shift+Enter` inserts a new line.
- **⌘Scroll inside sidebar cards** (on by default) — hold `⌘` (`Ctrl` on Windows/Linux) and scroll over a clipped floating-sidebar card to scroll through its hidden chats without resizing it.
- **Auto-expand long messages** (on by default) — automatically expands collapsed `Show more` details messages in timelines and threads while keeping the `Show less` toggle available (manual `Show less` clicks are respected).
- **Font, weight & per-area sizing** — choose Inter (Buzz default), SF Pro, SF Rounded, Helvetica Neue, Avenir Next, New York, or JetBrains Mono (all local macOS fonts), adjust base weight (`200–700`), and fine-tune sidebar, message, composer, and code font sizes independently.
- **Borderless agent thinking state** (on by default) — removes the box border and pill fill on agent thinking/activity previews so they render as clean text and dots.
- **Surfaces & crisp corners** (on by default) — clean neutral panels, crisp `1px` borders, and tighter corners (`8px–12px`).
- **Colored markdown** (on by default) — colored links, stronger `H1–H3` hierarchy, colored blockquote accent bar, tinted inline `` `code` `` chips (14 single-tone and two-tone presets) with chip, fill-only, or text-only styling, and crisp table borders.
- **Slack message rhythm** (on by default) — tighter paragraph and list spacing, `600`-weight author names, and comfortable monospace sizing.
- **Syntax-highlighted code blocks** (on by default) — palette-matched syntax highlighting and compact language header bars for fenced code blocks via Buzz's `conversation.registerCodeBlock` API, using an explicit language allowlist so `mermaid`, `buzz-chart`, and other diagram renderers remain untouched.

## Permissions & notes

- **Permissions:** None (`manifest.host` is empty). The plugin runs purely in the UI and removes its stylesheet, root attribute, keyboard listener, and code-block renderer cleanly when disabled.
- **Compatibility note:** Buzz has no official theming API yet, so this plugin styles Buzz's CSS custom properties and message `data-*` attributes (`data-highlight-surface`, `data-message-action-anchor`, `data-message-density`).

## Install in Buzz

1. Open **Settings → Plugins → Manage plugins → Add → Git repository**.
2. Enter this repository URL and branch `main`, then select **Install plugin**.
3. Open **Settings → Plugins → Willem's Theme** to adjust any toggle live.

The plugin id is `buzz-willem-theme`. It replaces the earlier `buzz-slack-codex-theme` install, and it reads settings saved by that install the first time it loads. Run `node --test` to run the tests.
