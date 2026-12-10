import { basename } from 'node:path'
import { SITE_URL } from '../src/shared/siteUrl.js'
import { QA } from '../src/site/home/faqData.js'

// ── 官網首頁給搜尋引擎看的東西 ─────────────────────────────────────────
//
// 首頁是純前端 render：<body> 只有空的 #root，標題、FAQ 都要等 JS 跑完才出現。
// 整頁改成靜態輸出是另一件大工程（拆 repo、改 Astro），這裡先補「不用動架構就能給」的四樣：
//
//   canonical       正本網址。misheng.app 會轉到 www，要講清楚哪個是正本（見 siteUrl.js）
//   og:url／og:image 分享預覽卡。og:image 原本是 logo 的 SVG，很多平台（FB、LINE）不吃 SVG
//   FAQPage JSON-LD 常見問題的結構化資料，內容跟畫面上那一區吃同一份（faqData.js）
//   robots.txt＋sitemap.xml  build 時產生，網址同樣從 siteUrl.js 拿
//
// 只動 index.html：/demo、/create 是工具，不是要被搜尋的內容頁。

const OG_IMAGE = `${SITE_URL}/og.png`;

// 根目錄的 sitemap 只列主站的三頁；文件站另有自己的（VitePress 產生在 /docs/sitemap.xml）
const PAGES = ['/', '/demo', '/create'];

const faqJsonLd = () =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: QA.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }).replace(/</g, '\\u003c') // 答案裡萬一出現 </script> 也不會提早結束這個 script

export const siteSeo = () => ({
  name: 'misheng-site-seo',
  transformIndexHtml(html, ctx) {
    if (basename(ctx.filename ?? ctx.path ?? '') !== 'index.html') return html
    const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
    return {
      html,
      tags: [
        { tag: 'link', attrs: { rel: 'canonical', href: `${SITE_URL}/` }, injectTo: 'head' },
        meta({ property: 'og:url', content: `${SITE_URL}/` }),
        meta({ property: 'og:image', content: OG_IMAGE }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ name: 'twitter:image', content: OG_IMAGE }),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: faqJsonLd(), injectTo: 'head' },
      ],
    }
  },
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'robots.txt',
      source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\nSitemap: ${SITE_URL}/docs/sitemap.xml\n`,
    })
    const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    })
  },
})
