// 首頁的段落清單：頂部導覽列和每一段開頭的小標籤**共用這一份**。
//
// 參考 coolmap.tw：它每一段開頭的標籤，字跟頂部導覽列一字不差，
// 點導覽列跳過去，第一眼看到的就是同一個詞，馬上知道到了哪裡。
// 兩邊各寫一份的話，改了一邊另一邊不會跟著改，所以只留這一份。
export const SECTIONS = [
  { id: 'how', label: '運作方式' },
  { id: 'screens', label: '畫面與道具' },
  { id: 'navbar', label: '導覽列' },
  { id: 'try', label: '試試看' },
  { id: 'start', label: '開始' },
  { id: 'why', label: '為什麼' },
];

export const labelOf = (id) => SECTIONS.find((s) => s.id === id)?.label;

// 段落底色：一段「紙」、一段「深一點的紙」交替，換底就知道進了新的一段。
// 用 text.primary 的透明疊層而不是另一個色值：淺色模式疊出來是深一點的紙，
// 深色模式是亮一點的紙，同一行兩邊都成立（理由同 PaperClouds）。
// 邊緣、紙纖維、紙片由 PaperBand 畫，要放在這種 section 的第一個子元素。
// isolation：讓 PaperBand 的 zIndex -1 畫在這一段的底色之上、內容之下。
export const BAND = {
  position: 'relative',
  isolation: 'isolate',
  bgcolor: 'rgba(var(--mui-palette-text-primaryChannel) / 0.035)',
};
