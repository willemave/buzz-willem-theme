import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  DEFAULT_PREFS,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
  ThemeStore,
  apply,
  applyThemeToDocument,
  buildThemeCss,
  components,
  inject,
  matchesCodeLanguage,
  normalizePrefs,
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

  const full = buildThemeCss(DEFAULT_PREFS);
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
  assert.match(full, /bottom:\s*var\(--sc-dock-bottom, 108px\) !important/);
  assert.match(full, /aria-label="Coding plan usage"/);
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

  const legacyData = new Map([[LEGACY_STORAGE_KEY, JSON.stringify({ inlineCodeTint: "teal" })]]);
  const legacyStorage = { getItem: (k) => legacyData.get(k) ?? null, setItem: (k, v) => legacyData.set(k, v) };
  assert.equal(new ThemeStore(legacyStorage).snapshot().inlineCodeTint, "teal");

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
