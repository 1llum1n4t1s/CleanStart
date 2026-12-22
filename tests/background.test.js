"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const readSource = (...segments) =>
  fs.readFileSync(path.join(__dirname, "..", "src", ...segments), "utf8");
const BACKGROUND_SOURCE = readSource("background", "background.js");
const FIREFOX_ID = "{0cf0de6c-d459-4b75-a129-377868fb26db}";
const FIREFOX_ORIGIN = "moz-extension://11111111-2222-3333-4444-555555555555";
const FIREFOX_SENDER = { id: FIREFOX_ID, url: `${FIREFOX_ORIGIN}/popup.html` };

// chrome モックを組んで background.js を読み込む。
// globals に CleanStartSettings があれば差し替え、無ければ共有 JS を実物のまま読む。
// holdRemove なら browsingData.remove の完了を removeCallbacks で呼び出し側が進める。
function loadBackground({ id = FIREFOX_ID, getURL, stored, holdRemove = false, globals = {} } = {}) {
  const listeners = {};
  const removeCalls = [];
  const removeCallbacks = [];
  const queryCalls = [];
  const chrome = {
    runtime: {
      id,
      lastError: null,
      getURL,
      onInstalled: { addListener: (listener) => { listeners.installed = listener; } },
      onStartup: { addListener: (listener) => { listeners.startup = listener; } },
      onMessage: { addListener: (listener) => { listeners.message = listener; } }
    },
    storage: {
      local: {
        get: (_keys, callback) => callback({ ...stored }),
        set: (_payload, callback) => callback()
      }
    },
    browsingData: {
      remove(options, removeObject, callback) {
        removeCalls.push({ options, removeObject });
        if (holdRemove) removeCallbacks.push(callback);
        else callback();
      }
    },
    tabs: {
      query(queryInfo, callback) {
        queryCalls.push(queryInfo);
        callback([]);
      },
      reload: (_id, callback) => callback()
    },
    action: { setBadgeBackgroundColor: (_d, cb) => cb(), setBadgeText: (_d, cb) => cb() }
  };
  const context = {
    chrome,
    console,
    setTimeout: (callback) => { queueMicrotask(callback); return 0; },
    ...globals
  };
  vm.createContext(context);
  if (!globals.CleanStartSettings) {
    for (const file of ["settings.js", "security.js"]) {
      vm.runInContext(readSource("shared", file), context, { filename: file });
    }
  }
  vm.runInContext(BACKGROUND_SOURCE, context, { filename: "background.js" });

  return { context, listeners, removeCalls, removeCallbacks, queryCalls };
}

function loadFirefoxBackground(stored) {
  return loadBackground({ getURL: (suffix) => `${FIREFOX_ORIGIN}/${suffix}`, stored });
}

async function waitUntil(predicate) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (predicate()) return;
    await new Promise((resolve) => setImmediate(resolve));
  }
  assert.fail("非同期処理が期待した状態へ到達しなかった");
}

test("起動時クリアへ手動クリアが重なっても削除と再読み込みを共有する", async () => {
  const settings = {
    autorefresh: true,
    clearonstartup: true,
    dataToRemove: ["cache"],
    timePeriod: "last_hour"
  };
  const id = "abcdefghijklmnopabcdefghijklmnop";
  const { context, listeners, removeCalls, removeCallbacks, queryCalls } = loadBackground({
    id,
    holdRemove: true,
    globals: {
      importScripts() {},
      CleanStartSettings: {
        STARTUP_RELOAD_DATA_TYPES: new Set(["cache"]),
        ensureDefaults: async () => settings,
        load: async () => settings,
        getRemovableDataTypes: (dataToRemove) => [...dataToRemove],
        isFirefox: () => false,
        toRemoveObject: () => ({ cache: true }),
        getSince: () => 123
      },
      CleanStartSecurity: {
        isAuthorizedSender: () => true
      }
    }
  });

  const startupPromise = listeners.startup();
  await waitUntil(() => removeCalls.length === 1);

  const responsePromise = new Promise((resolve) => {
    const keepsChannelOpen = listeners.message(
      { type: "clear-active-tab" },
      { id },
      resolve
    );
    assert.equal(keepsChannelOpen, true);
  });

  assert.equal(removeCalls.length, 1, "合流した手動要求は削除を追加しない");
  // 合流後に保存値が変わっても、戻り値は先に始まった削除の内容を返す。
  context.CleanStartSettings = {
    ...context.CleanStartSettings,
    load: async () => ({ ...settings, dataToRemove: ["cookies"], timePeriod: "everything" })
  };
  removeCallbacks[0]();

  const [response] = await Promise.all([responsePromise, startupPromise]);

  assert.equal(response.ok, true);
  assert.equal(JSON.stringify(response.dataToRemove), JSON.stringify(["cache"]));
  assert.equal(response.timePeriod, "last_hour");
  assert.equal(removeCalls.length, 1, "browsingData.remove は1回だけ実行する");
  assert.equal(queryCalls.length, 2, "起動時の2段階 discovery を1系統だけ実行する");
});

test("Firefox では importScripts なしで読み込み、browsingData が扱えないデータ型を送らない", async () => {
  const { listeners, removeCalls } = loadFirefoxBackground({
    autorefresh: false,
    clearonstartup: false,
    dataToRemove: JSON.stringify(["cache", "cacheStorage", "fileSystems", "indexedDB"]),
    timePeriod: "last_hour"
  });

  const response = await new Promise((resolve) => {
    listeners.message({ type: "clear-active-tab" }, FIREFOX_SENDER, resolve);
  });

  assert.equal(response.ok, true);
  assert.equal(removeCalls.length, 1);
  // 別 realm のオブジェクトなので、プロトタイプ差を避けて JSON で比較する。
  assert.equal(JSON.stringify(removeCalls[0].removeObject), JSON.stringify({ cache: true, indexedDB: true }));
  assert.equal(JSON.stringify(response.dataToRemove), JSON.stringify(["cache", "indexedDB"]));
});

// Firefox は since 付きの localStorage 削除で remove 全体が失敗するため、手動と起動時の両方で確かめる。
for (const trigger of ["manual", "startup"]) {
  for (const [timePeriod, expected] of [
    ["last_hour", ["cookies"]],
    ["everything", ["cookies", "localStorage"]]
  ]) {
    test(`Firefox の ${trigger} 削除は期間 ${timePeriod} で ${expected.join("・")} だけを送る`, async () => {
      const { listeners, removeCalls } = loadFirefoxBackground({
        autorefresh: false,
        clearonstartup: true,
        dataToRemove: JSON.stringify(["cookies", "localStorage"]),
        timePeriod
      });

      if (trigger === "startup") {
        await listeners.startup();
      } else {
        const response = await new Promise((resolve) => {
          listeners.message({ type: "clear-active-tab" }, FIREFOX_SENDER, resolve);
        });
        assert.equal(JSON.stringify(response.dataToRemove), JSON.stringify(expected));
        assert.equal(response.timePeriod, timePeriod);
      }

      assert.equal(removeCalls.length, 1);
      assert.equal(JSON.stringify(Object.keys(removeCalls[0].removeObject)), JSON.stringify(expected));
      // 全期間は 0、last_hour は直近 1 時間の起点を渡す。
      const { since } = removeCalls[0].options;
      assert.ok(timePeriod === "everything" ? since === 0 : Math.abs(Date.now() - 3600000 - since) < 60000, `since=${since}`);
    });
  }
}
