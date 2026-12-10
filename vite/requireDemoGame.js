import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// build 時 demo 遊戲不在：部署時讓 build 失敗，本機只警告。
//
// **為什麼需要它。** demo 遊戲是 submodule（授權邊界，見 CLAUDE.md）。submodule
// 沒拉到時——clone 沒帶 --recurse-submodules、或指標指向一顆沒推上 GitHub 的
// commit——gameLoader 的 import.meta.glob 安靜地變成空物件，build 照樣成功，
// 線上 /demo 打得開卻沒有遊戲。Vercel 那邊只會印一行
// 「Failed to fetch one or more git submodules」的 warning，部署仍然是綠的。
// 2026-12 就是這樣壞了不知道多久才被發現。
//
// **為什麼本機只警告。** 「正式站不能空」是部署的要求，不是每個開發者的要求——
// 只想改 /create 的人不需要 demo 遊戲，不該因為少了它就 build 不過。
// 分流靠 CI 這個環境變數：部署平台 build 時慣例都會設（GitHub Actions、
// Cloudflare Pages、Vercel），本機通常沒有。換平台時要確認新平台也有設，
// 否則這道檢查會安靜地退化成只警告。
//
// 只在 build 啟用（apply: 'build'）；dev 完全不檢查。
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const findDemoCsvs = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => /^demo - .+\.csv$/.test(f)) : [];

const isCI = (env) => Boolean(env.CI) && !['0', 'false'].includes(String(env.CI).toLowerCase());

export const requireDemoGame = (dir = resolve(root, 'src/gameFile/demo'), env = process.env) => ({
  name: 'misheng-require-demo-game',
  apply: 'build',
  buildStart() {
    if (findDemoCsvs(dir).length > 0) return;
    const message =
      `demo 遊戲不在 ${dir}，/demo 會是空的。\n` +
      '本機要補：git submodule update --init\n' +
      '部署時：看 build log 有沒有「Failed to fetch one or more git submodules」，' +
      '以及 app 指向的 demo commit 有沒有推上 GitHub。';
    if (isCI(env)) this.error(message);
    else this.warn(`${message}\n（本機只警告；部署環境 CI 有設時這裡會讓 build 失敗）`);
  },
});
