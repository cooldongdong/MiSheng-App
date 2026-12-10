import { SITE_URL } from '../src/shared/siteUrl.js'

// ── 給搜尋引擎的 robots.txt 與 sitemap.xml ─────────────────────────────
//
// misheng.app 這個網域掛在這個專案上，所以根目錄的 robots.txt 由這裡出。它指到三份 sitemap：
//   /sitemap.xml          這個專案自己的頁面（/demo、/create）
//   /sitemap-index.xml    官網首頁那份，MiSheng-site 產生，經 vercel.json 的 rewrite 轉過來
//   /docs/sitemap.xml     文件站，VitePress 產生
//
// 首頁的 canonical、og、FAQ 結構化資料原本也在這裡，2026-12 隨首頁搬到 MiSheng-site。

const PAGES = ['/demo', '/create']

export const siteSeo = () => ({
  name: 'misheng-site-seo',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source:
        `User-agent: *\nAllow: /\n\n` +
        `Sitemap: ${SITE_URL}/sitemap.xml\nSitemap: ${SITE_URL}/sitemap-index.xml\nSitemap: ${SITE_URL}/docs/sitemap.xml\n`,
    })
    const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    })
  },
})
