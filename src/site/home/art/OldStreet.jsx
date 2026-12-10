import { useId } from 'react';
import PropTypes from 'prop-types';
import { motion, useTransform } from 'motion/react';
import { INK } from './palette';
import { cloudEdge, rng, roughCircle, roughPoly } from './paperUtils';

// 老街夜景（疊紙）：「為實境而生」那一段的整片背景，也是整頁唯一的視覺高點。
//
// 實境解謎的玩家站在街上、廟前，這張圖就是那條街。由遠到近四層紙：
//   遠山  一條淡墨的山稜
//   街屋  一排兩層的街屋：一樓是亭仔腳的拱廊，二樓幾扇亮著的窗，頂上是山牆；中間一座燕尾脊的廟
//   燈籠  一條垂下來的繩子掛著燈籠，跟著風輕輕晃
//   街面  最前面一條路
// 捲動時越前面的層移越多（progress 由外面傳進來），就有景深。
//
// 只用 INK 的兩種墨＋紙色（見 palette.js）：夜色是藍灰墨、燈與廟頂是鏽橘。
// 畫布 1440×560，靠下對齊、左右裁切（xMidYMax slice）：寬螢幕看得到整條街，窄螢幕只看中間。

const W = 1440;
const H = 560;
const BASE = 500; // 街屋落地的那條線

// 夜色的幾階：都是濃墨往紙色調亮，仍在藍灰那一條 ramp 上
const NIGHT = {
  far: 'rgba(84,110,122,0.45)', // 遠山：中墨半透明，疊在天空上
  house: '#2b3a42',
  houseAlt: '#33454f',
  arcade: '#172126', // 拱廊裡面：最暗
  roof: '#1f2b31',
  ground: '#1b252a',
};

// [x, 寬, 高, 山牆樣式, 種子]
const HOUSES = [
  [-20, 150, 230, 'arc', 3],
  [130, 120, 200, 'step', 5],
  [250, 140, 250, 'flat', 8],
  [390, 128, 214, 'arc', 13],
  // 518–842：廟
  [842, 136, 236, 'step', 21],
  [978, 150, 206, 'arc', 34],
  [1128, 122, 246, 'flat', 55],
  [1250, 140, 220, 'step', 89],
  [1390, 120, 232, 'arc', 144],
];

// 山牆：頂上那一塊。arc＝圓弧，step＝階梯，flat＝平頂加一條簷
const parapet = (x, w, top, kind) => {
  if (kind === 'arc') {
    return `M ${x} ${top} L ${x} ${top - 10} Q ${x + w / 2} ${top - 46} ${x + w} ${top - 10} L ${x + w} ${top} Z`;
  }
  if (kind === 'step') {
    const s = w / 6;
    return `M ${x} ${top} L ${x} ${top - 10} L ${x + s} ${top - 10} L ${x + s} ${top - 22} L ${x + 2 * s} ${top - 22} L ${x + 2 * s} ${top - 34} L ${x + 4 * s} ${top - 34} L ${x + 4 * s} ${top - 22} L ${x + 5 * s} ${top - 22} L ${x + 5 * s} ${top - 10} L ${x + w} ${top - 10} L ${x + w} ${top} Z`;
  }
  return `M ${x - 6} ${top} L ${x - 6} ${top - 12} L ${x + w + 6} ${top - 12} L ${x + w + 6} ${top} Z`;
};

// 拱廊：一樓的一排拱門
const arches = (x, w) => {
  const n = w > 135 ? 3 : 2;
  const gap = 12;
  const aw = (w - gap * (n + 1)) / n;
  const top = BASE - 78;
  return Array.from({ length: n }, (_, i) => {
    const ax = x + gap + i * (aw + gap);
    const r = aw / 2;
    return (
      <path
        key={i}
        d={`M ${ax} ${BASE} L ${ax} ${top + r} A ${r} ${r} 0 0 1 ${ax + aw} ${top + r} L ${ax + aw} ${BASE} Z`}
        fill={NIGHT.arcade}
      />
    );
  });
};

const House = ({ x, w, h, kind, seed, alt }) => {
  const top = BASE - h;
  const rand = rng(seed);
  const cols = w > 135 ? 3 : 2;
  const ww = 18;
  const span = (w - 24) / cols;
  return (
    <g>
      <path d={roughPoly([[x, top], [x + w, top], [x + w, BASE], [x, BASE]], { amp: 1.5, step: 12, seed })} fill={alt ? NIGHT.houseAlt : NIGHT.house} />
      <path d={parapet(x, w, top, kind)} fill={alt ? NIGHT.houseAlt : NIGHT.house} />
      {/* 二樓的窗：有的亮、有的暗 */}
      {Array.from({ length: cols }, (_, i) => {
        const lit = rand() > 0.35;
        const wx = x + 12 + span * i + (span - ww) / 2;
        const wy = top + 34;
        return (
          <g key={i}>
            <rect x={wx} y={wy} width={ww} height={30} rx={2} fill={lit ? INK.rustLight : NIGHT.arcade} opacity={lit ? 0.9 : 1} />
            {lit && <rect x={wx} y={wy} width={ww} height={30} rx={2} fill={INK.rustLight} opacity={0.35} filter="url(#os-glow)" />}
            <line x1={wx + ww / 2} y1={wy} x2={wx + ww / 2} y2={wy + 30} stroke={alt ? NIGHT.houseAlt : NIGHT.house} strokeWidth={2} />
          </g>
        );
      })}
      {/* 一樓與二樓之間的簷 */}
      <rect x={x - 4} y={BASE - 92} width={w + 8} height={8} fill={NIGHT.roof} />
      {arches(x, w)}
      {/* 直立的招牌：鏽橘一條，不寫字 */}
      {rand() > 0.5 && <rect x={x + w - 22} y={top + 22} width={14} height={56} rx={2} fill={INK.rust} opacity={0.85} />}
    </g>
  );
};
House.propTypes = { x: PropTypes.number, w: PropTypes.number, h: PropTypes.number, kind: PropTypes.string, seed: PropTypes.number, alt: PropTypes.bool };

// 廟：紅牆、燕尾脊的屋頂兩端往上翹
const Temple = () => {
  const x = 530;
  const w = 300;
  const roofY = BASE - 168;
  return (
    <g>
      {/* 台基與牆 */}
      <rect x={x + 20} y={roofY + 26} width={w - 40} height={BASE - roofY - 26} fill={NIGHT.house} />
      <rect x={x + w / 2 - 34} y={BASE - 96} width={68} height={96} rx={4} fill={NIGHT.arcade} />
      <rect x={x + w / 2 - 30} y={BASE - 92} width={60} height={92} rx={3} fill={INK.rust} opacity={0.75} />
      <circle cx={x + w / 2} cy={BASE - 120} r={10} fill={INK.rustLight} filter="url(#os-glow)" />
      {/* 兩扇圓窗 */}
      {[x + 66, x + w - 66].map((cx) => (
        <path key={cx} d={roughCircle(cx, BASE - 80, 18, { amp: 1, step: 6, seed: cx })} fill={INK.rustLight} opacity={0.8} />
      ))}
      {/* 屋頂：兩端燕尾往上翹 */}
      <path
        d={`M ${x - 26} ${roofY - 34}
            Q ${x - 4} ${roofY - 2} ${x + 40} ${roofY + 2}
            L ${x + w - 40} ${roofY + 2}
            Q ${x + w + 4} ${roofY - 2} ${x + w + 26} ${roofY - 34}
            Q ${x + w + 8} ${roofY - 8} ${x + w - 30} ${roofY - 14}
            L ${x + 30} ${roofY - 14}
            Q ${x - 8} ${roofY - 8} ${x - 26} ${roofY - 34} Z`}
        fill={INK.rust}
      />
      <path
        d={`M ${x + 6} ${roofY + 2} L ${x + w - 6} ${roofY + 2} L ${x + w - 26} ${roofY + 30} L ${x + 26} ${roofY + 30} Z`}
        fill={NIGHT.roof}
      />
      {/* 第二層小屋頂 */}
      <path
        d={`M ${x + 40} ${roofY - 50} Q ${x + 60} ${roofY - 30} ${x + 90} ${roofY - 28} L ${x + w - 90} ${roofY - 28} Q ${x + w - 60} ${roofY - 30} ${x + w - 40} ${roofY - 50} Q ${x + w - 70} ${roofY - 40} ${x + w - 100} ${roofY - 42} L ${x + 100} ${roofY - 42} Q ${x + 70} ${roofY - 40} ${x + 40} ${roofY - 50} Z`}
        fill={INK.rustLight}
        opacity={0.9}
      />
    </g>
  );
};

// 一串燈籠：繩子是一條下垂的弧，燈籠掛在弧上
const LANTERN_N = 11;
const rope = (t) => {
  const x = -40 + t * (W + 80);
  // 兩端掛在畫面外、中間垂下來：sin 的半個週期
  const y = 196 + 64 * Math.sin(Math.PI * t);
  return [x, y];
};
const Lanterns = () => (
  <g>
    <path
      d={`M ${Array.from({ length: 41 }, (_, i) => rope(i / 40).map((v) => v.toFixed(1)).join(' ')).join(' L ')}`}
      fill="none"
      stroke={INK.ink}
      strokeWidth={2}
    />
    {Array.from({ length: LANTERN_N }, (_, i) => {
      const [x, y] = rope((i + 0.5) / LANTERN_N);
      return (
        <motion.g
          key={i}
          style={{ originX: `${x}px`, originY: `${y}px` }}
          animate={{ rotate: [0, 3, 0, -3, 0] }}
          transition={{ duration: 5 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
        >
          <line x1={x} y1={y} x2={x} y2={y + 12} stroke={INK.ink} strokeWidth={1.5} />
          <ellipse cx={x} cy={y + 30} rx={17} ry={20} fill={INK.rustLight} opacity={0.4} filter="url(#os-glow)" />
          <ellipse cx={x} cy={y + 30} rx={14} ry={18} fill={i % 2 ? INK.rust : INK.rustLight} />
          <rect x={x - 8} y={y + 10} width={16} height={4} rx={1} fill={INK.ink} />
          <rect x={x - 8} y={y + 46} width={16} height={4} rx={1} fill={INK.ink} />
        </motion.g>
      );
    })}
  </g>
);

// 一層紙，捲動時往上移 lift px
const Layer = ({ progress, lift, children }) => {
  const y = useTransform(progress, [0, 1], [lift, -lift]);
  return <motion.g style={{ y }}>{children}</motion.g>;
};
Layer.propTypes = { progress: PropTypes.object, lift: PropTypes.number, children: PropTypes.node };

const OldStreet = ({ progress }) => {
  const fid = `os${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <filter id="os-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id={fid} x="-5%" y="-20%" width="110%" height="140%">
          <feDropShadow dx="0" dy="-3" stdDeviation="5" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* 月亮：一張撕過的圓紙 */}
      <Layer progress={progress} lift={10}>
        <circle cx={1330} cy={92} r={70} fill={INK.paper} opacity={0.08} filter="url(#os-glow)" />
        <path d={roughCircle(1330, 92, 42, { amp: 1.5, step: 6, seed: 4 })} fill={INK.paper} opacity={0.9} />
      </Layer>

      {/* 遠山 */}
      <Layer progress={progress} lift={20}>
        <path d={cloudEdge(300, { minR: 90, maxR: 220, seed: 6, width: W, height: H, jitter: 50, flat: 1.25 })} fill={NIGHT.far} />
      </Layer>

      {/* 街屋與廟 */}
      <Layer progress={progress} lift={40}>
        <g filter={`url(#${fid})`}>
          {HOUSES.map(([x, w, h, kind, seed], i) => (
            <House key={x} x={x} w={w} h={h} kind={kind} seed={seed} alt={i % 2 === 1} />
          ))}
          <Temple />
        </g>
      </Layer>

      {/* 燈籠 */}
      <Layer progress={progress} lift={70}>
        <Lanterns />
      </Layer>

      {/* 街面 */}
      <path d={roughPoly([[-20, BASE], [W + 20, BASE], [W + 20, H + 20], [-20, H + 20]], { amp: 2, step: 14, seed: 9 })} fill={NIGHT.ground} filter={`url(#${fid})`} />
    </svg>
  );
};
OldStreet.propTypes = { progress: PropTypes.object.isRequired };

export default OldStreet;
