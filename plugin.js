// Willem's Theme for Buzz: disables message row hover tint, applies a
// Slack-like message rhythm with Codex-like neutral surfaces, colored markdown,
// and syntax-highlighted code blocks in both Light and Dark modes.
//
// Self-contained ES module: no imports, no top-level work.

export const inject = ["react", "settingsCards", "conversation"];

export const STORAGE_KEY = "buzz-willem-theme.v1";
// Settings saved before the plugin id changed from buzz-slack-codex-theme.
export const LEGACY_STORAGE_KEYS = Object.freeze(["buzz-slack-codex-theme.v1"]);
export const LEGACY_STORAGE_KEY = LEGACY_STORAGE_KEYS[0];
const STYLE_ID = "buzz-willem-theme-style";
const ROOT_ATTR = "data-willem-theme";
const FOLLOW_UP_BEHAVIOR_KEY = "buzz-follow-up-behavior.v1";
const SEND_WITH_MOD_ENTER_KEY = "buzz-send-with-mod-enter.v1";
const COMPOSER_FORM_SELECTOR = "form[data-message-composer], form[data-composer-surface]:not(.buzz-composer)";
const SOLO_COLUMN_SELECTOR = "[data-solo-column]";
const CARD_ROWS_SELECTOR = "[data-card-rows]";
const CARD_SCROLLED_ATTR = "data-sc-card-scrolled";
const DETAILS_TOGGLE_SELECTOR = "[data-clipped] > span > button";
const DETAILS_EXPAND_SELECTOR = '[data-clipped] > span > button[aria-expanded="false"]';
const MESSAGE_SCROLLER_SELECTOR = "[data-message-scroller]";
const PENDING_MENTION_RESTORE_MS = 1500;

export const DEFAULT_PREFS = Object.freeze({
  enabled: true,
  palette: "codex", // a key of PALETTES
  disableRowHover: true,
  hideTopBar: true,
  flushComposer: true,
  cmdEnterQueue: true,
  cmdCardScroll: true,
  autoExpandDetails: true,
  cleanThinking: true,
  codexSurfaces: true,
  coloredMarkdown: true,
  inlineCodeTint: "coral", // a key of INLINE_TINTS
  inlineCodeStyle: "chip", // a key of INLINE_CODE_STYLES
  slackRhythm: true,
  syntaxHighlight: true,
  uiFont: "default", // a key of UI_FONTS
  fontWeight: 400, // 200..700 in steps of 25 (400 = Buzz default)
  sidebarFontSize: null, // null (Buzz default) or 10..20px in 0.5px steps
  messageFontSize: null, // null (Buzz default) or 10..24px in 0.5px steps
  composerFontSize: null, // null (Buzz default) or 10..24px in 0.5px steps
  codeFontSize: null, // null (Buzz default) or 10..20px in 0.5px steps
});

const PALETTES = Object.freeze({
  codex: {
    label: "Codex",
    swatch: { surface: "#141519", accent: "#0969da" },
    surfacesDesc: "Neutral monochrome/slate surfaces, 1px hairline borders, and tighter radii.",
    markdownDesc: "Blue links, stronger headings, accented blockquotes, tinted inline code, and striped tables.",
    syntaxDesc: "Codex syntax colors and language headers for fenced code blocks.",
    surfaces: {
      light: {
        "--bg-app": "#f4f5f7",
        "--surface-base": "#f4f5f7",
        "--surface-panel": "#ffffff",
        "--surface-sheet-card": "var(--surface-inset)",
        "--surface-composer": "#ffffff",
        "--surface-popover": "#ffffff",
        "--surface-inset": "#f6f8fa",
        "--border-standard": "#e4e7ec",
        "--border-prominent": "#cfd5df",
        "--text-standard": "#111318",
        "--text-subtle": "#4b5563",
        "--text-metadata": "#6b7280",
      },
      dark: {
        "--bg-app": "#0d0e11",
        "--surface-base": "#0d0e11",
        "--surface-panel": "#141519",
        "--surface-sheet-card": "var(--surface-composer)",
        "--surface-composer": "#1a1c22",
        "--surface-popover": "#1b1d24",
        "--surface-inset": "#101216",
        "--border-standard": "#262933",
        "--border-prominent": "#363a47",
        "--text-standard": "#eceef2",
        "--text-subtle": "#a1a7b3",
        "--text-metadata": "#7b8290",
      },
    },
    markdown: {
      light: {
        "--sc-link": "#0969da",
        "--sc-link-hover": "#0550ae",
        "--sc-heading": "#0d1117",
        "--sc-heading-rule": "#e5e7eb",
        "--sc-strong": "#0d1117",
        "--sc-em": "#374151",
        "--sc-marker": "#6e7781",
        "--sc-quote-bar": "#0969da",
        "--sc-quote-bg": "rgba(9, 105, 218, 0.045)",
        "--sc-quote-text": "#374151",
        "--sc-code-bg": "#f6f8fa",
        "--sc-code-header": "#eef1f5",
        "--sc-code-border": "#dde2ea",
        "--sc-code-lang": "#57606a",
        "--sc-code-text": "#1f2328",
        "--sc-table-head": "#f3f5f8",
        "--sc-table-stripe": "rgba(15, 23, 42, 0.02)",
        "--sc-tok-keyword": "#cf222e",
        "--sc-tok-string": "#0a3069",
        "--sc-tok-comment": "#6e7781",
        "--sc-tok-number": "#0550ae",
        "--sc-tok-function": "#8250df",
        "--sc-tok-type": "#953800",
        "--sc-tok-property": "#116329",
        "--sc-tok-operator": "#57606a",
        "--sc-tok-diff-add": "#116329",
        "--sc-tok-diff-add-bg": "rgba(26, 127, 55, 0.12)",
        "--sc-tok-diff-del": "#cf222e",
        "--sc-tok-diff-del-bg": "rgba(207, 34, 46, 0.10)",
        "--sc-tok-diff-hunk": "#0550ae",
        "--sc-tok-diff-hunk-bg": "rgba(9, 105, 218, 0.08)",
      },
      dark: {
        "--sc-link": "#58a6ff",
        "--sc-link-hover": "#79c0ff",
        "--sc-heading": "#f4f6fa",
        "--sc-heading-rule": "#262933",
        "--sc-strong": "#ffffff",
        "--sc-em": "#c9d1dc",
        "--sc-marker": "#6e7681",
        "--sc-quote-bar": "#58a6ff",
        "--sc-quote-bg": "rgba(88, 166, 255, 0.06)",
        "--sc-quote-text": "#b6beca",
        "--sc-code-bg": "#0d1117",
        "--sc-code-header": "#161b22",
        "--sc-code-border": "#2b313a",
        "--sc-code-lang": "#8b949e",
        "--sc-code-text": "#e6edf3",
        "--sc-table-head": "#181c24",
        "--sc-table-stripe": "rgba(255, 255, 255, 0.025)",
        "--sc-tok-keyword": "#ff7b72",
        "--sc-tok-string": "#a5d6ff",
        "--sc-tok-comment": "#8b949e",
        "--sc-tok-number": "#79c0ff",
        "--sc-tok-function": "#d2a8ff",
        "--sc-tok-type": "#ffa657",
        "--sc-tok-property": "#7ee787",
        "--sc-tok-operator": "#c9d1d9",
        "--sc-tok-diff-add": "#7ee787",
        "--sc-tok-diff-add-bg": "rgba(46, 160, 67, 0.16)",
        "--sc-tok-diff-del": "#ffa198",
        "--sc-tok-diff-del-bg": "rgba(248, 81, 73, 0.16)",
        "--sc-tok-diff-hunk": "#79c0ff",
        "--sc-tok-diff-hunk-bg": "rgba(56, 139, 253, 0.14)",
      },
    },
  },
  claude: {
    label: "Claude",
    swatch: { surface: "#191919", accent: "#66a4e6" },
    surfacesDesc: "Neutral graphite dark (#191919 panel, #262626 sidebar, #303030 composer) and clean neutral light surfaces.",
    markdownDesc: "Claude sky-blue links, crisp headings, neutral-slate blockquotes, tinted inline code, and subtle tables.",
    syntaxDesc: "Claude Desktop neutral code blocks and balanced syntax colors.",
    surfaces: {
      light: {
        "--bg-app": "#f5f5f4",
        "--surface-base": "#f5f5f4",
        "--surface-panel": "#ffffff",
        "--surface-sheet-card": "var(--surface-base)",
        "--surface-composer": "#ffffff",
        "--surface-popover": "#ffffff",
        "--surface-inset": "#f3f3f2",
        "--border-standard": "#e5e5e4",
        "--border-prominent": "#d4d4d2",
        "--text-standard": "#171717",
        "--text-subtle": "#525252",
        "--text-metadata": "#737373",
      },
      dark: {
        "--bg-app": "#262626",
        "--surface-base": "#262626",
        "--surface-panel": "#191919",
        "--surface-sheet-card": "var(--surface-inset)",
        "--surface-composer": "#303030",
        "--surface-popover": "#303030",
        "--surface-inset": "#222222",
        "--border-standard": "#2c2c2c",
        "--border-prominent": "#404040",
        "--text-standard": "#ececec",
        "--text-subtle": "#a8a8a8",
        "--text-metadata": "#8e8e8e",
      },
    },
    markdown: {
      light: {
        "--sc-link": "#1d5bbf",
        "--sc-link-hover": "#164694",
        "--sc-heading": "#171717",
        "--sc-heading-rule": "#e5e5e4",
        "--sc-strong": "#111111",
        "--sc-em": "#404040",
        "--sc-marker": "#737373",
        "--sc-quote-bar": "#1d5bbf",
        "--sc-quote-bg": "rgba(29, 91, 191, 0.045)",
        "--sc-quote-text": "#404040",
        "--sc-code-bg": "#f5f5f4",
        "--sc-code-header": "#ececeb",
        "--sc-code-border": "#e0e0de",
        "--sc-code-lang": "#5c5c5c",
        "--sc-code-text": "#1c1c1c",
        "--sc-table-head": "#f3f3f2",
        "--sc-table-stripe": "rgba(23, 23, 23, 0.02)",
        "--sc-tok-keyword": "#c04832",
        "--sc-tok-string": "#1e6b3a",
        "--sc-tok-comment": "#6b6b6b",
        "--sc-tok-number": "#8f5310",
        "--sc-tok-function": "#73409c",
        "--sc-tok-type": "#1d5bbf",
        "--sc-tok-property": "#176969",
        "--sc-tok-operator": "#525252",
        "--sc-tok-diff-add": "#1e6b3a",
        "--sc-tok-diff-add-bg": "rgba(30, 107, 58, 0.11)",
        "--sc-tok-diff-del": "#b83535",
        "--sc-tok-diff-del-bg": "rgba(184, 53, 53, 0.10)",
        "--sc-tok-diff-hunk": "#1d5bbf",
        "--sc-tok-diff-hunk-bg": "rgba(29, 91, 191, 0.08)",
      },
      dark: {
        "--sc-link": "#66a4e6",
        "--sc-link-hover": "#88bbf0",
        "--sc-heading": "#f5f5f5",
        "--sc-heading-rule": "#2c2c2c",
        "--sc-strong": "#f5f5f5",
        "--sc-em": "#d4d4d4",
        "--sc-marker": "#8e8e8e",
        "--sc-quote-bar": "#66a4e6",
        "--sc-quote-bg": "rgba(102, 164, 230, 0.07)",
        "--sc-quote-text": "#bdbdbd",
        "--sc-code-bg": "#222222",
        "--sc-code-header": "#2a2a2a",
        "--sc-code-border": "#363636",
        "--sc-code-lang": "#9e9e9e",
        "--sc-code-text": "#ececec",
        "--sc-table-head": "#242424",
        "--sc-table-stripe": "rgba(255, 255, 255, 0.025)",
        "--sc-tok-keyword": "#e6836e",
        "--sc-tok-string": "#74cc8c",
        "--sc-tok-comment": "#969696",
        "--sc-tok-number": "#e5b869",
        "--sc-tok-function": "#cba3f0",
        "--sc-tok-type": "#66a4e6",
        "--sc-tok-property": "#6cc7be",
        "--sc-tok-operator": "#c8c8c8",
        "--sc-tok-diff-add": "#4fd168",
        "--sc-tok-diff-add-bg": "rgba(49, 192, 69, 0.15)",
        "--sc-tok-diff-del": "#e07b7b",
        "--sc-tok-diff-del-bg": "rgba(216, 113, 113, 0.16)",
        "--sc-tok-diff-hunk": "#66a4e6",
        "--sc-tok-diff-hunk-bg": "rgba(102, 164, 230, 0.14)",
      },
    },
  },
});

const INLINE_TINTS = Object.freeze({
  coral: {
    light: { text: "#c7254e", bg: "#fdf2f5", border: "#f3cdd8" },
    dark: { text: "#ff7b72", bg: "rgba(255, 123, 114, 0.11)", border: "rgba(255, 123, 114, 0.24)" },
  },
  clay: {
    light: { text: "#b34e2c", bg: "#fbf3ee", border: "#ecc9b8" },
    dark: { text: "#e07a58", bg: "rgba(224, 122, 88, 0.12)", border: "rgba(224, 122, 88, 0.28)" },
  },
  blue: {
    light: { text: "#0550ae", bg: "#eff6ff", border: "#c7ddfd" },
    dark: { text: "#79c0ff", bg: "rgba(121, 192, 255, 0.11)", border: "rgba(121, 192, 255, 0.24)" },
  },
  green: {
    light: { text: "#1a7f37", bg: "#effbf1", border: "#c3e9cc" },
    dark: { text: "#7ee787", bg: "rgba(126, 231, 135, 0.11)", border: "rgba(126, 231, 135, 0.24)" },
  },
  teal: {
    light: { text: "#0f766e", bg: "#ecfdfa", border: "#bdeee6" },
    dark: { text: "#5eead4", bg: "rgba(94, 234, 212, 0.11)", border: "rgba(94, 234, 212, 0.24)" },
  },
  purple: {
    light: { text: "#8250df", bg: "#f6f1ff", border: "#e0d4fb" },
    dark: { text: "#d2a8ff", bg: "rgba(210, 168, 255, 0.11)", border: "rgba(210, 168, 255, 0.24)" },
  },
  pink: {
    light: { text: "#bf3989", bg: "#fff0f7", border: "#f6cde3" },
    dark: { text: "#ff9bce", bg: "rgba(255, 155, 206, 0.11)", border: "rgba(255, 155, 206, 0.24)" },
  },
  amber: {
    light: { text: "#9a6700", bg: "#fff8e6", border: "#f5e0a8" },
    dark: { text: "#e3b341", bg: "rgba(227, 179, 65, 0.11)", border: "rgba(227, 179, 65, 0.24)" },
  },
  neutral: {
    light: { text: "#1f2328", bg: "#f3f4f6", border: "#dfe3ea" },
    dark: { text: "#d8dee9", bg: "#1f232c", border: "#303644" },
  },
  // Two-tone: the border uses a different hue from the text.
  ocean: {
    light: { text: "#0550ae", bg: "#effaf8", border: "#4fbfae" },
    dark: { text: "#79c0ff", bg: "rgba(94, 234, 212, 0.08)", border: "rgba(94, 234, 212, 0.5)" },
  },
  sunset: {
    light: { text: "#c7254e", bg: "#fff8eb", border: "#e8a93a" },
    dark: { text: "#ff7b72", bg: "rgba(227, 179, 65, 0.08)", border: "rgba(227, 179, 65, 0.55)" },
  },
  grape: {
    light: { text: "#8250df", bg: "#fff3f9", border: "#e78fc0" },
    dark: { text: "#d2a8ff", bg: "rgba(255, 155, 206, 0.08)", border: "rgba(255, 155, 206, 0.5)" },
  },
  forest: {
    light: { text: "#1a7f37", bg: "#f2f8ff", border: "#7fb6ec" },
    dark: { text: "#7ee787", bg: "rgba(121, 192, 255, 0.08)", border: "rgba(121, 192, 255, 0.5)" },
  },
  ink: {
    light: { text: "#1f2328", bg: "#fff6f7", border: "#ec8fa3" },
    dark: { text: "#e6edf3", bg: "rgba(255, 123, 114, 0.07)", border: "rgba(255, 123, 114, 0.55)" },
  },
});

// How an inline `code` span is boxed. Every style keeps the tint's text color
// and the monospace font.
const INLINE_CODE_STYLES = Object.freeze({
  chip: "",
  fill: `
  border-color: transparent;`,
  text: `
  background: transparent;
  border: 0;
  padding: 0;
  font-weight: 500;`,
});

// "default" keeps Buzz's own --font-sans. The others use fonts that ship with
// macOS, so the plugin loads nothing over the network.
const UI_FONTS = Object.freeze({
  default: '"Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
  system: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
  rounded: 'ui-rounded, "SF Pro Rounded", -apple-system, system-ui, sans-serif',
  helvetica: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  avenir: '"Avenir Next", Avenir, -apple-system, system-ui, sans-serif',
  serif: '"New York", ui-serif, Charter, Georgia, serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
});

const FONT_SIZE_SPECS = Object.freeze({
  sidebarFontSize: { label: "Left sidebar font size", min: 10, max: 20, step: 0.5, fallback: 14 },
  messageFontSize: { label: "Message area font size", min: 10, max: 24, step: 0.5, fallback: 14 },
  composerFontSize: { label: "Composer font size", min: 10, max: 24, step: 0.5, fallback: 14 },
  codeFontSize: { label: "Code font size", min: 10, max: 20, step: 0.5, fallback: 12 },
});

function normalizeFontSize(raw, spec) {
  if (raw == null || raw === "" || raw === "default") return null;
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) return null;
  const clamped = Math.min(spec.max, Math.max(spec.min, n));
  return Math.round(clamped / spec.step) * spec.step;
}

// Explicit allowlist of code, config, markup, and diff languages so bundled or
// third-party renderers (mermaid, buzz-chart, graphviz, etc.) are never shadowed.
const SUPPORTED_LANGUAGES = new Set([
  "js", "jsx", "mjs", "cjs", "javascript", "ts", "tsx", "mts", "cts", "typescript",
  "py", "python", "rs", "rust", "go", "golang", "swift", "java", "kt", "kotlin",
  "c", "h", "cpp", "cc", "cxx", "hpp", "cs", "csharp", "rb", "ruby", "php", "lua",
  "zig", "elixir", "ex", "exs", "nix", "scala", "dart", "perl", "pl", "r",
  "sh", "bash", "zsh", "shell", "fish", "console", "dockerfile", "docker", "makefile", "make",
  "json", "jsonc", "jsonl", "yaml", "yml", "toml", "ini", "conf", "env",
  "css", "scss", "less", "html", "xml", "svg", "graphql", "gql", "proto", "protobuf",
  "sql", "postgres", "postgresql", "sqlite", "mysql",
  "diff", "patch", "md", "markdown", "txt", "text", "plaintext",
]);

const FONT_WEIGHT_MIN = 200;
const FONT_WEIGHT_MAX = 700;
const FONT_WEIGHT_STEP = 25;

function fontWeightName(weight) {
  if (weight < 275) return "Extra Light";
  if (weight < 375) return "Light";
  if (weight < 450) return "Regular";
  if (weight < 550) return "Medium";
  if (weight < 650) return "Semibold";
  return "Bold";
}

function normalizeFontWeight(raw) {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) return DEFAULT_PREFS.fontWeight;
  const clamped = Math.min(FONT_WEIGHT_MAX, Math.max(FONT_WEIGHT_MIN, n));
  return Math.round(clamped / FONT_WEIGHT_STEP) * FONT_WEIGHT_STEP;
}

export function matchesCodeLanguage(language) {
  if (typeof language !== "string") return false;
  return SUPPORTED_LANGUAGES.has(language.trim().toLowerCase());
}

export function normalizePrefs(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const bool = (key) => (typeof src[key] === "boolean" ? src[key] : DEFAULT_PREFS[key]);
  const choice = (key, table) => (
    typeof src[key] === "string" && Object.hasOwn(table, src[key]) ? src[key] : DEFAULT_PREFS[key]
  );
  return Object.freeze({
    enabled: bool("enabled"),
    palette: choice("palette", PALETTES),
    disableRowHover: bool("disableRowHover"),
    hideTopBar: bool("hideTopBar"),
    flushComposer: bool("flushComposer"),
    cmdEnterQueue: bool("cmdEnterQueue"),
    cmdCardScroll: bool("cmdCardScroll"),
    autoExpandDetails: bool("autoExpandDetails"),
    cleanThinking: bool("cleanThinking"),
    codexSurfaces: bool("codexSurfaces"),
    coloredMarkdown: bool("coloredMarkdown"),
    inlineCodeTint: choice("inlineCodeTint", INLINE_TINTS),
    inlineCodeStyle: choice("inlineCodeStyle", INLINE_CODE_STYLES),
    slackRhythm: bool("slackRhythm"),
    syntaxHighlight: bool("syntaxHighlight"),
    uiFont: choice("uiFont", UI_FONTS),
    fontWeight: normalizeFontWeight(src.fontWeight),
    sidebarFontSize: normalizeFontSize(src.sidebarFontSize, FONT_SIZE_SPECS.sidebarFontSize),
    messageFontSize: normalizeFontSize(src.messageFontSize, FONT_SIZE_SPECS.messageFontSize),
    composerFontSize: normalizeFontSize(src.composerFontSize, FONT_SIZE_SPECS.composerFontSize),
    codeFontSize: normalizeFontSize(src.codeFontSize, FONT_SIZE_SPECS.codeFontSize),
  });
}

function defaultStorage() {
  if (typeof globalThis.window === "undefined") return undefined;
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export class ThemeStore {
  constructor(storage) {
    this.storage = storage === undefined ? defaultStorage() : storage;
    this.listeners = new Set();
    this.state = this.load();
  }
  load() {
    try {
      let saved = null;
      for (const key of [STORAGE_KEY, ...LEGACY_STORAGE_KEYS]) {
        const value = this.storage?.getItem?.(key);
        if (value != null) {
          saved = value;
          break;
        }
      }
      return saved ? normalizePrefs(JSON.parse(saved)) : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  }
  snapshot = () => this.state;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  update(patch) {
    const next = normalizePrefs({ ...this.state, ...patch });
    if (Object.keys(DEFAULT_PREFS).every((k) => next[k] === this.state[k])) return;
    this.state = next;
    try {
      this.storage?.setItem?.(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    for (const listener of this.listeners) listener();
  }
  reset() {
    this.update(DEFAULT_PREFS);
  }
}

const S = `:root[${ROOT_ATTR}="on"]`;
const LIGHT = `${S}, ${S} [data-color-mode="light"]`;
const DARK = `${S}[data-color-mode="dark"], ${S} [data-color-mode="dark"], ${S} .dark`;
const MSG = `${S} [data-message-action-anchor]`;
const MSG_PLAIN = `${MSG}:not([data-own])`;

function cssVars(vars) {
  return Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join("\n");
}

export function buildThemeCss(prefs) {
  if (!prefs.enabled) return "";
  const palette = PALETTES[prefs.palette] ?? PALETTES.codex;
  const tint = INLINE_TINTS[prefs.inlineCodeTint] ?? INLINE_TINTS.coral;
  const parts = [];

  if (prefs.coloredMarkdown || prefs.syntaxHighlight) {
    parts.push(`
${LIGHT} {
${cssVars(palette.markdown.light)}
  --sc-inline-code-text: ${tint.light.text};
  --sc-inline-code-bg: ${tint.light.bg};
  --sc-inline-code-border: ${tint.light.border};
}
${DARK} {
${cssVars(palette.markdown.dark)}
  --sc-inline-code-text: ${tint.dark.text};
  --sc-inline-code-bg: ${tint.dark.bg};
  --sc-inline-code-border: ${tint.dark.border};
}`);
  }

  if (prefs.uiFont !== "default") {
    parts.push(`
${S} {
  --font-sans: ${UI_FONTS[prefs.uiFont]};
}`);
  }

  // 0. Composer runs into the window's bottom edge: no bottom gap, border or
  // rounded bottom corners. Thread sheets drawn around it extend past the edge.
  // Buzz 1.0.6 marks the message composer only with data-composer-surface;
  // .buzz-composer is the design-system composer used outside conversations.
  if (prefs.flushComposer) {
    parts.push(`
${S} [data-composer-dock],
${S} form[data-composer-surface]:not(.buzz-composer) {
  margin-bottom: 0;
}
${S} form[data-composer-surface]:not(.buzz-composer) {
  border-bottom-width: 0;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}`);
  }

  // 1. Disable message row hover background change (compact + bubble modes),
  // including agent thinking/activity previews and the first-agent welcome row
  // which share Buzz's .message class without data-highlight-surface.
  if (prefs.disableRowHover) {
    parts.push(`
${S}[data-message-density="compact"] [data-highlight-surface]:not([data-thread-open]):hover::before,
${S}[data-message-density="compact"] [data-highlight-surface][data-actions-revealed]:not([data-thread-open])::before,
${S}[data-message-density="compact"] [data-agent-response-preview]:not([data-thread-open]):hover::before,
${S}[data-message-density="compact"] [data-agent-response-preview][data-actions-revealed]:not([data-thread-open])::before,
${S}[data-message-density="compact"] article[data-layout="timeline"][aria-label="Welcome to Buzz"]:hover::before {
  content: none !important;
}
${S} [data-highlight-surface]:not([data-thread-open]) {
  --surface-message-hover: var(--surface-message);
  --surface-message-own-hover: var(--surface-message-own);
}`);
  }

  // 1b. Hide top bar so the main workspace fills full vertical height edge-to-edge.
  // Legacy Buzz (<= 1.0.12) keeps .shell-side-dock and stacks plan usage rings at
  // bottom-left; floating-sidebar Buzz (1.0.13+) moves CommunityPicker and
  // ProfileButton into .shell-actions-fixed, so dock that compact strip beside
  // the macOS traffic lights above the sidebar cards and preserve sidebar edge gaps.
  // Buzz and plugin update buttons move to the bottom-left corner below the sidebar cards
  // when the desktop sidebar is open, staying in the top strip when the sidebar is closed.
  if (prefs.hideTopBar) {
    parts.push(`
${S} .shell-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 0 !important;
  min-height: 0 !important;
  padding: 0 !important;
  gap: 0 !important;
  border: 0 !important;
  overflow: visible !important;
  pointer-events: none;
  z-index: 40;
}
${S} .shell-header .shell-history,
${S} .shell-header .shell-menu-search > .buzz-button {
  display: none !important;
}
${S} .shell-header .shell-menu-search > :not(.buzz-button),
${S} .shell-header .shell-actions-fixed > * {
  pointer-events: auto;
}
${S} .shell-body {
  padding: 0 !important;
}
${S} .shell-header #huddle-capsule {
  position: fixed;
  top: 8px;
  right: 12px;
}
${S} .shell-background:has(.shell-side-dock) .shell-header.shell-header-mac {
  right: auto;
  width: 74px;
  height: 32px !important;
  pointer-events: auto;
}
${S} .shell-background:has(.shell-side-dock) .shell-body > div > .panel[data-joined] {
  border: 0 !important;
  border-left: 1px solid var(--border-standard) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
${S} .shell-background:has(.shell-side-dock):has(.shell-header-mac) .shell-side-dock {
  padding-top: 38px;
}
${S} .shell-background:has(.shell-side-dock):has(.shell-header-mac):has(#shell-navigation:not([data-sidebar-open])) .shell-side-dock {
  min-width: 74px;
}
${S} .shell-background:has(.shell-side-dock):has([role="group"][aria-label="Coding plan usage"]) .shell-community-switcher {
  margin-top: 94px;
}
${S} .shell-background:has(.shell-side-dock) .shell-header [role="group"][aria-label="Coding plan usage"] {
  position: fixed !important;
  top: auto !important;
  bottom: var(--sc-dock-bottom, 108px) !important;
  left: calc((var(--size-control) + 2 * var(--space-1h) - 28px) / 2);
  width: 28px !important;
  height: auto !important;
  flex-direction: column !important;
  padding: 2px 0 !important;
  gap: 2px !important;
  z-index: 45;
}
${S} .shell-background:has(.shell-side-dock):has(.shell-header-mac):has(#shell-navigation:not([data-sidebar-open])) .shell-header [role="group"][aria-label="Coding plan usage"] {
  left: 23px;
}
${S} .shell-background:has(.shell-side-dock) .shell-header [role="group"][aria-label="Coding plan usage"] [role="region"] {
  top: auto !important;
  bottom: var(--sc-dock-bottom, 108px) !important;
  left: calc(var(--size-control) + 2 * var(--space-1h) + 2px) !important;
  right: auto !important;
}
${S} .shell-background:has(.shell-side-dock):has(.shell-header-mac):has(#shell-navigation:not([data-sidebar-open])) .shell-header [role="group"][aria-label="Coding plan usage"] [role="region"] {
  left: 78px !important;
}
${S} .shell-background:not(:has(.shell-side-dock)) .shell-workspace {
  border-radius: 0;
  padding-block-start: 0;
}
${S} .shell-background:not(:has(.shell-side-dock)) .shell-header:not([data-integrated-window-controls]) .shell-actions {
  position: fixed;
  top: 0;
  left: 0;
  min-height: 40px;
  padding: 0 12px 0 8px;
  justify-content: flex-start;
  pointer-events: auto;
  z-index: 41;
}
${S} .shell-background:not(:has(.shell-side-dock)) .shell-header.shell-header-mac .shell-actions {
  padding-left: 78px;
}
${S} .shell-background:not(:has(.shell-side-dock)) .shell-header[data-integrated-window-controls] .shell-actions {
  position: fixed;
  top: 0;
  right: 0;
  min-height: 40px;
  padding: 0 8px;
  pointer-events: auto;
  z-index: 41;
}
${S} .shell-background:not(:has(.shell-side-dock)) #shell-navigation > .shell-navigation-content > :is(.shell-sidebar, .shell-sidebar-default) {
  padding-block-start: 44px;
  padding-inline-start: var(--space-panel-gap);
  padding-block-end: var(--space-panel-gap);
}
${S} .shell-background:not(:has(.shell-side-dock)) .shell-workspace [data-sidebar-cards] {
  --sidebar-scroll-overhang: 0px;
  margin-block-start: 0;
}
${S} .shell-background:not(:has(.shell-side-dock)):has(#shell-navigation:not([data-sidebar-open])) #main-content {
  padding-block-start: 44px;
}
@media (min-width: 651px) {
  ${S} .shell-background:not(:has(.shell-side-dock)):has(#shell-navigation[data-sidebar-open]) {
    --sc-update-slot: calc(max(var(--size-control-sm, 2rem), calc(1.45 * var(--type-size-14, 0.875rem) + 2 * var(--space-1, 0.25rem))) + var(--space-2, 0.5rem));
  }
  ${S} .shell-background:not(:has(.shell-side-dock)):has(#shell-navigation[data-sidebar-open]) .shell-actions-fixed > :is(.buzz-button[data-variant="prominent"], .buzz-split-button) {
    position: fixed;
    left: var(--space-3, 0.75rem);
    bottom: var(--space-3, 0.75rem);
    z-index: 45;
  }
  ${S} .shell-background:not(:has(.shell-side-dock)):has(#shell-navigation[data-sidebar-open]):has(.shell-actions-fixed > :is(.buzz-button[data-variant="prominent"], .buzz-split-button)) #shell-navigation > .shell-navigation-content > :is(.shell-sidebar, .shell-sidebar-default) {
    padding-block-end: calc(var(--space-3, 0.75rem) + var(--sc-update-slot));
  }
  ${S} .shell-background:not(:has(.shell-side-dock)):has(#shell-navigation[data-sidebar-open]) .shell-actions-fixed > .buzz-button[data-variant="prominent"] ~ .buzz-split-button {
    bottom: calc(var(--space-3, 0.75rem) + var(--sc-update-slot));
  }
  ${S} .shell-background:not(:has(.shell-side-dock)):has(#shell-navigation[data-sidebar-open]):has(.shell-actions-fixed > .buzz-button[data-variant="prominent"] ~ .buzz-split-button) #shell-navigation > .shell-navigation-content > :is(.shell-sidebar, .shell-sidebar-default) {
    padding-block-end: calc(var(--space-3, 0.75rem) + 2 * var(--sc-update-slot));
  }
}
@media (max-width: 650px) {
  ${S} .shell-background:not(:has(.shell-side-dock)) #main-content {
    padding-block-start: 44px;
  }
}`);
  }

  // 1c. Borderless agent thinking / activity preview (plain text + dots, no box or pill).
  if (prefs.cleanThinking) {
    parts.push(`
${S} [data-agent-response-preview] > div > div > div:last-child,
${S} [data-agent-response-preview] > div > div > div:last-child:hover {
  box-shadow: none !important;
  border: 0 !important;
  background: transparent !important;
  border-radius: 0 !important;
}
${S} [data-agent-response-preview] > div > div > div:last-child > button,
${S} [data-agent-response-preview] > div > div > div:last-child > div > button {
  padding-inline: 0 !important;
}`);
  }

  // 1d. Cmd+scroll inside clipped floating-sidebar cards (Buzz 1.0.13+).
  // Buzz clips sidebar cards with overflow: clip and marks hidden rows inert so
  // plain wheel events scroll the outer sidebar. Switching to overflow: hidden
  // while scrolled via Cmd+wheel keeps normal scrolling un-trapped while making
  // scrollTop work and keeping revealed rows visible in natural flow.
  if (prefs.cmdCardScroll) {
    parts.push(`
${S} ${CARD_ROWS_SELECTOR}[${CARD_SCROLLED_ATTR}]:not([data-resizing]) {
  overflow: hidden !important;
}
${S} ${CARD_ROWS_SELECTOR}[${CARD_SCROLLED_ATTR}]:not([data-resizing]) [data-card-pinned] {
  position: static !important;
  inset-block-start: auto !important;
  inset-inline: auto !important;
}
${S} ${CARD_ROWS_SELECTOR}[${CARD_SCROLLED_ATTR}]:not([data-resizing]) [data-card-clipped] {
  visibility: visible !important;
}`);
  }

  // 2. Theme surfaces (Codex monochrome/slate or Claude warm parchment/charcoal),
  // crisp hairline borders, and tighter radii.
  // Buzz's --bg-panel, --bg-float, --border-primary, and --text-primary/secondary/tertiary
  // already alias these canonical tokens in tokens.css.
  if (prefs.codexSurfaces) {
    parts.push(`
${LIGHT} {
${cssVars(palette.surfaces.light)}
  --corner-panel: 0.75rem;
  --corner-container: 0.75rem;
  --corner-control: 0.5rem;
  --corner-row: 0.5rem;
  --radius-chip: 0.375rem;
  --radius-card: 0.75rem;
}
${DARK} {
${cssVars(palette.surfaces.dark)}
}`);
  }

  // 3. Codex colored markdown formatting inside messages (skipping [data-own] solid
  // accent bubbles so Buzz's own contrast pairing stays legible).
  if (prefs.coloredMarkdown) {
    parts.push(`
${LIGHT}, ${DARK} {
  --text-link: var(--sc-link);
  --text-message-link: var(--sc-link);
}
${MSG_PLAIN} a[href] {
  color: var(--sc-link);
  text-decoration: none;
  text-underline-offset: 2px;
}
${MSG_PLAIN} a[href]:hover {
  color: var(--sc-link-hover);
  text-decoration: underline;
  text-decoration-thickness: 1.5px;
}
${MSG_PLAIN} strong,
${MSG_PLAIN} b {
  color: var(--sc-strong);
  font-weight: var(--sc-bold-weight, 600);
}
${MSG_PLAIN} em {
  color: var(--sc-em);
}
${MSG_PLAIN} :where(h1, h2, h3, h4, h5, h6) {
  color: var(--sc-heading);
  font-weight: var(--sc-bold-weight, 600);
  letter-spacing: var(--text-heading--letter-spacing);
}
${MSG} h1 {
  font-size: 1.18em;
  line-height: 1.3;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--sc-heading-rule);
}
${MSG} h2 { font-size: 1.09em; line-height: 1.35; }
${MSG} h3 { font-size: 1.02em; line-height: 1.4; }
${MSG_PLAIN} :not(pre) > code:not([data-sc-code]) {
  color: var(--sc-inline-code-text);
  background: var(--sc-inline-code-bg);
  border: 1px solid var(--sc-inline-code-border);
  border-radius: 5px;
  padding: 1px 5px;
  font-family: var(--font-mono);
  font-size: 0.86em;
  line-height: 1.35;
  letter-spacing: 0;${INLINE_CODE_STYLES[prefs.inlineCodeStyle]}
}
${MSG_PLAIN} blockquote {
  background: var(--sc-quote-bg);
  color: var(--sc-quote-text);
  border-radius: 0 6px 6px 0;
  padding: 6px 10px 6px 12px;
}
${MSG_PLAIN} blockquote::before {
  background: var(--sc-quote-bar);
  width: 3px;
}
${MSG_PLAIN} li::marker { color: var(--sc-marker); }
${MSG} pre,
${MSG} [data-copy-code]:has(> [data-sc-code-block]) {
  background: var(--sc-code-bg);
  border: 1px solid var(--sc-code-border);
  border-radius: 8px;
}
${MSG} pre > code {
  color: var(--sc-code-text);
  font-size: 0.86em;
  line-height: 1.55;
  letter-spacing: 0;
}
${MSG_PLAIN} table {
  border-color: var(--sc-code-border);
  border-radius: 8px;
}
${MSG_PLAIN} th {
  background: var(--sc-table-head);
  color: var(--sc-heading);
  font-weight: 600;
}
${MSG_PLAIN} tbody tr:nth-child(even) td { background: var(--sc-table-stripe); }
${MSG_PLAIN} hr { border-top-color: var(--sc-heading-rule); }`);
  }

  // 4. Slack message rhythm: tighter prose/list cadence and bolder author names.
  // Keep block margin rules at (0, 1, 0) specificity to match Buzz's Markdown.module.css
  // base rules so Buzz's .document > :first-child (margin-top: 0) and :last-child
  // (margin-bottom: 0) resets still win and continuation timestamps align with line 1.
  if (prefs.slackRhythm) {
    const MSG_RHYTHM = `:where(${S}) [data-message-action-anchor]`;
    parts.push(`
${MSG_RHYTHM} :where(p:not([data-single-emoji]), ul, ol, blockquote, pre, [data-copy-code], table, hr) {
  margin-block: 8px;
}
${MSG_RHYTHM} :where(h1, h2, h3, h4, h5, h6) { margin: 12px 0 4px; }
${MSG_RHYTHM} li > :where(p, ul, ol) { margin-block: 4px; }
${MSG_RHYTHM} li + li { margin-top: 3px; }
${MSG} :where(ul, ol) { padding-left: 20px; }
${S} [data-copy-author] strong,
${S} [data-message-author] {
  font-weight: var(--sc-bold-weight, 600);
}`);
  }

  // 5. Codex code block presentation & syntax token classes.
  if (prefs.syntaxHighlight) {
    parts.push(`
[data-sc-code] {
  display: block;
  min-width: max-content;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  padding: 0 !important;
  font-family: var(--font-system-mono);
  font-size: 0.86em;
  line-height: 1.55;
  letter-spacing: 0;
  color: var(--sc-code-text, var(--text-standard));
  white-space: pre;
  tab-size: 2;
}
[data-sc-tok="keyword"] { color: var(--sc-tok-keyword); font-weight: 500; }
[data-sc-tok="string"] { color: var(--sc-tok-string); }
[data-sc-tok="comment"] { color: var(--sc-tok-comment); font-style: italic; }
[data-sc-tok="number"] { color: var(--sc-tok-number); }
[data-sc-tok="function"] { color: var(--sc-tok-function); }
[data-sc-tok="type"] { color: var(--sc-tok-type); }
[data-sc-tok="property"] { color: var(--sc-tok-property); }
[data-sc-tok="operator"] { color: var(--sc-tok-operator); }
[data-sc-diff] { display: block; min-height: 1lh; margin-inline: -12px; padding-inline: 12px; }
[data-sc-diff="add"] { color: var(--sc-tok-diff-add); background: var(--sc-tok-diff-add-bg); }
[data-sc-diff="del"] { color: var(--sc-tok-diff-del); background: var(--sc-tok-diff-del-bg); }
[data-sc-diff="hunk"] { color: var(--sc-tok-diff-hunk); background: var(--sc-tok-diff-hunk-bg); font-weight: 500; }
[data-sc-diff="meta"] { color: var(--sc-tok-comment); font-weight: 500; }`);
  }

  // 6. Font weight & per-area font sizes (left sidebar, message area, composer, and code).
  if (prefs.fontWeight !== DEFAULT_PREFS.fontWeight) {
    const base = normalizeFontWeight(prefs.fontWeight);
    const medium = Math.min(700, base + 100);
    const bold = Math.min(800, base + 200);
    parts.push(`
${S} {
  --type-weight-normal: ${base};
  --type-weight-regular: ${base};
  --type-weight-medium: ${medium};
  --type-weight-semibold: ${medium};
  --font-weight-semibold: ${medium};
  --text-body--font-weight: ${base};
  --text-body-sm--font-weight: ${base};
  --text-message--font-weight: ${base};
  --text-caption--font-weight: ${base};
  --text-label--font-weight: ${medium};
  --text-label-sm--font-weight: ${medium};
  --sc-bold-weight: ${bold};
}
${S} body {
  font-weight: ${base};
}`);
  }

  const sidebarSize = normalizeFontSize(prefs.sidebarFontSize, FONT_SIZE_SPECS.sidebarFontSize);
  if (sidebarSize) {
    const captionSize = Math.max(9, sidebarSize - 2);
    parts.push(`
${S} #shell-navigation,
${S} .buzz-sidebar-navigation {
  --text-body-sm: ${sidebarSize}px;
  --text-body: ${sidebarSize}px;
  --text-label-sm: ${sidebarSize}px;
  --text-label: ${sidebarSize + 2}px;
  --text-sm: ${sidebarSize}px;
  --text-base: ${sidebarSize}px;
  --text-caption: ${captionSize}px;
  --text-xs: ${captionSize}px;
}`);
  }

  const messageSize = normalizeFontSize(prefs.messageFontSize, FONT_SIZE_SPECS.messageFontSize);
  if (messageSize) {
    parts.push(`
${S} [data-message-id],
${S} [data-highlight-surface],
${S} [data-agent-response-preview],
${S} [data-message-action-anchor] {
  --text-message: ${messageSize}px;
}`);
  }

  const composerSize = normalizeFontSize(prefs.composerFontSize, FONT_SIZE_SPECS.composerFontSize);
  if (composerSize) {
    parts.push(`
${S} [data-composer-dock],
${S} form[data-composer-surface]:not(.buzz-composer) {
  --text-message: ${composerSize}px;
}`);
  }

  const codeSize = normalizeFontSize(prefs.codeFontSize, FONT_SIZE_SPECS.codeFontSize);
  if (codeSize) {
    parts.push(`
${S} {
  --text-mono: ${codeSize}px;
  --text-mono-sm: ${codeSize}px;
  --text-mono-lg: ${codeSize}px;
}
${MSG_PLAIN} :not(pre) > code:not([data-sc-code]),
${MSG} pre > code,
${S} [data-sc-code] {
  font-size: ${codeSize}px;
}`);
  }

  return parts.join("\n").trim();
}

// --- Lightweight Codex syntax tokenizer (zero deps, lossless) ---

const HASH_COMMENT_LANGS = new Set([
  "py", "python", "sh", "bash", "zsh", "shell", "fish", "console", "rb", "ruby",
  "dockerfile", "docker", "makefile", "make", "r", "perl", "pl", "elixir", "ex",
  "exs", "nix", "graphql", "gql", "ini", "conf", "env",
]);
const SHELL_LANGS = new Set(["sh", "bash", "zsh", "shell", "fish", "console"]);
const SQL_LANGS = new Set(["sql", "postgres", "postgresql", "sqlite", "mysql"]);
const JSON_LANGS = new Set(["json", "jsonc", "jsonl"]);
const YAML_LANGS = new Set(["yaml", "yml", "toml"]);
const DIFF_LANGS = new Set(["diff", "patch"]);
const HTML_LANGS = new Set(["html", "xml", "svg"]);
const CSS_LANGS = new Set(["css", "scss", "less"]);
const RUST_LANGS = new Set(["rs", "rust"]);

const KEYWORDS = new Set([
  "abstract", "and", "as", "async", "await", "begin", "break", "case", "catch",
  "class", "const", "continue", "crate", "debugger", "def", "default", "defer",
  "del", "delete", "do", "dyn", "elif", "else", "end", "enum", "export",
  "extends", "extern", "fallthrough", "finally", "fn", "for", "from", "func",
  "function", "global", "go", "goto", "guard", "if", "impl", "import", "in",
  "init", "instanceof", "interface", "is", "lambda", "let", "loop", "match",
  "mod", "module", "move", "mut", "namespace", "new", "nonlocal", "not", "of",
  "or", "override", "package", "pass", "private", "protected", "pub", "public",
  "raise", "range", "readonly", "ref", "return", "select", "self", "Self",
  "static", "struct", "super", "switch", "then", "this", "throw", "throws",
  "trait", "try", "type", "typeof", "unsafe", "use", "using", "val", "var",
  "void", "where", "while", "with", "yield", "fi", "esac", "done", "local",
]);

const CONSTANTS = new Set([
  "true", "false", "null", "undefined", "None", "True", "False", "nil", "NaN", "Infinity",
]);

const SQL_KEYWORDS = new Set([
  "select", "from", "where", "join", "left", "right", "inner", "outer", "full",
  "on", "as", "and", "or", "not", "in", "is", "null", "order", "by", "group",
  "having", "limit", "offset", "insert", "into", "values", "update", "set",
  "delete", "create", "table", "index", "alter", "drop", "distinct", "union",
  "all", "case", "when", "then", "else", "end", "with", "returning", "asc",
  "desc", "primary", "key", "foreign", "references", "default", "exists",
]);

const SHELL_BUILTINS = new Set([
  "echo", "cd", "export", "unset", "source", "exit", "return", "test", "read",
  "printf", "shift", "set", "eval", "exec", "trap", "wait", "git", "npm", "pnpm",
  "yarn", "node", "python", "python3", "cargo", "go", "curl", "docker", "grep",
  "rg", "sed", "awk", "find", "ls", "cat", "rm", "cp", "mv", "mkdir", "chmod",
]);

function pushToken(tokens, type, text) {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.type === type) last.text += text;
  else tokens.push({ type, text });
}

function scanTokens(code, pattern, emit) {
  const tokens = [];
  let cursor = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > cursor) pushToken(tokens, "plain", code.slice(cursor, match.index));
    emit(match, (type, text) => pushToken(tokens, type, text));
    cursor = match.index + match[0].length;
  }
  if (cursor < code.length) pushToken(tokens, "plain", code.slice(cursor));
  return tokens;
}

function classifyWord(word, isShell) {
  if (KEYWORDS.has(word)) return "keyword";
  if (CONSTANTS.has(word)) return "number";
  if (isShell && SHELL_BUILTINS.has(word)) return "function";
  if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && /[a-z]/.test(word)) return "type";
  return "plain";
}

function tokenizeDiff(code) {
  return code.split("\n").map((line) => {
    if (line.startsWith("+++") || line.startsWith("---") || line.startsWith("diff ") || line.startsWith("index "))
      return { type: "diff-meta", text: line };
    if (line.startsWith("@@")) return { type: "diff-hunk", text: line };
    if (line.startsWith("+")) return { type: "diff-add", text: line };
    if (line.startsWith("-")) return { type: "diff-del", text: line };
    return { type: "diff-context", text: line };
  });
}

const SCANNERS = {
  json: {
    pattern: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],:])/g,
    emit: (m, add) => {
      if (m[1]) add("comment", m[1]);
      else if (m[2]) {
        add(m[3] ? "property" : "string", m[2]);
        if (m[3]) add("operator", m[3]);
      } else if (m[4] || m[5]) add("number", m[0]);
      else add("operator", m[0]);
    },
  },
  yaml: {
    pattern: /(#[^\n]*)|^([ \t]*[A-Za-z0-9_.-]+)(\s*[:=])|("(?:\\.|[^"\\])*"|'(?:''|[^'])*')|\b(true|false|null|yes|no)\b|\b(\d+(?:\.\d+)?)\b/gm,
    emit: (m, add) => {
      if (m[1]) add("comment", m[1]);
      else if (m[2]) { add("property", m[2]); add("operator", m[3]); }
      else if (m[4]) add("string", m[4]);
      else add("number", m[0]);
    },
  },
  css: {
    pattern: /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@[a-zA-Z-]+)|(--[a-zA-Z0-9-]+)|([ \t{;])([a-z-]+)(\s*:)(?=\s|[^a-zA-Z:-])|(#[0-9a-fA-F]{3,8}\b|-?\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|ms|s|deg|fr)?\b)|([{}();:])/gm,
    emit: (m, add) => {
      if (m[1]) add("comment", m[1]);
      else if (m[2]) add("string", m[2]);
      else if (m[3]) add("keyword", m[3]);
      else if (m[4]) add("function", m[4]);
      else if (m[6]) { add("plain", m[5]); add("property", m[6]); add("operator", m[7]); }
      else if (m[8]) add("number", m[8]);
      else add("operator", m[0]);
    },
  },
  html: {
    pattern: /(<!--[\s\S]*?--!?>)|(<\/?[A-Za-z][A-Za-z0-9:-]*)|(\s[A-Za-z_:][A-Za-z0-9_.:-]*)(=)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\/?>)/g,
    emit: (m, add) => {
      if (m[1]) add("comment", m[1]);
      else if (m[2] || m[6]) add("keyword", m[0]);
      else if (m[3]) { add("property", m[3]); add("operator", m[4]); }
      else add("string", m[5]);
    },
  },
  sql: {
    pattern: /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:''|[^'])*'|"(?:\\.|[^"\\])*")|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_][A-Za-z0-9_]*)\b/g,
    emit: (m, add) => {
      if (m[1]) add("comment", m[1]);
      else if (m[2]) add("string", m[2]);
      else if (m[3]) add("number", m[3]);
      else add(SQL_KEYWORDS.has(m[4].toLowerCase()) ? "keyword" : "plain", m[4]);
    },
  },
};

function tokenizeGeneral(code, { hashComments, isShell, isRust }) {
  const parts = [
    hashComments ? `(?<comment>#[^\\n]*)` : `(?<comment>\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)`,
    // Rust uses `'a` / `'static` for lifetimes; only single-char `'x'` / `'\n'` is a char literal.
    isRust
      ? `(?<string>"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])')`
      : hashComments
        ? `(?<string>"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)`
        : `(?<string>"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)`,
  ];
  if (isShell) {
    parts.push(
      `(?<var>\\$\\{[^}]+\\}|\\$[A-Za-z_][A-Za-z0-9_]*)`,
      `(?<flagPre>^|[ \\t])(?<flag>--?[A-Za-z][A-Za-z0-9-]*)`,
    );
  }
  if (isRust) parts.push(`(?<lifetime>'[A-Za-z_][A-Za-z0-9_]*)`);
  parts.push(
    `(?<decorator>@[A-Za-z_][A-Za-z0-9_.]*)`,
    `\\b(?<number>0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\b`,
    `\\b(?<call>[A-Za-z_][A-Za-z0-9_]*)\\b(?=\\s*\\()`,
    `\\b(?<word>[A-Za-z_][A-Za-z0-9_]*)\\b`,
  );
  const pattern = new RegExp(parts.join("|"), "gm");
  return scanTokens(code, pattern, (m, add) => {
    const g = m.groups;
    if (g.comment) add("comment", g.comment);
    else if (g.string) add("string", g.string);
    else if (g.var) add("property", g.var);
    else if (g.flag) { add("plain", g.flagPre); add("number", g.flag); }
    else if (g.lifetime) add("type", g.lifetime);
    else if (g.decorator) add("type", g.decorator);
    else if (g.number) add("number", g.number);
    else if (g.call) add(KEYWORDS.has(g.call) ? "keyword" : "function", g.call);
    else if (g.word) add(classifyWord(g.word, isShell), g.word);
  });
}

export function tokenizeCode(code, language = "") {
  if (!code) return [];
  const lang = String(language || "").trim().toLowerCase();
  if (DIFF_LANGS.has(lang)) return tokenizeDiff(code);
  if (JSON_LANGS.has(lang)) return scanTokens(code, SCANNERS.json.pattern, SCANNERS.json.emit);
  if (YAML_LANGS.has(lang)) return scanTokens(code, SCANNERS.yaml.pattern, SCANNERS.yaml.emit);
  if (CSS_LANGS.has(lang)) return scanTokens(code, SCANNERS.css.pattern, SCANNERS.css.emit);
  if (HTML_LANGS.has(lang)) return scanTokens(code, SCANNERS.html.pattern, SCANNERS.html.emit);
  if (SQL_LANGS.has(lang)) return scanTokens(code, SCANNERS.sql.pattern, SCANNERS.sql.emit);
  return tokenizeGeneral(code, {
    hashComments: HASH_COMMENT_LANGS.has(lang),
    isShell: SHELL_LANGS.has(lang),
    isRust: RUST_LANGS.has(lang),
  });
}

export function removeThemeFromDocument(doc) {
  if (!doc?.documentElement) return;
  doc.documentElement.removeAttribute(ROOT_ATTR);
  doc.documentElement.style?.removeProperty?.("--sc-dock-bottom");
  doc.getElementById?.(STYLE_ID)?.remove();
}

function observeDockBottom(doc) {
  if (!doc?.querySelector || !doc.documentElement?.style) return () => {};
  let observed = null;
  const measure = () => {
    const switcher = doc.querySelector(".shell-community-switcher");
    if (!switcher) {
      doc.documentElement.style.removeProperty("--sc-dock-bottom");
      return null;
    }
    const rect = switcher.getBoundingClientRect();
    const bottom = globalThis.innerHeight ? Math.ceil(globalThis.innerHeight - rect.top) + 6 : Math.ceil(rect.height) + 16;
    if (bottom > 16) doc.documentElement.style.setProperty("--sc-dock-bottom", `${bottom}px`);
    return switcher;
  };
  const ro = globalThis.ResizeObserver ? new globalThis.ResizeObserver(() => measure()) : null;
  const attach = () => {
    const switcher = measure();
    if (switcher !== observed) {
      if (observed) ro?.unobserve(observed);
      observed = switcher;
      if (switcher) ro?.observe(switcher);
    }
  };
  const mo = globalThis.MutationObserver && doc.body ? new globalThis.MutationObserver(attach) : null;
  attach();
  mo?.observe(doc.body, { childList: true, subtree: true });
  globalThis.addEventListener?.("resize", measure);
  return () => {
    ro?.disconnect();
    mo?.disconnect();
    globalThis.removeEventListener?.("resize", measure);
    doc.documentElement.style.removeProperty("--sc-dock-bottom");
  };
}

function isApplePlatform(platform) {
  return /mac|iphone|ipad|ipod/i.test(String(platform ?? ""));
}

function closestElement(node) {
  if (!node) return null;
  if (typeof node.closest === "function") return node;
  if (node.parentElement && typeof node.parentElement.closest === "function") {
    return node.parentElement;
  }
  return null;
}

function submitComposerForm(form) {
  if (typeof form.requestSubmit === "function") {
    form.requestSubmit();
    return;
  }
  if (typeof form.dispatchEvent === "function" && typeof globalThis.Event === "function") {
    form.dispatchEvent(new globalThis.Event("submit", { bubbles: true, cancelable: true }));
  }
}

function isSelectionInsideList(doc, editor) {
  const el = closestElement(doc.getSelection?.()?.anchorNode);
  const item = el?.closest?.("li");
  return Boolean(item && editor.contains?.(item));
}

export function observeComposerSendKeys(doc, options = {}) {
  if (!doc?.addEventListener || !doc?.removeEventListener) return () => {};
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  const apple = isApplePlatform(
    options.platform ?? globalThis.navigator?.platform ?? globalThis.navigator?.userAgent ?? "",
  );
  let activeOverride = null;

  const restoreFollowUp = () => {
    const current = activeOverride;
    if (!current) return;
    activeOverride = null;
    if (current.timer !== null) clearTimeout(current.timer);
    try {
      if (current.previous === null) {
        if (typeof storage?.removeItem === "function") storage.removeItem(FOLLOW_UP_BEHAVIOR_KEY);
        else storage?.setItem?.(FOLLOW_UP_BEHAVIOR_KEY, "immediate");
      } else {
        storage?.setItem?.(FOLLOW_UP_BEHAVIOR_KEY, current.previous);
      }
    } catch {}
  };

  const applyFollowUp = (behavior, deferMs = null) => {
    if (!storage?.getItem || !storage?.setItem) return restoreFollowUp;
    restoreFollowUp();
    let previous = null;
    try {
      previous = storage.getItem(FOLLOW_UP_BEHAVIOR_KEY);
      storage.setItem(FOLLOW_UP_BEHAVIOR_KEY, behavior);
    } catch {
      return () => {};
    }
    const record = { previous, timer: null };
    activeOverride = record;
    if (deferMs !== null) {
      record.timer = setTimeout(() => {
        if (activeOverride === record) restoreFollowUp();
      }, deferMs);
    }
    return () => {
      if (activeOverride === record) restoreFollowUp();
    };
  };

  const submitWithFollowUp = (form, editor, behavior) => {
    // Pending mention chips resolve asynchronously before Buzz reads followUpBehaviorPreference().
    const hasPendingMention = Boolean(editor.querySelector?.('[data-loading="true"]'));
    const release = applyFollowUp(behavior, hasPendingMention ? PENDING_MENTION_RESTORE_MS : null);
    try {
      submitComposerForm(form);
    } catch (err) {
      release();
      throw err;
    } finally {
      if (!hasPendingMention) release();
    }
  };

  const onKeyDown = (event) => {
    if (!event || event.key !== "Enter" || event.defaultPrevented) return;
    if (event.isComposing || event.keyCode === 229) return;

    const target = closestElement(event.target);
    const form = target?.closest?.(COMPOSER_FORM_SELECTOR);
    if (!form || form.hasAttribute?.("data-editing")) return;
    if (!form.closest?.(SOLO_COLUMN_SELECTOR)) return;

    const editor = target.closest?.('[contenteditable="true"], [role="textbox"], textarea');
    if (!editor || !form.contains?.(editor)) return;
    if (
      editor.hasAttribute?.("aria-activedescendant") ||
      editor.getAttribute?.("aria-haspopup") === "listbox"
    ) return;

    // Shift+Enter always falls through to the editor to insert a new line.
    if (event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey) return;

    const isModEnter = apple
      ? event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey
      : event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;

    if (isModEnter) {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      submitWithFollowUp(form, editor, "queue");
      return;
    }

    const isPlainEnter = !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey;
    if (!isPlainEnter) return;

    let sendWithModEnter = false;
    let currentFollowUp = null;
    try {
      sendWithModEnter = storage?.getItem?.(SEND_WITH_MOD_ENTER_KEY) === "on";
      currentFollowUp = storage?.getItem?.(FOLLOW_UP_BEHAVIOR_KEY) ?? null;
    } catch {}

    if (sendWithModEnter) {
      if (isSelectionInsideList(doc, editor)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      submitWithFollowUp(form, editor, "immediate");
      return;
    }

    if (event.repeat) return;

    if (currentFollowUp === "queue") {
      const hasPendingMention = Boolean(editor.querySelector?.('[data-loading="true"]'));
      // Native key events can run microtasks between capture and the composer listener.
      applyFollowUp("immediate", hasPendingMention ? PENDING_MENTION_RESTORE_MS : 0);
    }
  };

  doc.addEventListener("keydown", onKeyDown, true);
  return () => {
    doc.removeEventListener("keydown", onKeyDown, true);
    restoreFollowUp();
  };
}

function findCardRows(target) {
  const el = closestElement(target);
  if (!el) return null;
  const rows =
    el.closest?.(CARD_ROWS_SELECTOR) ??
    el.closest?.("[data-sidebar-card]")?.querySelector?.(CARD_ROWS_SELECTOR) ??
    null;
  if (!rows || rows.closest?.("[hidden]") || rows.closest?.("[data-section-dragging]")) return null;
  return rows;
}

function wheelDeltaY(event, viewportHeight) {
  const raw = Number(event.deltaY);
  if (!Number.isFinite(raw) || raw === 0) return 0;
  if (event.deltaMode === 1) return raw * 16;
  if (event.deltaMode === 2) return raw * (viewportHeight || 200);
  return raw;
}

function setClippedInert(rows, inert) {
  const clipped = rows.querySelectorAll?.("[data-card-row][data-card-clipped]:not([data-card-leaving])");
  if (!clipped) return;
  for (const row of clipped) {
    if (Boolean(row.inert) !== inert) row.inert = inert;
  }
}

export function observeSidebarCardScroll(doc, options = {}) {
  if (!doc?.addEventListener || !doc?.removeEventListener) return () => {};
  const apple = isApplePlatform(
    options.platform ?? globalThis.navigator?.platform ?? globalThis.navigator?.userAgent ?? "",
  );
  const MutationObserverCtor = options.MutationObserver ?? globalThis.MutationObserver;
  const scrolled = new Map();

  const syncScrolledAttr = (rows, maxScroll) => {
    const atEnd = rows.scrollTop >= maxScroll - 1;
    const state = atEnd ? "end" : "mid";
    if (rows.getAttribute?.(CARD_SCROLLED_ATTR) !== state) {
      rows.setAttribute?.(CARD_SCROLLED_ATTR, state);
    }
    if (rows.getAttribute?.("data-scroll-fade") !== "scrolled") {
      rows.setAttribute?.("data-scroll-fade", "scrolled");
    }
    if (!rows.hasAttribute?.("data-overflow-start")) {
      rows.setAttribute?.("data-overflow-start", "");
    }
    if (atEnd) rows.removeAttribute?.("data-overflow-end");
    else if (!rows.hasAttribute?.("data-overflow-end")) rows.setAttribute?.("data-overflow-end", "");
  };

  const restoreCard = (rows) => {
    const entry = scrolled.get(rows);
    if (entry) {
      entry.observer?.disconnect?.();
      scrolled.delete(rows);
    }
    if (rows.scrollTop) rows.scrollTop = 0;
    rows.removeAttribute?.(CARD_SCROLLED_ATTR);
    rows.removeAttribute?.("data-scroll-fade");
    rows.removeAttribute?.("data-overflow-start");
    rows.removeAttribute?.("data-overflow-end");
    setClippedInert(rows, true);
  };

  const reconcileCard = (rows) => {
    if (
      rows.isConnected === false ||
      rows.hasAttribute?.("data-resizing") ||
      !rows.style?.maxHeight ||
      (rows.scrollHeight || 0) <= (rows.clientHeight || 0) + 1
    ) {
      restoreCard(rows);
      return;
    }
    const maxScroll = Math.max(0, rows.scrollHeight - rows.clientHeight);
    if (rows.scrollTop > maxScroll) rows.scrollTop = maxScroll;
    if (rows.scrollTop <= 0) {
      restoreCard(rows);
      return;
    }
    syncScrolledAttr(rows, maxScroll);
    setClippedInert(rows, false);
  };

  const watchCard = (rows) => {
    if (scrolled.has(rows)) return;
    let observer = null;
    if (MutationObserverCtor) {
      observer = new MutationObserverCtor(() => reconcileCard(rows));
      observer.observe(rows, {
        attributes: true,
        attributeFilter: ["data-resizing", "style", "inert", "data-card-clipped", "data-card-leaving"],
        subtree: true,
        childList: true,
      });
    }
    scrolled.set(rows, { observer });
  };

  const onWheel = (event) => {
    if (!event || event.defaultPrevented) return;
    const isMod = apple
      ? event.metaKey && !event.ctrlKey && !event.altKey
      : event.ctrlKey && !event.metaKey && !event.altKey;
    if (!isMod) return;

    const rows = findCardRows(event.target);
    if (!rows || rows.hasAttribute?.("data-resizing")) return;

    const wasScrolled = scrolled.has(rows);
    const maybeClipped =
      wasScrolled ||
      Boolean(rows.style?.maxHeight) ||
      Boolean(rows.querySelector?.("[data-card-clipped]"));
    if (!maybeClipped) return;

    // Switch overflow: clip -> overflow: hidden before measuring so scrollTop works immediately.
    if (!wasScrolled) rows.setAttribute?.(CARD_SCROLLED_ATTR, "mid");

    const maxScroll = Math.max(0, (rows.scrollHeight || 0) - (rows.clientHeight || 0));
    if (maxScroll <= 1) {
      if (wasScrolled) restoreCard(rows);
      else rows.removeAttribute?.(CARD_SCROLLED_ATTR);
      return;
    }

    const deltaY = wheelDeltaY(event, rows.clientHeight);
    if (deltaY === 0) {
      if (!wasScrolled) rows.removeAttribute?.(CARD_SCROLLED_ATTR);
      return;
    }

    event.preventDefault?.();

    const nextTop = Math.max(0, Math.min(maxScroll, (rows.scrollTop || 0) + deltaY));
    if (nextTop <= 0) {
      restoreCard(rows);
      return;
    }

    rows.scrollTop = nextTop;
    syncScrolledAttr(rows, maxScroll);
    setClippedInert(rows, false);
    watchCard(rows);

    for (const candidate of [...scrolled.keys()]) {
      if (candidate !== rows && candidate.isConnected === false) restoreCard(candidate);
    }
  };

  const listenerOptions = { capture: true, passive: false };
  doc.addEventListener("wheel", onWheel, listenerOptions);
  return () => {
    doc.removeEventListener("wheel", onWheel, listenerOptions);
    for (const rows of [...scrolled.keys()]) restoreCard(rows);
  };
}

function detailsToggleLabel(button) {
  return String(button?.textContent ?? "").trim();
}

function detailsIdentity(button) {
  const preview = button?.closest?.("[data-clipped]") ?? null;
  const scroller = button?.closest?.(MESSAGE_SCROLLER_SELECTOR) ?? null;
  const messageId = button?.closest?.("[data-message-id]")?.getAttribute?.("data-message-id") ?? null;
  const channelId = scroller?.getAttribute?.("data-channel-timeline") ?? "";
  const key = scroller && messageId ? `${channelId}:${messageId}` : null;
  return { preview, scroller, key };
}

function isScrollerNearBottom(scroller) {
  if (!scroller) return false;
  if (scroller.hasAttribute?.("data-buzz-launch-pending")) return true;
  const scrollHeight = Number(scroller.scrollHeight) || 0;
  const clientHeight = Number(scroller.clientHeight) || 0;
  const scrollTop = Number(scroller.scrollTop) || 0;
  return scrollHeight <= clientHeight || scrollHeight - clientHeight - scrollTop < 80;
}

function detailsMutationNeedsScan(records) {
  for (const record of records ?? []) {
    if (record.type === "attributes") {
      if (record.attributeName === "data-clipped" && record.target?.hasAttribute?.("data-clipped")) {
        return true;
      }
      if (
        record.attributeName === "aria-expanded" &&
        record.target?.getAttribute?.("aria-expanded") === "false" &&
        record.target?.matches?.(DETAILS_TOGGLE_SELECTOR)
      ) {
        return true;
      }
      continue;
    }
    if (record.type === "childList") {
      if (record.target?.hasAttribute?.("data-clipped") && record.addedNodes?.length) {
        return true;
      }
      for (const node of record.addedNodes ?? []) {
        if (node?.nodeType !== 1) continue;
        if (
          node.hasAttribute?.("data-clipped") ||
          node.matches?.(DETAILS_EXPAND_SELECTOR) ||
          node.querySelector?.(DETAILS_EXPAND_SELECTOR)
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

export function observeAutoExpandDetails(doc, options = {}) {
  if (!doc?.querySelectorAll) return () => {};
  const MutationObserverCtor = options.MutationObserver ?? globalThis.MutationObserver;
  const schedule = options.schedule ?? ((fn) => queueMicrotask(fn));
  const requestFrame = options.requestFrame ?? globalThis.requestAnimationFrame;
  const cancelFrame = options.cancelFrame ?? globalThis.cancelAnimationFrame;

  const collapsedByScroller = new WeakMap();
  const collapsedPreviews = new WeakSet();
  const attempted = new WeakMap();
  const pendingFrames = new Set();
  let autoClicking = false;
  let scanQueued = false;
  let disposed = false;

  const isUserCollapsed = (identity) => {
    if (identity.scroller && identity.key) {
      return Boolean(collapsedByScroller.get(identity.scroller)?.has(identity.key));
    }
    return Boolean(identity.preview && collapsedPreviews.has(identity.preview));
  };

  const setUserCollapsed = (identity, collapsed) => {
    if (identity.scroller && identity.key) {
      let set = collapsedByScroller.get(identity.scroller);
      if (collapsed) {
        if (!set) {
          set = new Set();
          collapsedByScroller.set(identity.scroller, set);
        }
        set.add(identity.key);
      } else {
        set?.delete(identity.key);
      }
      return;
    }
    if (!identity.preview) return;
    if (collapsed) collapsedPreviews.add(identity.preview);
    else collapsedPreviews.delete(identity.preview);
  };

  const pinScrollerToBottom = (scroller, beforeTop) => {
    const run = () => {
      if (disposed || scroller.isConnected === false) return;
      if (Math.abs((Number(scroller.scrollTop) || 0) - beforeTop) > 1) return;
      const targetTop = Math.max(0, (Number(scroller.scrollHeight) || 0) - (Number(scroller.clientHeight) || 0));
      if (Math.abs((Number(scroller.scrollTop) || 0) - targetTop) > 1) {
        scroller.scrollTop = targetTop;
      }
    };
    if (typeof requestFrame === "function") {
      const id = requestFrame(() => {
        pendingFrames.delete(id);
        run();
      });
      pendingFrames.add(id);
    } else {
      schedule(run);
    }
  };

  const scan = () => {
    if (disposed) return;
    const buttons = doc.querySelectorAll(DETAILS_EXPAND_SELECTOR);
    if (!buttons?.length) return;
    const scrollersToPin = new Map();
    const toClick = [];
    for (const button of buttons) {
      if (button.disabled) continue;
      if (detailsToggleLabel(button) !== "Show more") continue;
      const identity = detailsIdentity(button);
      if (isUserCollapsed(identity)) continue;
      const attemptKey = identity.key ?? true;
      if (attempted.get(button) === attemptKey) continue;
      attempted.set(button, attemptKey);
      if (identity.scroller && !scrollersToPin.has(identity.scroller) && isScrollerNearBottom(identity.scroller)) {
        scrollersToPin.set(identity.scroller, Number(identity.scroller.scrollTop) || 0);
      }
      toClick.push(button);
    }
    if (!toClick.length) return;
    autoClicking = true;
    try {
      for (const button of toClick) button.click?.();
    } finally {
      autoClicking = false;
    }
    for (const [scroller, beforeTop] of scrollersToPin) pinScrollerToBottom(scroller, beforeTop);
  };

  const scheduleScan = () => {
    if (disposed || scanQueued) return;
    scanQueued = true;
    schedule(() => {
      scanQueued = false;
      scan();
    });
  };

  const onClick = (event) => {
    if (autoClicking || !event) return;
    const target = closestElement(event.target);
    const button = target?.closest?.(DETAILS_TOGGLE_SELECTOR);
    if (button) {
      const label = detailsToggleLabel(button);
      if (label !== "Show less" && label !== "Show more") return;
      const identity = detailsIdentity(button);
      const expanded = button.getAttribute?.("aria-expanded");
      const collapsing = expanded === "true" || (expanded !== "false" && label === "Show less");
      setUserCollapsed(identity, collapsing);
      attempted.delete(button);
      return;
    }
    const preview = target?.closest?.("[data-clipped]");
    if (!preview || target.closest?.("a, button, [role=button]")) return;
    const expandButton = preview.querySelector?.(DETAILS_EXPAND_SELECTOR);
    if (expandButton && detailsToggleLabel(expandButton) === "Show more") {
      setUserCollapsed(detailsIdentity(expandButton), false);
      attempted.delete(expandButton);
    }
  };

  doc.addEventListener?.("click", onClick, true);
  const root = doc.body ?? doc.documentElement;
  const observer = MutationObserverCtor && root
    ? new MutationObserverCtor((records) => {
        if (detailsMutationNeedsScan(records)) scheduleScan();
      })
    : null;
  observer?.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-clipped", "aria-expanded"],
  });
  scan();

  return () => {
    disposed = true;
    observer?.disconnect?.();
    doc.removeEventListener?.("click", onClick, true);
    if (typeof cancelFrame === "function") {
      for (const id of pendingFrames) cancelFrame(id);
    }
    pendingFrames.clear();
  };
}

export function applyThemeToDocument(doc, prefs) {
  if (!doc?.head || !doc?.documentElement) return;
  const css = buildThemeCss(prefs);
  if (!css) {
    removeThemeFromDocument(doc);
    return;
  }
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
    doc.head.appendChild(style);
  }
  if (style.textContent !== css) style.textContent = css;
  doc.documentElement.setAttribute(ROOT_ATTR, "on");
}

const PALETTE_CHOICES = [
  ["codex", "Codex"],
  ["claude", "Claude"],
];

function togglesForPalette(paletteKey) {
  const palette = PALETTES[paletteKey] ?? PALETTES.codex;
  return [
    { key: "disableRowHover", label: "Disable message row hover color", description: "Keep message rows steady when the pointer moves over them." },
    { key: "hideTopBar", label: "Hide top bar & dock usage rings in left rail", description: "Give the main conversation full vertical height and stack plan usage rings at bottom-left (⌘K opens Search)." },
    { key: "flushComposer", label: "Composer flush with bottom edge", description: "Remove the gap and rounded corners under the composer for a little more vertical space." },
    { key: "cmdEnterQueue", label: "Enter sends immediately, ⌘Enter queues", description: "In Solo chats, Enter sends immediately, ⌘Enter (Ctrl+Enter) queues until the agent finishes, and Shift+Enter inserts a new line." },
    { key: "cmdCardScroll", label: "⌘Scroll inside sidebar cards", description: "Hold ⌘ (Ctrl on Windows/Linux) and scroll over a clipped sidebar card to scroll through its hidden chats without resizing it." },
    { key: "autoExpandDetails", label: "Auto-expand long messages", description: "Automatically expand collapsed Show more messages while keeping the Show less toggle available." },
    { key: "cleanThinking", label: "Borderless agent thinking state", description: "Remove the border and pill fill on agent thinking and activity previews." },
    { key: "codexSurfaces", label: `${palette.label} surfaces & crisp corners`, description: palette.surfacesDesc },
    { key: "coloredMarkdown", label: `${palette.label} colored markdown`, description: palette.markdownDesc },
    { key: "slackRhythm", label: "Slack message rhythm", description: "Tighter paragraph and list spacing with bolder author names." },
    { key: "syntaxHighlight", label: "Syntax-highlighted code blocks", description: palette.syntaxDesc },
  ];
}

const TINT_CHOICES = [
  ["coral", "Coral"],
  ["clay", "Clay"],
  ["blue", "Blue"],
  ["green", "Green"],
  ["teal", "Teal"],
  ["purple", "Purple"],
  ["pink", "Pink"],
  ["amber", "Amber"],
  ["neutral", "Neutral"],
  ["ocean", "Ocean"],
  ["sunset", "Sunset"],
  ["grape", "Grape"],
  ["forest", "Forest"],
  ["ink", "Ink"],
];

const INLINE_CODE_STYLE_CHOICES = [
  ["chip", "Border and fill"],
  ["fill", "Fill only"],
  ["text", "Colored text only"],
];

const FONT_CHOICES = [
  ["default", "Inter (Buzz)"],
  ["system", "SF Pro"],
  ["rounded", "SF Rounded"],
  ["helvetica", "Helvetica Neue"],
  ["avenir", "Avenir Next"],
  ["serif", "New York"],
  ["mono", "JetBrains Mono"],
];

const FONT_SIZE_KEYS = Object.keys(FONT_SIZE_SPECS);

const PREVIEW_CODE = `// Tokenized code block
export async function applyTheme(mode: "light" | "dark") {
  const palette = mode === "dark" ? "#262624" : "#faf9f5";
  return { ready: true, palette, version: 1 };
}`;

const CARD_STYLE = {
  padding: "var(--space-4)",
  borderRadius: "var(--radius-container)",
  border: "1px solid var(--border-standard)",
  background: "var(--surface-panel)",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  minWidth: 0,
};

export function components(React, store, ui) {
  const h = React.createElement;

  function TokenList({ code, language }) {
    const tokens = React.useMemo(() => tokenizeCode(code, language), [code, language]);
    return tokens.map((token, index) => {
      if (token.type === "plain") return token.text;
      if (token.type.startsWith("diff-")) {
        return h("span", { key: index, "data-sc-diff": token.type.slice(5) }, token.text);
      }
      return h("span", { key: index, "data-sc-tok": token.type }, token.text);
    });
  }

  function CodexCodeBlock({ code, language }) {
    const label = String(language || "code").trim().toLowerCase();
    return h(
      "div",
      { "data-sc-code-block": "", style: { background: "var(--sc-code-bg)", color: "var(--sc-code-text)" } },
      h(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            minHeight: "calc(var(--size-control-sm, 32px) + 2 * var(--space-1, 4px))",
            padding: "0 calc(var(--size-control-sm, 32px) + var(--space-3, 12px)) 0 12px",
            background: "var(--sc-code-header)",
            borderBottom: "1px solid var(--sc-code-border)",
            fontFamily: "var(--font-system-mono)",
            fontSize: "var(--text-caption)",
            lineHeight: "var(--text-caption--line-height)",
            color: "var(--sc-code-lang)",
            userSelect: "none",
          },
        },
        label,
      ),
      h(
        "div",
        {
          tabIndex: 0,
          role: "region",
          "aria-label": `${label} code`,
          style: {
            padding: "10px 12px",
            maxHeight: "calc(var(--space-3, 12px) + 18lh)",
            overflow: "auto",
            scrollbarWidth: "thin",
          },
        },
        h("code", { "data-sc-code": "" }, h(TokenList, { code, language: label })),
      ),
    );
  }

  function ToggleRow({ label, description, checked, disabled, onChange }) {
    const Switch = ui?.Switch;
    return h(
      "div",
      {
        style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "var(--space-4)",
          paddingBlock: "var(--space-2)",
          opacity: disabled ? 0.5 : 1,
        },
      },
      h(
        "div",
        { style: { display: "grid", gap: "var(--space-half)", minWidth: 0 } },
        h("span", { style: { fontSize: "var(--text-body)", lineHeight: "var(--text-body--line-height)", fontWeight: 500, color: "var(--text-standard)" } }, label),
        description && h("span", { style: { fontSize: "var(--text-caption)", lineHeight: "var(--text-caption--line-height)", color: "var(--text-metadata)" } }, description),
      ),
      Switch
        ? h(Switch, { checked, disabled, onCheckedChange: onChange, "aria-label": label })
        : h("input", {
            type: "checkbox",
            checked,
            disabled,
            "aria-label": label,
            onChange: (event) => onChange(event.target.checked),
          }),
    );
  }

  function ChoiceRow({ label, choices, selected, disabled, onSelect, renderLabel }) {
    return h(
      "div",
      {
        style: {
          display: "grid",
          gap: "var(--space-2)",
          paddingTop: "var(--space-2)",
          marginTop: "var(--space-1)",
          borderTop: "1px solid var(--border-standard)",
          opacity: disabled ? 0.5 : 1,
        },
      },
      h("span", { style: { fontSize: "var(--text-body-sm)", lineHeight: "var(--text-body-sm--line-height)", fontWeight: 500, color: "var(--text-standard)" } }, label),
      h(
        "div",
        { role: "group", "aria-label": label, style: { display: "flex", flexWrap: "wrap", gap: "var(--space-1h)" } },
        choices.map(([value, choiceLabel]) => {
          const isSelected = selected === value;
          return h(
            "button",
            {
              key: value,
              type: "button",
              disabled,
              "aria-pressed": isSelected,
              onClick: () => onSelect(value),
              style: {
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-1h)",
                font: "inherit",
                fontSize: "var(--text-caption)",
                lineHeight: "var(--text-caption--line-height)",
                fontWeight: isSelected ? 600 : 400,
                padding: "var(--space-1) var(--space-3)",
                borderRadius: "var(--radius-sm)",
                cursor: disabled ? "default" : "pointer",
                border: `1px solid ${isSelected ? "var(--border-prominent)" : "var(--border-standard)"}`,
                background: isSelected ? "var(--affordance-selected)" : "transparent",
                color: "var(--text-standard)",
              },
            },
            renderLabel(value, choiceLabel),
          );
        }),
      ),
    );
  }

  function SliderRow({ label, min, max, step, value, readout, readoutStyle, ticks, isDefault, disabled, onChange, onReset }) {
    return h(
      "div",
      {
        style: {
          display: "grid",
          gap: "var(--space-1)",
          paddingTop: "var(--space-2)",
          marginTop: "var(--space-1)",
          borderTop: "1px solid var(--border-standard)",
          opacity: disabled ? 0.5 : 1,
        },
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "var(--space-3)" } },
        h("span", { style: { fontSize: "var(--text-body-sm)", lineHeight: "var(--text-body-sm--line-height)", fontWeight: 500, color: "var(--text-standard)" } }, label),
        h(
          "div",
          { style: { display: "inline-flex", alignItems: "baseline", gap: "var(--space-2)" } },
          h("span", { style: { fontSize: "var(--text-caption)", lineHeight: "var(--text-caption--line-height)", color: "var(--text-subtle)", fontVariantNumeric: "tabular-nums", ...readoutStyle } }, readout),
          !isDefault && onReset && h(
            "button",
            {
              type: "button",
              disabled,
              onClick: onReset,
              style: {
                font: "inherit",
                fontSize: "var(--text-caption)",
                lineHeight: "var(--text-caption--line-height)",
                padding: "0 var(--space-1h)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border-standard)",
                background: "transparent",
                color: "var(--text-metadata)",
                cursor: disabled ? "default" : "pointer",
              },
            },
            "Reset",
          ),
        ),
      ),
      h("input", {
        type: "range",
        min,
        max,
        step,
        value,
        disabled,
        "aria-label": label,
        "aria-valuetext": readout,
        onChange: (event) => onChange(Number(event.target.value)),
        style: {
          width: "100%",
          margin: "2px 0",
          cursor: disabled ? "default" : "pointer",
          accentColor: "var(--sc-link, var(--affordance-prominent))",
        },
      }),
      ticks && h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", fontSize: "var(--text-caption)", lineHeight: "var(--text-caption--line-height)", color: "var(--text-metadata)" } },
        ticks.map(([text, style], index) => h("span", { key: index, style }, text)),
      ),
    );
  }

  function SettingsCard() {
    const prefs = React.useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
    const Button = ui?.Button;
    const disabled = !prefs.enabled;

    return h(
      "div",
      {
        "data-willem-theme-settings": "",
        style: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--space-4)", minWidth: 0 },
      },
      h("h1", { style: { margin: 0, fontSize: "var(--text-heading)", lineHeight: "var(--text-heading--line-height)", fontWeight: 600, color: "var(--text-standard)" } }, "Willem's Theme"),
      h(
        "section",
        { className: "ui-card", style: { ...CARD_STYLE, gap: "var(--space-1)" } },
        h(ToggleRow, {
          label: "Enable Willem's Theme",
          description: "Master switch. Turning off restores Buzz defaults immediately.",
          checked: prefs.enabled,
          onChange: (enabled) => store.update({ enabled }),
        }),
        h(ChoiceRow, {
          label: "Theme palette",
          choices: PALETTE_CHOICES,
          selected: prefs.palette,
          disabled,
          onSelect: (palette) => store.update({ palette }),
          renderLabel: (value, label) => h(
            React.Fragment,
            null,
            h("span", {
              "aria-hidden": true,
              style: {
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: PALETTES[value].swatch.accent,
                boxShadow: `0 0 0 2px ${PALETTES[value].swatch.surface}`,
              },
            }),
            label,
          ),
        }),
        h("div", { style: { height: 1, background: "var(--border-standard)", marginBlock: "var(--space-1)" } }),
        togglesForPalette(prefs.palette).map((item) => h(ToggleRow, {
          key: item.key,
          label: item.label,
          description: item.description,
          checked: prefs[item.key],
          disabled,
          onChange: (value) => store.update({ [item.key]: value }),
        })),
        h(ChoiceRow, {
          label: "Font",
          choices: FONT_CHOICES,
          selected: prefs.uiFont,
          disabled,
          onSelect: (uiFont) => store.update({ uiFont }),
          renderLabel: (value, label) => h("span", { style: { fontFamily: UI_FONTS[value] } }, label),
        }),
        h(SliderRow, {
          label: "Font weight",
          min: FONT_WEIGHT_MIN,
          max: FONT_WEIGHT_MAX,
          step: FONT_WEIGHT_STEP,
          value: prefs.fontWeight,
          readout: prefs.fontWeight === DEFAULT_PREFS.fontWeight
            ? `${fontWeightName(prefs.fontWeight)} · ${prefs.fontWeight} (Default)`
            : `${fontWeightName(prefs.fontWeight)} · ${prefs.fontWeight}`,
          readoutStyle: { fontWeight: prefs.fontWeight },
          ticks: [["Light", { fontWeight: 200 }], ["Regular", { fontWeight: 400 }], ["Bold", { fontWeight: 700 }]],
          isDefault: prefs.fontWeight === DEFAULT_PREFS.fontWeight,
          disabled,
          onChange: (fontWeight) => store.update({ fontWeight }),
          onReset: () => store.update({ fontWeight: DEFAULT_PREFS.fontWeight }),
        }),
        FONT_SIZE_KEYS.map((key) => {
          const spec = FONT_SIZE_SPECS[key];
          const current = prefs[key];
          const isDefault = current == null;
          return h(SliderRow, {
            key,
            label: spec.label,
            min: spec.min,
            max: spec.max,
            step: spec.step,
            value: isDefault ? spec.fallback : current,
            readout: isDefault ? `${spec.fallback}px (Default)` : `${current}px`,
            ticks: [[`${spec.min}px`], [`Default (${spec.fallback}px)`], [`${spec.max}px`]],
            isDefault,
            disabled,
            onChange: (value) => store.update({ [key]: value }),
            onReset: () => store.update({ [key]: null }),
          });
        }),
        h(ChoiceRow, {
          label: "Inline code color",
          choices: TINT_CHOICES,
          selected: prefs.inlineCodeTint,
          disabled: disabled || !prefs.coloredMarkdown,
          onSelect: (inlineCodeTint) => store.update({ inlineCodeTint }),
          renderLabel: (value, label) => h(
            React.Fragment,
            null,
            h("span", {
              "aria-hidden": true,
              style: {
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: INLINE_TINTS[value].light.text,
                boxShadow: `0 0 0 2px ${INLINE_TINTS[value].light.border}`,
              },
            }),
            label,
          ),
        }),
        h(ChoiceRow, {
          label: "Inline code style",
          choices: INLINE_CODE_STYLE_CHOICES,
          selected: prefs.inlineCodeStyle,
          disabled: disabled || !prefs.coloredMarkdown,
          onSelect: (inlineCodeStyle) => store.update({ inlineCodeStyle }),
          renderLabel: (value, label) => label,
        }),
      ),
      h(
        "section",
        { className: "ui-card", style: { ...CARD_STYLE, gap: "var(--space-2)" } },
        h("span", { style: { fontSize: "var(--text-caption)", lineHeight: "var(--text-caption--line-height)", fontWeight: 500, color: "var(--text-metadata)" } }, "Live message preview"),
        h(
          "div",
          {
            "data-message-action-anchor": "",
            style: { fontSize: "var(--text-message)", lineHeight: 1.5, color: "var(--text-standard)", minWidth: 0 },
          },
          h(
            "div",
            { style: { minWidth: 0 } },
            h("h3", null, "Release checklist"),
            h(
              "p",
              null,
              "Updated ",
              h("code", null, "plugin.js"),
              " with ",
              h("strong", null, "Willem's Theme"),
              " styling and ",
              h("a", { href: "#preview", onClick: (e) => e.preventDefault() }, "docs link"),
              ".",
            ),
            h("blockquote", null, h("p", null, "Row hover stays calm — no background flash as your pointer passes.")),
            prefs.enabled && prefs.syntaxHighlight
              ? h("div", { "data-copy-code": PREVIEW_CODE, style: { overflow: "hidden" } }, h(CodexCodeBlock, { code: PREVIEW_CODE, language: "ts" }))
              : h("pre", { style: { margin: 0, padding: "var(--space-3)", overflow: "auto" } }, h("code", null, PREVIEW_CODE)),
          ),
        ),
      ),
      h(
        "div",
        { style: { display: "flex", justifyContent: "flex-end" } },
        Button
          ? h(Button, { variant: "subtle", size: "sm", onClick: () => store.reset() }, "Reset defaults")
          : h(
              "button",
              {
                type: "button",
                onClick: () => store.reset(),
                style: {
                  font: "inherit",
                  fontSize: "var(--text-caption)",
                  lineHeight: "var(--text-caption--line-height)",
                  padding: "var(--space-1h) var(--space-3)",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-standard)",
                  background: "var(--affordance-subtle)",
                  color: "var(--text-standard)",
                  cursor: "pointer",
                },
              },
              "Reset defaults",
            ),
      ),
    );
  }

  return { CodexCodeBlock, SettingsCard };
}

export function apply(ctx) {
  const store = new ThemeStore();
  const ui = ctx.reflect?.get?.("ui");
  const { CodexCodeBlock, SettingsCard } = components(ctx.react, store, ui);

  ctx.effect(() => {
    const doc = globalThis.document;
    let codeFork;
    let stopDock;
    let stopSendKeys;
    let stopCardScroll;
    let stopAutoExpand;

    const sync = () => {
      const prefs = store.snapshot();
      applyThemeToDocument(doc, prefs);
      const wantDock = prefs.enabled && prefs.hideTopBar;
      if (wantDock && !stopDock) stopDock = observeDockBottom(doc);
      else if (!wantDock && stopDock) { stopDock(); stopDock = undefined; }
      const wantSendKeys = prefs.enabled && prefs.cmdEnterQueue;
      if (wantSendKeys && !stopSendKeys) stopSendKeys = observeComposerSendKeys(doc);
      else if (!wantSendKeys && stopSendKeys) { stopSendKeys(); stopSendKeys = undefined; }
      const wantCardScroll = prefs.enabled && prefs.cmdCardScroll;
      if (wantCardScroll && !stopCardScroll) stopCardScroll = observeSidebarCardScroll(doc);
      else if (!wantCardScroll && stopCardScroll) { stopCardScroll(); stopCardScroll = undefined; }
      const wantAutoExpand = prefs.enabled && prefs.autoExpandDetails;
      if (wantAutoExpand && !stopAutoExpand) stopAutoExpand = observeAutoExpandDetails(doc);
      else if (!wantAutoExpand && stopAutoExpand) { stopAutoExpand(); stopAutoExpand = undefined; }
      const wantCode = prefs.enabled && prefs.syntaxHighlight;
      if (wantCode && !codeFork) {
        const register = (target) => target.conversation.registerCodeBlock({
          id: "codex-syntax",
          title: "Codex syntax highlighting",
          matches: matchesCodeLanguage,
          component: CodexCodeBlock,
        });
        codeFork = typeof ctx.plugin === "function" ? ctx.plugin(register) : { dispose: () => {} };
        if (typeof ctx.plugin !== "function") register(ctx);
      } else if (!wantCode && codeFork) {
        const previous = codeFork;
        codeFork = undefined;
        void previous.dispose?.();
      }
    };

    sync();
    const unsubscribe = store.subscribe(sync);
    return () => {
      unsubscribe();
      stopDock?.();
      stopDock = undefined;
      stopSendKeys?.();
      stopSendKeys = undefined;
      stopCardScroll?.();
      stopCardScroll = undefined;
      stopAutoExpand?.();
      stopAutoExpand = undefined;
      const previous = codeFork;
      codeFork = undefined;
      void previous?.dispose?.();
      removeThemeFromDocument(doc);
    };
  });

  ctx.settingsCards.register({
    id: "theme",
    title: "Willem's Theme",
    group: "Plugins",
    component: SettingsCard,
  });
}
