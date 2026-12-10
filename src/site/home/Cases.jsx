import { useRef } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography } from '@mui/material';
import { motion, useScroll } from 'motion/react';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import Eyebrow from './Eyebrow';
import CloudEdge from './CloudEdge';
import { WalkBackdrop, WalkRoute } from './art/WalkMap';
import { INK } from './art/palette';
import { tint } from './tint';

// 第四段：做出來的遊戲。白天的走讀地圖（art/WalkMap），跟上面的老街夜景一明一暗：
// 背景只是淡淡的河和街，主角是標題旁邊那條串起六個點的路線（理由見 WalkMap）。
//參考 coolmap.tw 的「媒體報導」——講完功能之後，給一段證據。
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
    // amount 要小：窄螢幕橫滑時，下一張只露出一條邊，門檻太高它就一直是透明的
    viewport={{ once: true, amount: 0.05 }}
    transition={{ delay: index * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      // 窄螢幕是橫滑的一排：每張佔八成寬，露出下一張的邊，看得出還可以滑
      flex: { xs: '0 0 84%', sm: '0 0 60%', md: 'initial' },
      scrollSnapAlign: 'start',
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
        px: { xs: 2.5, md: 3 },
        pt: { xs: 3, md: 4 },
        pb: { xs: 2.5, md: 3 },
        minHeight: { xs: 0, md: 150 },
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        bgcolor: tint('secondary', 0.1 + index * 0.05),
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          color: 'secondary.main',
          fontSize: '0.8rem',
          fontWeight: 700,
        }}
      >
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
          fontSize: { xs: '1.5rem', md: '1.9rem' },
          lineHeight: 1.25,
          color: 'text.primary',
        }}
      >
        {title}
      </Typography>
    </Box>

    <Box sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', flexDirection: 'column', flex: 1 }}>
      <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: 'text.secondary' }}>{by}</Typography>
      <Typography sx={{ mt: 1.25, color: 'text.primary', lineHeight: 1.85, fontSize: '0.95rem', flex: 1 }}>
        {note}
      </Typography>
      <Box sx={{ mt: 2.5, display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
        {tags.map((t) => (
          <Box
            key={t}
            component="span"
            sx={{
              px: 1,
              py: 0.25,
              borderRadius: 99,
              fontSize: '0.75rem',
              border: '1px solid',
              borderColor: 'divider',
              color: 'text.secondary',
            }}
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

const MAP_PAPER = INK.paper; // 地圖的紙色：上下的紙雲邊用同一個顏色，接起來才是同一張紙

const Cases = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return (
    <Box
      component="section"
      id="cases"
      ref={ref}
      sx={{ position: 'relative', px: 2, py: { xs: 12, md: 18 }, bgcolor: MAP_PAPER }}
    >
      {/* 這一段是一張白天的地圖：上下緣是地圖那張紙伸出去的紙雲邊 */}
      <CloudEdge side="top" place="outside" fill={MAP_PAPER} seed={21} />
      <CloudEdge side="bottom" place="outside" fill={MAP_PAPER} seed={33} />
      {/* 底紋在上下緣淡進紙色：不淡的話，街道會在段落邊界被切成一條直線，再接上紙雲邊 */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          maskImage: 'linear-gradient(transparent 0, #000 120px, #000 calc(100% - 120px), transparent 100%)',
        }}
      >
        <WalkBackdrop progress={scrollYProgress} />
      </Box>
      {/* 地圖固定是白天，所以裡面的卡片、字一律用淺色模式的 token（同 OnSite 的 data-dark） */}
      <Box data-light="" sx={{ position: 'relative', zIndex: 2, maxWidth: 1160, mx: 'auto', color: 'text.primary' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 480px)' },
            gap: { xs: 3, md: 6 },
            alignItems: 'end',
          }}
        >
          <Box>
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
          </Box>
          <Box sx={{ px: { xs: 1, md: 0 }, maxWidth: { xs: 400, md: 'none' } }}>
            <WalkRoute />
          </Box>
        </Box>
        {/* 窄螢幕：三張卡橫滑（直著疊要捲一千三百 px）；桌機三欄 */}
        <Box
          sx={{
            mt: 5,
            display: { xs: 'flex', md: 'grid' },
            gap: { xs: 1.5, md: 2.5 },
            gridTemplateColumns: { md: 'repeat(3, 1fr)' },
            overflowX: { xs: 'auto', md: 'visible' },
            scrollSnapType: 'x mandatory',
            scrollPaddingInline: '16px',
            mx: { xs: -2, md: 0 },
            px: { xs: 2, md: 0 },
            pb: { xs: 3, md: 0 }, // 卡片的陰影不被捲動容器裁掉
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {CASES.map((c, n) => (
            <Card key={c.title} index={n} {...c} />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default Cases;
