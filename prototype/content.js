"use strict";

const lesson = {
  id: "jiayou-intro-order",
  revision: 1,
  outcome: "JIAYOU-INTRO-ORDER-01",
  status: "draft",
  source: "jiayou_g0",
  rightsStatus: "original_internal",
  sample: {
    hanzi: "请给我一碗面。",
    pinyin: "Qǐng gěi wǒ yì wǎn miàn.",
    meaning: "Cho tôi một bát mì.",
  },
  question: "Bạn muốn gọi hai cốc trà. Bạn sẽ nói câu nào?",
  choices: [
    { id: "one-tea", text: "请给我一杯茶。", feedback: "一杯 là một cốc. Hãy dùng 两杯 để gọi hai cốc." },
    { id: "two-teas", text: "请给我两杯茶。", feedback: "两杯 là hai cốc, còn 茶 là trà. Bạn đã chọn đúng món và số lượng." },
    { id: "two-noodles", text: "请给我两碗面。", feedback: "两碗面 là hai bát mì. Dùng 两杯茶 để gọi hai cốc trà." },
  ],
  answerId: "two-teas",
  answerPinyin: "Qǐng gěi wǒ liǎng bēi chá.",
};
