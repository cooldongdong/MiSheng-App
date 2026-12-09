import PropTypes from 'prop-types';
import { Box, Typography } from '@mui/material';
import { motion } from 'motion/react';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import Eyebrow from './Eyebrow';
import PaperBand from './PaperBand';
import { BAND } from './sections';
import { tint } from './tint';

// 第四段：做出來的遊戲。參考 coolmap.tw 的「媒體報導」——講完功能之後，給一段證據。
//
// 三個都是真的：
//   樹林福德之路  樹林社大工作坊師生原創，已公開（CC BY-NC-ND 4.0）。內容照社大的遊戲頁
//   山佳奇緣      謎生最早就是為它寫的。Dong：未來會開源，所以先不放連結
//   多列宇宙      官方 demo（CC BY-NC 4.0）
//
// 不放各遊戲的截圖或插畫：福德之路是禁止改作的授權，別人的作品也不該被重畫成我們的畫風。
// 卡片只用字，標題用襯線大字，像一本書的封面。

const SHULIN_URL = 'https://www.shulincc.org/puzzlegame/%E6%A8%B9%E6%9E%97%E7%A6%8F%E5%BE%B7%E4%B9%8B%E8%B7%AF/';

const CASES = [
  {
    title: '樹林福德之路',
    place: '新北樹林・六座福德宮',
    by: '樹林社區大學「實境解謎工作坊」師生原創',
    note: '一路走訪六座土地公廟，在現場找線索、對照道具卡、破解謎題，順便認識每座廟的身世：有的因託夢建廟，有的被棄置溪底又尋回，有的搬過三次家。',
    tags: ['六關', '走讀', '已公開'],
    link: { href: SHULIN_URL, label: '看遊戲介紹', external: true },
  },
  {
    title: '山佳奇緣',
    place: '新北樹林・山佳',
    by: '謎生的第一個遊戲',
    note: '謎生最早就是為了它寫出來的。先有這個遊戲，才把「用試算表做遊戲」做成一套工具，開源給大家用。',
    tags: ['第一個', '即將開源'],
  },
  {
    title: 'MiSheng 的多列宇宙',
    place: '線上・不用出門',
    by: '官方示範遊戲',
    note: '用一場遊戲介紹謎生自己：從取名字、選擇題到解字謎，七張表每一張都用上。想知道做出來長什麼樣，從這裡開始。',
    tags: ['六關', '示範'],
    link: { href: '/demo', label: '馬上玩' },
  },
];

const Card = ({ title, place, by, note, tags, link, index }) => (
  <Box
    component={motion.article}
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ delay: index * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      borderRadius: '20px',
      overflow: 'hidden',
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      boxShadow: '0 24px 50px -36px rgba(38,50,56,.5)',
    }}
  >
    {/* 封面：一張色紙＋襯線大標，三張用同一個鏽橘、深淺不同 */}
    <Box
      sx={{
        position: 'relative',
        px: 3,
        pt: 4,
        pb: 3,
        minHeight: 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        bgcolor: tint('secondary', 0.1 + index * 0.05),
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'secondary.main', fontSize: '0.8rem', fontWeight: 700 }}>
        <PlaceRoundedIcon sx={{ fontSize: 16 }} />
        {place}
      </Box>
      <Typography
        component="h3"
        className="serif"
        sx={{
          mt: 1,
          fontFamily: "'Noto Serif TC', serif",
          fontWeight: 900,
          fontSize: { xs: '1.7rem', md: '1.9rem' },
          lineHeight: 1.25,
          color: 'text.primary',
        }}
      >
        {title}
      </Typography>
    </Box>

    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', flex: 1 }}>
      <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: 'text.secondary' }}>{by}</Typography>
      <Typography sx={{ mt: 1.25, color: 'text.primary', lineHeight: 1.85, fontSize: '0.95rem', flex: 1 }}>{note}</Typography>
      <Box sx={{ mt: 2.5, display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
        {tags.map((t) => (
          <Box
            key={t}
            component="span"
            sx={{ px: 1, py: 0.25, borderRadius: 99, fontSize: '0.75rem', border: '1px solid', borderColor: 'divider', color: 'text.secondary' }}
          >
            {t}
          </Box>
        ))}
        {link && (
          <Box
            component="a"
            href={link.href}
            {...(link.external && { target: '_blank', rel: 'noreferrer' })}
            sx={{
              ml: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.25,
              fontSize: '0.9rem',
              fontWeight: 700,
              color: 'secondary.main',
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {link.label}
            <ArrowOutwardRoundedIcon sx={{ fontSize: 16 }} />
          </Box>
        )}
      </Box>
    </Box>
  </Box>
);
Card.propTypes = {
  title: PropTypes.string,
  place: PropTypes.string,
  by: PropTypes.string,
  note: PropTypes.string,
  tags: PropTypes.arrayOf(PropTypes.string),
  link: PropTypes.object,
  index: PropTypes.number,
};

const Cases = () => (
  <Box component="section" id="cases" sx={{ px: 2, py: { xs: 10, md: 16 }, ...BAND }}>
    <PaperBand seed={12} scraps="left" />
    <Box sx={{ maxWidth: 1160, mx: 'auto' }}>
      <Eyebrow section="cases" />
      <Typography
        component="h2"
        sx={{ fontWeight: 900, fontSize: { xs: '1.7rem', md: '2.6rem' }, color: 'text.primary', lineHeight: 1.3 }}
      >
        已經有人走上街玩了。
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 2, lineHeight: 1.9, maxWidth: 560 }}>
        社區大學的學員用它做出走訪六座土地公廟的遊戲。謎生自己，也是從一個實境解謎長出來的。
      </Typography>
      <Box sx={{ mt: 5, display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        {CASES.map((c, n) => (
          <Card key={c.title} index={n} {...c} />
        ))}
      </Box>
    </Box>
  </Box>
);

export default Cases;
