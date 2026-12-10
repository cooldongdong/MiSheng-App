import { useId } from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';
import { cloudEdge } from './art/paperUtils';

// 一條不透明的紙雲邊：插畫段落（老街夜景、走讀地圖）跟一般段落的交界。
//
// 為什麼不用 PaperClouds：它的後兩層是 text.primary 的半透明疊層，那是為了「疊在頁面底色上」設計的。
// 疊在夜空、地圖這種自己有顏色的底上，半透明層會變成一條一條發亮的帶子，看起來像被切過。
// 這裡只畫一層實心的紙，加一點陰影。
//
// place：
//   inside   畫在這一段裡面，顏色＝頁面底色：上一段的紙「垂下來」蓋住這一段的頂（或從底下長上來）
//   outside  畫在這一段外面，顏色＝這一段的底色：這一段的紙「伸出去」蓋到隔壁段落
// side：top／bottom

const W = 1440;
const H = 90;

const CloudEdge = ({ side, place = 'inside', fill, seed = 1, height = { xs: 36, md: 64 }, sx }) => {
  const fid = `ce${useId().replace(/:/g, '')}`;
  // 路徑的實心那一半在下面、弧頂朝上。要讓弧頂朝下（從上面垂下來）就上下翻
  const flip = (side === 'top' && place === 'inside') || (side === 'bottom' && place === 'outside');
  const pos =
    place === 'inside' ? { [side]: 0 } : side === 'top' ? { bottom: '100%' } : { top: '100%' };
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        left: 0,
        right: 0,
        height,
        pointerEvents: 'none',
        overflowX: 'clip', // 只裁左右，上下讓弧頂完整露出來（理由見 PaperClouds）
        transform: flip ? 'scaleY(-1)' : undefined,
        zIndex: 1,
        ...pos,
        ...sx,
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMax slice"
        width="100%"
        height="100%"
        style={{ overflow: 'visible', display: 'block' }}
      >
        <defs>
          <filter id={fid} x="-5%" y="-80%" width="110%" height="260%">
            <feDropShadow dx="0" dy="-3" stdDeviation="5" floodColor="#000" floodOpacity="0.22" />
          </filter>
        </defs>
        {/* height 多 40：實心那一半一路延伸到框外，跟段落本身的底色接起來不留縫 */}
        <path
          d={cloudEdge(46, { minR: 30, maxR: 80, seed, width: W, height: H + 40, jitter: 10, flat: 1.35 })}
          fill={fill}
          filter={`url(#${fid})`}
        />
      </svg>
    </Box>
  );
};
CloudEdge.propTypes = {
  side: PropTypes.oneOf(['top', 'bottom']).isRequired,
  place: PropTypes.oneOf(['inside', 'outside']),
  fill: PropTypes.string.isRequired,
  seed: PropTypes.number,
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.object]),
  sx: PropTypes.object,
};

export default CloudEdge;
