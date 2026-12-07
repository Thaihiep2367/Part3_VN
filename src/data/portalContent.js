export const PORTAL_CONTENT = {
  vi: {
    nav: {
      brand: 'Word Farm 2.5D',
      badge: 'HD-2D RPG',
      world: 'Thế Giới 2.5D',
      farm: 'Ruộng 12 Ô',
      market: 'Chợ Quê',
      bridge: 'Cầu Hồ Sen',
      cave: 'Hang Động Boss',
      minigames: '6 Mini-Games',
      gallery: 'Thư Viện Sprite',
      guide: 'Hướng Dẫn',
      langLabel: '🇻🇳 Tiếng Việt'
    },
    splash: {
      eyebrow: 'Three.js r128 • HD-2D Interactive World • 10 Sprites',
      title: 'Word Farm RPG — Thế Giới Nông Trại 2.5D',
      desc: 'Khám phá đảo nông trại 3D sống động, điều khiển Nông Dân 8 hướng theo góc quay camera, canh tác 12 ô ruộng, bắt sâu giải Quiz và chém Boss tại Hang Động bằng từ vựng tiếng Anh!',
      tags: ['🌾 12 Ô Ruộng 3D', '🧭 La Bàn 8 Hướng', '⚔️ Word Slash RPG', '🔊 Phát Âm TTS'],
      playBtn: 'CHƠI TRÒ CHƠI',
      previewHint: 'Click chọn hướng thử Sprite:'
    },
    canvas: {
      loading: 'Đang khởi tạo WebGL Three.js & nạp 10 Sprite ./Model/...',
      fullscreenEnter: 'Toàn Màn Hình',
      fullscreenExit: 'Thoát Fullscreen',
      fullscreenEnterAria: 'Phóng to toàn màn hình (Show Fullscreen)',
      fullscreenExitAria: 'Thoát toàn màn hình (ESC)',
      reloadTitle: 'Tải lại thế giới 2.5D',
      exitTitle: 'Đóng game về màn hình chờ'
    },
    titleSection: {
      heading: 'Word Farm 2.5D | Game Nông Trại RPG Học Từ Vựng Tiếng Anh HD-2D',
      lead: 'Điều khiển Nông Dân đội nón rơm 8 hướng hoặc nhập vai Xạ Thủ Rừng Xanh trên hòn đảo 3D hoàn chỉnh: gieo trồng 5 loại nông sản, giao thương tại Chợ Quê, giải đố diệt sâu bệnh và đánh bại Vua Bí Ngô bằng kỹ năng ghép từ vựng.',
      statusIdle: 'Đang ở màn hình chờ — Bấm "CHƠI TRÒ CHƠI" hoặc chọn địa điểm bên phải để vào đảo ngay!',
      statusRunning: 'Đang chạy trực tiếp Word Farm 2.5D trong React',
      goldLabel: 'Vàng',
      wordsLabel: 'Từ đã chém',
      shortcuts: [
        { keys: 'WASD / Click', text: 'Di chuyển 8 hướng' },
        { keys: 'Shift', text: 'Chạy nhanh' },
        { keys: 'Space', text: 'Nhảy 3D' },
        { keys: 'E', text: 'Tương tác / Mở bảng' },
        { keys: 'G', text: 'Mở 6 Mini-Games' },
        { keys: 'F', text: 'Cất/Cầm Đinh Ba' },
        { keys: 'Q / R', text: 'Xoay Camera 360°' },
        { keys: '1–7', text: 'Chọn Hotbar' },
        { keys: 'ESC', text: 'Đóng bảng / Thoát Fullscreen' }
      ]
    },
    sidebar: {
      title: 'Dịch Chuyển & Tác Vụ Nhanh',
      subtitle: 'Click thẻ bất kỳ để điều khiển trực tiếp nhân vật trong thế giới 2.5D:',
      items: [
        {
          id: 'tp-farm',
          badge: 'Khu Canh Tác',
          title: '🌾 Dịch chuyển: Ruộng 12 Ô',
          desc: 'Gieo hạt giống, bón phân thần tốc & giải Quiz bắt sâu',
          gradient: 'linear-gradient(135deg, #1e8449, #145a32)',
          sprite: '/Model/south.png',
          action: 'teleport',
          payload: 'farm'
        },
        {
          id: 'tp-market',
          badge: 'Giao Thương',
          title: '🏪 Dịch chuyển: Chợ Quê',
          desc: 'Mua hạt Cà Rốt, Cà Chua, Bí Ngô & bán nông sản lấy Vàng',
          gradient: 'linear-gradient(135deg, #d35400, #7e5109)',
          emoji: '🏪',
          action: 'teleport',
          payload: 'market'
        },
        {
          id: 'tp-bridge',
          badge: 'Thắng Cảnh 3D',
          title: '🌉 Dịch chuyển: Cầu Hồ Sen',
          desc: 'Dạo bước trên cầu gỗ uốn cong & thử vật lý nhảy 3D',
          gradient: 'linear-gradient(135deg, #1f618d, #154360)',
          emoji: '🌉',
          action: 'teleport',
          payload: 'bridge'
        },
        {
          id: 'tp-cave',
          badge: 'Đấu Boss',
          title: '👑 Dịch chuyển: Hang Động',
          desc: 'Chém Sát Thủ Chanh, Dưa Hấu Nổ & Vua Bí Ngô bằng từ vựng',
          gradient: 'linear-gradient(135deg, #6c3483, #2c1638)',
          emoji: '👑',
          action: 'teleport',
          payload: 'cave'
        },
        {
          id: 'act-minigames',
          badge: 'Game Lab v15',
          title: '🎮 Mở Phòng 6 Mini-Games',
          desc: 'Wordle 5 chữ, Điền khuyết, Speed 30s, Lật thẻ & Săn chữ',
          gradient: 'linear-gradient(135deg, #2980b9, #1b4f72)',
          emoji: '🎮',
          action: 'openMiniGame',
          payload: 'wordle'
        },
        {
          id: 'act-boss-ws',
          badge: 'Boss 10s Nộ Kích',
          title: '👑 Đại Chiến Boss Bí Ngô 8×8',
          desc: 'Kéo nối 4 từ nông sản ẩn trước đồng hồ Nộ Kích 10 giây!',
          gradient: 'linear-gradient(135deg, #d35400, #873600)',
          emoji: '🎃',
          action: 'openMiniGame',
          payload: 'boss-search'
        },
        {
          id: 'act-ranger',
          badge: 'Đổi Nhân Vật',
          title: '🏹 Nhập Vai: Xạ Thủ Rừng Xanh',
          desc: 'Chuyển đổi điều khiển giữa Nông Dân 8 hướng & image.png',
          gradient: 'linear-gradient(135deg, #117864, #0b5345)',
          sprite: '/Model/image.png',
          action: 'togglePlayRanger',
          payload: null
        },
        {
          id: 'act-sunset',
          badge: 'Môi Trường',
          title: '🌅 Khung Cảnh: Hoàng Hôn Đom Đóm',
          desc: 'Bật ánh sáng chiều tà ấm áp kèm hạt đom đóm bay lượn',
          gradient: 'linear-gradient(135deg, #c0392b, #8e44ad)',
          emoji: '🌅',
          action: 'setLighting',
          payload: 'sunset'
        }
      ]
    },
    minigames: {
      heading: 'Phòng Giải Đố 6 Mini-Games Từ Vựng (Chuẩn v15)',
      badge: 'Chơi Thật 100%',
      openV15Link: 'Vào Chiến Trường 2D Pixel',
      sub: 'Bấm chọn bất kỳ Mini-Game nào bên dưới để mở trực tiếp trong thế giới 2.5D — thắng nhận ngay Vàng & EXP thật cho nhân vật!',
      items: [
        {
          key: 'wordle',
          icon: '🍏',
          tag: '5×5 Logic',
          reward: '+45 🪙 • +35 EXP',
          gradient: 'linear-gradient(135deg, #1e8449, #145a32)',
          title: '1. Wordle Farm (5 Chữ Cái)',
          desc: 'Đoán từ nông sản 5 chữ cái trong 5 lượt với gợi ý đổi màu ô Xanh / Vàng / Xám chuẩn Wordle kèm phát âm TTS.',
          cta: 'Chơi Wordle Farm ngay'
        },
        {
          key: 'cloze',
          icon: '🥕',
          tag: 'Quái Vừa',
          reward: '+30 🪙 • +25 EXP',
          gradient: 'linear-gradient(135deg, #d35400, #7e5109)',
          title: '2. Điền Khuyết Ngữ Cảnh',
          desc: 'Đọc câu tiếng Anh thực tế có chỗ trống [ _____ ] kèm dịch nghĩa tiếng Việt và chọn từ nông sản chuẩn nhất.',
          cta: 'Chơi Điền Khuyết ngay'
        },
        {
          key: 'speed',
          icon: '⚡',
          tag: 'Đua 30 Giây',
          reward: '+Vàng theo Điểm',
          gradient: 'linear-gradient(135deg, #c0392b, #641e16)',
          title: '3. Speed Scramble (Đảo Chữ 30s)',
          desc: 'Giải nhanh các chữ cái xáo trộn trước khi đồng hồ về 0! Mỗi từ đúng cộng +100 Điểm và +3 giây thưởng.',
          cta: 'Đua Speed Scramble 30s'
        },
        {
          key: 'memory',
          icon: '🎴',
          tag: 'Lưới 4×4',
          reward: '+60 🪙 • +50 EXP',
          gradient: 'linear-gradient(135deg, #7d3c98, #4a235a)',
          title: '4. Lật Thẻ Ghép Cặp (Memory Flip)',
          desc: 'Lật tìm 8 cặp thẻ tương ứng giữa Từ Tiếng Anh và Nghĩa Tiếng Việt / Emoji, tự động đọc phát âm khi ghép trúng.',
          cta: 'Chơi Lật Thẻ Ghép Cặp'
        },
        {
          key: 'search',
          icon: '🔍',
          tag: 'Ma Trận 6×6',
          reward: '+50 🪙 • +40 EXP',
          gradient: 'linear-gradient(135deg, #1f618d, #154360)',
          title: '5. Săn Chữ Ma Trận Mini (6×6)',
          desc: 'Nhấn giữ chuột kéo con nhộng màu nối liền 4 từ nông sản ẩn trong lưới chữ cái 6×6.',
          cta: 'Chơi Săn Chữ 6×6'
        },
        {
          key: 'boss-search',
          icon: '👑',
          tag: 'Boss 10s Nộ Kích',
          reward: '+120 🪙 • +80 EXP',
          gradient: 'linear-gradient(135deg, #b95008, #4a1c06)',
          title: '6. Đại Chiến Boss Bí Ngô (8×8 & 10s)',
          desc: 'Kéo nối 4 từ trong ma trận 8×8 trước khi đồng hồ Nộ Kích 10.0s cạn sạch! Dùng Bù Nhìn Rơm & 3 Nông Sản làm Máu.',
          cta: 'Khiêu Chiến Boss Bí Ngô'
        }
      ]
    },
    featured: {
      heading: 'Tính Năng Nổi Bật Của Thế Giới 2.5D',
      hotLabel: 'Nóng',
      cards: [
        {
          id: 'feat-hd2d',
          tag: 'HD-2D',
          icon: '🏝️',
          bg: 'linear-gradient(135deg, #1b4f72, #1e8449)',
          title: 'Đảo Nông Trại 3D Three.js',
          desc: 'Mặt đất, hồ sen, mái ngói Chợ Quê, bóng đổ thời gian thực và hiệu ứng đom đóm Ngày / Hoàng Hôn / Đêm.',
          cta: 'Xem góc Isometric',
          action: 'setCameraPreset',
          payload: 'iso'
        },
        {
          id: 'feat-sprites',
          tag: '10 Sprites',
          icon: '🧭',
          bg: 'linear-gradient(135deg, #196f3d, #0e3d22)',
          title: 'La Bàn Sprite 8 Hướng Thực',
          desc: 'Tự động tính góc nhìn tương đối với Camera 360° để chuyển mượt 8 hướng di chuyển + trạng thái cất Đinh Ba.',
          cta: 'Thử Cất/Cầm Đinh Ba [F]',
          action: 'toggleSheathe',
          payload: null
        },
        {
          id: 'feat-quiz',
          tag: 'Học Từ',
          icon: '⚔️',
          bg: 'linear-gradient(135deg, #7d3c98, #4a235a)',
          title: 'Bắt Sâu Quiz & Word Slash',
          desc: 'Kết hợp giải trắc nghiệm nghĩa từ vựng cứu mùa màng và ghép chữ cái A–Z kèm phát âm chuẩn US-English.',
          cta: 'Tới Hang Động Từ Vựng',
          action: 'teleport',
          payload: 'cave'
        },
        {
          id: 'feat-companion',
          tag: 'Đồng Hành',
          icon: '🏹',
          bg: 'linear-gradient(135deg, #b9770e, #784212)',
          title: 'Hộ Tống Xạ Thủ & Cún Shiba',
          desc: 'Xạ Thủ đi theo tăng +1 sát thương từ vựng lên quái vật cùng chú chó Shiba tung tăng bám sát bước chân.',
          cta: 'Nhập vai Xạ Thủ ngay',
          action: 'togglePlayRanger',
          payload: null
        }
      ]
    },
    gallery: {
      heading: 'Thư Viện 10 Sprite ./Model/ & Thực Thể Đảo 2.5D',
      sub: 'Click vào bất kỳ thẻ Sprite nào để xoay nhân vật hoặc kích hoạt trực tiếp trong thế giới 2.5D!',
      items: [
        { id: 'south', title: 'Hướng Nam', file: 'Model/south.png', role: 'Cầm Đinh Ba (Mặc định)', img: '/Model/south.png', tag: 'S', dirKey: 'south' },
        { id: 'south-east', title: 'Đông Nam', file: 'Model/south-east.png', role: 'Di chuyển chéo SE', img: '/Model/south-east.png', tag: 'SE', dirKey: 'south-east' },
        { id: 'east', title: 'Hướng Đông', file: 'Model/east.png', role: 'Di chuyển ngang phải', img: '/Model/east.png', tag: 'E', dirKey: 'east' },
        { id: 'north-east', title: 'Đông Bắc', file: 'Model/north-east.png', role: 'Di chuyển chéo NE', img: '/Model/north-east.png', tag: 'NE', dirKey: 'north-east' },
        { id: 'north', title: 'Hướng Bắc', file: 'Model/north.png', role: 'Nhìn từ phía sau lưng', img: '/Model/north.png', tag: 'N', dirKey: 'north' },
        { id: 'north-west', title: 'Tây Bắc', file: 'Model/north-west.png', role: 'Di chuyển chéo NW', img: '/Model/north-west.png', tag: 'NW', dirKey: 'north-west' },
        { id: 'west', title: 'Hướng Tây', file: 'Model/west.png', role: 'Di chuyển ngang trái', img: '/Model/west.png', tag: 'W', dirKey: 'west' },
        { id: 'south-west', title: 'Tây Nam', file: 'Model/south-west.png', role: 'Di chuyển chéo SW', img: '/Model/south-west.png', tag: 'SW', dirKey: 'south-west' },
        { id: 'south-2', title: 'Cất Đinh Ba', file: 'Model/south 2.png', role: 'Phím [F] rảnh tay', img: '/Model/south%202.png', tag: 'Phím F', dirKey: 'south 2' },
        { id: 'ranger', title: 'Xạ Thủ Rừng Xanh', file: 'Model/image.png', role: 'NPC hộ tống / Nhập vai', img: '/Model/image.png', tag: 'NPC', dirKey: 'image', cleanBg: true },
        { id: 'boss-pumpkin', title: 'Vua Bí Ngô', file: 'entityTex.pumpkinBoss', role: 'Boss Canh Cổng (4 HP)', emoji: '🎃', tag: 'Boss', teleport: 'cave' },
        { id: 'shiba-pet', title: 'Thú Cưng Shiba', file: 'entityTex.shibaPet', role: 'Bạn đồng hành trung thành', emoji: '🐕', tag: 'Pet', teleport: 'farm' },
        { id: 'mob-spider', title: 'Nhện Hang', file: 'assets/monsters/cave_spider/idle.png', role: 'Quái lao nhanh & phun độc', img: '/assets/monsters/cave_spider/idle.png', tag: 'Hang Động', enterBattlefield: true },
        { id: 'mob-skeleton', title: 'Xương Kiếm Sĩ', file: 'assets/monsters/skeleton_swordsman/idle.png', role: 'Cận chiến có khiên đỡ', img: '/assets/monsters/skeleton_swordsman/idle.png', tag: 'Hang Động', enterBattlefield: true },
        { id: 'mob-mage', title: 'Pháp Sư Bóng Tối', file: 'assets/monsters/shadow_mage/idle.png', role: 'Bắn cầu tối & bẫy ma pháp', img: '/assets/monsters/shadow_mage/idle.png', tag: 'Hang Động', enterBattlefield: true },
        { id: 'mob-shroom', title: 'Nấm Nổ Cảm Tử', file: 'assets/monsters/explosive_shroom/idle.png', role: 'Nổ AOE gây sát thương lan', img: '/assets/monsters/explosive_shroom/idle.png', tag: 'Hang Động', enterBattlefield: true },
        { id: 'boss-dragon', title: 'Rồng Đá Cổ Đại', file: 'assets/monsters/stone_dragon_boss/idle.png', role: 'BOSS Hang Động 2 Pha (75 HP)', img: '/assets/monsters/stone_dragon_boss/idle.png', tag: 'BOSS', enterBattlefield: true }
      ]
    },
    guide: {
      heading: 'Hướng Dẫn Điều Khiển & Cẩm Nang Chơi Word Farm 2.5D',
      items: [
        {
          q: '1. Cách di chuyển nhân vật 8 hướng, nhảy 3D và xoay Camera 360°',
          a: [
            'Sử dụng cụm phím WASD hoặc phím Mũi tên để di chuyển nhân vật theo 8 hướng mượt mà; bạn cũng có thể Click chuột trái trực tiếp lên mặt đất hoặc ô ruộng để tự động chạy tới.',
            'Giữ phím Shift để chạy nước rút (tạo hiệu ứng bụi đất), nhấn phím Space để nhảy 3D vượt bậc thềm hoặc dạo trên Cầu Gỗ Hồ Sen.',
            'Giữ Chuột phải kéo ngang/dọc hoặc nhấn Q / R để xoay góc máy 360° quanh nhân vật; lăn con lăn chuột để phóng to / thu nhỏ tầm nhìn HD-2D.'
          ]
        },
        {
          q: '2. Quy trình gieo trồng 12 ô ruộng, bón phân và Bắt Sâu Quiz tiếng Anh',
          a: [
            'Chọn hạt giống trên thanh Hotbar (phím số 1–7) rồi đứng gần một trong 12 ô đất nhấn phím E (hoặc click thẳng vào ô đất) để gieo hạt.',
            'Khi cây đang lớn, nếu có gói Phân Bón Vi Sinh bạn có thể nhấn E để kích chín ngay lập tức; nếu xuất hiện Sâu Bệnh, nhấn E sẽ mở bảng Trắc nghiệm từ vựng tiếng Anh — trả lời đúng để cứu cây và nhận +25 EXP.',
            'Khi nông sản chín vàng, nhấn E để thu hoạch vào túi đồ rồi mang tới Chợ Quê Nông Sản bán lấy Vàng.'
          ]
        },
        {
          q: '3. Chiến đấu Word Slash tại Hang Động & Luyện nghe phát âm chuẩn (TTS)',
          a: [
            'Di chuyển về phía Đông Bắc (hoặc bấm thẻ "Hang Động" ở thanh bên phải) để gặp Sát Thủ Chanh, Dưa Hấu Nổ và Boss Vua Bí Ngô.',
            'Nhấn phím E trước quái vật để mở giao diện Đấu Từ Vựng 2.5D: đọc gợi ý tiếng Việt, bấm nút "Nghe Phát Âm Chuẩn" và gõ trực tiếp các phím A–Z (hoặc click thẻ chữ) để ghép thành từ tiếng Anh hoàn chỉnh.',
            'Mỗi lần ghép đúng sẽ tung đòn chém sát thương, cộng điểm EXP thăng cấp và thưởng Vàng khi hạ gục mục tiêu.'
          ]
        },
        {
          q: '4. Chế độ Toàn Màn Hình (Show Fullscreen) & Tối ưu khung hình WebGL',
          a: [
            'Sau khi bấm "CHƠI TRÒ CHƠI", nút "⛶ Toàn Màn Hình" xuất hiện cố định ở góc dưới bên phải khung game.',
            'Khi bật Fullscreen, container tự động mở rộng 100% độ phân giải màn hình và đồng bộ tỷ lệ khung hình Three.js tức thì mà không làm gián đoạn trạng thái màn chơi.',
            'Nhấn phím ESC hoặc bấm lại nút ở góc dưới phải bất cứ lúc nào để thu nhỏ về bố cục cổng web Portal.'
          ]
        },
        {
          q: '5. Hệ thống 6 Mini-Game Game Lab v15 & Đại Chiến Boss Bí Ngô 10s Nộ Kích',
          a: [
            'Nhấn phím G (hoặc lại gần Đài Giải Đố Pha Lê ở giữa quảng trường nhấn E) để mở ngay 6 Mini-Game: Wordle Farm 5 chữ, Điền Khuyết Ngữ Cảnh, Speed Scramble 30s, Lật Thẻ Memory Flip, Săn Chữ 6×6 và Đại Chiến Boss Bí Ngô 8×8.',
            'Trong màn Boss Bí Ngô 10s Nộ Kích, nông sản bạn thu hoạch từ 12 ô ruộng và Bù Nhìn Rơm sẽ trở thành thanh Máu bảo vệ bạn khi kéo chuột nối 4 từ ẩn.',
            'Những từ vựng bạn làm sai trong Mini-Game hoặc Hang Động sẽ tự động lưu lại để Sâu Bệnh ngoài ruộng kiểm tra ôn tập lại!'
          ]
        }
      ]
    },
    footer: {
      desc: 'Cổng Web Game React.js tích hợp thế giới nông trại học từ vựng 2.5D (Three.js HD-2D Engine).',
      copyright: '© 2026 Word Farm 2.5D RPG Portal. Xây dựng theo đặc tả FrontEnd React + world25d.'
    }
  },

  en: {
    nav: {
      brand: 'Word Farm 2.5D',
      badge: 'HD-2D RPG',
      world: '2.5D World',
      farm: '12-Plot Farm',
      market: 'Village Market',
      bridge: 'Lotus Bridge',
      cave: 'Boss Cavern',
      minigames: '6 Mini-Games',
      gallery: 'Sprite Gallery',
      guide: 'How to Play',
      langLabel: '🇬🇧 English'
    },
    splash: {
      eyebrow: 'Three.js r128 • HD-2D Interactive World • 10 Sprites',
      title: 'Word Farm RPG — 2.5D Farming World',
      desc: 'Explore a vibrant HD-2D island built with Three.js, control an 8-directional Farmer relative to camera orbit, cultivate 12 soil plots, solve pest quizzes, and slash Bosses using English vocabulary!',
      tags: ['🌾 12 3D Plots', '🧭 8-Way Compass', '⚔️ Word Slash RPG', '🔊 US-EN Audio'],
      playBtn: 'PLAY GAME',
      previewHint: 'Preview directional sprites:'
    },
    canvas: {
      loading: 'Initializing Three.js WebGL & loading 10 ./Model/ sprites...',
      fullscreenEnter: 'Show Fullscreen',
      fullscreenExit: 'Exit Fullscreen',
      fullscreenEnterAria: 'Show Fullscreen',
      fullscreenExitAria: 'Exit Fullscreen (ESC)',
      reloadTitle: 'Reload 2.5D World',
      exitTitle: 'Exit to Splash Screen'
    },
    titleSection: {
      heading: 'Word Farm 2.5D | HD-2D Vocabulary Farming RPG Portal',
      lead: 'Play as the 8-directional Straw-Hat Farmer or switch to the Forest Ranger on a complete 3D island: plant 5 crop varieties, trade at the Village Market, clear pests via English quizzes, and defeat the Pumpkin King with Word Slash.',
      statusIdle: 'Ready on Splash Screen — Click "PLAY GAME" or select any destination on the right sidebar to launch!',
      statusRunning: 'Word Farm 2.5D running natively in React',
      goldLabel: 'Gold',
      wordsLabel: 'Words Slashed',
      shortcuts: [
        { keys: 'WASD / Click', text: 'Move 8-way' },
        { keys: 'Shift', text: 'Sprint' },
        { keys: 'Space', text: '3D Jump' },
        { keys: 'E', text: 'Interact / Modal' },
        { keys: 'G', text: 'Open 6 Mini-Games' },
        { keys: 'F', text: 'Sheathe Pitchfork' },
        { keys: 'Q / R', text: 'Orbit Camera 360°' },
        { keys: '1–7', text: 'Select Hotbar' },
        { keys: 'ESC', text: 'Close Modal / Exit FS' }
      ]
    },
    sidebar: {
      title: 'Fast Teleport & Actions',
      subtitle: 'Click any card to control your character directly inside the 2.5D world:',
      items: [
        {
          id: 'tp-farm',
          badge: 'Farming Zone',
          title: '🌾 Teleport: 12-Plot Farm',
          desc: 'Sow seeds, apply instant fertilizer & solve Pest Quizzes',
          gradient: 'linear-gradient(135deg, #1e8449, #145a32)',
          sprite: '/Model/south.png',
          action: 'teleport',
          payload: 'farm'
        },
        {
          id: 'tp-market',
          badge: 'Commerce',
          title: '🏪 Teleport: Village Market',
          desc: 'Buy Carrot, Tomato, Pumpkin seeds & sell harvested crops',
          gradient: 'linear-gradient(135deg, #d35400, #7e5109)',
          emoji: '🏪',
          action: 'teleport',
          payload: 'market'
        },
        {
          id: 'tp-bridge',
          badge: '3D Landmark',
          title: '🌉 Teleport: Lotus Bridge',
          desc: 'Cross the arched wooden bridge over the 3D lotus pond',
          gradient: 'linear-gradient(135deg, #1f618d, #154360)',
          emoji: '🌉',
          action: 'teleport',
          payload: 'bridge'
        },
        {
          id: 'tp-cave',
          badge: 'Boss Arena',
          title: '👑 Teleport: Boss Cavern',
          desc: 'Battle Lemon Slime, Bomb Melon & Pumpkin King with words',
          gradient: 'linear-gradient(135deg, #6c3483, #2c1638)',
          emoji: '👑',
          action: 'teleport',
          payload: 'cave'
        },
        {
          id: 'act-minigames',
          badge: 'Game Lab v15',
          title: '🎮 Open 6 Mini-Games Hub',
          desc: 'Wordle 5-letter, Sentence Cloze, Speed 30s, Memory & Matrix',
          gradient: 'linear-gradient(135deg, #2980b9, #1b4f72)',
          emoji: '🎮',
          action: 'openMiniGame',
          payload: 'wordle'
        },
        {
          id: 'act-boss-ws',
          badge: '10s Rage Boss',
          title: '👑 Pumpkin King 8×8 Word Search',
          desc: 'Drag-connect 4 hidden farm words before the 10s Rage strikes!',
          gradient: 'linear-gradient(135deg, #d35400, #873600)',
          emoji: '🎃',
          action: 'openMiniGame',
          payload: 'boss-search'
        },
        {
          id: 'act-ranger',
          badge: 'Hero Switch',
          title: '🏹 Play as: Forest Ranger',
          desc: 'Toggle playable hero between 8-way Farmer & image.png',
          gradient: 'linear-gradient(135deg, #117864, #0b5345)',
          sprite: '/Model/image.png',
          action: 'togglePlayRanger',
          payload: null
        },
        {
          id: 'act-sunset',
          badge: 'Atmosphere',
          title: '🌅 Lighting: Firefly Sunset',
          desc: 'Switch island lighting to warm golden hour with fireflies',
          gradient: 'linear-gradient(135deg, #c0392b, #8e44ad)',
          emoji: '🌅',
          action: 'setLighting',
          payload: 'sunset'
        }
      ]
    },
    minigames: {
      heading: '6 Playable Vocabulary Mini-Games (v15 Game Lab)',
      badge: '100% Playable',
      openV15Link: 'Enter 2D Pixel Battlefield',
      sub: 'Click any Mini-Game card below to launch it directly inside the 2.5D world — win real Gold & EXP for your character!',
      items: [
        {
          key: 'wordle',
          icon: '🍏',
          tag: '5×5 Logic',
          reward: '+45 🪙 • +35 EXP',
          gradient: 'linear-gradient(135deg, #1e8449, #145a32)',
          title: '1. Wordle Farm (5-Letter)',
          desc: 'Guess the 5-letter farm crop in 5 tries with Green / Yellow / Gray tile feedback and US-English speech.',
          cta: 'Play Wordle Farm'
        },
        {
          key: 'cloze',
          icon: '🥕',
          tag: 'Mid-Tier Mob',
          reward: '+30 🪙 • +25 EXP',
          gradient: 'linear-gradient(135deg, #d35400, #7e5109)',
          title: '2. Context Sentence Cloze',
          desc: 'Read real-world English context sentences with a [ _____ ] blank and pick the right agricultural word.',
          cta: 'Play Sentence Cloze'
        },
        {
          key: 'speed',
          icon: '⚡',
          tag: '30s Rush',
          reward: '+Gold by Score',
          gradient: 'linear-gradient(135deg, #c0392b, #641e16)',
          title: '3. Speed Scramble (30s Rush)',
          desc: 'Unscramble as many farm words as possible in 30 seconds! Every right answer grants +100 Score and +3s.',
          cta: 'Play Speed Scramble'
        },
        {
          key: 'memory',
          icon: '🎴',
          tag: '4×4 Deck',
          reward: '+60 🪙 • +50 EXP',
          gradient: 'linear-gradient(135deg, #7d3c98, #4a235a)',
          title: '4. Memory Card Flip (EN ↔ VI)',
          desc: 'Flip and match all 8 English-to-Vietnamese agricultural card pairs with spoken pronunciation.',
          cta: 'Play Memory Flip'
        },
        {
          key: 'search',
          icon: '🔍',
          tag: '6×6 Matrix',
          reward: '+50 🪙 • +40 EXP',
          gradient: 'linear-gradient(135deg, #1f618d, #154360)',
          title: '5. Mini Word Search (6×6)',
          desc: 'Press and drag glowing color capsules across the 6×6 letter grid to connect 4 hidden farm words.',
          cta: 'Play 6×6 Word Search'
        },
        {
          key: 'boss-search',
          icon: '👑',
          tag: '10s Rage Boss',
          reward: '+120 🪙 • +80 EXP',
          gradient: 'linear-gradient(135deg, #b95008, #4a1c06)',
          title: '6. Pumpkin King Boss (8×8 & 10s)',
          desc: 'Drag-connect 4 hidden words in the 8×8 matrix before the 10.0s Rage bar hits zero! Uses your Scarecrow & 3 Crop HP slots.',
          cta: 'Challenge Pumpkin King'
        }
      ]
    },
    featured: {
      heading: 'Featured 2.5D World Systems',
      hotLabel: 'Hot',
      cards: [
        {
          id: 'feat-hd2d',
          tag: 'HD-2D',
          icon: '🏝️',
          bg: 'linear-gradient(135deg, #1b4f72, #1e8449)',
          title: 'Three.js 3D Island Engine',
          desc: 'Procedural pixel textures, real-time sprite shadows, lotus pond reflections, and Day / Sunset / Night fireflies.',
          cta: 'Try Isometric Camera',
          action: 'setCameraPreset',
          payload: 'iso'
        },
        {
          id: 'feat-sprites',
          tag: '10 Sprites',
          icon: '🧭',
          bg: 'linear-gradient(135deg, #196f3d, #0e3d22)',
          title: 'Camera-Relative 8-Way Compass',
          desc: 'Dynamically selects all 8 directional sprites relative to 360° camera yaw plus pitchfork sheathing.',
          cta: 'Toggle Pitchfork [F]',
          action: 'toggleSheathe',
          payload: null
        },
        {
          id: 'feat-quiz',
          tag: 'Vocab RPG',
          icon: '⚔️',
          bg: 'linear-gradient(135deg, #7d3c98, #4a235a)',
          title: 'Pest Quiz & Word Slash',
          desc: 'Protect crops through meaning quizzes and unscramble A–Z English words with built-in SpeechSynthesis.',
          cta: 'Enter Boss Cavern',
          action: 'teleport',
          payload: 'cave'
        },
        {
          id: 'feat-companion',
          tag: 'Companions',
          icon: '🏹',
          bg: 'linear-gradient(135deg, #b9770e, #784212)',
          title: 'Ranger Escort & Shiba Pet',
          desc: 'Recruit the Forest Ranger for +1 bonus word damage alongside a loyal Shiba Inu following your footsteps.',
          cta: 'Switch to Ranger',
          action: 'togglePlayRanger',
          payload: null
        }
      ]
    },
    gallery: {
      heading: '10 ./Model/ Sprites & 2.5D Island Entities',
      sub: 'Click any sprite card below to preview and orient the character live inside the 2.5D container!',
      items: [
        { id: 'south', title: 'South', file: 'Model/south.png', role: 'Armed Farmer (Default)', img: '/Model/south.png', tag: 'S', dirKey: 'south' },
        { id: 'south-east', title: 'South-East', file: 'Model/south-east.png', role: 'Diagonal SE stride', img: '/Model/south-east.png', tag: 'SE', dirKey: 'south-east' },
        { id: 'east', title: 'East', file: 'Model/east.png', role: 'Rightward profile', img: '/Model/east.png', tag: 'E', dirKey: 'east' },
        { id: 'north-east', title: 'North-East', file: 'Model/north-east.png', role: 'Diagonal NE stride', img: '/Model/north-east.png', tag: 'NE', dirKey: 'north-east' },
        { id: 'north', title: 'North', file: 'Model/north.png', role: 'Rear view sprite', img: '/Model/north.png', tag: 'N', dirKey: 'north' },
        { id: 'north-west', title: 'North-West', file: 'Model/north-west.png', role: 'Diagonal NW stride', img: '/Model/north-west.png', tag: 'NW', dirKey: 'north-west' },
        { id: 'west', title: 'West', file: 'Model/west.png', role: 'Leftward profile', img: '/Model/west.png', tag: 'W', dirKey: 'west' },
        { id: 'south-west', title: 'South-West', file: 'Model/south-west.png', role: 'Diagonal SW stride', img: '/Model/south-west.png', tag: 'SW', dirKey: 'south-west' },
        { id: 'south-2', title: 'Sheathed Tool', file: 'Model/south 2.png', role: 'Key [F] hands-free pose', img: '/Model/south%202.png', tag: 'Key F', dirKey: 'south 2' },
        { id: 'ranger', title: 'Forest Ranger', file: 'Model/image.png', role: 'Companion / Playable Hero', img: '/Model/image.png', tag: 'NPC', dirKey: 'image', cleanBg: true },
        { id: 'boss-pumpkin', title: 'Pumpkin King', file: 'entityTex.pumpkinBoss', role: 'Cavern Gate Boss (4 HP)', emoji: '🎃', tag: 'Boss', teleport: 'cave' },
        { id: 'shiba-pet', title: 'Shiba Pet', file: 'entityTex.shibaPet', role: 'Loyal farm companion', emoji: '🐕', tag: 'Pet', teleport: 'farm' },
        { id: 'mob-spider', title: 'Cave Spider', file: 'assets/monsters/cave_spider/idle.png', role: 'Fast flanker & venom spitter', img: '/assets/monsters/cave_spider/idle.png', tag: 'Cavern', enterBattlefield: true },
        { id: 'mob-skeleton', title: 'Skeleton Swordsman', file: 'assets/monsters/skeleton_swordsman/idle.png', role: 'Shielded melee warrior', img: '/assets/monsters/skeleton_swordsman/idle.png', tag: 'Cavern', enterBattlefield: true },
        { id: 'mob-mage', title: 'Shadow Mage', file: 'assets/monsters/shadow_mage/idle.png', role: 'Ranged void bolts & hex traps', img: '/assets/monsters/shadow_mage/idle.png', tag: 'Cavern', enterBattlefield: true },
        { id: 'mob-shroom', title: 'Explosive Shroom', file: 'assets/monsters/explosive_shroom/idle.png', role: 'Volatile AOE fuse rusher', img: '/assets/monsters/explosive_shroom/idle.png', tag: 'Cavern', enterBattlefield: true },
        { id: 'boss-dragon', title: 'Stone Dragon Boss', file: 'assets/monsters/stone_dragon_boss/idle.png', role: '2-Phase Cavern Boss (75 HP)', img: '/assets/monsters/stone_dragon_boss/idle.png', tag: 'BOSS', enterBattlefield: true }
      ]
    },
    guide: {
      heading: 'Controls & Gameplay Guide — Word Farm 2.5D',
      items: [
        {
          q: '1. 8-Directional Movement, 3D Jumping & 360° Camera Orbit',
          a: [
            'Use WASD or Arrow keys for smooth camera-relative 8-directional movement, or Left-Click anywhere on the ground/plots for click-to-move navigation.',
            'Hold Shift to sprint with dust particles, and press Space to jump in 3D across platforms and the Lotus Bridge.',
            'Right-click drag or press Q / R to orbit the camera 360°; scroll the mouse wheel to zoom in/out.'
          ]
        },
        {
          q: '2. Cultivating 12 Soil Plots, Fertilizer & English Pest Quizzes',
          a: [
            'Pick a seed slot on the Hotbar (keys 1–7) and press E near any of the 12 plots (or click the plot) to plant.',
            'Press E on growing crops to apply instant Fertilizer, or solve the English-to-Vietnamese Pest Quiz if bugs appear (+25 EXP).',
            'Harvest ripe golden crops with E and trade them at the Village Market for Gold.'
          ]
        },
        {
          q: '3. Word Slash Boss Battles & Native US-English Pronunciation',
          a: [
            'Head Northeast to the Cavern (or click "Boss Cavern" in the right sidebar) to challenge Lemon Slime, Bomb Melon, and the Pumpkin King.',
            'Press E near a monster to launch Word Slash: read the clue, click the audio button for standard pronunciation, and type A–Z letters to spell the word.',
            'Correctly spelling words deals bonus companion damage, awards EXP for level-ups, and drops Gold.'
          ]
        },
        {
          q: '4. Show Fullscreen Mode & Automatic WebGL Viewport Resize',
          a: [
            'Once the game starts, click the "⛶ Show Fullscreen" button anchored at the bottom-right corner of the game container.',
            'The container expands to 100vw × 100vh while automatically resizing the Three.js PerspectiveCamera and floating 3D labels without losing progress.',
            'Press ESC or click the exit button at the bottom-right corner anytime to return to the Portal view.'
          ]
        },
        {
          q: '5. Six v15 Game Lab Mini-Games & Pumpkin King 10s Rage Word Search',
          a: [
            'Press G anytime (or press E at the glowing Plaza Game Lab Shrine) to play Wordle Farm, Sentence Cloze, Speed Scramble 30s, Memory Flip, 6×6 Word Search, and the 8×8 Pumpkin King Boss.',
            'In the Pumpkin King 10s Rage Boss battle, crops harvested from your 12 3D plots plus your Scarecrow act as real HP shields.',
            'Any words missed in Mini-Games or combat are automatically queued for review in Farm Pest Quizzes!'
          ]
        }
      ]
    },
    footer: {
      desc: 'React.js Web Game Portal embedding the Word Farm 2.5D Three.js HD-2D interactive world.',
      copyright: '© 2026 Word Farm 2.5D RPG Portal. Built to React + world25d Frontend Specification.'
    }
  }
};
