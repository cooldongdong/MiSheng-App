import { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography } from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import Eyebrow from './Eyebrow';

// 常見問題。參考 coolmap.tw 首頁最後那一區：看完功能、準備動手之前，人會卡在幾個很實際的問題上
//（要錢嗎、要寫程式嗎、怎麼讓別人玩到、我的資料去哪了）。
//
// 每一題的答案都要是**現在真的成立**的事，出處是 docs/ 與播放器：
//   要錢嗎            AGPL 開源；放上網用 Cloudflare／GitHub Pages 的免費方案（publish/deploy.md）
//   怎麼讓別人玩到    /create 匯出遊戲包 → 拖進 Cloudflare（publish/deploy.md）
//   進度存在哪        玩家的瀏覽器，config.id 是存檔名（sheet/config.md）
//   資料會上傳嗎      /create 在瀏覽器裡讀；本機資料夾完全不上傳（sheet/images.md、insights）
//   玩家卡在哪        紀錄流進創作者自己的試算表（publish/collect.md）
// 不寫還沒做的事（例如付費託管），也不寫「永遠免費」這種承諾。

const DOCS = '/docs/';
const GITHUB_URL = 'https://github.com/cooldongdong/MiSheng-App';

const QA = [
  {
    q: '要錢嗎？',
    a: '不用。謎生是開源軟體（AGPL-3.0），做遊戲、試玩、匯出都免費。要放上網讓別人玩，Cloudflare 或 GitHub Pages 的免費方案就夠了。',
  },
  {
    q: '我不會寫程式，做得出來嗎？',
    a: '做得出來。會用 Google 試算表就行：一列是一個畫面，填好之後貼到 /create 就能試玩。只有想改播放器本身的人，才需要把程式抓下來。',
  },
  {
    q: '做好了，怎麼讓別人玩到？',
    a: '在 /create 按「匯出可上架的遊戲」，會拿到一個 zip。把它拖進 Cloudflare 就有一個網址，做成 QR code 印出來貼在現場，玩家一掃就能玩。',
    link: { href: '/docs/publish/deploy', label: '放上網的步驟' },
  },
  {
    q: '玩家要下載 App 或註冊嗎？',
    a: '都不用，手機瀏覽器打開就能玩。進度記在玩家自己的手機上，關掉再打開會接著玩。記得填 config 表的 id，那是存檔的名字。',
  },
  {
    q: '我的試算表和圖片會被上傳到別的地方嗎？',
    a: '不會。/create 是在你的瀏覽器裡讀試算表；選本機資料夾的話，檔案完全不離開你的電腦，關掉網路一樣能試玩。',
  },
  {
    q: '圖片要怎麼放？',
    a: '貼 Google 雲端硬碟的分享連結就好，權限記得開成「知道連結的人都可以檢視」。遊戲畫面是直立的手機，背景圖用直式 9:16 最剛好。',
    link: { href: '/docs/sheet/images', label: '圖片怎麼填' },
  },
  {
    q: '看得到玩家卡在哪一關嗎？',
    a: '可以。玩家進了哪一關、花多久、打錯什麼答案，會自動流進你自己的 Google 試算表，還有一張算好通過率的報表。資料不經過謎生。',
    link: { href: '/docs/publish/collect', label: '收集玩家的紀錄' },
  },
  {
    q: '做出來的遊戲，版權是誰的？',
    a: '是你的。劇本、圖、謎題都是你的作品，要用什麼授權由你決定；AGPL 管的只有謎生這套程式本身。',
  },
];

const Item = ({ q, a, link, open, onToggle, id }) => (
  <Box component="li" sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
    <Box
      component="button"
      type="button"
      aria-expanded={open}
      aria-controls={`${id}-a`}
      id={`${id}-q`}
      onClick={onToggle}
      sx={{
        all: 'unset',
        boxSizing: 'border-box',
        cursor: 'pointer',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        py: 2.25,
        fontWeight: 700,
        fontSize: '1.05rem',
        color: 'text.primary',
        '&:hover': { color: 'secondary.main' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 2 },
      }}
    >
      <Box component="span" sx={{ flex: 1 }}>
        {q}
      </Box>
      <ExpandMoreRoundedIcon
        sx={{ color: 'text.secondary', transition: 'transform 250ms', transform: open ? 'rotate(180deg)' : 'none' }}
      />
    </Box>
    {/* 高度用 grid 0fr→1fr 撐，不量高度 */}
    <Box
      id={`${id}-a`}
      role="region"
      aria-labelledby={`${id}-q`}
      sx={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows 300ms ease' }}
    >
      <Box sx={{ overflow: 'hidden' }}>
        <Typography sx={{ pb: 2.5, pr: 5, color: 'text.secondary', lineHeight: 1.9 }}>
          {a}
          {link && (
            <>
              {' '}
              <Box
                component="a"
                href={link.href}
                tabIndex={open ? 0 : -1}
                sx={{ color: 'secondary.main', fontWeight: 700, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                {link.label} →
              </Box>
            </>
          )}
        </Typography>
      </Box>
    </Box>
  </Box>
);
Item.propTypes = {
  q: PropTypes.string,
  a: PropTypes.string,
  link: PropTypes.object,
  open: PropTypes.bool,
  onToggle: PropTypes.func,
  id: PropTypes.string,
};

const Faq = () => {
  // 一次可以開好幾題：比較兩題的人不必來回點
  const [open, setOpen] = useState(() => new Set([0]));
  const toggle = (n) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  return (
    <Box component="section" id="faq" sx={{ px: 2, py: { xs: 10, md: 16 } }}>
      <Box
        sx={{
          maxWidth: 1160,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '340px 1fr' },
          gap: { xs: 4, md: 8 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
          <Eyebrow section="faq" />
          <Typography
            component="h2"
            sx={{ fontWeight: 900, fontSize: { xs: '1.7rem', md: '2.6rem' }, color: 'text.primary', lineHeight: 1.3 }}
          >
            動手之前，
            <br />
            你可能想問。
          </Typography>
          {/* 沒列到的問題：去文件找，或直接開 issue 問 */}
          <Box
            sx={{
              mt: 4,
              p: 2.5,
              borderRadius: '16px',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>還有別的問題？</Typography>
            <Typography sx={{ mt: 0.5, color: 'text.secondary', fontSize: '0.92rem', lineHeight: 1.8 }}>
              文件裡有每一欄的說明和常見狀況；找不到答案，就到 GitHub 開一則 issue。
            </Typography>
            <Box sx={{ mt: 1.5, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {[
                { href: DOCS, label: '看文件', Icon: MenuBookRoundedIcon },
                { href: `${GITHUB_URL}/issues`, label: '開 issue', Icon: GitHubIcon, external: true },
              ].map(({ href, label, Icon, external }) => (
                <Box
                  key={label}
                  component="a"
                  href={href}
                  {...(external && { target: '_blank', rel: 'noreferrer' })}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: 'secondary.main',
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  <Icon sx={{ fontSize: 18 }} />
                  {label}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, borderTop: '1px solid', borderColor: 'divider' }}>
          {QA.map((item, n) => (
            <Item key={item.q} id={`faq-${n}`} {...item} open={open.has(n)} onToggle={() => toggle(n)} />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default Faq;
