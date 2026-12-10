// siteUrl.js
// 官網的正式網址：canonical、og:url、sitemap、robots.txt 都從這裡拿。零 import。
//
// 為什麼是 www：量過（2026-12-10）`https://misheng.app/` 會 307 轉到 `https://www.misheng.app/`，
// 真正回 200 的是 www。canonical 要指向「回 200 的那一個」，不然搜尋引擎看到的是
// 「這頁說它的正本在一個會轉走的網址」。哪天 Vercel 把主網域換成不帶 www，只改這一行。
//
// 頁面之間的站內連結不用它——那些一律寫相對路徑。
export const SITE_URL = 'https://www.misheng.app';
