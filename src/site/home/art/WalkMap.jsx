import { useId } from 'react';
import PropTypes from 'prop-types';
import { motion, useTransform } from 'motion/react';
import { INK } from './palette';

// 走讀地圖（疊紙）：「作品」那一段的插畫，拆成兩塊。
//
//   WalkBackdrop  整片背景：一條河、一條街，都很淡，而且避開標題那一帶（橫街會從字底下穿過去）。只是讓這一段「像一張地圖」，不搶字。
//   WalkRoute     標題旁邊一張小圖：一條鏽橘虛線串起六個點，捲到這裡才一路畫出來——玩家那天走的路。
//
// 第一版把六個點和路線直接鋪在整片背景上，再加上一格一格的剪紙街廓、五條街、一條鐵道。
// Dong 的回饋是「背景有點太雜亂」：路線從標題的字中間穿過去、街廓的方塊跟卡片搶邊界，
// 主角（那條路）反而被三張卡片蓋掉一大半。所以主角移到一個不被蓋住的位置，背景退成底紋。
//
// 六個點呼應樹林福德之路的六座福德宮，但不是真的地圖：位置是為了構圖排的，不對應真實座標。
// 只用 INK 的兩種墨＋紙色（見 palette.js）。

const Layer = ({ progress, lift, children }) => {
  const y = useTransform(progress, [0, 1], [lift, -lift]);
  return <motion.g style={{ y }}>{children}</motion.g>;
};
Layer.propTypes = { progress: PropTypes.object, lift: PropTypes.number, children: PropTypes.node };

// 一條街：紙色的寬線，兩側一圈淡墨的邊
const Street = ({ d, width = 18 }) => (
  <g>
    <path d={d} fill="none" stroke={INK.line} strokeWidth={width + 5} strokeLinecap="round" opacity={0.28} />
    <path d={d} fill="none" stroke="#f6f7f8" strokeWidth={width} strokeLinecap="round" />
  </g>
);
Street.propTypes = { d: PropTypes.string, width: PropTypes.number };

const BW = 1440;
const BH = 820;
const RIVER = 'M -60 640 C 260 560, 520 760, 860 700 S 1240 560, 1500 620';

export const WalkBackdrop = ({ progress }) => (
  <svg
    viewBox={`0 0 ${BW} ${BH}`}
    preserveAspectRatio="xMidYMid slice"
    width="100%"
    height="100%"
    aria-hidden
    style={{ display: 'block' }}
  >
    <Layer progress={progress} lift={10}>
      <path d={RIVER} fill="none" stroke={INK.line} strokeWidth={120} strokeLinecap="round" opacity={0.18} />
      <path d={RIVER} fill="none" stroke={INK.paper} strokeWidth={2} strokeDasharray="14 18" opacity={0.7} />
    </Layer>
    <Layer progress={progress} lift={22}>
      <Street d="M 1180 -40 C 1220 220, 1120 520, 1220 860" />
    </Layer>
  </svg>
);
WalkBackdrop.propTypes = { progress: PropTypes.object.isRequired };

// ── 小圖：路線 ─────────────────────────────────────────

const RW = 520;
const RH = 250;
const PINS = [
  [40, 186],
  [118, 82],
  [214, 160],
  [306, 70],
  [392, 176],
  [478, 96],
];

// 把六個點連成一條順的曲線（Catmull-Rom → 三次貝茲），比折線更像人走出來的路
const smooth = (pts) => {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let k = 0; k < pts.length - 1; k += 1) {
    const [x0, y0] = pts[k - 1] || pts[k];
    const [x1, y1] = pts[k];
    const [x2, y2] = pts[k + 1];
    const [x3, y3] = pts[k + 2] || pts[k + 1];
    const c1 = [x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6];
    const c2 = [x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${x2} ${y2}`;
  }
  return d;
};
const ROUTE = smooth(PINS);

const Pin = ({ x, y, n }) => (
  <motion.g
    initial={{ scale: 0, opacity: 0 }}
    whileInView={{ scale: 1, opacity: 1 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 + n * 0.3, type: 'spring', stiffness: 260, damping: 16 }}
    style={{ originX: `${x}px`, originY: `${y}px` }}
  >
    <ellipse cx={x} cy={y + 2} rx={9} ry={3.5} fill={INK.ink} opacity={0.15} />
    <path
      d={`M ${x} ${y} C ${x - 13} ${y - 17}, ${x - 15} ${y - 38}, ${x} ${y - 38} C ${x + 15} ${y - 38}, ${x + 13} ${y - 17}, ${x} ${y} Z`}
      fill={INK.rust}
    />
    <text
      x={x}
      y={y - 22}
      textAnchor="middle"
      fontSize={13}
      fontWeight={800}
      fill={INK.paper}
      style={{ fontFamily: 'inherit' }}
    >
      {n + 1}
    </text>
  </motion.g>
);
Pin.propTypes = { x: PropTypes.number, y: PropTypes.number, n: PropTypes.number };

export const WalkRoute = ({ sx }) => {
  const mid = `wr${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox={`0 0 ${RW} ${RH}`} width="100%" aria-hidden style={{ display: 'block', overflow: 'visible', ...sx }}>
      {/* 路線底下一小段街：讓虛線看起來是「走在街上」，不是飄在紙上 */}
      <Street d={`M -10 214 C 120 150, 200 230, 300 150 S 450 120, 540 136`} width={14} />
      {/* 虛線不能直接動 pathLength（motion 會蓋掉 strokeDasharray），所以用一條實線當遮罩慢慢畫出來 */}
      <mask id={mid}>
        <motion.path
          d={ROUTE}
          fill="none"
          stroke="#fff"
          strokeWidth={14}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
        />
      </mask>
      <path
        d={ROUTE}
        fill="none"
        stroke={INK.rust}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="1 11"
        mask={`url(#${mid})`}
      />
      {PINS.map(([x, y], n) => (
        <Pin key={n} x={x} y={y} n={n} />
      ))}
    </svg>
  );
};
WalkRoute.propTypes = { sx: PropTypes.object };
