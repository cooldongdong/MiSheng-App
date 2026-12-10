// siteUrl.js
// 謎生的正式網址：robots.txt、sitemap（主站與文件站）都從這裡拿。零 import。
//
// 主網域是不帶 www 的 misheng.app（Dong 2026-12-10 拍板）。
// 量過（2026-12-10）當時 Vercel 是反過來的：misheng.app 307 轉到 www.misheng.app。
// 正本要是「回 200 的那一個」，所以 Vercel 的 Domains 要同時改成 misheng.app 為主、
// www 永久轉址（308）過來。官網（MiSheng-site）的 canonical 也寫 misheng.app。
//
// 頁面之間的站內連結不用它——那些一律寫相對路徑。
export const SITE_URL = 'https://misheng.app';
