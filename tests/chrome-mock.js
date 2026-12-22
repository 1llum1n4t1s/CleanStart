"use strict";

/**
 * テスト用 chrome API モック。
 *
 * - `chrome.storage.local.{get,set}` を最小実装
 * - `chrome.runtime.lastError` を `setLastError(message)` で人為的に注入可能
 * - 非同期は `queueMicrotask` で擬似ディスパッチし、テスト側は `await` で同期可能
 */
function createChromeMock() {
  const storage = {};
  const state = { lastError: null, injectedError: null };
  const calls = { set: [] };

  // 実 Chrome は callback 中だけ lastError を見せ、戻ったら自動クリアする。
  // モックも同じ振る舞いに揃えてテスト前提を実環境に近づける。
  function dispatch(callback, value) {
    const errorSnapshot = state.injectedError;
    queueMicrotask(() => {
      state.lastError = errorSnapshot;
      try { callback(value); } finally { state.lastError = null; }
    });
  }

  const chrome = {
    storage: {
      local: {
        get(keys, cb) {
          const result = {};
          for (const key of keys) {
            if (!state.injectedError && key in storage) {
              result[key] = storage[key];
            }
          }
          dispatch(cb, result);
        },
        set(payload, cb) {
          calls.set.push({ ...payload });
          // set は失敗しても storage を変更しない。
          if (!state.injectedError) {
            Object.assign(storage, payload);
          }
          dispatch(cb);
        }
      }
    },
    runtime: {
      get lastError() {
        return state.lastError;
      }
    }
  };

  return {
    chrome,
    storage,
    calls,
    setLastError(message) {
      state.injectedError = { message };
    }
  };
}

/**
 * settings.js を「クリーンな状態」で再ロードして CleanStartSettings を返す。
 * 各テストごとに chrome を差し替えてから loadFreshSettings を呼ぶ。
 */
function loadFreshSettings(chromeStub) {
  // require キャッシュを無効化
  const settingsPath = require.resolve("../src/shared/settings.js");
  delete require.cache[settingsPath];
  // グローバルに chrome を注入
  global.chrome = chromeStub;
  return require("../src/shared/settings.js");
}

module.exports = {
  createChromeMock,
  loadFreshSettings
};
