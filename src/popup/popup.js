// <html lang> を同期で合わせる。Kagayoi フッター（module script）が最寄りの lang を読む前に確定させる。
Localizer.applyDocumentLang();

(function initializePopup() {
  const CLEAR_DONE_DISPLAY_MS = 1600;

  const clearButton = document.getElementById("clear-btn");
  const clearLabel = clearButton.querySelector("[data-role='label']");
  const autorefresh = document.getElementById("autorefresh");
  const clearOnStartup = document.getElementById("clearonstartup");
  const clearOnStartupWarning = document.getElementById("clearonstartup-warning");
  const removeInputs = Array.from(document.querySelectorAll("#remove-list input[type='checkbox']"));
  const timePeriodInputs = Array.from(document.querySelectorAll("#time-period input[type='radio']"));
  const selectionTags = document.getElementById("selection-tags");
  const periodChip = document.getElementById("period-chip");
  const settingsError = document.getElementById("settings-error");
  const selectAllButton = document.getElementById("select-all-btn");
  const selectNoneButton = document.getElementById("select-none-btn");
  const settingsInputs = [
    autorefresh, clearOnStartup, selectAllButton, selectNoneButton, ...removeInputs, ...timePeriodInputs
  ];
  const popupShell = document.querySelector(".popup-shell");
  const cautionNote = document.getElementById("caution-note");
  const resultNote = document.getElementById("result-note");
  const failurePanel = document.getElementById("failure-panel");
  const failureText = document.getElementById("failure-text");
  const contactButton = document.getElementById("contact-btn");
  const loadError = document.getElementById("load-error");
  const reloadButton = document.getElementById("reload-btn");
  const cancelButton = document.getElementById("cancel-btn");
  const clearStatus = document.getElementById("clear-status");
  const barSummary = document.getElementById("bar-summary");
  const historyKept = document.getElementById("history-kept");
  const periodIgnoredNote = document.getElementById("period-ignored-note");
  const skippedNote = document.getElementById("skipped-note");
  // 詳しい注記は固定バーの下に置き、バーには1行の入口だけを出す。
  const periodWarningButton = document.getElementById("period-warning-btn");
  periodWarningButton.addEventListener("click", () => window.scrollTo(0, 0));
  const startupRange = document.getElementById("startup-range");
  const chooseDataButton = document.getElementById("choose-data-btn");

  const firefox = CleanStartSettings.isFirefox();
  // Firefox の browsingData が扱えないデータ型は、選択肢ごと隠して選べないようにする。
  const unsupportedTypes = new Set(firefox ? CleanStartSettings.FIREFOX_UNSUPPORTED_DATA_TYPES : []);
  removeInputs.forEach((input) => {
    if (unsupportedTypes.has(input.value)) {
      const row = input.closest("li");
      if (row) row.hidden = true;
      input.disabled = true;
    }
  });

  // 非表示の要素も aria-describedby では読まれるため、Firefox のときだけ結び付ける。
  if (firefox) {
    [
      ...CleanStartSettings.FIREFOX_PERIOD_IGNORED_DATA_TYPES,
      ...CleanStartSettings.FIREFOX_ALL_TIME_ONLY_DATA_TYPES
    ].forEach((dataType) => {
      const noteId = `firefox-${dataType}-note`;
      document.getElementById(noteId).hidden = false;
      document.getElementById(dataType).setAttribute("aria-describedby", `${dataType}-impact ${noteId}`);
    });
  }

  let currentSettings = null;
  let settingsReady = false;
  let settingsSavePending = false;

  // 現在の期間で実際に削除される項目。要約・件数・空判定はこれに揃える。
  function selectedTypes() {
    return currentSettings
      ? CleanStartSettings.getRemovableDataTypes(
        currentSettings.dataToRemove, currentSettings.timePeriod, firefox
      )
      : [];
  }

  // 指定した期間を Firefox が無視して、全期間を削除する項目。
  function periodIgnoredTypes(types, timePeriod) {
    return firefox && timePeriod !== "everything"
      ? types.filter((type) => CleanStartSettings.FIREFOX_PERIOD_IGNORED_DATA_TYPES.includes(type))
      : [];
  }

  // 無効化するとフォーカスが body へ落ちるため、元の操作位置を覚えて有効化後に戻す。
  let focusToRestore = null;

  function updateControlAvailability() {
    const locked = !settingsReady || settingsSavePending || clearButton.dataset.state === "busy";
    const empty = settingsReady && selectedTypes().length === 0;
    const active = document.activeElement;
    if (locked && (active === clearButton || settingsInputs.includes(active))) {
      focusToRestore = active;
    }
    clearButton.disabled = locked || empty;
    clearButton.dataset.empty = String(empty);
    chooseDataButton.hidden = !empty;
    settingsInputs.forEach((input) => {
      input.disabled = locked || unsupportedTypes.has(input.value);
    });
    if (!locked && focusToRestore) {
      const current = document.activeElement;
      if ((current === document.body || current === focusToRestore) && !focusToRestore.disabled) {
        focusToRestore.focus();
      }
      focusToRestore = null;
    }
  }

  // 文言は共通モジュール Localizer 経由で引く（選択言語 → ブラウザ言語 → 英語 fallback）。
  function getLabel(messageKey, fallback) {
    return Localizer.t(messageKey, undefined, fallback);
  }

  // Localizer.ready の後（init）で getLabel から作る。選択言語の辞書が入る前に固定しないため。
  let labels = {};
  function buildLabels() {
    labels = {
      idle: getLabel("popup_clear", "Clear"),
      busy: getLabel("popup_clearing", "Clearing..."),
      confirming: getLabel("popup_confirm", "Click again to confirm"),
      done: getLabel("popup_clean", "Done"),
      error: getLabel("popup_clear_failed", "Failed - confirm again"),
      timeout: getLabel("popup_timeout", "Taking longer than expected")
    };
  }

  function periodLabel(timePeriod = currentSettings.timePeriod) {
    const timeKey = CleanStartSettings.TIME_PERIOD_MESSAGE_KEYS[timePeriod];
    return getLabel(timeKey, timePeriod);
  }

  function dataTypeLabel(dataType) {
    return getLabel(CleanStartSettings.DATA_TYPE_MESSAGE_KEYS[dataType], dataType);
  }

  // <html lang> はブラウザー言語のことがあるため、実際に引けている文言の言語で区切る（未対応言語は英語）。
  function formatList(names) {
    return new Intl.ListFormat(getLabel("popup_list_locale", "en")).format(names);
  }

  function itemsMessage(messageKey, types) {
    return Localizer.t(messageKey, [formatList(types.map(dataTypeLabel))], "");
  }

  function createSelectionChip(text, variant) {
    const tag = document.createElement("span");
    tag.className = "selection-chip";

    if (variant) {
      tag.classList.add(`selection-chip-${variant}`);
    }

    tag.textContent = text;
    return tag;
  }

  function updateSelectionSummary() {
    if (!currentSettings) {
      return;
    }

    periodChip.textContent = periodLabel();

    selectionTags.textContent = "";

    const types = selectedTypes();

    if (types.length === 0) {
      selectionTags.appendChild(
        createSelectionChip(getLabel("popup_nothing_selected", "Nothing selected"), "empty")
      );
      barSummary.textContent = getLabel("popup_nothing_selected", "Nothing selected");
    } else {
      types.forEach((dataType) => {
        // 既定でも選ばれる IndexedDB は作業途中のデータを失いうるため、印を付ける。
        const caution = dataType === "indexedDB";
        const name = dataTypeLabel(dataType);
        selectionTags.appendChild(
          createSelectionChip(caution ? `⚠ ${name}` : name, caution ? "caution" : undefined)
        );
      });
      barSummary.textContent = `${periodChip.textContent} · ${getLabel("popup_selected_data", "Data to remove")}: ${types.length}`;
    }

    cautionNote.hidden = !types.includes("indexedDB");
    historyKept.hidden = types.length === 0 || types.includes("history");

    const ignored = periodIgnoredTypes(types, currentSettings.timePeriod);
    periodIgnoredNote.hidden = ignored.length === 0;
    periodIgnoredNote.textContent = ignored.length > 0
      ? itemsMessage("popup_firefox_period_ignored", ignored)
      : "";

    const skipped = currentSettings.dataToRemove.filter(
      (type) => !unsupportedTypes.has(type) && !types.includes(type)
    );
    skippedNote.hidden = skipped.length === 0;
    skippedNote.textContent = skipped.length > 0
      ? itemsMessage("popup_firefox_all_time_only_skipped", skipped)
      : "";
    periodWarningButton.hidden = ignored.length === 0 && skipped.length === 0;
  }

  function updateClearOnStartupWarning() {
    const types = selectedTypes();
    const active = clearOnStartup.checked && types.length > 0;
    clearOnStartupWarning.hidden = !active;
    if (active) {
      const items = formatList(types.map(dataTypeLabel));
      const warning = [Localizer.t("options_clearonstartup_warning", [items, periodLabel()], "")];
      // ログアウトしうる項目を選んでいるときだけ、その注意を足す。
      if (types.some((type) => ["cookies", "localStorage", "indexedDB"].includes(type))) {
        warning.push(getLabel("popup_startup_logout", "You may be signed out of websites."));
      }
      clearOnStartupWarning.textContent = warning.join(" ");
    }
    // 起動時削除も手動と同じ期間を使うため、古いデータが残ることを示す。
    // Firefox が期間を無視する項目は、全期間が消えることを項目名で示す。
    const limited = active && currentSettings.timePeriod !== "everything";
    startupRange.hidden = !limited;
    if (limited) {
      const ignored = periodIgnoredTypes(types, currentSettings.timePeriod);
      if (ignored.length === 0) {
        startupRange.textContent = Localizer.t("popup_startup_range", [periodLabel()], "");
      } else if (ignored.length === types.length) {
        startupRange.textContent = itemsMessage("popup_firefox_period_ignored", ignored);
      } else {
        startupRange.textContent = Localizer.t(
          "popup_startup_range_except",
          [periodLabel(), formatList(ignored.map(dataTypeLabel))],
          ""
        );
      }
    }

    const notes = [clearOnStartupWarning, startupRange].filter((note) => !note.hidden).map((note) => note.id);
    if (notes.length > 0) {
      clearOnStartup.setAttribute("aria-describedby", notes.join(" "));
    } else {
      clearOnStartup.removeAttribute("aria-describedby");
    }
  }

  function render(settings) {
    currentSettings = settings;
    settingsReady = true;
    autorefresh.checked = settings.autorefresh;
    clearOnStartup.checked = settings.clearonstartup;
    updateClearOnStartupWarning();

    removeInputs.forEach((input) => {
      input.checked = settings.dataToRemove.includes(input.value) && !unsupportedTypes.has(input.value);
    });

    timePeriodInputs.forEach((input) => {
      input.checked = input.value === settings.timePeriod;
    });

    updateSelectionSummary();
    updateControlAvailability();
  }

  async function saveSettings(write) {
    if (!settingsReady || settingsSavePending || clearButton.dataset.state === "busy") {
      return;
    }

    settingsSavePending = true;
    resultNote.hidden = true;
    setClearButtonStateExtended("idle");
    let failed = false;
    try {
      markSelfWrite();
      await write();
    } catch (error) {
      failed = true;
      console.warn("Clean Start settings save failed:", error?.message || error);
    }

    // 成否にかかわらず保存値を読み直し、表示と実際の削除対象を一致させる。
    try {
      await loadSettingsIntoPopup();
    } catch (error) {
      failed = true;
      console.warn("Clean Start settings reload failed:", error?.message || error);
    } finally {
      // 読込に失敗した場合は専用表示に任せる。
      settingsError.hidden = !failed || !loadError.hidden;
      settingsSavePending = false;
      updateControlAvailability();
    }
  }

  function safeAsync(handler) {
    return (event) => {
      Promise.resolve(handler(event)).catch((error) => {
        console.warn("Clean Start handler failed:", error?.message || error);
      });
    };
  }

  // SW 終了→cold-start で sendMessage が失敗する稀ケースに備え、
  // 1 度だけ短いリトライを挟む。タイムアウトも合わせて設けることで、
  // popup が "busy" 状態のまま固着する事故を避ける。
  // browsingData.remove とその後の全タブリロードはプロファイル規模次第で
  // 数十秒かかるため、タイムアウトは「固着回避の最終手段」として十分長く取る。
  // 短くすると、成功しつつある削除を失敗として表示してしまう。
  const SEND_MESSAGE_TIMEOUT_MS = 120000;

  function sendRuntimeMessageOnce(message) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        resolve({ ok: false, error: "timeout" });
      }, SEND_MESSAGE_TIMEOUT_MS);

      chrome.runtime.sendMessage(message, (response) => {
        clearTimeout(timer);
        // 時間切れの後に届いた応答でも lastError は読む（未確認エラーの警告を出さないため）。
        const lastError = chrome.runtime.lastError;
        resolve(lastError
          ? { ok: false, error: lastError.message }
          : response || { ok: true });
      });
    });
  }

  async function sendRuntimeMessage(message) {
    const first = await sendRuntimeMessageOnce(message);
    if (first?.ok) {
      return first;
    }
    // SW cold-start 中で「配送そのものが失敗した」と判るエラーだけリトライする。
    // timeout は配送に成功して SW 側で処理が継続している可能性があり、
    // 再送すると browsingData.remove と全タブリロードが二重に走るため含めない。
    const retryablePatterns = [
      "Could not establish connection",
      "message port was closed",
      "Receiving end does not exist"
    ];
    const message_str = typeof first?.error === "string" ? first.error : "";
    if (!retryablePatterns.some((p) => message_str.includes(p))) {
      return first;
    }
    await new Promise((r) => setTimeout(r, 500));
    return sendRuntimeMessageOnce(message);
  }

  // ---- 2 段階 Clear UI ----
  // idle → confirming → もう一度押せば busy → done → idle（失敗は error、応答の時間切れは timeout）
  // 確認は時間切れにせず、「やめる」・Escape・設定変更で解除する。
  // ダブルクリックが確認を素通りしないよう、直後の2回目は無視する。
  const CONFIRM_GUARD_MS = 500;
  let confirmingSince = 0;
  let doneTimerId = null;

  function announce(state) {
    if (state === "idle") {
      clearStatus.textContent = "";
      return;
    }
    const notes = [historyKept, cautionNote, periodIgnoredNote, skippedNote]
      .filter((note) => !note.hidden)
      .map((note) => note.textContent);
    let detail = [];
    if (state === "confirming") {
      detail = [barSummary.textContent, ...Array.from(selectionTags.children, (tag) => tag.textContent), ...notes];
    } else if (state === "done" && !resultNote.hidden) {
      detail = [resultNote.textContent];
    } else if (state === "error" || state === "timeout") {
      detail = [failureText.textContent];
    }
    clearStatus.textContent = [labels[state], ...detail].join(", ");
  }

  function setClearButtonStateExtended(state) {
    // 時間切れは処理が続いている可能性があるため、ポップアップを開き直すまで解除しない。
    if (clearButton.dataset.state === "timeout") {
      updateControlAvailability();
      return;
    }
    // 完了表示の戻しタイマーが、後の確認や削除を idle に戻さないようにする。
    clearTimeout(doneTimerId);
    const cancelHadFocus = document.activeElement === cancelButton;
    clearButton.dataset.state = state;
    updateControlAvailability();
    clearLabel.textContent = labels[state] || labels.idle;
    cancelButton.hidden = state !== "confirming";
    // 時間切れは処理が続いている可能性があるため、ボタンからの再試行は受け付けない。
    clearButton.setAttribute("aria-disabled", String(state === "timeout"));
    failurePanel.hidden = state !== "error" && state !== "timeout";
    failureText.textContent = state === "timeout"
      ? getLabel("popup_timeout_detail", "Clearing may still be running.")
      : getLabel("popup_failed_detail", "Some data may already be deleted.");
    if (cancelHadFocus && cancelButton.hidden && !clearButton.disabled) {
      clearButton.focus();
    }
    announce(state);
    // 結果と失敗の説明は固定バーの直下にあるため、見える位置まで戻す。
    if (state === "done" || state === "error" || state === "timeout") {
      window.scrollTo(0, 0);
    }
  }

  // Service Worker が実際に使った内容だけから作る。進行中の削除に合流すると、画面の設定とは異なりうる。
  function describeResult({ dataToRemove, timePeriod }) {
    if (!Array.isArray(dataToRemove) || !timePeriod) {
      return getLabel("popup_done_unknown", "Clearing finished.");
    }
    if (dataToRemove.length === 0) {
      return getLabel("popup_done_nothing", "No data was deleted.");
    }
    const items = formatList(dataToRemove.map(dataTypeLabel));
    const result = [Localizer.t("popup_done_result", [items, periodLabel(timePeriod)], "")];
    const ignored = periodIgnoredTypes(dataToRemove, timePeriod);
    if (ignored.length > 0) {
      result.push(itemsMessage("popup_done_period_ignored", ignored));
    }
    return result.join(" ");
  }

  async function performActualClear() {
    setClearButtonStateExtended("busy");

    try {
      const result = await sendRuntimeMessage({ type: "clear-active-tab" });

      if (!result?.ok) {
        // idle へ戻すと成功と区別が付かない。error 状態を残してユーザーに失敗を伝える。
        // SW 側の showErrorBadge は popup を開いた時点で消える契約のため、
        // popup を開いたまま失敗したケースはここでしか気付けない。
        console.warn("Clean Start clear failed:", result?.error || "Unknown error");
        setClearButtonStateExtended(result?.error === "timeout" ? "timeout" : "error");
        return;
      }

      // ボタンは待機へ戻すが、結果は次の設定変更か確認まで残す。
      resultNote.textContent = describeResult(result);
      resultNote.hidden = false;
      setClearButtonStateExtended("done");
      doneTimerId = window.setTimeout(() => setClearButtonStateExtended("idle"), CLEAR_DONE_DISPLAY_MS);
    } catch (error) {
      console.warn("Clean Start clear failed:", error?.message || error);
      setClearButtonStateExtended("error");
    }
  }

  async function handleClearClick(event) {
    if (!settingsReady || settingsSavePending) {
      return;
    }
    const currentState = clearButton.dataset.state;

    if (currentState === "confirming") {
      if (event.detail > 1 || performance.now() - confirmingSince < CONFIRM_GUARD_MS) {
        return;
      }
      await performActualClear();
      return;
    }

    if (["busy", "done", "timeout"].includes(currentState) || selectedTypes().length === 0) {
      return;
    }

    resultNote.hidden = true;
    confirmingSince = performance.now();
    setClearButtonStateExtended("confirming");
  }

  async function loadSettingsIntoPopup() {
    // background SW の onInstalled で ensureDefaults() 済み。popup は load() のみ。
    try {
      const settings = await CleanStartSettings.load();
      delete popupShell.dataset.loadFailed;
      loadError.hidden = true;
      render(settings);
    } catch (error) {
      settingsReady = false;
      // 空の設定欄を見せず、専用表示と再読み込みだけを出す。
      popupShell.dataset.loadFailed = "true";
      loadError.hidden = false;
      settingsError.hidden = true;
      updateControlAvailability();
      throw error;
    }
  }

  // SW がエラー時にセットした ! バッジを popup を開いたタイミングで消す。
  // ユーザーが popup を開いた = 「異常に気付いた」と見なせるので、
  // 見たという acknowledge と同義として扱う。
  function clearActionBadge() {
    try {
      chrome.action.setBadgeText({ text: "" }, () => {
        void chrome.runtime.lastError;
      });
    } catch (_error) {
      // chrome.action 未対応環境では無視
    }
  }

  // chrome.storage.onChanged は自分の write でも発火する。
  // ユーザー操作が連続したとき N+1 で storage read が走り UI ちらつきの原因になるため、
  // 自身の write 直後 200ms は無視する止血を入れる。
  // 外部からの変更 (SW の ensureDefaults 等) のみ反映する想定。
  const SELF_WRITE_SUPPRESS_MS = 200;
  let selfWriteSuppressUntil = 0;
  function markSelfWrite() {
    selfWriteSuppressUntil = Date.now() + SELF_WRITE_SUPPRESS_MS;
  }

  function handleStorageChange(changes, areaName) {
    if (areaName !== "local") {
      return;
    }
    if (settingsSavePending || Date.now() < selfWriteSuppressUntil) {
      return;
    }
    resultNote.hidden = true;
    // 確認中に対象が変わったら、確認をやり直させる。
    if (clearButton.dataset.state === "confirming") {
      setClearButtonStateExtended("idle");
    }
    loadSettingsIntoPopup().catch((error) => {
      console.warn("Clean Start storage sync failed:", error?.message || error);
    });
  }

  async function initLocalization() {
    // 保存済みの選択言語の読み込みと chrome.i18n.getMessage の差し替えを待つ。
    await Localizer.ready;
    await Localizer.ensureFresh();
    Localizer.localizeDocument();
    // 言語切替 UI。変更時は Localizer が location.reload() で全体へ反映する。
    Localizer.mountLanguageSelect(document.getElementById("uiLanguage"));
    buildLabels();
  }

  // 同期の初回描画。ネイティブの getMessage（ブラウザ言語）で仮表示し、init 後に選択言語へ更新する。
  buildLabels();
  setClearButtonStateExtended("idle");
  // SW がセットしたエラーバッジ (!) を popup 起動時に消す。
  // background.js:showErrorBadge との対称契約。
  clearActionBadge();
  chrome.storage.onChanged.addListener(handleStorageChange);

  clearButton.addEventListener("click", safeAsync(handleClearClick));
  // Enter の押しっぱなしで確認と実行が続けて走らないようにする。
  clearButton.addEventListener("keydown", (event) => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
    }
  });
  cancelButton.addEventListener("click", () => setClearButtonStateExtended("idle"));
  document.addEventListener("keydown", (event) => {
    // 問い合わせダイアログ内の Escape は、ダイアログを閉じる操作に任せる。
    const inDialog = event.composedPath().some((node) => node.tagName === "DIALOG");
    if (event.key === "Escape" && !inDialog && clearButton.dataset.state === "confirming") {
      event.preventDefault();
      setClearButtonStateExtended("idle");
    }
  });
  // 固定バーの高さは状態と言語で変わる。フォーカスした項目が裏に隠れないよう余白を合わせる。
  const actionBar = document.querySelector(".action-bar");
  new ResizeObserver(() => {
    document.documentElement.style.scrollPaddingTop = `${actionBar.offsetHeight + 12}px`;
  }).observe(actionBar);
  chooseDataButton.addEventListener("click", () => {
    const first = removeInputs.find((input) => !input.disabled);
    document.getElementById("remove-list").closest("section").scrollIntoView({ block: "start" });
    first?.focus({ preventScroll: true });
  });
  selectAllButton.addEventListener("click", safeAsync(async () => {
    const value = removeInputs.map((input) => input.value).filter((type) => !unsupportedTypes.has(type));
    await saveSettings(() => CleanStartSettings.setDataToRemove(value));
  }));
  selectNoneButton.addEventListener("click", safeAsync(async () => {
    await saveSettings(() => CleanStartSettings.setDataToRemove([]));
  }));
  reloadButton.addEventListener("click", () => location.reload());
  contactButton.addEventListener("click", () => {
    // 共通フッターの問い合わせダイアログを開く。定義が遅れた場合は、フッターのボタンの代替処理に任せる。
    const footer = document.querySelector("kagayoi-support-footer");
    if (typeof footer?.popup?.open === "function") {
      footer.popup.open(contactButton);
    } else {
      footer?.shadowRoot?.querySelector(".contact")?.click();
    }
  });
  autorefresh.addEventListener("change", safeAsync(async (event) => {
    const value = event.target.checked;
    await saveSettings(() => CleanStartSettings.setFlag("autorefresh", value));
  }));
  clearOnStartup.addEventListener("change", safeAsync(async (event) => {
    const value = event.target.checked;
    await saveSettings(() => CleanStartSettings.setFlag("clearonstartup", value));
  }));
  removeInputs.forEach((input) => {
    input.addEventListener("change", safeAsync(async () => {
      const value = removeInputs
        .filter((item) => item.checked)
        .map((item) => item.value);

      await saveSettings(() => CleanStartSettings.setDataToRemove(value));
    }));
  });
  timePeriodInputs.forEach((input) => {
    input.addEventListener("change", safeAsync(async (event) => {
      const value = event.target.value;
      await saveSettings(() => CleanStartSettings.setTimePeriod(value));
    }));
  });

  // お問い合わせ / 評価ボタンとストア URL の解決は <kagayoi-support-footer> が自前で行う。
  // 文言の初期化が済んでから設定を描画し、ボタン文言・チップを選択言語で出す。
  initLocalization()
    .catch((error) => {
      console.warn("Clean Start localization init failed:", error?.message || error);
      buildLabels();
    })
    .then(() => {
      setClearButtonStateExtended("idle");
      return loadSettingsIntoPopup();
    })
    .catch((error) => {
      console.warn("Clean Start popup init failed:", error?.message || error);
    });
})();
