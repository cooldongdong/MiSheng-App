// 首頁的段落清單：頂部導覽列和每一段開頭的小標籤**共用這一份**。
//
// 參考 coolmap.tw：它每一段開頭的標籤，字跟頂部導覽列一字不差，
// 點導覽列跳過去，第一眼看到的就是同一個詞，馬上知道到了哪裡。
// 兩邊各寫一份的話，改了一邊另一邊不會跟著改，所以只留這一份。
export const SECTIONS = [
  { id: 'how', label: '怎麼做' },
  { id: 'onsite', label: '為實境而生' },
  { id: 'studio', label: '邊做邊玩' },
  { id: 'cases', label: '作品' },
  { id: 'start', label: '開始' },
  { id: 'faq', label: '常見問題' },
]

export const labelOf = (id) => SECTIONS.find((s) => s.id === id)?.label;
