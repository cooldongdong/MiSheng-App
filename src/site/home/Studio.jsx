import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, useTheme } from '@mui/material';
import { useInView, useReducedMotion } from 'motion/react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import PhoneFrame from './PhoneFrame';
import PlayerScreen from './PlayerScreen';
import Eyebrow from './Eyebrow';
import Window from './BrowserWindow';
import Libai from './art/Libai';
import Mizhiyin from './art/Mizhiyin';

// 第三段：邊做邊玩。/create 的三欄——左邊是資料來源、中間是遊戲、右邊是流程圖。
//
// 首頁原本只在「試試看」講到 validator，/create 最有用的流程圖完全沒出現。
// 流程圖的價值不在「看」，在「點了就跳」：做到第 300 列的分支要驗，不必從頭點 40 次對白
//（brainstorming insights 2026-07-22）。所以這裡的節點是真的能點的，點了手機就跳到那一頁。
//
// 節點的長相照 studio/FlowMap.jsx：圓角框、左邊一條 model 色、上面一行 model、下面一行內容；
// 章節錨點（GameStart／MissionStart）是實心底。顏色直接吃 theme 的 model／canvas／node／edge token，
// 跟 /create 同一份（shared/flowPalette.js），深淺模式一起換（model 色走 useTheme，見 Node）。
// 內容取自 demo rundown 表的開頭，到第一關「介紹 rundown 表」為止，id 照表裡的 id 欄。

const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const W = 196;
const H = 54;

// x、y 是 SVG 座標；id 是 demo rundown 表的 id 欄；page 是點了之後手機要畫的那一頁。
// 20 那一格跟真的流程圖一樣把一長串連續對白併成一格（×29）
const NODES = [
  { id: 1, model: 'GameStart', x: 112, y: 16, body: 'MiSheng 的多列宇宙', page: { model: 'GameStart', title: 'MiSheng 的多列宇宙', art: Libai } },
  { id: 2, model: 'Talk', x: 112, y: 106, body: '謎之音：你醒啦！', page: { model: 'Talk', speaker: '謎之音', text: '你醒啦！' } },
  {
    id: 6,
    model: 'CustomValueInput',
    x: 112,
    y: 196,
    body: '你要取什麼酷酷的名字呢？',
    page: { model: 'CustomValueInput', speaker: '謎之音', text: '你要取什麼酷酷的名字呢？', input: '小白' },
  },
  {
    id: 12,
    model: 'Quiz',
    x: 112,
    y: 286,
    body: '白話版，還是遊戲體驗版？',
    page: {
      model: 'Quiz',
      speaker: '旁白',
      text: '你想聽白話版的還是有遊戲體驗版的？',
      options: ['白話版', '遊戲體驗版'],
    },
  },
  {
    id: 15,
    model: 'Talk',
    x: 0,
    y: 396,
    body: '旁白：白話版就是…',
    page: { model: 'Talk', speaker: '旁白', text: '白話版就是你現在在體驗 MiSheng 裡的 demo 遊戲。' },
  },
  {
    id: 20,
    last: 48,
    merged: 29,
    model: 'Talk',
    x: 224,
    y: 396,
    body: '旁白：有遊戲體驗版的故事…',
    page: { model: 'Talk', speaker: '旁白', text: '有遊戲體驗版的故事就是，你現在人在 MiSheng 多列宇宙中的 demo 宇宙。' },
  },
  {
    id: 49,
    model: 'MissionStart',
    mission: 1,
    x: 112,
    y: 486,
    body: '介紹 rundown 表',
    page: { model: 'MissionStart', title: '介紹 rundown 表', art: Mizhiyin },
  },
];
const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
// [從, 到, 種類, 標籤]。15 → 20 中間其實還隔一題「再了解一下遊戲體驗版好了」，這裡併成一條跳轉
const EDGES = [
  [1, 2, 'seq'],
  [2, 6, 'seq'],
  [6, 12, 'seq'],
  [12, 15, 'option', '白話版'],
  [12, 20, 'option', '遊戲體驗版'],
  [15, 20, 'jump'],
  [20, 49, 'seq'],
];
const VB_W = 420;
const VB_H = 556;

const v = (path) => `var(--mui-palette-${path})`;
const ANCHOR = new Set(['GameStart', 'MissionStart']);

const Edge = ({ from, to, type, label }) => {
  const a = byId[from];
  const b = byId[to];
  const x1 = a.x + W / 2;
  const y1 = a.y + H;
  const x2 = b.x + W / 2;
  const y2 = b.y;
  const my = (y1 + y2) / 2;
  const d = `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
  const color = v(`edge-${type}`);
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={type === 'seq' ? 1.5 : 1.8}
        strokeDasharray={type === 'jump' ? '5 4' : undefined}
      />
      {label && (
        <g transform={`translate(${(x1 + x2) / 2}, ${my})`}>
          <rect x={-label.length * 6 - 8} y={-10} width={label.length * 12 + 16} height={20} rx={10} fill={v('canvas-surface')} stroke={color} />
          <text textAnchor="middle" y={4} fontSize="11" fill={color}>
            {label}
          </text>
        </g>
      )}
    </g>
  );
};
Edge.propTypes = { from: PropTypes.number, to: PropTypes.number, type: PropTypes.string, label: PropTypes.string };

const Node = ({ n, active, onPick }) => {
  // model 的顏色是三層深的值（model.color.Talk），MUI 不會替它產生 CSS 變數；
  // 跟 FlowMap.jsx 一樣用 useTheme() 拿「目前色彩模式」的 palette，切換深淺時會跟著重算
  const { palette } = useTheme();
  const color = palette.model.color[n.model];
  const fillTint = palette.model.tint[n.model];
  const anchor = ANCHOR.has(n.model);
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`第 ${n.id} 列：${n.model}，${n.body}`}
      aria-pressed={active}
      onClick={() => onPick(n.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPick(n.id);
        }
      }}
      style={{ cursor: 'pointer', outline: 'none' }}
    >
      {active && (
        <rect x={n.x - 5} y={n.y - 5} width={W + 10} height={H + 10} rx={13} fill="none" stroke={color} strokeWidth={2.5} opacity={0.45} />
      )}
      <rect
        x={n.x}
        y={n.y}
        width={W}
        height={H}
        rx={10}
        fill={anchor ? color : active ? v('canvas-surface') : fillTint}
        stroke={active || anchor ? color : v('canvas-dot')}
        strokeWidth={active ? 2 : 1}
      />
      {!anchor && <rect x={n.x} y={n.y + 10} width={3} height={H - 20} rx={1.5} fill={color} />}
      <text x={n.x + 16} y={n.y + 21} fontSize="11" fill={anchor ? v('node-anchorBadge') : color}>
        {/* 照 flowLayout.js 的 nodeTitle：併起來的格子寫 ×n，有關卡的寫關卡幾 */}
        {n.model + (n.merged ? ` ×${n.merged}` : '') + (n.mission ? `\u3000·\u3000關卡 ${n.mission}` : '')}
      </text>
      <text x={n.x + W - 12} y={n.y + 21} fontSize="10" fill={anchor ? v('node-anchorSub') : v('node-sub')} textAnchor="end">
        {n.last ? `${n.id}–${n.last}` : n.id}
      </text>
      <text
        x={n.x + 16}
        y={n.y + 40}
        fontSize="12.5"
        fontWeight={anchor ? 600 : 400}
        fill={anchor ? v('node-anchorInk') : v('node-ink')}
      >
        {n.body}
      </text>
    </g>
  );
};
Node.propTypes = { n: PropTypes.object, active: PropTypes.bool, onPick: PropTypes.func };

// 自動播放的順序：照遊戲往下走，走到 Quiz 選「遊戲體驗版」那一支
const TOUR = [1, 2, 6, 12, 20, 49];

const POINTS = [
  { Icon: AccountTreeRoundedIcon, title: '流程圖，點了就跳', note: '幾百列的遊戲，想驗第 300 列的分支，不用從頭點 40 次對白。' },
  { Icon: ErrorOutlineRoundedIcon, title: '填錯了，指出哪一格', note: '角色名字打錯、跳轉指到不存在的列，檢查會告訴你是哪張表、第幾列。' },
  { Icon: LockRoundedIcon, title: '檔案不離開你的電腦', note: '也可以直接選本機的資料夾，全部在瀏覽器裡讀。關掉網路再試一次，一樣能玩。' },
];

const Studio = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [at, setAt] = useState(TOUR[0]);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || !inView || reduce) return undefined;
    const id = setTimeout(() => setAt((cur) => TOUR[(TOUR.indexOf(cur) + 1) % TOUR.length]), 2600);
    return () => clearTimeout(id);
  }, [at, auto, inView, reduce]);

  const pick = (id) => {
    setAt(id);
    setAuto(false);
  };
  const node = byId[at];

  return (
    <Box component="section" id="studio" ref={ref} sx={{ px: 2, py: { xs: 10, md: 16 } }}>
      <Box sx={{ maxWidth: 1160, mx: 'auto' }}>
        <Eyebrow section="studio" />
        <Typography
          component="h2"
          sx={{ fontWeight: 900, fontSize: { xs: '1.7rem', md: '2.6rem' }, color: 'text.primary', lineHeight: 1.3 }}
        >
          貼上連結，當場就能試玩。
        </Typography>
        <Typography sx={{ color: 'text.secondary', mt: 2, lineHeight: 1.9, maxWidth: 600 }}>
          不用帳號、不用金鑰。改完試算表，重新整理就看到。流程圖點哪一格，遊戲就跳到哪一頁。
        </Typography>

        <Box sx={{ mt: 5 }}>
          <Window title="misheng.app/create" bodySx={{ p: { xs: 1.5, sm: 2.5 }, minHeight: 0, display: 'block' }}>
            <Box
              sx={{
                display: 'grid',
                // 窄螢幕只剩手機＋流程圖上下疊；手機縮到 180，兩樣加起來差不多一屏，
                // 點流程圖的時候還看得到上面的手機在換頁。平板寬度就並排
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'auto minmax(0, 1fr)', md: '210px auto minmax(0, 1fr)' },
                gap: { xs: 1.5, md: 3 },
                alignItems: 'center',
              }}
            >
              {/* 左：資料來源 */}
              <Box sx={{ display: { xs: 'none', md: 'block' }, alignSelf: 'start' }}>
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 1 }}>試算表連結</Typography>
                <Box
                  sx={{
                    px: 1.25,
                    py: 1,
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'divider',
                    fontFamily: MONO,
                    fontSize: '0.72rem',
                    color: 'text.secondary',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                  }}
                >
                  docs.google.com/spreadsheets/d/1x…
                </Box>
                <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.75, color: 'success.main', fontSize: '0.85rem', fontWeight: 700 }}>
                  <CheckRoundedIcon sx={{ fontSize: 18 }} />
                  檢查通過
                </Box>
                <Box sx={{ mt: 2, fontSize: '0.75rem', color: 'text.secondary', lineHeight: 2 }}>
                  {['rundown', 'character', 'mission', 'prop', 'hint', 'story', 'config'].map((t) => (
                    <Box key={t} sx={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO }}>
                      <span>{t}</span>
                      <CheckRoundedIcon sx={{ fontSize: 14, color: 'success.main' }} />
                    </Box>
                  ))}
                </Box>
              </Box>

              {/* 中：遊戲 */}
              <Box sx={{ justifySelf: 'center' }}>
                <PhoneFrame width={{ xs: 180, sm: 210, md: 240 }}>
                  <PlayerScreen page={node.page} />
                </PhoneFrame>
              </Box>

              {/* 右：流程圖 */}
              <Box
                sx={{
                  borderRadius: '12px',
                  bgcolor: 'canvas.bg',
                  border: '1px solid',
                  borderColor: 'divider',
                  backgroundImage: `radial-gradient(${v('canvas-dot')} 1px, transparent 1px)`,
                  backgroundSize: '18px 18px',
                  p: { xs: 1, md: 2 },
                }}
              >
                <svg
                  viewBox={`-12 0 ${VB_W + 24} ${VB_H}`}
                  width="100%"
                  style={{ display: 'block', maxHeight: 560, fontFamily: 'inherit' }}
                  role="group"
                  aria-label="流程圖：點一個方塊，遊戲跳到那一列"
                >
                  {EDGES.map(([from, to, type, label]) => (
                    <Edge key={`${from}-${to}`} from={from} to={to} type={type} label={label} />
                  ))}
                  {NODES.map((n) => (
                    <Node key={n.id} n={n} active={n.id === at} onPick={pick} />
                  ))}
                </svg>
              </Box>
            </Box>
          </Window>
        </Box>

        <Box
          sx={{
            mt: 5,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: { xs: 3, md: 4 },
          }}
        >
          {POINTS.map(({ Icon, title, note }) => (
            <Box key={title} sx={{ display: 'grid', gridTemplateColumns: '28px 1fr', columnGap: 1.5 }}>
              <Icon sx={{ color: 'secondary.main', fontSize: 24, mt: '2px' }} />
              <Box>
                <Typography sx={{ fontWeight: 800, color: 'text.primary' }}>{title}</Typography>
                <Typography sx={{ color: 'text.secondary', mt: 0.5, lineHeight: 1.8, fontSize: '0.95rem' }}>{note}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default Studio;
