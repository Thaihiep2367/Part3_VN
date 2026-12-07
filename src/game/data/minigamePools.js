export const WORDLE_POOL = [
  { w: 'APPLE', m: 'Quả Táo Đỏ', hint: 'Quả giòn ngọt màu đỏ hoặc xanh, rất giàu vitamin' },
  { w: 'MELON', m: 'Quả Dưa Lưới / Dưa Hấu', hint: 'Quả tròn mọng nước giải nhiệt mùa hè' },
  { w: 'ONION', m: 'Củ Hành Tây', hint: 'Củ nhiều lớp vỏ mỏng, thái ra dễ cay mắt' },
  { w: 'BERRY', m: 'Quả Mọng (Dâu)', hint: 'Nhóm quả nhỏ mọng nước mọc thành bụi trên đồi' },
  { w: 'LEMON', m: 'Quả Chanh Vàng', hint: 'Quả vỏ vàng vị chua thanh giàu vitamin C' },
  { w: 'PEACH', m: 'Quả Đào Tiên', hint: 'Quả vỏ hồng mịn thơm dịu mùa xuân' },
  { w: 'MANGO', m: 'Quả Xoài Chín', hint: 'Trái vàng nhiệt đới thơm ngọt, hạt dẹt' },
  { w: 'GRAPE', m: 'Chùm Nho Tím', hint: 'Quả mọc thành từng chùm trên giàn leo, dùng ủ rượu vang' },
  { w: 'WHEAT', m: 'Cây Lúa Mì', hint: 'Ngũ cốc chín vàng trên cánh đồng, xay làm bột bánh mì' },
  { w: 'GUAVA', m: 'Quả Ổi Giòn', hint: 'Quả vỏ xanh ruột hồng hoặc trắng rất quen thuộc ở quê Việt' },
  { w: 'CHILI', m: 'Quả Ớt Cay', hint: 'Quả nhỏ màu đỏ rực có vị cay nồng' },
  { w: 'OLIVE', m: 'Quả Ô-liu', hint: 'Quả nhỏ màu xanh hoặc đen dùng ép dầu thượng hạng' },
  { w: 'HERBS', m: 'Rau Thảo Mộc', hint: 'Các loại lá thơm gia vị trồng trong vườn thuốc' },
  { w: 'LOTUS', m: 'Hoa Sen Hồ Quê', hint: 'Loài hoa thanh khiết nở hồng trên mặt hồ nông trại' }
];

export const CLOZE_POOL = [
  {
    s: 'Rabbits really love eating crunchy [ _____ ] from the garden.',
    vi: 'Loài thỏ rất thích ăn những củ [ ... ] giòn ngọt từ khu vườn.',
    opts: ['CARROTS', 'STONES', 'BRICKS', 'TIRES'],
    ans: 0,
    word: 'CARROT',
    meaning: 'Củ Cà Rốt'
  },
  {
    s: 'The chef sliced fresh red [ _____ ] to make homemade pasta sauce.',
    vi: 'Đầu bếp thái những quả [ ... ] đỏ tươi để nấu sốt mì ống.',
    opts: ['TILES', 'TOMATOES', 'SHOES', 'WOOD'],
    ans: 1,
    word: 'TOMATO',
    meaning: 'Quả Cà Chua'
  },
  {
    s: 'Farmers harvest big round [ _____ ] for Halloween Jack-o-lanterns.',
    vi: 'Nông dân thu hoạch những quả [ ... ] tròn lớn để làm lồng đèn Halloween.',
    opts: ['PENCILS', 'GLASS', 'PUMPKINS', 'CABLES'],
    ans: 2,
    word: 'PUMPKIN',
    meaning: 'Quả Bí Ngô'
  },
  {
    s: 'Sweet juicy [ _____ ] with green skin and red flesh cools us in summer.',
    vi: 'Những quả [ ... ] vỏ xanh ruột đỏ mọng nước giúp giải nhiệt mùa hè.',
    opts: ['WATERMELONS', 'HAMMERS', 'PILLOWS', 'JACKETS'],
    ans: 0,
    word: 'MELON',
    meaning: 'Quả Dưa Hấu'
  },
  {
    s: 'Golden [ _____ ] dug from rich soil are fried into crispy French fries.',
    vi: 'Những củ [ ... ] vàng bùi đào từ đất tơi xốp dùng chiên giòn rất ngon.',
    opts: ['CLOUDS', 'BOTTLES', 'POTATOES', 'MIRRORS'],
    ans: 2,
    word: 'POTATO',
    meaning: 'Củ Khoai Tây'
  },
  {
    s: 'Adding roasted [ _____ ] cloves gives stir-fried vegetables a rich aroma.',
    vi: 'Phi thơm vài tép [ ... ] giúp món rau xào dậy mùi hấp dẫn.',
    opts: ['GARLIC', 'PLASTIC', 'SILVER', 'CEMENT'],
    ans: 0,
    word: 'GARLIC',
    meaning: 'Củ Tỏi'
  },
  {
    s: 'Monkeys climb tall tropical trees to pick ripe yellow [ _____ ].',
    vi: 'Những chú khỉ trèo lên cây cao hái những quả [ ... ] chín vàng.',
    opts: ['ROCKETS', 'BANANAS', 'BUCKETS', 'LANTERNS'],
    ans: 1,
    word: 'BANANA',
    meaning: 'Quả Chuối'
  },
  {
    s: 'In autumn, villagers gather in the field to celebrate a bountiful [ _____ ].',
    vi: 'Vào mùa thu, dân làng tụ họp ngoài đồng mừng vụ [ ... ] bội thu.',
    opts: ['BLIZZARD', 'SHADOW', 'HARVEST', 'TRAFFIC'],
    ans: 2,
    word: 'HARVEST',
    meaning: 'Vụ Thu Hoạch'
  }
];

export const SPEED_POOL = [
  { w: 'APPLE', hint: 'Quả màu đỏ giòn ngọt' },
  { w: 'BANANA', hint: 'Quả màu vàng khỉ thích ăn' },
  { w: 'POTATO', hint: 'Củ vàng bùi làm khoai tây chiên' },
  { w: 'CARROT', hint: 'Củ màu cam giàu vitamin A' },
  { w: 'TOMATO', hint: 'Quả mọng đỏ nấu canh trứng' },
  { w: 'PUMPKIN', hint: 'Quả bí khổng lồ mùa lễ hội' },
  { w: 'MELON', hint: 'Quả dưa ngọt mát mùa hè' },
  { w: 'GARLIC', hint: 'Củ gia vị thơm nồng xua sâu bọ' },
  { w: 'MANGO', hint: 'Quả xoài chín vàng miền nhiệt đới' },
  { w: 'ONION', hint: 'Củ hành tây nhiều lớp vỏ' },
  { w: 'LEMON', hint: 'Quả chanh vàng chua thanh' },
  { w: 'CORN', hint: 'Bắp ngô hạt vàng đều tăm tắp' },
  { w: 'GRAPE', hint: 'Chùm nho tím mọng trên giàn' },
  { w: 'PEACH', hint: 'Quả đào hồng thơm dịu' }
];

export const MEMORY_PAIRS_POOL = [
  { id: 'carrot', en: 'CARROT', vi: '🥕 Cà Rốt' },
  { id: 'potato', en: 'POTATO', vi: '🥔 Khoai Tây' },
  { id: 'tomato', en: 'TOMATO', vi: '🍅 Cà Chua' },
  { id: 'melon', en: 'MELON', vi: '🍉 Dưa Hấu' },
  { id: 'pumpkin', en: 'PUMPKIN', vi: '🎃 Bí Ngô' },
  { id: 'apple', en: 'APPLE', vi: '🍎 Quả Táo' },
  { id: 'banana', en: 'BANANA', vi: '🍌 Quả Chuối' },
  { id: 'corn', en: 'CORN', vi: '🌽 Bắp Ngô' },
  { id: 'garlic', en: 'GARLIC', vi: '🧄 Củ Tỏi' },
  { id: 'mango', en: 'MANGO', vi: '🥭 Quả Xoài' },
  { id: 'grape', en: 'GRAPE', vi: '🍇 Chùm Nho' },
  { id: 'lemon', en: 'LEMON', vi: '🍋 Quả Chanh' },
  { id: 'chili', en: 'CHILI', vi: '🌶️ Quả Ớt' },
  { id: 'peach', en: 'PEACH', vi: '🍑 Quả Đào' }
];

export const MINI_WS_PUZZLES = [
  {
    grid: [
      'CORNPL',
      'BXPEAQ',
      'MINTZR',
      'LIMEKW',
      'VGHJDS',
      'TYUIOA'
    ],
    words: [
      ['CORN', '🌽 Bắp Ngô'],
      ['PEA', '🫛 Đậu Hà Lan'],
      ['MINT', '🌿 Bạc Hà'],
      ['LIME', '🍋 Chanh Xanh']
    ]
  },
  {
    grid: [
      'PLUMXK',
      'RICEQZ',
      'BEANWT',
      'PEARLS',
      'NDFGHJ',
      'VBCXZM'
    ],
    words: [
      ['PLUM', '🍑 Quả Mận'],
      ['RICE', '🌾 Hạt Gạo'],
      ['BEAN', '🫘 Hạt Đậu'],
      ['PEAR', '🍐 Quả Lê']
    ]
  },
  {
    grid: [
      'KALEZX',
      'OATSQM',
      'FIGWPL',
      'YAMRTN',
      'BCVDHJ',
      'SDFGHK'
    ],
    words: [
      ['KALE', '🥬 Cải Xoăn'],
      ['OATS', '🌾 Yến Mạch'],
      ['FIG', '🍈 Quả Sung'],
      ['YAM', '🍠 Khoai Mỡ']
    ]
  }
];

export const BOSS_WS_PUZZLES = [
  {
    grid: [
      'PUMPKINM',
      'WAPPLERX',
      'NYBZHFOA',
      'TLSDKQVP',
      'MCARROTE',
      'ZCDMTNWH',
      'MELONOYK',
      'BFHSZNTD'
    ],
    words: [
      ['PUMPKIN', '🎃 Bí Ngô'],
      ['CARROT', '🥕 Cà Rốt'],
      ['APPLE', '🍎 Quả Táo'],
      ['MELON', '🍉 Dưa Lưới']
    ]
  },
  {
    grid: [
      'HARVESTQ',
      'XTOMATOZ',
      'GARLICPW',
      'MANGOLKR',
      'BNVCXZSD',
      'QWERTYUI',
      'ASDFGHJK',
      'POIUYTRE'
    ],
    words: [
      ['HARVEST', '🌾 Thu Hoạch'],
      ['TOMATO', '🍅 Cà Chua'],
      ['GARLIC', '🧄 Củ Tỏi'],
      ['MANGO', '🥭 Quả Xoài']
    ]
  },
  {
    grid: [
      'ORCHARDM',
      'KPOTATOX',
      'ZLEMONQW',
      'VLOTUSNR',
      'BCDFGHJK',
      'MNBVCXZL',
      'QWERTIOP',
      'ASDFGHKL'
    ],
    words: [
      ['ORCHARD', '🌳 Vườn Quả'],
      ['POTATO', '🥔 Khoai Tây'],
      ['LEMON', '🍋 Quả Chanh'],
      ['LOTUS', '🪷 Hoa Sen']
    ]
  }
];

export const CAPSULE_COLORS = ['#e67e22', '#e74c3c', '#2ecc71', '#f1c40f'];
