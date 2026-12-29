import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_PREFS,
  LEGACY_STORAGE_KEY,
  LEGACY_STORAGE_KEYS,
  STORAGE_KEY,
  ThemeStore,
  apply,
  applyThemeToDocument,
  buildThemeCss,
  components,
  inject,
  matchesCodeLanguage,
  normalizePrefs,
  observeAutoExpandDetails,
  observeComposerSendKeys,
  observeSidebarCardScroll,
  removeThemeFromDocument,
  tokenizeCode,
} from "../plugin.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function makeFakeDoc() {
  const attrs = new Map();
  let styleEl = null;
  return {
    attrs,
    get style() { return styleEl; },
    doc: {
      documentElement: {
        setAttribute: (k, v) => attrs.set(k, v),
        removeAttribute: (k) => attrs.delete(k),
        getAttribute: (k) => attrs.get(k),
      },
      head: { appendChild: (el) => { styleEl = el; } },
      createElement: (tag) => ({
        tagName: tag.toUpperCase(),
        id: "",
        textContent: "",
        remove: () => { styleEl = null; },
      }),
      getElementById: (id) => (styleEl && styleEl.id === id ? styleEl : null),
    },
  };
}

test("manifest satisfies Buzz plugin v1 contract with zero host permissions", () => {
  const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8"));
  assert.equal(manifest.id, "buzz-willem-theme");
  assert.equal(manifest.name, "Willem's Theme");
  assert.match(manifest.id, /^[a-z][a-z0-9.-]{0,79}$/);
  assert.equal(manifest.apiVersion, 1);
  assert.ok(manifest.name.length > 0 && manifest.name.length <= 80);
  assert.equal(manifest.host, undefined);
  assert.deepEqual(
    Object.keys(manifest).sort(),
    ["apiVersion", "description", "discovery", "id", "name"],
  );
  assert.deepEqual(inject, ["react", "settingsCards", "conversation"]);
});

test("matchesCodeLanguage uses explicit allowlist and leaves diagrams untouched", () => {
  for (const lang of ["ts", "tsx", "js", "python", "rust", "bash", "console", "json", "diff", "sql", "yaml", "css", "html"]) {
    assert.equal(matchesCodeLanguage(lang), true, `expected ${lang} to match`);
  }
  for (const excluded of ["mermaid", "Mermaid", "buzz-chart", "chart", "graphviz", "plantuml", "d2", "vega", "latex", "", "   ", null]) {
    assert.equal(matchesCodeLanguage(excluded), false, `expected ${excluded} to be excluded`);
  }
});

test("buildThemeCss respects master switch, scoped modes, own-bubbles, and toggles", () => {
  assert.equal(buildThemeCss({ ...DEFAULT_PREFS, enabled: false }), "");

  const full = buildThemeCss({ ...DEFAULT_PREFS, hideTopBar: true });
  assert.match(full, /\[data-highlight-surface\]:not\(\[data-thread-open\]\):hover::before/);
  assert.match(full, /\[data-actions-revealed\]:not\(\[data-thread-open\]\)::before/);
  assert.match(full, /\[data-agent-response-preview\]:not\(\[data-thread-open\]\):hover::before/);
  assert.match(full, /article\[data-layout="timeline"\]\[aria-label="Welcome to Buzz"\]:hover::before/);
  assert.match(full, /\[data-color-mode="dark"\]/);
  assert.match(full, /\[data-color-mode="light"\]/);
  assert.match(full, /\[data-message-action-anchor\]:not\(\[data-own\]\)/);
  assert.match(full, /\[data-copy-code\]:has\(> \[data-sc-code-block\]\)/);
  assert.match(full, /:where\(:root\[data-willem-theme="on"\]\) \[data-message-action-anchor\] :where\(p:not\(\[data-single-emoji\]\)/);
  assert.match(full, /\[data-copy-author\] strong/);
  assert.match(full, /--sc-inline-code-text: #c7254e/);

  const hoverOn = buildThemeCss({ ...DEFAULT_PREFS, disableRowHover: false });
  assert.doesNotMatch(hoverOn, /:hover::before/);

  assert.match(full, /\.shell-header\s*\{[\s\S]*height:\s*0 !important/);
  assert.match(full, /\.shell-body\s*\{\s*padding:\s*0 !important;/);
  // Legacy side-dock rules must stay scoped to .shell-side-dock so Buzz 1.0.13+
  // floating-sidebar headers and lower-left cards are never collapsed or overlapped.
  assert.match(full, /\.shell-background:has\(\.shell-side-dock\) \.shell-header\.shell-header-mac\s*\{\s*right:\s*auto;\s*width:\s*74px;/);
  assert.doesNotMatch(full, /:root\[data-willem-theme="on"\] \.shell-header\.shell-header-mac\s*\{/);
  assert.match(full, /\.shell-background:has\(\.shell-side-dock\) \.shell-header \[role="group"\]\[aria-label="Coding plan usage"\]\s*\{[\s\S]*bottom:\s*var\(--sc-dock-bottom, 108px\) !important/);
  assert.doesNotMatch(full, /:root\[data-willem-theme="on"\] \.shell-header \[role="group"\]\[aria-label="Coding plan usage"\]\s*\{/);
  // Floating-sidebar rules keep upper-left CommunityPicker/ProfileButton clear of macOS
  // traffic lights, restore sidebar left/bottom panel gaps, and clear collapsed/settings pages.
  assert.match(full, /\.shell-background:not\(:has\(\.shell-side-dock\)\) \.shell-workspace\s*\{\s*border-radius:\s*0;\s*padding-block-start:\s*0;/);
  assert.match(full, /\.shell-background:not\(:has\(\.shell-side-dock\)\) \.shell-header\.shell-header-mac \.shell-actions\s*\{\s*padding-left:\s*78px;/);
  assert.match(full, /\.shell-background:not\(:has\(\.shell-side-dock\)\) #shell-navigation > \.shell-navigation-content > :is\(\.shell-sidebar, \.shell-sidebar-default\)\s*\{\s*padding-block-start:\s*44px;\s*padding-inline-start:\s*var\(--space-panel-gap\);\s*padding-block-end:\s*var\(--space-panel-gap\);/);
  assert.match(full, /\.shell-background:not\(:has\(\.shell-side-dock\)\) \.shell-workspace \[data-sidebar-cards\]\s*\{\s*--sidebar-scroll-overhang:\s*0px;\s*margin-block-start:\s*0;/);
  assert.match(full, /\.shell-background:not\(:has\(\.shell-side-dock\)\):has\(#shell-navigation:not\(\[data-sidebar-open\]\)\) #main-content\s*\{\s*padding-block-start:\s*44px;/);
  // Bottom-left update controls must stay scoped to desktop open sidebar and scale with host tokens.
  assert.match(full, /@media \(min-width: 651px\)\s*\{[\s\S]*:has\(#shell-navigation\[data-sidebar-open\]\) \.shell-actions-fixed > :is\(\.buzz-button\[data-variant="prominent"\], \.buzz-split-button\)/);
  assert.match(full, /--sc-update-slot:\s*calc\(max\(var\(--size-control-sm, 2rem\)/);
  assert.doesNotMatch(full, /\.shell-background:not\(:has\(\.shell-side-dock\)\) \.shell-actions-fixed > :is\(\.buzz-button\[data-variant="prominent"\], \.buzz-split-button\)/);
  assert.match(full, /--surface-sheet-card: var\(--surface-inset\);/);
  assert.match(full, /--surface-sheet-card: var\(--surface-composer\);/);
  assert.equal(normalizePrefs({}).hideTopBar, true);
  assert.equal(normalizePrefs({ hideTopBar: false }).hideTopBar, false);
  assert.equal(normalizePrefs({ hideTopBar: true }).hideTopBar, true);
  const topBarShown = buildThemeCss({ ...DEFAULT_PREFS, hideTopBar: false });
  assert.doesNotMatch(topBarShown, /\.shell-header\s*\{/);

  assert.match(full, /\[data-agent-response-preview\] > div > div > div:last-child/);
  const borderedThinking = buildThemeCss({ ...DEFAULT_PREFS, cleanThinking: false });
  assert.doesNotMatch(borderedThinking, /\[data-agent-response-preview\] > div > div > div:last-child/);

  const blueInline = buildThemeCss({ ...DEFAULT_PREFS, inlineCodeTint: "blue" });
  assert.match(blueInline, /--sc-inline-code-text: #0550ae/);
  assert.match(blueInline, /--sc-inline-code-text: #79c0ff/);

  assert.match(full, /form\[data-composer-surface\]:not\(\.buzz-composer\) \{\s*border-bottom-width: 0/);
  assert.doesNotMatch(buildThemeCss({ ...DEFAULT_PREFS, flushComposer: false }), /data-composer-dock/);

  const textOnly = buildThemeCss({ ...DEFAULT_PREFS, inlineCodeStyle: "text" });
  assert.match(textOnly, /code:not\(\[data-sc-code\]\) \{[^}]*background: transparent;\s*border: 0;/);
  assert.equal(normalizePrefs({ inlineCodeStyle: "outline" }).inlineCodeStyle, "chip");

  assert.doesNotMatch(full, /--font-sans/);
  assert.match(buildThemeCss({ ...DEFAULT_PREFS, uiFont: "avenir" }), /--font-sans: "Avenir Next"/);
  assert.equal(normalizePrefs({ uiFont: "comic-sans" }).uiFont, "default");

  assert.doesNotMatch(full, /#shell-navigation,\s*:root\[data-willem-theme="on"\] \.buzz-sidebar-navigation/);
  assert.doesNotMatch(full, /--text-message:/);
  assert.doesNotMatch(full, /--text-mono:/);
  const sized = buildThemeCss({
    ...DEFAULT_PREFS,
    sidebarFontSize: 12.5,
    messageFontSize: 16.5,
    composerFontSize: 15,
    codeFontSize: 13,
  });
  assert.match(sized, /#shell-navigation[\s\S]*--text-body-sm: 12\.5px;[\s\S]*--text-caption: 10\.5px;/);
  assert.match(sized, /\[data-message-id\][\s\S]*--text-message: 16\.5px;/);
  assert.match(sized, /form\[data-composer-surface\]:not\(\.buzz-composer\) \{\s*--text-message: 15px;/);
  assert.match(sized, /--text-mono-sm: 13px;[\s\S]*\[data-sc-code\] \{\s*font-size: 13px;/);
  assert.equal(normalizePrefs({ sidebarFontSize: 99, messageFontSize: "toString", composerFontSize: "14.4", codeFontSize: "default" }).sidebarFontSize, 20);
  assert.equal(normalizePrefs({ sidebarFontSize: 99, messageFontSize: "toString", composerFontSize: "14.4", codeFontSize: "default" }).messageFontSize, null);
  assert.equal(normalizePrefs({ sidebarFontSize: 99, messageFontSize: "toString", composerFontSize: "14.4", codeFontSize: "default" }).composerFontSize, 14.5);
  assert.equal(normalizePrefs({ sidebarFontSize: 99, messageFontSize: "toString", composerFontSize: "14.4", codeFontSize: "default" }).codeFontSize, null);

  assert.doesNotMatch(full, /--type-weight-normal:/);
  const heavier = buildThemeCss({ ...DEFAULT_PREFS, fontWeight: 525 });
  assert.match(heavier, /--type-weight-normal: 525;/);
  assert.match(heavier, /--type-weight-medium: 625;/);
  assert.match(heavier, /--sc-bold-weight: 725;/);
  assert.equal(normalizePrefs({ fontWeight: 100 }).fontWeight, 200);
  assert.equal(normalizePrefs({ fontWeight: 900 }).fontWeight, 700);
  assert.equal(normalizePrefs({ fontWeight: 430 }).fontWeight, 425);
  assert.equal(normalizePrefs({ fontWeight: "bold" }).fontWeight, 400);

  const claude = buildThemeCss({ ...DEFAULT_PREFS, palette: "claude" });
  assert.match(claude, /--bg-app: #262626/);
  assert.match(claude, /--surface-panel: #191919/);
  assert.match(claude, /--surface-sheet-card: var\(--surface-base\);/);
  assert.match(claude, /--surface-sheet-card: var\(--surface-inset\);/);
  assert.match(claude, /--surface-composer: #303030/);
  assert.match(claude, /--sc-link: #1d5bbf/);
  assert.match(claude, /--sc-link: #66a4e6/);
  assert.match(claude, /--sc-tok-keyword: #c04832/);
  assert.match(claude, /--sc-tok-keyword: #e6836e/);
  assert.equal(normalizePrefs({ palette: "claude" }).palette, "claude");
  assert.equal(normalizePrefs({ palette: "unknown" }).palette, "codex");

  const clayInline = buildThemeCss({ ...DEFAULT_PREFS, inlineCodeTint: "clay" });
  assert.match(clayInline, /--sc-inline-code-text: #b34e2c/);
  assert.match(clayInline, /--sc-inline-code-text: #e07a58/);

  const noCode = buildThemeCss({ ...DEFAULT_PREFS, coloredMarkdown: false, syntaxHighlight: false });
  assert.doesNotMatch(noCode, /--sc-tok-keyword/);
  assert.doesNotMatch(noCode, /\[data-sc-code\]/);
});

test("ThemeStore persists safely and guards prototype keys", () => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const store = new ThemeStore(storage);
  assert.deepEqual(store.snapshot(), DEFAULT_PREFS);

  let notified = 0;
  const unsub = store.subscribe(() => { notified += 1; });
  store.update({ disableRowHover: false, inlineCodeTint: "blue" });
  assert.equal(notified, 1);
  assert.equal(store.snapshot().disableRowHover, false);
  assert.equal(store.snapshot().inlineCodeTint, "blue");
  assert.equal(new ThemeStore(storage).snapshot().inlineCodeTint, "blue");

  store.reset();
  assert.deepEqual(store.snapshot(), DEFAULT_PREFS);
  unsub();

  const currentTheme = new Map([["buzz-willem-theme.v1", JSON.stringify({ inlineCodeTint: "teal", palette: "claude" })]]);
  const currentThemeStorage = { getItem: (k) => currentTheme.get(k) ?? null, setItem: (k, v) => currentTheme.set(k, v) };
  assert.equal(new ThemeStore(currentThemeStorage).snapshot().inlineCodeTint, "teal");
  assert.equal(new ThemeStore(currentThemeStorage).snapshot().palette, "claude");

  const legacySlackCodex = new Map([["buzz-slack-codex-theme.v1", JSON.stringify({ inlineCodeTint: "purple" })]]);
  const legacySlackCodexStorage = { getItem: (k) => legacySlackCodex.get(k) ?? null, setItem: (k, v) => legacySlackCodex.set(k, v) };
  assert.equal(new ThemeStore(legacySlackCodexStorage).snapshot().inlineCodeTint, "purple");

  // Newer plugin IDs take precedence over older legacy keys.
  const bothKeys = new Map([
    ["buzz-slack-codex-theme.v1", JSON.stringify({ inlineCodeTint: "purple" })],
    ["buzz-willem-theme.v1", JSON.stringify({ inlineCodeTint: "clay" })],
  ]);
  const bothKeysStorage = { getItem: (k) => bothKeys.get(k) ?? null, setItem: (k, v) => bothKeys.set(k, v) };
  assert.equal(new ThemeStore(bothKeysStorage).snapshot().inlineCodeTint, "clay");
  assert.deepEqual(LEGACY_STORAGE_KEYS, ["buzz-slack-codex-theme.v1"]);
  assert.equal(LEGACY_STORAGE_KEY, "buzz-slack-codex-theme.v1");

  storage.setItem(STORAGE_KEY, "{broken json");
  assert.deepEqual(new ThemeStore(storage).snapshot(), DEFAULT_PREFS);
  assert.equal(normalizePrefs({ inlineCodeTint: "toString" }).inlineCodeTint, "coral");
  assert.equal(normalizePrefs({ inlineCodeTint: "constructor" }).inlineCodeTint, "coral");
  assert.equal(normalizePrefs({ inlineCodeTint: "invalid" }).inlineCodeTint, "coral");
});

test("tokenizeCode handles Rust lifetimes, bash args, console, CSS selectors, and diffs cleanly", () => {
  const samples = [
    ["ts", `// greet\nexport async function greet(user: User) {\n  return "hi " + user.name + 42;\n}`],
    ["py", `# calc\n@cache\ndef fib(n: int) -> int:\n    return len(a)-len(b)`],
    ["rust", `fn peek<'a>(items: &'a [u8]) -> char { 'x' }`],
    ["bash", `# run\nexport FOO="bar"\ngit checkout feature-branch --force $FOO`],
    ["console", `# prompt\ngit status --short`],
    ["json", `{\n  "enabled": true,\n  "count": 3,\n  "name": "codex"\n}`],
    ["sql", `-- latest\nSELECT id, name FROM users WHERE active = 1 LIMIT 10;`],
    ["css", `/* card */\ndiv:hover { --gap: 8px; padding: 12px; color: #0969da; }`],
    ["html", `<!-- note -->\n<div data-id="1">Hello</div>`],
    ["yaml", `# cfg\nenabled: true\ntint: "coral"\nlimit: 80`],
  ];

  for (const [lang, code] of samples) {
    const tokens = tokenizeCode(code, lang);
    assert.equal(tokens.map((t) => t.text).join(""), code, `lossless check failed for ${lang}`);
    assert.ok(tokens.some((t) => t.type !== "plain"), `expected syntax tokens for ${lang}`);
  }

  // Rust lifetimes must not swallow the rest of the signature as a string.
  const rustTokens = tokenizeCode(`fn peek<'a>(x: &'a str) -> char { 'x' }`, "rust");
  assert.ok(rustTokens.some((t) => t.type === "type" && t.text === "'a"));
  assert.ok(rustTokens.some((t) => t.type === "string" && t.text === "'x'"));

  // Bash hyphenated branch names must not turn `-branch` into a CLI flag.
  const bashTokens = tokenizeCode(`git checkout feature-branch --force`, "bash");
  assert.ok(!bashTokens.some((t) => t.type === "number" && t.text === "-branch"));
  assert.ok(bashTokens.some((t) => t.type === "number" && t.text === "--force"));

  // Python subtraction `len(a)-len(b)` must highlight both `len` calls.
  const pyTokens = tokenizeCode(`len(a)-len(b)`, "python");
  assert.equal(pyTokens.filter((t) => t.type === "function" && t.text === "len").length, 2);

  // CSS pseudo-classes must not be misclassified as properties.
  const cssTokens = tokenizeCode(`div:hover { color: #0969da; }`, "css");
  assert.ok(!cssTokens.some((t) => t.type === "property" && t.text === "div"));
  assert.ok(cssTokens.some((t) => t.type === "property" && t.text === "color"));

  // Diff lines carry no trailing newline inside block tokens (preventing double-spacing).
  const diffTokens = tokenizeCode(`--- a/f\n+++ b/f\n@@ -1 +1 @@\n-old\n+new\n ctx`, "diff");
  assert.deepEqual(
    diffTokens.map((t) => [t.type, t.text]),
    [
      ["diff-meta", "--- a/f"],
      ["diff-meta", "+++ b/f"],
      ["diff-hunk", "@@ -1 +1 @@"],
      ["diff-del", "-old"],
      ["diff-add", "+new"],
      ["diff-context", " ctx"],
    ],
  );
});

test("apply manages dynamic code-block registration and cleans up even when started disabled", () => {
  const env = makeFakeDoc();
  const storageData = new Map([[STORAGE_KEY, JSON.stringify({ ...DEFAULT_PREFS, enabled: false })]]);
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevStorage = globalThis.localStorage;

  globalThis.document = env.doc;
  globalThis.window = {};
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => storageData.get(k) ?? null,
      setItem: (k, v) => storageData.set(k, v),
    },
  });

  try {
    const cleanups = [];
    const cards = [];
    const activeCodeBlocks = new Set();
    const fakeReact = {
      createElement: (type, props, ...children) => ({ type, props: props ?? {}, children }),
      useMemo: (fn) => fn(),
      useSyncExternalStore: (_, snap) => snap(),
    };

    apply({
      react: fakeReact,
      reflect: { get: () => undefined },
      effect: (fn) => { cleanups.push(fn()); },
      settingsCards: { register: (card) => cards.push(card) },
      plugin: (fn) => {
        const owned = [];
        fn({
          conversation: {
            registerCodeBlock: (cb) => {
              activeCodeBlocks.add(cb);
              owned.push(cb);
            },
          },
        });
        return { dispose: () => { for (const cb of owned) activeCodeBlocks.delete(cb); } };
      },
      conversation: { registerCodeBlock: (cb) => activeCodeBlocks.add(cb) },
    });

    // Started disabled: no style injected, no code-block renderer hijacking Buzz.
    assert.equal(cards.length, 1);
    assert.equal(cards[0].title, "Willem's Theme");
    assert.equal(cards[0].group, "Plugins");
    assert.equal(env.attrs.has("data-willem-theme"), false);
    assert.equal(env.style, null);
    assert.equal(activeCodeBlocks.size, 0);

    // Render SettingsCard to verify heading + toggle on works cleanly.
    const tree = cards[0].component();
    const heading = tree.children.find((child) => child?.type === "h1");
    assert.ok(heading, "SettingsCard must render its own <h1> heading");

    const enableRow = tree.children[1].children[0];
    enableRow.props.onChange(true);
    assert.equal(env.attrs.get("data-willem-theme"), "on");
    assert.ok(env.style && env.style.textContent.includes("--sc-link:"));
    assert.equal(activeCodeBlocks.size, 1);

    // Disabling syntaxHighlight unregisters the code-block renderer immediately.
    const [renderer] = activeCodeBlocks;
    assert.equal(renderer.matches("mermaid"), false);
    assert.equal(renderer.matches("typescript"), true);
    const renderedBlock = renderer.component({ code: "const x = 1;", language: "ts" });
    assert.equal(renderedBlock.props["data-sc-code-block"], "");

    // Unloading plugin cleans up style, attribute, and code-block renderer (no leak!).
    for (const stop of cleanups) stop?.();
    assert.equal(env.attrs.has("data-willem-theme"), false);
    assert.equal(env.style, null);
    assert.equal(activeCodeBlocks.size, 0);
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
    if (prevStorage === undefined) delete globalThis.localStorage;
    else Object.defineProperty(globalThis, "localStorage", { configurable: true, value: prevStorage });
  }

  // Direct helpers tolerate missing document.
  applyThemeToDocument(null, DEFAULT_PREFS);
  removeThemeFromDocument(null);
  assert.equal(typeof components({ createElement: () => null }, new ThemeStore(null)).CodexCodeBlock, "function");
});

function makeComposerEnv({
  editing = false,
  listbox = false,
  activeDescendant = false,
  pendingMention = false,
  inList = false,
  solo = true,
  formSelector = "data-composer-surface",
  initialStorage = {},
} = {}) {
  const listeners = [];
  const data = new Map(Object.entries(initialStorage));
  const storage = {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
  };
  const submissions = [];
  const soloColumn = solo ? {} : null;
  const listItem = inList ? { closest: (sel) => (sel === "li" ? listItem : null) } : null;
  const editor = {
    hasAttribute: (name) => (name === "aria-activedescendant" ? activeDescendant : false),
    getAttribute: (name) => (name === "aria-haspopup" && listbox ? "listbox" : null),
    querySelector: (sel) => (sel === '[data-loading="true"]' && pendingMention ? {} : null),
    contains: (node) => node === editor || (inList && node === listItem),
    closest: (sel) => {
      if (sel.includes("[contenteditable=\"true\"]")) return editor;
      if (formSelector === "data-message-composer" && sel.includes("form[data-message-composer]")) return form;
      if (formSelector === "data-composer-surface" && sel.includes("form[data-composer-surface]:not(.buzz-composer)")) return form;
      return null;
    },
  };
  const form = {
    hasAttribute: (name) => (name === "data-editing" ? editing : false),
    contains: (node) => node === editor,
    closest: (sel) => (sel === "[data-solo-column]" ? soloColumn : null),
    requestSubmit: () => {
      submissions.push(storage.getItem("buzz-follow-up-behavior.v1") ?? "immediate");
    },
  };
  const doc = {
    addEventListener: (type, fn, capture) => listeners.push({ type, fn, capture }),
    removeEventListener: (type, fn, capture) => {
      const idx = listeners.findIndex((l) => l.type === type && l.fn === fn && l.capture === capture);
      if (idx >= 0) listeners.splice(idx, 1);
    },
    getSelection: () => ({ anchorNode: listItem }),
  };
  const press = (props) => {
    let prevented = false;
    let stopped = false;
    const event = {
      key: "Enter",
      shiftKey: false,
      metaKey: false,
      ctrlKey: false,
      altKey: false,
      repeat: false,
      isComposing: false,
      keyCode: 13,
      defaultPrevented: false,
      target: editor,
      preventDefault() { prevented = true; event.defaultPrevented = true; },
      stopPropagation() { stopped = true; },
      ...props,
    };
    for (const listener of [...listeners]) {
      if (listener.type === "keydown") listener.fn(event);
    }
    return { prevented, stopped, event };
  };
  return { doc, storage, data, form, editor, submissions, listeners, press };
}

test("observeComposerSendKeys: Cmd+Enter queues, Shift+Enter inserts newline, Enter sends immediately", async () => {
  // Default macOS setup with Buzz follow_up_behavior = immediate.
  const env = makeComposerEnv({ initialStorage: { "buzz-follow-up-behavior.v1": "immediate" } });
  const stop = observeComposerSendKeys(env.doc, { storage: env.storage, platform: "MacIntel" });

  try {
    // Shift+Enter: passes through untouched for newline insertion.
    const shift = env.press({ shiftKey: true });
    assert.equal(shift.prevented, false);
    assert.equal(shift.stopped, false);
    assert.deepEqual(env.submissions, []);

    // Plain Enter: passes through untouched to Buzz's native immediate send.
    const plain = env.press({});
    assert.equal(plain.prevented, false);
    assert.equal(plain.stopped, false);
    assert.deepEqual(env.submissions, []);
    assert.equal(env.storage.getItem("buzz-follow-up-behavior.v1"), "immediate");

    // Cmd+Enter: submits with follow-up behavior temporarily set to "queue", then restores "immediate".
    const mod = env.press({ metaKey: true });
    assert.equal(mod.prevented, true);
    assert.equal(mod.stopped, true);
    assert.deepEqual(env.submissions, ["queue"]);
    assert.equal(env.storage.getItem("buzz-follow-up-behavior.v1"), "immediate");

    // Held Cmd+Enter repeat does not double-submit.
    const repeat = env.press({ metaKey: true, repeat: true });
    assert.equal(repeat.prevented, true);
    assert.equal(repeat.stopped, true);
    assert.deepEqual(env.submissions, ["queue"]);
  } finally {
    stop();
  }
  assert.equal(env.listeners.length, 0);

  // Unset follow-up key is removed again after Cmd+Enter (never leaks into localStorage).
  const unset = makeComposerEnv({ formSelector: "data-message-composer" });
  const stopUnset = observeComposerSendKeys(unset.doc, { storage: unset.storage, platform: "MacIntel" });
  unset.press({ metaKey: true });
  assert.deepEqual(unset.submissions, ["queue"]);
  assert.equal(unset.data.has("buzz-follow-up-behavior.v1"), false);
  stopUnset();

  // Generic .buzz-composer forms are ignored.
  const generic = makeComposerEnv({ formSelector: "buzz-composer" });
  const stopGeneric = observeComposerSendKeys(generic.doc, { storage: generic.storage, platform: "MacIntel" });
  assert.equal(generic.press({ metaKey: true }).prevented, false);
  assert.deepEqual(generic.submissions, []);
  stopGeneric();

  // Non-Apple platform uses Ctrl+Enter instead of Meta+Enter.
  const linux = makeComposerEnv();
  const stopLinux = observeComposerSendKeys(linux.doc, { storage: linux.storage, platform: "Linux x86_64" });
  assert.equal(linux.press({ metaKey: true }).prevented, false);
  assert.equal(linux.press({ ctrlKey: true }).prevented, true);
  assert.deepEqual(linux.submissions, ["queue"]);
  stopLinux();

  // When Buzz itself is configured to "queue", plain Enter still overrides to "immediate" for that turn and restores "queue".
  const queuedDefault = makeComposerEnv({ initialStorage: { "buzz-follow-up-behavior.v1": "queue" } });
  const stopQueued = observeComposerSendKeys(queuedDefault.doc, { storage: queuedDefault.storage, platform: "MacIntel" });
  const nativeEnter = queuedDefault.press({});
  assert.equal(nativeEnter.prevented, false);
  assert.equal(nativeEnter.stopped, false);
  assert.equal(queuedDefault.storage.getItem("buzz-follow-up-behavior.v1"), "immediate");
  await Promise.resolve();
  assert.equal(queuedDefault.storage.getItem("buzz-follow-up-behavior.v1"), "immediate");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(queuedDefault.storage.getItem("buzz-follow-up-behavior.v1"), "queue");
  queuedDefault.press({});
  stopQueued();
  assert.equal(queuedDefault.storage.getItem("buzz-follow-up-behavior.v1"), "queue");
  queuedDefault.storage.setItem("buzz-follow-up-behavior.v1", "immediate");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(queuedDefault.storage.getItem("buzz-follow-up-behavior.v1"), "immediate");

  // When Buzz's send-with-mod-enter is on, plain Enter sends immediately (except in lists) and Cmd+Enter queues.
  const modPref = makeComposerEnv({ initialStorage: { "buzz-send-with-mod-enter.v1": "on" } });
  const stopModPref = observeComposerSendKeys(modPref.doc, { storage: modPref.storage, platform: "MacIntel" });
  assert.equal(modPref.press({}).prevented, true);
  assert.equal(modPref.press({ metaKey: true }).prevented, true);
  assert.deepEqual(modPref.submissions, ["immediate", "queue"]);
  stopModPref();

  const inList = makeComposerEnv({ inList: true, initialStorage: { "buzz-send-with-mod-enter.v1": "on" } });
  const stopInList = observeComposerSendKeys(inList.doc, { storage: inList.storage, platform: "MacIntel" });
  assert.equal(inList.press({}).prevented, false);
  assert.deepEqual(inList.submissions, []);
  stopInList();

  // Shared-channel composers outside [data-solo-column] are untouched, preserving send-with-mod-enter newline behavior.
  const shared = makeComposerEnv({ solo: false, initialStorage: { "buzz-send-with-mod-enter.v1": "on", "buzz-follow-up-behavior.v1": "queue" } });
  const stopShared = observeComposerSendKeys(shared.doc, { storage: shared.storage, platform: "MacIntel" });
  assert.equal(shared.press({}).prevented, false);
  assert.equal(shared.press({ metaKey: true }).prevented, false);
  assert.deepEqual(shared.submissions, []);
  assert.equal(shared.storage.getItem("buzz-follow-up-behavior.v1"), "queue");
  stopShared();
});

test("observeComposerSendKeys ignores edits, open completion menus, IME composition, and cleans up pending mention override", () => {
  const editing = makeComposerEnv({ editing: true });
  const stopEdit = observeComposerSendKeys(editing.doc, { storage: editing.storage, platform: "MacIntel" });
  assert.equal(editing.press({ metaKey: true }).prevented, false);
  assert.deepEqual(editing.submissions, []);
  stopEdit();

  const listbox = makeComposerEnv({ listbox: true });
  const stopList = observeComposerSendKeys(listbox.doc, { storage: listbox.storage, platform: "MacIntel" });
  assert.equal(listbox.press({ metaKey: true }).prevented, false);
  assert.deepEqual(listbox.submissions, []);
  stopList();

  const activeDesc = makeComposerEnv({ activeDescendant: true });
  const stopActive = observeComposerSendKeys(activeDesc.doc, { storage: activeDesc.storage, platform: "MacIntel" });
  assert.equal(activeDesc.press({ metaKey: true }).prevented, false);
  stopActive();

  const composing = makeComposerEnv();
  const stopComp = observeComposerSendKeys(composing.doc, { storage: composing.storage, platform: "MacIntel" });
  assert.equal(composing.press({ metaKey: true, isComposing: true }).prevented, false);
  assert.equal(composing.press({ metaKey: true, keyCode: 229 }).prevented, false);
  stopComp();

  // Pending mention defers restoration briefly, and teardown restores immediately.
  const pending = makeComposerEnv({
    pendingMention: true,
    initialStorage: { "buzz-follow-up-behavior.v1": "immediate" },
  });
  const stopPending = observeComposerSendKeys(pending.doc, { storage: pending.storage, platform: "MacIntel" });
  pending.press({ metaKey: true });
  assert.deepEqual(pending.submissions, ["queue"]);
  assert.equal(pending.storage.getItem("buzz-follow-up-behavior.v1"), "queue");
  stopPending();
  assert.equal(pending.storage.getItem("buzz-follow-up-behavior.v1"), "immediate");
});

function makeSidebarCardEnv({
  maxHeight = "210px",
  clientHeight = 210,
  scrollHeight = 560,
  hidden = false,
  resizing = false,
} = {}) {
  const attrs = new Map();
  if (resizing) attrs.set("data-resizing", "");
  const clippedRow = { inert: true, leaving: false };
  const leavingRow = { inert: true, leaving: true };
  const rows = {
    isConnected: true,
    clientHeight,
    scrollHeight,
    scrollTop: 0,
    style: { maxHeight },
    getAttribute: (name) => (attrs.has(name) ? attrs.get(name) : null),
    setAttribute: (name, value) => attrs.set(name, String(value)),
    removeAttribute: (name) => attrs.delete(name),
    hasAttribute: (name) => attrs.has(name),
    closest(selector) {
      if (selector === "[data-card-rows]") return rows;
      if (selector === "[hidden]") return hidden ? rows : null;
      return null;
    },
    querySelector(selector) {
      if (selector === "[data-card-clipped]") return clippedRow;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-card-row][data-card-clipped]:not([data-card-leaving])") {
        return [clippedRow];
      }
      return [];
    },
  };
  const headerTarget = {
    closest(selector) {
      if (selector === "[data-sidebar-card]") {
        return { querySelector: (sel) => (sel === "[data-card-rows]" ? rows : null) };
      }
      return null;
    },
  };
  const listeners = [];
  const doc = {
    addEventListener(type, fn, opts) {
      listeners.push({ type, fn, opts });
    },
    removeEventListener(type, fn, opts) {
      const idx = listeners.findIndex(
        (entry) => entry.type === type && entry.fn === fn && Boolean(entry.opts?.capture) === Boolean(opts?.capture),
      );
      if (idx >= 0) listeners.splice(idx, 1);
    },
  };
  const observers = [];
  class FakeMutationObserver {
    constructor(cb) {
      this.cb = cb;
      this.disconnected = false;
      observers.push(this);
    }
    observe() {}
    disconnect() {
      this.disconnected = true;
    }
    trigger() {
      if (!this.disconnected) this.cb();
    }
  }
  const wheel = ({ target = rows, deltaY = 60, deltaMode = 0, metaKey = false, ctrlKey = false, altKey = false } = {}) => {
    let prevented = false;
    const event = {
      target,
      deltaY,
      deltaMode,
      metaKey,
      ctrlKey,
      altKey,
      defaultPrevented: false,
      preventDefault() {
        prevented = true;
        this.defaultPrevented = true;
      },
    };
    for (const entry of [...listeners]) {
      if (entry.type === "wheel") entry.fn(event);
    }
    return { prevented, event };
  };
  return { doc, rows, headerTarget, clippedRow, leavingRow, listeners, observers, FakeMutationObserver, wheel };
}

test("cmdCardScroll emits CSS and observeSidebarCardScroll scrolls clipped sidebar cards with Cmd+wheel", () => {
  const onCss = buildThemeCss(normalizePrefs({ cmdCardScroll: true }));
  assert.match(onCss, /\[data-card-rows\]\[data-sc-card-scrolled\]:not\(\[data-resizing\]\)/);
  assert.match(onCss, /overflow:\s*hidden !important;/);
  assert.match(onCss, /\[data-card-pinned\]\s*\{[^}]*position:\s*static !important;/);
  assert.match(onCss, /\[data-card-clipped\]\s*\{[^}]*visibility:\s*visible !important;/);
  const offCss = buildThemeCss(normalizePrefs({ cmdCardScroll: false }));
  assert.doesNotMatch(offCss, /data-sc-card-scrolled/);

  const env = makeSidebarCardEnv();
  const stop = observeSidebarCardScroll(env.doc, {
    platform: "MacIntel",
    MutationObserver: env.FakeMutationObserver,
  });

  // Plain scroll without Cmd leaves the card alone so outer sidebar scrolling stays native.
  const plain = env.wheel({ deltaY: 80, metaKey: false });
  assert.equal(plain.prevented, false);
  assert.equal(env.rows.scrollTop, 0);
  assert.equal(env.rows.getAttribute("data-sc-card-scrolled"), null);
  assert.equal(env.clippedRow.inert, true);

  // Cmd+scroll down activates internal scrolling, un-inerts clipped rows (not leaving rows), and sets mid fade.
  const down = env.wheel({ target: env.headerTarget, deltaY: 120, metaKey: true });
  assert.equal(down.prevented, true);
  assert.equal(env.rows.scrollTop, 120);
  assert.equal(env.rows.getAttribute("data-sc-card-scrolled"), "mid");
  assert.equal(env.rows.getAttribute("data-scroll-fade"), "scrolled");
  assert.equal(env.rows.hasAttribute("data-overflow-start"), true);
  assert.equal(env.rows.hasAttribute("data-overflow-end"), true);
  assert.equal(env.clippedRow.inert, false);
  assert.equal(env.leavingRow.inert, true);

  // Cmd+scroll past the end clamps to maxScroll (560 - 210 = 350) and switches fade to "end".
  const bottom = env.wheel({ deltaY: 999, metaKey: true });
  assert.equal(bottom.prevented, true);
  assert.equal(env.rows.scrollTop, 350);
  assert.equal(env.rows.getAttribute("data-sc-card-scrolled"), "end");
  assert.equal(env.rows.hasAttribute("data-overflow-start"), true);
  assert.equal(env.rows.hasAttribute("data-overflow-end"), false);

  // If Buzz's clip() re-inerts clipped rows while scrolled, the observer restores interactivity.
  env.clippedRow.inert = true;
  env.observers[0].trigger();
  assert.equal(env.clippedRow.inert, false);

  // Cmd+scroll back to top restores Buzz's native clipped + inert state.
  const top = env.wheel({ deltaY: -500, metaKey: true });
  assert.equal(top.prevented, true);
  assert.equal(env.rows.scrollTop, 0);
  assert.equal(env.rows.getAttribute("data-sc-card-scrolled"), null);
  assert.equal(env.rows.getAttribute("data-scroll-fade"), null);
  assert.equal(env.rows.hasAttribute("data-overflow-start"), false);
  assert.equal(env.rows.hasAttribute("data-overflow-end"), false);
  assert.equal(env.clippedRow.inert, true);
  assert.equal(env.observers[0].disconnected, true);

  // Starting a grip resize resets any active card scroll immediately.
  env.wheel({ deltaY: 80, metaKey: true });
  assert.equal(env.rows.scrollTop, 80);
  env.rows.setAttribute("data-resizing", "");
  env.observers.at(-1).trigger();
  assert.equal(env.rows.scrollTop, 0);
  assert.equal(env.rows.getAttribute("data-sc-card-scrolled"), null);
  assert.equal(env.clippedRow.inert, true);
  env.rows.removeAttribute("data-resizing");

  // Teardown restores any scrolled card and removes the wheel listener.
  env.wheel({ deltaY: 90, metaKey: true });
  assert.equal(env.rows.scrollTop, 90);
  stop();
  assert.equal(env.rows.scrollTop, 0);
  assert.equal(env.rows.getAttribute("data-sc-card-scrolled"), null);
  assert.equal(env.clippedRow.inert, true);
  assert.equal(env.listeners.length, 0);

  // Non-Apple platform uses Ctrl+wheel, and unclipped cards pass through untouched.
  const linux = makeSidebarCardEnv();
  const stopLinux = observeSidebarCardScroll(linux.doc, {
    platform: "Linux x86_64",
    MutationObserver: linux.FakeMutationObserver,
  });
  assert.equal(linux.wheel({ deltaY: 60, metaKey: true }).prevented, false);
  assert.equal(linux.wheel({ deltaY: 3, deltaMode: 1, ctrlKey: true }).prevented, true);
  assert.equal(linux.rows.scrollTop, 48);
  stopLinux();

  const full = makeSidebarCardEnv({ maxHeight: "", clientHeight: 400, scrollHeight: 400 });
  const stopFull = observeSidebarCardScroll(full.doc, {
    platform: "MacIntel",
    MutationObserver: full.FakeMutationObserver,
  });
  assert.equal(full.wheel({ deltaY: 80, metaKey: true }).prevented, false);
  assert.equal(full.rows.getAttribute("data-sc-card-scrolled"), null);
  stopFull();
});

function makeDetailsEnv({ channelId = "chan-1", scrollTop = 500, scrollHeight = 900, clientHeight = 400 } = {}) {
  const listeners = [];
  const observers = [];
  const frames = [];
  const rows = [];

  const scrollerAttrs = new Map([["data-channel-timeline", channelId]]);
  const scroller = {
    scrollTop,
    scrollHeight,
    clientHeight,
    isConnected: true,
    getAttribute: (name) => (scrollerAttrs.has(name) ? scrollerAttrs.get(name) : null),
    hasAttribute: (name) => scrollerAttrs.has(name),
    setAttribute: (name, value) => scrollerAttrs.set(name, String(value)),
    removeAttribute: (name) => scrollerAttrs.delete(name),
  };

  function makeDetailsRow(messageId, { expanded = false, label, nestedButton = false, disabled = false } = {}) {
    const state = { expanded, clicks: 0 };
    const button = {
      nodeType: 1,
      disabled,
      get textContent() {
        if (label !== undefined) return label;
        return state.expanded ? "Show less" : "Show more";
      },
      getAttribute: (name) => (name === "aria-expanded" ? String(state.expanded) : null),
      matches: (sel) => sel === "[data-clipped] > span > button" || (sel === '[data-clipped] > span > button[aria-expanded="false"]' && !state.expanded),
      closest: (sel) => {
        if (sel === "[data-clipped] > span > button") return button;
        if (sel === "[data-clipped]") return preview;
        if (sel === "[data-message-scroller]") return scroller;
        if (sel === "[data-message-id]") return row;
        return null;
      },
      click: () => {
        // Dispatch through capture click listeners first, matching real browser ordering.
        for (const fn of [...listeners]) fn({ target: button });
        state.clicks += 1;
        state.expanded = !state.expanded;
        if (state.expanded) scroller.scrollHeight += 200;
      },
    };
    const preview = {
      nodeType: 1,
      hasAttribute: (name) => name === "data-clipped",
      matches: () => false,
      querySelector: (sel) => (sel === '[data-clipped] > span > button[aria-expanded="false"]' && !state.expanded ? button : null),
      closest: (sel) => {
        if (sel === "[data-clipped]") return preview;
        if (sel === "[data-message-scroller]") return scroller;
        if (sel === "[data-message-id]") return row;
        return null;
      },
    };
    const previewBody = {
      nodeType: 1,
      closest: (sel) => {
        if (sel === "[data-clipped]") return preview;
        return null;
      },
    };
    const row = {
      nodeType: 1,
      getAttribute: (name) => (name === "data-message-id" ? messageId : null),
      hasAttribute: () => false,
      matches: () => false,
      querySelector: (sel) => (sel === '[data-clipped] > span > button[aria-expanded="false"]' && !state.expanded && !nestedButton ? button : null),
      button,
      preview,
      previewBody,
      state,
      nestedButton,
    };
    rows.push(row);
    return row;
  }

  class FakeMutationObserver {
    constructor(cb) {
      this.cb = cb;
      this.disconnected = false;
      observers.push(this);
    }
    observe() {}
    disconnect() { this.disconnected = true; }
    trigger(records) { if (!this.disconnected) this.cb(records); }
  }

  const doc = {
    body: { nodeType: 1 },
    querySelectorAll: (sel) => {
      if (sel !== '[data-clipped] > span > button[aria-expanded="false"]') return [];
      return rows
        .filter((row) => !row.nestedButton && !row.state.expanded)
        .map((row) => row.button);
    },
    addEventListener: (type, fn, capture) => {
      if (type === "click" && capture === true) listeners.push(fn);
    },
    removeEventListener: (type, fn, capture) => {
      if (type !== "click" || capture !== true) return;
      const idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    },
  };

  return {
    doc,
    scroller,
    listeners,
    observers,
    frames,
    FakeMutationObserver,
    makeDetailsRow,
    flushFrames: () => {
      while (frames.length) {
        const next = frames.shift();
        next.cb();
      }
    },
    requestFrame: (cb) => {
      const id = Symbol("frame");
      frames.push({ id, cb });
      return id;
    },
    cancelFrame: (id) => {
      const idx = frames.findIndex((f) => f.id === id);
      if (idx >= 0) frames.splice(idx, 1);
    },
  };
}

test("autoExpandDetails defaults on, expands Show more messages, preserves Show less, and keeps bottom scroll", () => {
  assert.equal(DEFAULT_PREFS.autoExpandDetails, true);
  assert.equal(normalizePrefs({}).autoExpandDetails, true);
  assert.equal(normalizePrefs({ autoExpandDetails: false }).autoExpandDetails, false);

  const env = makeDetailsEnv({ scrollTop: 500, scrollHeight: 900, clientHeight: 400 });
  const msg1 = env.makeDetailsRow("msg-1", { expanded: false });
  const msg2 = env.makeDetailsRow("msg-2", { expanded: true }); // e.g., latestOwn already open
  const ignored = env.makeDetailsRow("msg-3", { expanded: false, label: "Show full message" });
  const nested = env.makeDetailsRow("msg-4", { expanded: false, nestedButton: true });

  const stop = observeAutoExpandDetails(env.doc, {
    MutationObserver: env.FakeMutationObserver,
    schedule: (fn) => fn(),
    requestFrame: env.requestFrame,
    cancelFrame: env.cancelFrame,
  });

  // Initial scan expands collapsed Show more messages and leaves already-open / unrelated buttons alone.
  assert.equal(msg1.state.expanded, true);
  assert.equal(msg1.state.clicks, 1);
  assert.equal(msg2.state.expanded, true);
  assert.equal(msg2.state.clicks, 0);
  assert.equal(ignored.state.expanded, false);
  assert.equal(nested.state.expanded, false);

  // Because scroller was near bottom (900 - 400 - 500 = 0 < 80), flushing the frame keeps it pinned to bottom.
  env.flushFrames();
  assert.equal(env.scroller.scrollTop, env.scroller.scrollHeight - env.scroller.clientHeight);

  // User manually clicks Show less on an auto-expanded message; observer must NOT re-expand it.
  msg1.button.click();
  assert.equal(msg1.state.expanded, false);
  env.observers[0].trigger([{ type: "attributes", attributeName: "aria-expanded", target: msg1.button }]);
  assert.equal(msg1.state.expanded, false);

  // User manually clicks Show less on a message that started open (latestOwn); observer respects it too.
  msg2.button.click();
  assert.equal(msg2.state.expanded, false);
  env.observers[0].trigger([{ type: "attributes", attributeName: "aria-expanded", target: msg2.button }]);
  assert.equal(msg2.state.expanded, false);

  // Newly mounted collapsed message expands automatically via MutationObserver.
  const msg5 = env.makeDetailsRow("msg-5", { expanded: false });
  env.observers[0].trigger([{ type: "childList", target: env.doc.body, addedNodes: [msg5] }]);
  assert.equal(msg5.state.expanded, true);
  assert.equal(msg5.state.clicks, 1);
  // Previously user-collapsed messages stay collapsed when a new message arrives.
  assert.equal(msg1.state.expanded, false);
  assert.equal(msg2.state.expanded, false);

  // When scrolled up reading history, auto-expanding does NOT yank the reader to the bottom.
  env.scroller.scrollTop = 100;
  const msg6 = env.makeDetailsRow("msg-6", { expanded: false });
  env.observers[0].trigger([{ type: "attributes", attributeName: "data-clipped", target: msg6.preview }]);
  assert.equal(msg6.state.expanded, true);
  env.flushFrames();
  assert.equal(env.scroller.scrollTop, 100);

  // Teardown disconnects observer and removes listener.
  stop();
  assert.equal(env.observers[0].disconnected, true);
  assert.equal(env.listeners.length, 0);
});
