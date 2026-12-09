import { useId, useRef } from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import { motion, useScroll, useTransform } from 'motion/react';
import { cloudEdge } from './art/paperUtils';

// 「深一點的紙」那幾段的長相：放在 section 的第一個子元素（section 要套 sections.js 的 BAND）。
//
// Dong 的回饋是背景太單調。段落之間原本只有一條直線換底色，看得出分段，但整頁還是平的。
// 所以沿用 hero 和結尾已經在用的疊紙語言，而不是另找一種裝飾：
//   邊緣  上下緣從直線改成紙雲的弧邊＋一點陰影，像一張紙疊在上一張上面
//   纖維  這一段鋪紙纖維，跟沒鋪的段落一摸就不一樣
//   紙片  角落幾片很淡的大圓紙，捲動時各自用不同速度移，有一點景深
//
// 顏色全部走 text.primary 的透明疊層（理由見 PaperClouds）：淺色是深一點的紙、深色是亮一點的紙。

const FILL = 'rgba(var(--mui-palette-text-primaryChannel) / 0.035)';
const SCRAP = 'rgba(var(--mui-palette-text-primaryChannel) / 0.03)';
const W = 1440;
const EDGE_H = 40;

// 紙纖維：同 paperKit 的作法，CSS 背景圖只柵格化一次。深淺各一份，深色模式要用淺色的纖維才看得到
const noise = (rgb, a) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='11'/><feColorMatrix values='0 0 0 0 ${rgb}  0 0 0 0 ${rgb}  0 0 0 0 ${rgb}  0 0 0 ${a} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
  )}")`;
const GRAIN_LIGHT = noise(0.15, 0.07);
const GRAIN_DARK = noise(0.9, 0.045);

const Edge = ({ side, seed }) => {
  const fid = `pb${useId().replace(/:/g, '')}`;
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        height: { xs: 22, md: EDGE_H },
        pointerEvents: 'none',
        ...(side === 'top' ? { bottom: '100%' } : { top: '100%', transform: 'scaleY(-1)' }),
      }}
    >
      <svg viewBox={`0 0 ${W} ${EDGE_H}`} preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
        <defs>
          <filter id={fid} x="-5%" y="-60%" width="110%" height="220%">
            <feDropShadow dx="0" dy="-2" stdDeviation="3" floodColor="#263238" floodOpacity="0.10" />
          </filter>
        </defs>
        <path
          // height 比畫布高 20：路徑收尾的那條直邊落在畫布外面，它的陰影才不會在接縫畫出一條線
          d={cloudEdge(24, { minR: 26, maxR: 64, seed, width: W, height: EDGE_H + 20, jitter: 6, flat: 1.3 })}
          fill={FILL}
          filter={`url(#${fid})`}
        />
      </svg>
    </Box>
  );
};
Edge.propTypes = { side: PropTypes.oneOf(['top', 'bottom']), seed: PropTypes.number };

// 一片大圓紙。size、位置用百分比，窄螢幕跟著縮
const Scrap = ({ progress, lift, sx }) => {
  const y = useTransform(progress, [0, 1], [lift, -lift]);
  return (
    <Box
      component={motion.div}
      style={{ y }}
      sx={{
        position: 'absolute',
        borderRadius: '50%',
        bgcolor: SCRAP,
        boxShadow: '0 1px 0 rgba(var(--mui-palette-text-primaryChannel) / 0.04)',
        ...sx,
      }}
    />
  );
};
Scrap.propTypes = { progress: PropTypes.object, lift: PropTypes.number, sx: PropTypes.object };

// 每一段放哪幾片：避開正中間的內容欄，只在兩側露出一部分
const LAYOUTS = {
  left: [
    { lift: 60, sx: { width: '34vw', height: '34vw', maxWidth: 520, maxHeight: 520, left: '-12vw', top: '8%' } },
    { lift: 120, sx: { width: '14vw', height: '14vw', maxWidth: 220, maxHeight: 220, right: '-4vw', bottom: '12%' } },
  ],
  right: [
    { lift: 70, sx: { width: '30vw', height: '30vw', maxWidth: 460, maxHeight: 460, right: '-10vw', top: '14%' } },
    { lift: 130, sx: { width: '12vw', height: '12vw', maxWidth: 190, maxHeight: 190, left: '-3vw', bottom: '18%' } },
  ],
};

const PaperBand = ({ seed = 1, scraps = 'left' }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return (
    <>
      <Edge side="top" seed={seed} />
      <Edge side="bottom" seed={seed + 5} />
      {/* 纖維＋紙片：zIndex -1 搭配 section 的 isolation，畫在底色之上、內容之下 */}
      <Box
        ref={ref}
        aria-hidden
        sx={(t) => ({
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          overflow: 'hidden',
          pointerEvents: 'none',
          backgroundImage: GRAIN_LIGHT,
          ...t.applyStyles('dark', { backgroundImage: GRAIN_DARK }),
        })}
      >
        {LAYOUTS[scraps].map((s, n) => (
          <Scrap key={n} progress={scrollYProgress} {...s} />
        ))}
      </Box>
    </>
  );
};
PaperBand.propTypes = { seed: PropTypes.number, scraps: PropTypes.oneOf(['left', 'right']) };

export default PaperBand;
