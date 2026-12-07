export const CROP_DEFS = {
  carrot: { name: 'Cà Rốt', icon: '🥕', growSec: 14, buyCost: 10, sellGold: 22, hp: 1, color: 0xe67e22 },
  tomato: { name: 'Cà Chua', icon: '🍅', growSec: 20, buyCost: 25, sellGold: 52, hp: 2, color: 0xe74c3c },
  potato: { name: 'Khoai Tây', icon: '🥔', growSec: 26, buyCost: 50, sellGold: 98, hp: 3, color: 0xd4a359 },
  watermelon: { name: 'Dưa Hấu', icon: '🍉', growSec: 34, buyCost: 90, sellGold: 175, hp: 4, color: 0x27ae60 },
  pumpkin: { name: 'Bí Ngô', icon: '🎃', growSec: 42, buyCost: 150, sellGold: 290, hp: 5, color: 0xf39c12 },
  dragon_fruit: {
    name: 'Thanh Long Rồng Đá',
    icon: '🐉',
    growSec: 36,
    buyCost: 0,
    sellGold: 420,
    hp: 6,
    color: 0xff4757,
    rare: true
  },
  frost_berry: {
    name: 'Quả Băng Linh Hồn',
    icon: '🫐',
    growSec: 28,
    buyCost: 0,
    sellGold: 280,
    hp: 4,
    color: 0x48dbfb,
    rare: true
  }
};

export const HOTBAR_ITEMS = [
  { key: 'tool', icon: '🔱', label: 'Đinh Ba' },
  { key: 'carrot', icon: '🥕', label: 'Hạt Cà Rốt' },
  { key: 'tomato', icon: '🍅', label: 'Hạt Cà Chua' },
  { key: 'potato', icon: '🥔', label: 'Hạt Khoai' },
  { key: 'watermelon', icon: '🍉', label: 'Hạt Dưa' },
  { key: 'pumpkin', icon: '🎃', label: 'Hạt Bí Ngô' },
  { key: 'fertilizer', icon: '✨', label: 'Phân Bón' },
  { key: 'pesticide', icon: '🧪', label: 'Trừ Sâu' },
  { key: 'dragon_fruit', icon: '🐉', label: 'Hạt Rồng', rare: true },
  { key: 'frost_berry', icon: '🫐', label: 'Hạt Băng', rare: true }
];

export const COMPASS_CELLS = [
  { key: 'north-west', label: 'NW • Tây Bắc', fx: -0.707, fz: -0.707 },
  { key: 'north', label: 'N • Bắc', fx: 0, fz: -1 },
  { key: 'north-east', label: 'NE • Đông Bắc', fx: 0.707, fz: -0.707 },
  { key: 'west', label: 'W • Tây', fx: -1, fz: 0 },
  { key: 'center', label: '360° Xoay', center: true },
  { key: 'east', label: 'E • Đông', fx: 1, fz: 0 },
  { key: 'south-west', label: 'SW • Tây Nam', fx: -0.707, fz: 0.707 },
  { key: 'south', label: 'S • Nam', fx: 0, fz: 1 },
  { key: 'south-east', label: 'SE • Đông Nam', fx: 0.707, fz: 0.707 }
];

export const WORD_BANK = [
  { w: 'CARROT', m: 'Củ Cà Rốt', clue: 'Củ màu cam giòn ngọt, tăng 10% chí mạng cho Xạ Thủ' },
  { w: 'TOMATO', m: 'Quả Cà Chua', clue: 'Quả mọng đỏ nấu canh trứng, món tủ của Sát Thủ' },
  { w: 'PUMPKIN', m: 'Quả Bí Ngô', clue: 'Quả khổng lồ 5 HP giáp cứng của Hộ Vệ' },
  { w: 'MELON', m: 'Quả Dưa Hấu', clue: 'Vỏ xanh ruột đỏ mọng nước giải nhiệt mùa hè' },
  { w: 'POTATO', m: 'Củ Khoai Tây', clue: 'Củ vàng bùi béo mọc dưới lòng đất' },
  { w: 'HARVEST', m: 'Vụ Thu Hoạch', clue: 'Hoạt động gặt hái nông sản khi cây chín vàng' },
  { w: 'ORCHARD', m: 'Vườn Cây Ăn Quả', clue: 'Khu vườn rộng trồng nhiều cây trái ngọt' },
  { w: 'GARLIC', m: 'Củ Tỏi', clue: 'Gia vị thơm nồng xua đuổi tà ma và sâu bọ' },
  { w: 'MANGO', m: 'Quả Xoài Chín', clue: 'Trái vàng thơm lừng đặc sản miền nhiệt đới' },
  { w: 'FARMER', m: 'Người Nông Dân', clue: 'Nhân vật đội nón rơm cầm đinh ba chăm sóc nông trại' },
  { w: 'SPROUT', m: 'Mầm Non', clue: 'Chồi xanh mới nhú lên từ hạt giống dưới đất' },
  { w: 'VILLAGE', m: 'Ngôi Làng Quê', clue: 'Nơi yên bình có chợ quê, cánh đồng và mái nhà ngói đỏ' }
];

export const PEST_QUIZZES = [
  { word: 'TOMATO', correct: 'Quả Cà Chua', wrongs: ['Củ Khoai Tây', 'Quả Bí Ngô', 'Củ Hành Tây'] },
  { word: 'HARVEST', correct: 'Thu Hoạch Mùa Màng', wrongs: ['Đóng Băng', 'Ngủ Đông', 'Bỏ Hoang'] },
  { word: 'SPROUT', correct: 'Mầm Cây Non', wrongs: ['Hòn Đá Tảng', 'Đám Mây Đen', 'Ngọn Đuốc'] },
  { word: 'ORCHARD', correct: 'Vườn Cây Ăn Quả', wrongs: ['Hang Động Tối', 'Sa Mạc Cát', 'Đỉnh Núi Tuyết'] },
  { word: 'FERTILE', correct: 'Màu Mỡ, Tốt Tươi', wrongs: ['Khô Cằn', 'Độc Hại', 'Băng Giá'] }
];

export const ENCHANTMENT_DEFS = {
  swirling: {
    id: 'swirling',
    icon: '🌀',
    name: 'Chém Xoáy',
    tag: 'AOE',
    maxLevel: 3,
    desc: (lv) => `Đòn thứ 3 tạo sóng xoáy diện rộng (+${lv * 2} sát thương AOE).`
  },
  dynamo: {
    id: 'dynamo',
    icon: '⚡',
    name: 'Động Năng',
    tag: 'Lăn né',
    maxLevel: 3,
    desc: (lv) =>
      `Sau khi lăn né, đòn kế tăng ${Math.round((1.35 + lv * 0.3) * 100)}% sát thương & kéo dài cửa sổ buff.`
  },
  ricochet: {
    id: 'ricochet',
    icon: '🏹',
    name: 'Bật Nảy',
    tag: 'Tầm xa',
    maxLevel: 3,
    desc: (lv) =>
      `Tên Xạ Thủ nảy thêm ${lv} mục tiêu; cận chiến có ${30 + (lv - 1) * 20}% phóng tia phụ.`
  },
  leeching: {
    id: 'leeching',
    icon: '❤️',
    name: 'Hút Sinh Lực',
    tag: 'Hồi máu',
    maxLevel: 3,
    desc: (lv) =>
      `Hạ quái có ${35 + (lv - 1) * 25}% hồi +${lv >= 2 ? 2 : 1} HP (Lv.3 thêm +2 Max HP).`
  },
  soul_siphon: {
    id: 'soul_siphon',
    icon: '✨',
    name: 'Hấp Thụ Linh Hồn',
    tag: 'Cổ Vật',
    maxLevel: 3,
    desc: (lv) => `+${lv * 50}% Linh Hồn nhận được & giảm ${12 + (lv - 1) * 10}% hồi chiêu Cổ Vật.`
  },
  crit_harvest: {
    id: 'crit_harvest',
    icon: '🌾',
    name: 'Mùa Vàng Chí Mạng',
    tag: 'Chí mạng',
    maxLevel: 3,
    desc: (lv) =>
      `+${12 + (lv - 1) * 10}% tỉ lệ chí mạng, +${(lv * 0.25).toFixed(2)}x sát thương chí mạng & tăng rớt hạt.`
  }
};

export const FARM_BUFF_RECIPES = [
  {
    id: 'carrot_tomato_soup',
    icon: '🥗',
    name: 'Súp Cà Rốt & Cà Chua',
    cost: { carrot: 1, tomato: 1 },
    desc: '+25% Tốc đánh & hồi đầy HP trong Hang Động',
    buffKey: 'swiftSoup'
  },
  {
    id: 'pumpkin_aegis',
    icon: '🎃',
    name: 'Giáp Bí Ngô Hộ Vệ',
    cost: { pumpkin: 1 },
    desc: '+4 Max HP & vào Hang có sẵn Khiên +3',
    buffKey: 'pumpkinGuard'
  },
  {
    id: 'frost_tea',
    icon: '🫐',
    name: 'Trà Băng Linh Hồn',
    cost: { frost_berry: 1 },
    desc: 'Nạp đầy 100 Linh Hồn & -20% hồi chiêu Cổ Vật',
    buffKey: 'frostFocus',
    rare: true
  },
  {
    id: 'dragon_feast',
    icon: '🐉',
    name: 'Lẩu Thanh Long Rồng Đá',
    cost: { dragon_fruit: 1 },
    desc: '+2 Sát thương cơ bản & +15% Chí Mạng toàn Hang Động',
    buffKey: 'dragonMight',
    rare: true
  }
];
