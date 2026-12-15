# MiSheng 謎生

把 CSV（Google Sheet）轉成實境解謎遊戲網頁的產生器。React + Vite。

## 指令

```bash
npm run dev        # 開發伺服器（vite）
npm run build      # 建置
npm run preview    # 預覽建置產物
npm run lint       # eslint
npm run validate   # 驗證遊戲資料（scripts/validate.js）
```

## 入口

Vite 多入口，`vercel.json` 的 `cleanUrls` 讓網址免去 `.html`：

| 網址 | 來源 | 用途 |
|---|---|---|
| `/` | **[MiSheng-site](https://github.com/cooldongdong/MiSheng-site)**（另一個 repo） | 官網首頁 |
| `/demo` | `demo.html` | 多列宇宙 demo |
| `/create` | `create.html` | 即時轉化 |
| `/docs/` | `docs/`（VitePress） | 文件 |

**官網首頁不在這個 repo。** 2026-12 搬到 MiSheng-site（Astro，build 時就 render 成 HTML，為了 SEO；
也讓想改謎生的人不必穿過官網的程式）。misheng.app 這個網域仍掛在這個 Vercel 專案上，
`vercel.json` 把 `/`、`/_astro/*`、`/og.png`、`/sitemap-*.xml` 轉給官網專案（misheng-site.vercel.app）。
官網之後多了新頁面（例如 `/cases`），要回來這裡加一條 rewrite。

MiSheng-site 用 submodule 引用這個 repo 的 `src/shared/`（主題、品牌、深淺色開關、`validateGame`）
與 `vite/firstPaintGround.js`。**改這些檔案的 export 時，要一起看官網會不會壞。**

## 資料如何進入遊戲：兩條路徑

**build-time（`/demo`）** — 遊戲資料在建置時就打包進 bundle：

```
src/gameFile/{game}/*.csv
  ↓ gameLoader.js       Vite import.meta.glob('../gameFile/*/*.csv')，建置時掃描
  ↓ csvLoader.js        papaparse，header: true
  ↓ GameController.jsx  跑遊戲
```

新增一個遊戲 ＝ 丟資料夾進 `src/gameFile/` → rebuild。

**runtime（`/create` 即時轉化）** — 不經過建置：

```
使用者貼 Google Sheet 公開連結
  ↓ 瀏覽器 fetch
  ↓ csvLoader.js        （與 build-time 共用）
  ↓ 在記憶體裡跑遊戲     重整就消失，不寫任何後端
```

`csvLoader` 兩條路共用，`gameLoader` 只用於 build-time 那條。

## validator 是 `/create` 的前置守門員

`scripts/validate.js` 不是獨立功能——它的 schema 定義與驗證邏輯被 `/create` 直接重用。
使用者貼了有問題的 sheet 時，validator 先擋下並指出**哪張表哪一格**錯，
而不是丟一個白畫面。改動資料模型時兩邊要一起看。

## ⚠️ demo 遊戲是 submodule，不是這個 repo 的檔案

`src/gameFile/demo` 是指向獨立 repo [MiSheng-demo-game](https://github.com/cooldongdong/MiSheng-demo-game)
的 git submodule。`.gitignore` 仍排除 `src/gameFile/*`（自己的遊戲不進 repo），
只對 `demo` 開例外。

**clone 一定要帶 `--recurse-submodules`，否則 `/demo` 會是空白的**：

```bash
git clone --recurse-submodules https://github.com/rr37/MiSheng-App.git
# 已經 clone 了才想起來：
git submodule update --init
```

分兩個 repo 不是為了好玩，是**授權邊界**：App 是 AGPL-3.0，demo 遊戲的圖與
CSV 是 CC BY-NC 4.0。混進同一個 repo 會把兩套條款攪在一起。

**demo 遊戲改了之後**，要回到這個 repo 更新指標，否則線上還是舊版：

```bash
git submodule update --remote src/gameFile/demo
git commit -am "chore: bump demo game submodule"
```

> submodule 最常見的失敗不是壞掉，是**忘記做上面這步**——遊戲明明改了，
> 線上卻沒變。症狀是「沒反應」而不是報錯，所以會找很久。

**反過來也會壞：指標指向一顆沒推上 demo 遊戲 repo 的 commit。** 在本機改了 demo
遊戲、commit 了、回來更新指標，卻忘了推 demo 遊戲那邊——你的電腦上一切正常，
但任何人（包括部署平台）clone 都拉不到。**順序是先推 demo 遊戲，再更新指標。**

**build 時少了 demo 遊戲會怎樣**（`vite/requireDemoGame.js`）：

| 在哪 build | 結果 |
|---|---|
| 本機（沒有 `CI` 環境變數） | 印警告，build 照樣成功——只改 `/create` 不需要 demo |
| 部署平台（`CI` 有設） | **build 失敗**，部署停在上一個好的版本，不會上線一個空的 `/demo` |

> 2026-12 實際發生過：指標指向一顆只在本機的 commit，部署平台只印一行
> `Failed to fetch one or more git submodules` 的 warning，部署是綠的，
> 線上 `/demo` 空了不知道多久。這個檢查就是把那行 warning 變成紅燈。

## Commit 與 PR 的語言慣例

**分層的，不是二選一：**

| 位置 | 語言 | 為什麼 |
|---|---|---|
| commit 標題 | **英文**，帶 conventional prefix（`feat:` / `fix:` / `refactor:` / `chore:` / `docs:`） | 這是 AGPL-3.0 的公開 repo，而標題是**唯一會被外人掃到的那一行**——`git log --oneline`、GitHub commit 列表、blame 提示都只顯示它。標題是索引，索引要讓最多人讀得懂 |
| commit 正文 | **維護者寫中文**；外部貢獻者用自己想得最清楚的語言 | 正文裝的是「為什麼這樣選、當時排除了什麼、哪個假設被推翻」。**用第二語言寫的推理會變薄**，而那正是三個月後唯一值錢的東西。所以這一格不強制語言，強制的是**別為了遷就語言而把判斷寫淺**。真有人要深挖，翻譯一段正文的成本遠低於少寫的那些判斷 |
| PR 標題 | **中文**，一樣帶 conventional prefix | PR 是跟自己的 review 對話（#1–#4、#6 曾用英文，#7 起改中文） |
| 程式碼註解 | 同 commit 正文 | 註解記的是前提與取捨，理由一樣 |

> 這條規則在 2026-08-26 之前只存在於 git log 的統計裡（125 顆英文標題 : 1 顆中文），
> 沒有寫下來。結果是一整個 PR 的四顆 commit 標題被寫成中文才發現——
> **沒寫下來的慣例，每個新 session 都要重新違反一次才學得到。**
>
> 寫在這裡而不是 `CLAUDE.local.md`，是因為它防的失效是**跨 session** 的：
> session 可能跑在雲端、另一台機器、或別人 clone 下來的副本上。
> 放進 gitignore 的本機檔，等於只有這台電腦學得到，而下一個踩到的場景
> 恰好是它看不到的那一個。何況「這個 repo 的標題是英文」是 repo 自己的屬性。

## 授權

AGPL-3.0。
