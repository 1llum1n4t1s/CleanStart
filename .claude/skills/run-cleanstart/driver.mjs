// 拡張機能を headless の Chrome for Testing へ実際に読み込み、代表操作を通して撮影する。
// 使い方（リポジトリ直下）: bun --no-env-file .claude/skills/run-cleanstart/driver.mjs [出力先フォルダー]
// 外部通信は遮断し、127.0.0.1 の固定ページと fixture だけを使う。
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

// ---- 設定 ----
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const NAME = "cleanstart";
const EXT_DIR = REPO;

// ---- 代表操作: ポップアップで全項目・全期間を選んで削除する（削除は専用プロファイルの中だけ） ----
async function operate({ newPage, shot, openPopup }) {
  const server = Bun.serve({
    hostname: "127.0.0.1", port: 0,
    fetch: () => new Response('<!doctype html><meta charset="utf-8"><title>fixture</title><h1>Clean Start fixture</h1>',
      { headers: { "content-type": "text/html; charset=utf-8" } }),
  });
  try {
    const site = await newPage();
    await site.goto(`http://127.0.0.1:${server.port}/`);
    const read = () => site.evaluate(async () => ({
      cookie: document.cookie, localStorage: localStorage.getItem("k"), cacheStorage: await caches.keys(),
    }));
    await site.evaluate(async () => {
      document.cookie = "k=v; max-age=3600";
      localStorage.setItem("k", "v");
      await caches.open("stale");
    });
    const before = await read();
    console.log(`削除前: ${JSON.stringify(before)}`);
    if (!before.cookie || !before.localStorage || !before.cacheStorage.length) throw new Error("前提が作れていません");

    const popup = await openPopup(site);
    await popup.waitForSelector("#select-all-btn:not([disabled])");
    await popup.click("#select-all-btn");
    await popup.waitForSelector("#everything:not([disabled])");
    await popup.click('label[for="everything"]');
    await popup.waitForFunction(() => document.querySelector("#everything").checked && !document.querySelector("#clear-btn").disabled);
    await popup.click("#clear-btn"); // 1 回目は確認表示
    await popup.waitForFunction(() => document.querySelector("#clear-btn").dataset.state === "confirming");
    await new Promise((r) => setTimeout(r, 800)); // 連打防止の待ち時間より後に押す
    await popup.click("#clear-btn");
    await popup.waitForFunction(() => !document.querySelector("#result-note").hidden, { timeout: 30000 });
    console.log(`結果表示: ${await popup.$eval("#result-note", (e) => e.textContent.trim())}`);
    await shot(popup, "cleanstart");

    const after = await read();
    console.log(`削除後: ${JSON.stringify(after)}`);
    if (after.cookie || after.localStorage || after.cacheStorage.length) throw new Error("データが残っています");
  } finally {
    server.stop(true);
  }
}

// ---- ここから下は共通 ----
const outDir = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), `run-${NAME}`));
fs.mkdirSync(outDir, { recursive: true });
const requireRepo = createRequire(path.join(REPO, "package.json"));
const requirePuppeteer = process.env.PUPPETEER_FROM
  ? createRequire(path.join(path.resolve(process.env.PUPPETEER_FROM), "package.json"))
  : requireRepo;
const mod = await import(pathToFileURL(requirePuppeteer.resolve("puppeteer")).href);
const puppeteer = mod.default ?? mod;

// Windows アカウントのロック防止: 起動前に Local State を書く（省かない）
const profile = fs.mkdtempSync(path.join(outDir, "profile-"));
fs.writeFileSync(path.join(profile, "Local State"), JSON.stringify({
  password_manager: { os_password_blank: false, os_password_last_changed: "9223372036854775000" },
}));
if (typeof prepareProfile === "function") prepareProfile(profile);

const errors = [];
const watch = (source, label) => {
  source.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (/ERR_NAME_NOT_RESOLVED/.test(text)) return; // 遮断した外部通信
    errors.push(`[${label}] ${text}`);
  });
  source.on("pageerror", (e) => errors.push(`[${label}] ${e.message}`));
  source.on("error", (e) => errors.push(`[${label}] ${e.message}`));
};

let browser;
try {
  browser = await puppeteer.launch({
    headless: true, pipe: true, enableExtensions: true, userDataDir: profile,
    args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "--lang=en-US"],
  });
  console.log(`起動: ${await browser.version()} PID ${browser.process()?.pid}`);
  const installed = await browser.installExtension(EXT_DIR);
  const id = installed.id ?? installed;
  const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, "manifest.json"), "utf8"));
  console.log(`読み込み: 拡張 ID ${id} v${manifest.version}`);

  let worker;
  if (manifest.background?.service_worker) {
    const target = await browser.waitForTarget(
      (t) => t.type() === "service_worker" && t.url().startsWith(`chrome-extension://${id}/`), { timeout: 10000 });
    worker = await target.worker();
    watch(worker, "service_worker");
    console.log(`service worker: ${target.url()}`);
  }

  const newPage = async (label = "page") => {
    const page = await browser.newPage();
    watch(page, label);
    await page.setViewport({ width: 900, height: 700 });
    return page;
  };
  const shot = async (page, label) => {
    const file = path.join(outDir, `${label}.png`);
    await page.screenshot({ path: file });
    console.log(`撮影: ${file}`);
  };
  // ツールバーのアイコンを押す（activeTab が付き、ポップアップは実物が開く）
  const clickAction = async (page) => {
    await page.bringToFront();
    const session = await browser.target().createCDPSession();
    const pageSession = await page.createCDPSession();
    const { targetInfo } = await pageSession.send("Target.getTargetInfo");
    const { targetInfos } = await session.send("Target.getTargets", { filter: [{ type: "tab" }] });
    const tab = targetInfos.find((t) => t.url === targetInfo.url);
    if (!tab) throw new Error("タブの target が見つかりません");
    await session.send("Extensions.triggerAction", { id, targetId: tab.targetId });
    await session.detach();
    await pageSession.detach();
  };
  const openPopup = async (page) => {
    await clickAction(page);
    const target = await browser.waitForTarget(
      (t) => t.url().startsWith(`chrome-extension://${id}/`) && t.url().endsWith("popup.html"), { timeout: 10000 });
    const popup = await target.asPage();
    watch(popup, "popup");
    await popup.waitForFunction(() => document.readyState === "complete");
    return popup;
  };
  await operate({ browser, id, worker, newPage, shot, clickAction, openPopup });
} finally {
  await browser?.close(); // この driver が起動した Chrome だけが終了する
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
if (errors.length) {
  console.error(`コンソールエラー ${errors.length} 件:\n${errors.join("\n")}`);
  process.exit(1);
}
console.log("OK（コンソールエラーなし）");
