import { useId } from 'react';
import PropTypes from 'prop-types';
import { motion, useTransform } from 'motion/react';
import { INK } from './palette';
import { rng, roughPoly } from './paperUtils';

// 走讀地圖（疊紙）：「作品」那一段的整片背景。
//
// 那一段講的是「已經有人走上街玩了」，所以底下鋪一張走讀路線圖：
// 一條河、一條鐵道、幾條街，街廓是一塊塊剪下來的紙；一條鏽橘的虛線把六個點連起來，
// 捲到這一段時一路畫出來——就是玩家那天走的路。
// 六個點呼應樹林福德之路的六座福德宮，但不是真的地圖：位置是為了構圖排的，不對應真實座標。
//
// 白天的地圖，配上一段的夜景，整頁就有一明一暗兩個高點。
// 只用 INK 的兩種墨＋紙色（見 palette.js）。畫布 1440×820，鋪滿、置中裁切。

const W = 1440;
const H = 820;

// 一條街：紙色的寬線，兩側一圈淡墨的邊
const STREETS = [
  'M -40 170 C 300 140, 520 230, 820 200 S 1250 120, 1500 180',
  'M -40 600 C 260 640, 560 560, 900 610 S 1300 700, 1500 650',
  'M 260 -40 C 240 200, 330 420, 280 860',
  'M 1120 -40 C 1160 220, 1060 480, 1150 860',
  'M 640 -40 C 660 260, 600 520, 700 860',
];

// 六個點（路線依序經過）
const PINS = [
  [150, 300],
  [430, 120],
  [560, 420],
  [880, 330],
  [1010, 640],
  [1300, 470],
];
const ROUTE = `M ${PINS.map(([x, y]) => `${x} ${y}`).join(' L ')}`;

// 街廓：在格子裡散一些剪紙方塊，固定種子
const BLOCKS = (() => {
  const rand = rng(17);
  const out = [];
  for (let gx = 0; gx < 12; gx += 1) {
    for (let gy = 0; gy < 7; gy += 1) {
      if (rand() < 0.42) continue;
      const x = gx * 125 + 10 + rand() * 30;
      const y = gy * 125 + 10 + rand() * 30;
      const w = 50 + rand() * 50;
      const h = 40 + rand() * 50;
      out.push({
        d: roughPoly(
          [
            [x, y],
            [x + w, y],
            [x + w, y + h],
            [x, y + h],
          ],
          { amp: 1.6, step: 9, seed: gx * 31 + gy },
        ),
        deep: rand() > 0.6,
      });
    }
  }
  return out;
})();

const Layer = ({ progress, lift, children }) => {
  const y = useTransform(progress, [0, 1], [lift, -lift]);
  return <motion.g style={{ y }}>{children}</motion.g>;
};
Layer.propTypes = { progress: PropTypes.object, lift: PropTypes.number, children: PropTypes.node };

const Pin = ({ x, y, n }) => (
  <motion.g
    initial={{ scale: 0, opacity: 0 }}
    whileInView={{ scale: 1, opacity: 1 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 + n * 0.25, type: 'spring', stiffness: 260, damping: 16 }}
    style={{ originX: `${x}px`, originY: `${y}px` }}
  >
    <ellipse cx={x} cy={y + 2} rx={10} ry={4} fill={INK.ink} opacity={0.15} />
    <path
      d={`M ${x} ${y} C ${x - 14} ${y - 18}, ${x - 16} ${y - 40}, ${x} ${y - 40} C ${x + 16} ${y - 40}, ${x + 14} ${y - 18}, ${x} ${y} Z`}
      fill={INK.rust}
    />
    <circle cx={x} cy={y - 27} r={6} fill={INK.paper} />
  </motion.g>
);
Pin.propTypes = { x: PropTypes.number, y: PropTypes.number, n: PropTypes.number };

const WalkMap = ({ progress }) => {
  const mid = `wm${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
      aria-hidden
      style={{ display: 'block' }}
    >
      {/* 河 */}
      <Layer progress={progress} lift={10}>
        <path
          d="M -60 380 C 200 330, 380 520, 620 500 S 1000 300, 1500 420"
          fill="none"
          stroke={INK.line}
          strokeWidth={110}
          strokeLinecap="round"
          opacity={0.45}
        />
        <path
          d="M -60 380 C 200 330, 380 520, 620 500 S 1000 300, 1500 420"
          fill="none"
          stroke={INK.paper}
          strokeWidth={2}
          strokeDasharray="14 18"
          opacity={0.8}
        />
      </Layer>

      {/* 街廓 */}
      <Layer progress={progress} lift={18}>
        {BLOCKS.map((b, i) => (
          <path key={i} d={b.d} fill={b.deep ? INK.line : INK.paperDeep} opacity={b.deep ? 0.45 : 0.7} />
        ))}
      </Layer>

      {/* 街與鐵道 */}
      <Layer progress={progress} lift={24}>
        {STREETS.map((d) => (
          <g key={d}>
            <path d={d} fill="none" stroke={INK.line} strokeWidth={22} strokeLinecap="round" opacity={0.6} />
            <path d={d} fill="none" stroke="#f6f7f8" strokeWidth={16} strokeLinecap="round" />
          </g>
        ))}
        <path d="M -40 760 C 400 700, 900 780, 1500 720" fill="none" stroke={INK.mid} strokeWidth={3} />
        <path
          d="M -40 760 C 400 700, 900 780, 1500 720"
          fill="none"
          stroke={INK.mid}
          strokeWidth={12}
          strokeDasharray="2 14"
        />
      </Layer>

      {/* 路線：捲到這裡才一路畫出來 */}
      <Layer progress={progress} lift={32}>
        {/* 虛線不能直接動 pathLength（motion 會蓋掉 strokeDasharray），所以用一條實線當遮罩慢慢畫出來 */}
        <mask id={mid}>
          <motion.path
            d={ROUTE}
            fill="none"
            stroke="#fff"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 2.4, ease: 'easeInOut' }}
          />
        </mask>
        <path
          d={ROUTE}
          fill="none"
          stroke={INK.rust}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 12"
          mask={`url(#${mid})`}
        />
        {PINS.map(([x, y], n) => (
          <Pin key={n} x={x} y={y} n={n} />
        ))}
      </Layer>
    </svg>
  );
};
WalkMap.propTypes = { progress: PropTypes.object.isRequired };

export default WalkMap;
