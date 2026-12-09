import { MotionConfig } from 'motion/react';

import SiteNav from './home/SiteNav';
import Hero from './home/Hero';
import Playground from './home/Playground';
import OnSite from './home/OnSite';
import Studio from './home/Studio';
import Cases from './home/Cases';
import HowTo from './home/HowTo';
import Faq from './home/Faq';
import Outro from './home/Outro';

// 官網首頁。整頁是一條說明線，每一段只回答一個問題：
//   Hero        這是什麼？        → 你的試算表，一列一列飛進玩家的手機
//   Playground  怎麼做？          → 自己改一格看手機變；填錯了，validator 指出哪一格
//   OnSite      跟別的工具差在哪？ → 為實境而生：掃碼開玩、道具對準現場、提示自己來、差一點的答案
//   Studio      做的時候呢？      → /create：貼連結就試玩、流程圖點了就跳、檔案不離開電腦
//   Cases       真的有人用嗎？    → 樹林福德之路、山佳奇緣、多列宇宙
//   HowTo       我要怎麼開始？    → Google 試算表＋/create，或在自己電腦跑（切換＋步驟）
//   Faq         動手之前還想問的  → 要錢嗎、要寫程式嗎、怎麼讓別人玩到、資料去哪（每題都照文件寫）
//   Outro       然後呢？          → 兩個入口
//
// 2026-12 重排：原本有五段都在講「填試算表，手機就變」（運作方式、八種畫面、導覽列、試試看），
// 講的全是怎麼運作，沒有一段講為什麼選它。運作原理壓成 hero＋一段互動，位置讓給三個亮點。
// 八種畫面、導覽列五顆的逐一介紹回到文件。
//
// 顏色仍然一律走 theme 的語意 token（見 git log：首頁曾因寫死 hex 而沒有深色模式）。
// 唯一的強調色是 secondary（鏽橘），它在遊戲裡就是「玩家要按的那個東西」的顏色。
// 插畫另有一套固定的印刷色（home/art/palette.js），不跟著深淺模式翻。
//
// 動畫一律跟隨系統的「減少動態效果」：MotionConfig reducedMotion="user"
// 讓 motion 的位移動畫在那種設定下直接跳到終點；自己寫的 CSS keyframes 各自處理。

const HomeApp = () => (
  <MotionConfig reducedMotion="user">
    {/* 外觀開關住在導覽列的最右邊，仍是右上角，與 /create、/demo 同一個座標 */}
    <SiteNav />
    <Hero />
    <Playground />
    <OnSite />
    <Studio />
    <Cases />
    <HowTo />
    <Faq />
    <Outro />
  </MotionConfig>
);

export default HomeApp;
