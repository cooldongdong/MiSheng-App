import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// build 時 demo 遊戲不在，就讓 build 失敗，不要產出一個空的 /demo。
//
// **為什麼需要它。** demo 遊戲是 submodule（授權邊界，見 CLAUDE.md）。submodule
// 沒拉到時——clone 沒帶 --recurse-submodules、或指標指向一顆沒推上 GitHub 的
// commit——gameLoader 的 import.meta.glob 安靜地變成空物件，build 照樣成功，
// 線上 /demo 打得開卻沒有遊戲。Vercel 那邊只會印一行
// 「Failed to fetch one or more git submodules」的 warning，部署仍然是綠的。
// 2026-12 就是這樣壞了不知道多久才被發現。
//
// 讓它在 build 這一步就失敗，部署會停在上一個好的版本，而且在部署清單上是紅的。
//
// 只在 build 啟用（apply: 'build'）：dev 時沒有 demo 的人仍然可以開 /create。
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const findDemoCsvs = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => /^demo - .+\.csv$/.test(f)) : [];

export const requireDemoGame = (dir = resolve(root, 'src/gameFile/demo')) => ({
  name: 'misheng-require-demo-game',
  apply: 'build',
  buildStart() {
    if (findDemoCsvs(dir).length > 0) return;
    this.error(
      `demo 遊戲不在 ${dir}，/demo 會是空的。\n` +
        '本機：git submodule update --init\n' +
        '部署：確認 build log 有沒有「Failed to fetch one or more git submodules」，' +
        '以及 app 指向的 demo commit 有沒有推上 GitHub。',
    );
  },
});
