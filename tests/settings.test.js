"use strict";

const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { createChromeMock, loadFreshSettings } = require("./chrome-mock.js");

const DEFAULT_TYPES = ["cache", "cacheStorage", "fileSystems", "indexedDB"];
const DEFAULT_RAW = {
  autorefresh: false,
  clearonstartup: false,
  dataToRemove: JSON.stringify(DEFAULT_TYPES),
  timePeriod: "last_hour"
};

let mock;
let CleanStartSettings;

beforeEach(() => {
  mock = createChromeMock();
  CleanStartSettings = loadFreshSettings(mock.chrome);
});

// ----------------------------------------------------------------------------
// 期間と保存値
// ----------------------------------------------------------------------------

test("getSince は 5 期間それぞれの起点を返す", (t) => {
  const now = 1_800_000_000_000;
  const hour = 60 * 60 * 1000;
  t.mock.method(Date, "now", () => now);

  for (const [timePeriod, expected] of [
    ["last_hour", now - hour],
    ["last_day", now - 24 * hour],
    ["last_week", now - 7 * 24 * hour],
    ["last_month", now - 28 * 24 * hour],
    ["everything", 0]
  ]) {
    assert.equal(CleanStartSettings.getSince(timePeriod), expected, timePeriod);
  }
});

test("4 種の setter は保存形式で書き、load で読み戻せる", async () => {
  await CleanStartSettings.setFlag("autorefresh", true);
  await CleanStartSettings.setFlag("clearonstartup", true);
  await CleanStartSettings.setDataToRemove(["history", "cache"]);
  await CleanStartSettings.setTimePeriod("everything");

  assert.deepEqual(mock.storage, {
    autorefresh: true,
    clearonstartup: true,
    dataToRemove: JSON.stringify(["cache", "history"]),
    timePeriod: "everything"
  });
  assert.deepEqual(await CleanStartSettings.load(), {
    autorefresh: true,
    clearonstartup: true,
    dataToRemove: ["cache", "history"],
    timePeriod: "everything"
  });
});

test("ensureDefaults は空のストレージへ既定値を書いて返す", async () => {
  const settings = await CleanStartSettings.ensureDefaults();

  assert.deepEqual(mock.storage, DEFAULT_RAW);
  assert.deepEqual(settings, { ...DEFAULT_RAW, dataToRemove: DEFAULT_TYPES });
});

test("ensureDefaults は欠けたキーだけを書く", async () => {
  mock.storage.autorefresh = true;
  mock.storage.timePeriod = "everything";

  const settings = await CleanStartSettings.ensureDefaults();

  assert.deepEqual(mock.calls.set, [{
    clearonstartup: false,
    dataToRemove: DEFAULT_RAW.dataToRemove
  }]);
  assert.equal(settings.autorefresh, true);
  assert.equal(settings.timePeriod, "everything");
});

test("load は壊れた保存値と不正な保存値を正規化する", async () => {
  for (const [stored, key, expected] of [
    [{ dataToRemove: "garbage{{" }, "dataToRemove", DEFAULT_TYPES],
    [{ timePeriod: "this-is-not-valid" }, "timePeriod", "last_hour"],
    [{ dataToRemove: '["history","passwords","__proto__"]' }, "dataToRemove", ["history"]],
    [{ dataToRemove: "[]" }, "dataToRemove", []],
    [{ dataToRemove: ["cookies", "cache"] }, "dataToRemove", ["cache", "cookies"]],
    [{ dataToRemove: "null" }, "dataToRemove", DEFAULT_TYPES],
    [{ dataToRemove: '{"cache":true}' }, "dataToRemove", DEFAULT_TYPES],
    [{ dataToRemove: '"cache"' }, "dataToRemove", DEFAULT_TYPES]
  ]) {
    mock = createChromeMock();
    CleanStartSettings = loadFreshSettings(mock.chrome);
    Object.assign(mock.storage, stored);

    const settings = await CleanStartSettings.load();

    assert.deepEqual(settings[key], expected, JSON.stringify(stored));
  }
});

test("load はストレージの読み取りエラーで reject する", async () => {
  mock.setLastError("Storage read failed");

  await assert.rejects(() => CleanStartSettings.load(), { message: "Storage read failed" });
});

test("ensureDefaults は読み取りエラーで既存設定を上書きしない", async () => {
  mock.storage.autorefresh = true;
  mock.setLastError("Storage read failed");

  await assert.rejects(() => CleanStartSettings.ensureDefaults(), { message: "Storage read failed" });
  assert.equal(mock.calls.set.length, 0);
  assert.equal(mock.storage.autorefresh, true);
});

// ----------------------------------------------------------------------------
// 公開定数
// ----------------------------------------------------------------------------

test("メッセージキー定数はデータ型・期間と同じキー集合を持つ", () => {
  for (const [keys, values] of [
    [CleanStartSettings.DATA_TYPE_MESSAGE_KEYS, CleanStartSettings.DATA_TYPES],
    [CleanStartSettings.TIME_PERIOD_MESSAGE_KEYS, CleanStartSettings.TIME_PERIODS]
  ]) {
    assert.deepEqual(Object.keys(keys).sort(), [...values].sort());
  }
});

test("起動時に再読み込みするデータ型は downloads / formData / history 以外の全部", () => {
  assert.deepEqual(
    [...CleanStartSettings.STARTUP_RELOAD_DATA_TYPES].sort(),
    CleanStartSettings.DATA_TYPES
      .filter((type) => !["downloads", "formData", "history"].includes(type))
      .sort()
  );
});

// ----------------------------------------------------------------------------
// i18n（ローカルファイル直読）
// ----------------------------------------------------------------------------

// README (Kagayoi.Support l10n) の対応 9 言語。en が正本。
const LOCALES = ["en", "ja", "zh_CN", "zh_TW", "ko", "es", "fr", "de", "pt_BR"];
const read = (relativePath) => fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");
const loadLocale = (name) => JSON.parse(read(`_locales/${name}/messages.json`));

test("9 言語のキー集合と順序が en と一致し、空の訳が無い", () => {
  assert.deepEqual(fs.readdirSync(path.join(__dirname, "..", "_locales")).sort(), [...LOCALES].sort());
  const en = Object.keys(loadLocale("en"));
  for (const locale of LOCALES) {
    const messages = loadLocale(locale);
    assert.deepEqual(Object.keys(messages), en, `${locale} のキーが en と違う`);
    for (const [key, entry] of Object.entries(messages)) {
      assert.ok(entry.message.trim(), `${locale}.${key} が空`);
    }
  }
});

test("popup.html と popup.js が参照するメッセージキーは en にある", () => {
  const html = read("popup.html");
  const script = read("src/popup/popup.js");
  const keys = [
    ...[...html.matchAll(/\sdata-i18n="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\sdata-i18n-attr="([^"]+)"/g)]
      .flatMap((m) => m[1].split(";").map((pair) => pair.split(":")[1].trim())),
    // getLabel / itemsMessage / Localizer.t へ直接渡す文字列キーと、状態別の表。
    ...[...script.matchAll(/(?:getLabel|itemsMessage|Localizer\.t)\(\s*"([^"]+)"/g)].map((m) => m[1]),
    ...Object.values(CleanStartSettings.DATA_TYPE_MESSAGE_KEYS),
    ...Object.values(CleanStartSettings.TIME_PERIOD_MESSAGE_KEYS)
  ];
  const en = loadLocale("en");

  assert.deepEqual(keys.filter((key) => !Object.hasOwn(en, key)), []);
});

test("現在設定の案内が各言語の実際の削除ボタン名を使う", () => {
  for (const locale of LOCALES) {
    const messages = loadLocale(locale);
    assert.ok(
      messages.popup_current_hint.message.includes(messages.popup_clear.message),
      `${locale} の popup_current_hint が popup_clear の表示名と一致していない`
    );
  }
  assert.match(read("popup.html"), /data-i18n="popup_current_hint">[^<]*Clear[^<]*<\/p>/);
});

test("popup.html は共通 Localizer を先頭で読む", () => {
  const scripts = [...read("popup.html").matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);

  assert.equal(scripts[0], "src/shared/ui-localizer.js");
});
