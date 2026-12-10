import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useInView, useReducedMotion, useScroll } from 'motion/react';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import TipsAndUpdatesRoundedIcon from '@mui/icons-material/TipsAndUpdatesRounded';
import SpellcheckRoundedIcon from '@mui/icons-material/SpellcheckRounded';
import PhoneFrame from './PhoneFrame';
import PlayerScreen from './PlayerScreen';
import Eyebrow from './Eyebrow';
import CloudEdge from './CloudEdge';
import OldStreet from './art/OldStreet';
import Libai from './art/Libai';
import Mizhiyin from './art/Mizhiyin';
import { PropCameraArt, PropOverlayArt } from './art/PropArt';
import { tint } from './tint';

// 第二段：為實境而生。整頁唯一的視覺高點：背景是一整片疊紙剪的老街夜景（art/OldStreet）。
//
// 首頁原本有五段在講同一句話（填試算表，手機就變），卻沒有一段講「為什麼選它」。
// 這段放的是一般問答遊戲工具沒有、**走到現場玩才用得到**的東西——
// 它們原本散在「道具」「導覽列」兩段的小字裡（那兩段已拿掉，細節回到文件）。
//
// 每一項對應播放器真的做得到的事（docs/sheet/prop.md、hint.md、mission.md）：
//   掃碼開玩      不用下載 App、不用註冊
//   道具對準現場  Camera／Overlay
//   提示自己來    hint 的 timer＋導覽列紅點
//   差一點的答案  mission 的 similarAnswer
// 內容只用首頁已經出現過的「旁白的字謎」，不放 demo 後面幾關的東西。

const PAGE = 'var(--mui-palette-background-default)'; // 頁面底色：前後段落的那張紙

const FEATURES = [
  {
    key: 'qr',
    short: '掃碼',
    Icon: QrCode2RoundedIcon,
    title: '掃一下就開玩',
    note: '不用下載 App、不用註冊。QR code 印出來貼在現場，玩家拿手機一掃，遊戲直接在瀏覽器打開。',
    page: { model: 'GameStart', title: 'MiSheng 的多列宇宙', art: Libai },
  },
  {
    key: 'props',
    short: '道具',
    Icon: CameraAltRoundedIcon,
    title: '道具拿去對準現場',
    note: '相機套上你做的框，或把半透明的圖疊在相機畫面上，對準牆上的匾額、地上的紋路。現場本身就是謎題的一部分。',
    page: {
      model: 'PropPage',
      props: [
        { title: '透明片', Art: PropOverlayArt },
        { title: '相機框', Art: PropCameraArt },
      ],
    },
  },
  {
    key: 'hint',
    short: '提示',
    Icon: TipsAndUpdatesRoundedIcon,
    title: '卡住了，提示自己會來',
    note: '提示可以設定進關幾分鐘後自動打開，導覽列冒出紅點提醒。卡關的隊伍不會一直卡在原地。',
    page: {
      model: 'HintPage',
      hints: [
        { speaker: '旁白', text: '先把「牛」寫出來，看看尾巴在哪裡。' },
        { locked: true, minutes: 3 },
      ],
    },
  },
  {
    key: 'similar',
    short: '近似答案',
    Icon: SpellcheckRoundedIcon,
    title: '差一點的答案，有不一樣的回應',
    note: '玩家打了很接近的答案，跟他說差在哪裡，而不是一句「答錯了」。卡關的地方，變成引導的地方。',
    page: {
      model: 'MissionAnswerInput',
      title: '旁白的字謎',
      art: Mizhiyin,
      input: '牛',
      feedback: '方向對了！牛的尾巴被咬掉之後，還剩下什麼？別忘了那一口。',
    },
  },
];

const OnSite = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  // 夜景的視差：這一段從進畫面到離開畫面 0→1
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });

  // 看得到才自己輪；點過任何一項就交給使用者。差一點的答案那頁要等打完字、跳出框，停久一點
  useEffect(() => {
    if (!auto || !inView || reduce) return undefined;
    const ms = FEATURES[i].key === 'similar' ? 6500 : 4200;
    const id = setTimeout(() => setI((n) => (n + 1) % FEATURES.length), ms);
    return () => clearTimeout(id);
  }, [i, auto, inView, reduce]);

  const f = FEATURES[i];
  const pick = (n) => {
    setI(n);
    setAuto(false);
  };
  // 提示那一項以外，導覽列的提示鈕掛著紅點：跟「自己會來」那句對得上
  const page = { ...f.page, badges: { hint: f.key === 'hint' ? 0 : 1 } };

  return (
    <Box
      component="section"
      id="onsite"
      ref={ref}
      sx={{
        position: 'relative',
        // clip 而不是 hidden：hidden 會讓這一段變成捲動容器，右邊手機的 sticky 就失效
        overflow: 'clip',
        px: 2,
        pt: { xs: 14, md: 24 },
        pb: { xs: '320px', md: '470px' },
        // 夜空：固定的藍灰墨，深淺模式都一樣（這一段是插畫，不跟著翻，理由見 art/palette.js）
        background: 'linear-gradient(180deg, #151d22 0%, #1f2b32 45%, #2f414b 100%)',
      }}
    >
      {/* 上緣：上一段的紙垂下來蓋住夜空的頂；下緣同一張紙從街面底下長上來，接回下一段 */}
      <CloudEdge side="top" fill={PAGE} seed={4} />
      <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: { xs: 340, md: 560 } }}>
        <OldStreet progress={scrollYProgress} />
      </Box>
      <CloudEdge side="bottom" fill={PAGE} seed={9} height={{ xs: 28, md: 48 }} />

      {/* 這一段固定是夜色，所以裡面的字、標籤、手機一律用深色模式的 token——
          theme 的 colorSchemeSelector: 'data' 產出的是 [data-dark]（量過），掛在這一層就只換這一塊 */}
      <Box
        data-dark=""
        sx={{
          position: 'relative',
          zIndex: 2,
          color: 'text.primary',
          maxWidth: 1160,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) auto' },
          gap: { xs: 4, md: 8 },
          alignItems: 'start',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Eyebrow section="onsite" />
          <Typography
            component="h2"
            sx={{ fontWeight: 900, fontSize: { xs: '1.7rem', md: '2.6rem' }, color: 'text.primary', lineHeight: 1.3 }}
          >
            做給走到現場
            <br />
            玩的遊戲。
          </Typography>
          <Typography sx={{ color: 'text.secondary', mt: 2, lineHeight: 1.9, maxWidth: 560 }}>
            實境解謎的玩家站在街上、廟前、車站裡，手上只有一支手機。這幾件事，謎生都幫你想好了。
          </Typography>

          <Box
            component="ul"
            role="tablist"
            aria-label="為實境設計的功能"
            sx={{ display: { xs: 'none', md: 'block' }, listStyle: 'none', p: 0, m: 0, mt: 5, maxWidth: 560 }}
          >
            {FEATURES.map(({ key, Icon, title, note }, n) => {
              const on = n === i;
              return (
                <Box component="li" key={key} sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
                  <Box
                    component="button"
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => pick(n)}
                    sx={{
                      all: 'unset',
                      boxSizing: 'border-box',
                      cursor: 'pointer',
                      width: '100%',
                      display: 'grid',
                      gridTemplateColumns: '40px 1fr',
                      columnGap: 1.75,
                      alignItems: 'center',
                      py: 2,
                      color: on ? 'text.primary' : 'text.secondary',
                      transition: 'color 200ms',
                      '&:hover': { color: 'text.primary' },
                      '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main', outlineOffset: 2 },
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: on ? 'secondary.main' : tint('secondary', 0.1),
                        color: on ? 'secondary.contrastText' : 'secondary.main',
                        transition: 'background-color 200ms, color 200ms',
                      }}
                    >
                      <Icon sx={{ fontSize: 22 }} />
                    </Box>
                    <Box component="span" sx={{ fontWeight: on ? 800 : 600, fontSize: '1.1rem' }}>
                      {title}
                    </Box>
                    {/* 說明只展開選中的那一項：高度用 grid 0fr→1fr 撐，不量高度 */}
                    <Box
                      sx={{
                        gridColumn: 2,
                        display: 'grid',
                        gridTemplateRows: on ? '1fr' : '0fr',
                        transition: 'grid-template-rows 300ms ease',
                      }}
                    >
                      <Box sx={{ overflow: 'hidden' }}>
                        <Typography sx={{ pt: 0.75, color: 'text.secondary', lineHeight: 1.8, fontSize: '0.95rem' }}>
                          {note}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>

          {/* 窄螢幕：四顆圖示分頁＋一段固定高度的說明，手機緊接在下面。
              桌機那種手風琴在手機上會讓說明一開一合，把下面的手機推上推下；
              而且手機排在四項全部之後，讀完一項要往下捲才看得到它對應的畫面 */}
          <Box sx={{ display: { xs: 'block', md: 'none' }, mt: 4, maxWidth: 560 }}>
            <Box role="tablist" aria-label="為實境設計的功能" sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1 }}>
              {FEATURES.map(({ key, Icon, short }, n) => {
                const on = n === i;
                return (
                  <Box
                    key={key}
                    component="button"
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => pick(n)}
                    sx={{
                      all: 'unset',
                      boxSizing: 'border-box',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 0.75,
                      py: 1.25,
                      borderRadius: '14px',
                      fontSize: '0.8rem',
                      fontWeight: on ? 800 : 600,
                      color: on ? 'text.primary' : 'text.secondary',
                      bgcolor: on ? tint('secondary', 0.16) : 'transparent',
                      transition: 'background-color 200ms, color 200ms',
                      '&:focus-visible': { outline: '2px solid', outlineColor: 'secondary.main' },
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '12px',
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: on ? 'secondary.main' : tint('secondary', 0.1),
                        color: on ? 'secondary.contrastText' : 'secondary.main',
                        transition: 'background-color 200ms, color 200ms',
                      }}
                    >
                      <Icon sx={{ fontSize: 22 }} />
                    </Box>
                    {short}
                  </Box>
                );
              })}
            </Box>
            {/* 說明疊在同一格裡、只顯示選中的那段：高度取最長的那段，切換時下面的手機不會跳 */}
            <Box sx={{ display: 'grid', mt: 2.5 }}>
              {FEATURES.map(({ key, title, note }, n) => (
                <Box
                  key={key}
                  aria-hidden={n !== i}
                  sx={{ gridArea: '1 / 1', opacity: n === i ? 1 : 0, transition: 'opacity 250ms' }}
                >
                  <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: 'text.primary' }}>{title}</Typography>
                  <Typography sx={{ mt: 0.75, color: 'text.secondary', lineHeight: 1.8, fontSize: '0.95rem' }}>
                    {note}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box sx={{ justifySelf: 'center', position: { md: 'sticky' }, top: { md: 96 } }}>
          <PhoneFrame width={{ xs: 'min(230px, 60vw)', md: 280 }}>
            {/* 不給 key：只讓遊戲區換頁，導覽列留在原地（PlayerScreen 裡照 model 淡入淡出）*/}
            <PlayerScreen page={page} />
          </PhoneFrame>
        </Box>
      </Box>
    </Box>
  );
};

export default OnSite;
