/**
 * Daxi Education · Content-Only JS Template Engine v2.2 (tools/deck_engine.js)
 * Section 2A:
 *   - has_cover = false -> Text-Only Dry-Goods First Slide (like Attachment 3)
 *   - has_cover = true  -> Minimalist Cover Page replacing Slide 1:
 *       * bg_mode = "bg_color" -> 16 Backgrounds × 6 Color Layouts × 6 Underlines × 6 Fonts
 *       * bg_mode = "bg_image" -> Full-Bleed Image × 8 Magazine/Sticker Layouts × 6 Fonts (no seal)
 * Section 2B:
 *   - 6 Master Styles matching posts/style_samples/ + 5 Orthogonal Dimensions
 */
(function (global) {
  "use strict";

  const COVER_FONTS = {
    sans_heavy: { label: "现代粗黑 (Sans)", family: "'Noto Sans SC', 'PingFang SC', sans-serif", weight: 900, scale: 1.0 },
    serif_editorial: { label: "杂志雅宋 (Serif)", family: "'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif", weight: 900, scale: 0.96 },
    zcool_huangyou: { label: "文艺黄油体", family: "'ZCOOL QingKe HuangYou', 'Noto Sans SC', sans-serif", weight: 400, scale: 1.04 },
    zcool_xiaowei: { label: "清隽小薇体", family: "'ZCOOL XiaoWei', 'Songti SC', serif", weight: 400, scale: 0.98 },
    zcool_kuaile: { label: "波普快乐体", family: "'ZCOOL KuaiLe', 'Noto Sans SC', sans-serif", weight: 400, scale: 0.94 },
    mashan_brush: { label: "手写书法体", family: "'Ma Shan Zheng', 'Kaiti SC', 'STKaiti', cursive", weight: 400, scale: 1.02 }
  };

  const COVER_BG_COLORS = {
    ivory_paper: {
      label: "象牙白纸",
      bg: "#F8F6F1",
      bgCss: "#F8F6F1",
      ink: "#171717",
      quoteCol: "#D6CFC2",
      subCol: "#475569",
      accentText: "#991B1B",
      cardBg: "#FFFFFF",
      defaultUnderline: "marker_yellow",
      isDark: false
    },
    ice_slate: {
      label: "冰灰白纸",
      bg: "#F1F5F9",
      bgCss: "#F1F5F9",
      ink: "#0F172A",
      quoteCol: "#CBD5E1",
      subCol: "#334155",
      accentText: "#1D4ED8",
      cardBg: "#FFFFFF",
      defaultUnderline: "sky_blue",
      isDark: false
    },
    sage_jennie: {
      label: "豆绿语录 (附件1)",
      bg: "#9CAF96",
      bgCss: "#9CAF96",
      ink: "#1E241C",
      quoteCol: "#728B6D",
      subCol: "#2C3529",
      accentText: "#7F1D1D",
      cardBg: "#FCFDFB",
      defaultUnderline: "pink_jennie",
      isDark: false
    },
    warm_oat: {
      label: "燕麦奶白",
      bg: "#ECE4D3",
      bgCss: "#ECE4D3",
      ink: "#1F1D1A",
      quoteCol: "#B8AD96",
      subCol: "#4A433A",
      accentText: "#9A3412",
      cardBg: "#FFFFFF",
      defaultUnderline: "coral_orange",
      isDark: false
    },
    dusty_rose: {
      label: "灰粉豆沙",
      bg: "#DFB8B4",
      bgCss: "#DFB8B4",
      ink: "#241918",
      quoteCol: "#AD807B",
      subCol: "#402A28",
      accentText: "#831843",
      cardBg: "#FFF9F8",
      defaultUnderline: "pink_jennie",
      isDark: false
    },
    butter_cream: {
      label: "奶油鹅黄",
      bg: "#F4E3A4",
      bgCss: "#F4E3A4",
      ink: "#231E11",
      quoteCol: "#C7AF5E",
      subCol: "#453B1E",
      accentText: "#9A3412",
      cardBg: "#FFFDF5",
      defaultUnderline: "coral_orange",
      isDark: false
    },
    mist_blue: {
      label: "迷雾灰蓝",
      bg: "#B3C7D6",
      bgCss: "#B3C7D6",
      ink: "#151F28",
      quoteCol: "#7D96A8",
      subCol: "#293845",
      accentText: "#1E3A8A",
      cardBg: "#F8FBFE",
      defaultUnderline: "marker_yellow",
      isDark: false
    },
    taro_lavender: {
      label: "香芋灰紫",
      bg: "#C8BED8",
      bgCss: "#C8BED8",
      ink: "#1F1929",
      quoteCol: "#998CB0",
      subCol: "#362C47",
      accentText: "#5B21B6",
      cardBg: "#FAF8FD",
      defaultUnderline: "pink_jennie",
      isDark: false
    },
    matcha_cream: {
      label: "抹茶奶绿",
      bg: "#C3D4B5",
      bgCss: "#C3D4B5",
      ink: "#1C2416",
      quoteCol: "#91A880",
      subCol: "#324028",
      accentText: "#065F46",
      cardBg: "#FAFDF7",
      defaultUnderline: "marker_yellow",
      isDark: false
    },
    terracotta_sand: {
      label: "暖陶杏砂",
      bg: "#E0B59B",
      bgCss: "#E0B59B",
      ink: "#261810",
      quoteCol: "#B88467",
      subCol: "#4A3022",
      accentText: "#7C2D12",
      cardBg: "#FFF9F5",
      defaultUnderline: "coral_orange",
      isDark: false
    },
    midnight_navy: {
      label: "午夜深蓝",
      bg: "#182232",
      bgCss: "#182232",
      ink: "#F8FAFC",
      quoteCol: "#475569",
      subCol: "#CBD5E1",
      accentText: "#FDE047",
      cardBg: "#1E293B",
      defaultUnderline: "marker_yellow",
      isDark: true
    },
    obsidian_gold: {
      label: "曜石黑金",
      bg: "#141413",
      bgCss: "#141413",
      ink: "#F5F3EE",
      quoteCol: "#57534E",
      subCol: "#D6D3CD",
      accentText: "#FDE047",
      cardBg: "#1F1E1C",
      defaultUnderline: "mint_green",
      isDark: true
    },
    bordeaux_wine: {
      label: "勃艮第酒红",
      bg: "#3A0E19",
      bgCss: "#3A0E19",
      ink: "#FFF1F2",
      quoteCol: "#881337",
      subCol: "#FFE4E6",
      accentText: "#FDE68A",
      cardBg: "#4C1221",
      defaultUnderline: "marker_yellow",
      isDark: true
    },
    british_racing: {
      label: "复古墨绿",
      bg: "#0E291F",
      bgCss: "#0E291F",
      ink: "#ECFDF5",
      quoteCol: "#065F46",
      subCol: "#D1FAE5",
      accentText: "#BEF264",
      cardBg: "#133629",
      defaultUnderline: "mint_green",
      isDark: true
    },
    sunset_glow: {
      label: "落日余晖渐变",
      bg: "#FDE8D7",
      bgCss: "linear-gradient(135deg, #FDE8D7 0%, #F9D2DC 55%, #E8D5F2 100%)",
      ink: "#231924",
      quoteCol: "#C48EA4",
      subCol: "#453347",
      accentText: "#9D174D",
      cardBg: "rgba(255,255,255,0.88)",
      defaultUnderline: "pink_jennie",
      isDark: false
    },
    aurora_mist: {
      label: "极光薄雾渐变",
      bg: "#E2F1F8",
      bgCss: "linear-gradient(135deg, #E2F1F8 0%, #D8F3E5 55%, #EFE9F7 100%)",
      ink: "#142026",
      quoteCol: "#7CA9BA",
      subCol: "#2C424D",
      accentText: "#0F766E",
      cardBg: "rgba(255,255,255,0.88)",
      defaultUnderline: "mint_green",
      isDark: false
    }
  };

  const COVER_COLOR_LAYOUTS = {
    quote_left: { label: "经典左上引号 · 左对齐 (附件1)" },
    center_minimal: { label: "极简居中语录 · 对称留白" },
    editorial_frame: { label: "杂志细框线 · 居中大刊" },
    bottom_left_poster: { label: "左下沉降大字 · 画廊留白" },
    split_card_inset: { label: "双层撞色内卡 · 现代画框" },
    big_watermark: { label: "巨幅暗纹引号 · 满版张力" }
  };

  const COVER_UNDERLINE_COLORS = {
    pink_jennie: { label: "樱花粉紫", color: "#D47FA6", darkColor: "#9D174D" },
    marker_yellow: { label: "荧光黄", color: "#FACC15", darkColor: "#A16207" },
    mint_green: { label: "薄荷绿", color: "#34D399", darkColor: "#047857" },
    coral_orange: { label: "焦糖橘", color: "#FB923C", darkColor: "#C2410C" },
    sky_blue: { label: "晴空蓝", color: "#38BDF8", darkColor: "#0369A1" },
    solid_text_only: { label: "无下划线·纯色高亮", color: "none", darkColor: "none" }
  };

  const COVER_IMAGE_LAYOUTS = {
    bottom_mag_left: { label: "底部杂志 · 左对齐暗角" },
    bottom_mag_center: { label: "底部杂志 · 居中电影感" },
    top_editorial: { label: "顶部大刊 · 留白画面" },
    center_scrim_hero: { label: "全屏暗调 · 居中大字" },
    frosted_glass_box: { label: "底部毛玻璃卡 · 通透框" },
    swiss_frame_inset: { label: "画报细框 · 内嵌杂志线" },
    sticker_top_tilt: { label: "顶部白边贴纸 · 微倾斜" },
    sticker_center_pop: { label: "居中白边贴纸 · 强描边" }
  };

  const BG_TEXTURES = {
    ruled_paper: { label: "横线备忘纸", hint: "Apple 备忘录微横线", isDark: false },
    dot_matrix: { label: "波点矩阵纸", hint: "波普粗野印刷波点", isDark: false },
    blueprint_grid: { label: "康奈尔方格纸", hint: "32px 学术坐标格", isDark: false },
    kraft_frame: { label: "牛皮档案外框", hint: "卡其档案底 + 米白内页", isDark: false },
    dark_aurora: { label: "暗夜极光光晕", hint: "深邃黑夜 + 青蓝柔光", isDark: true },
    pastel_mesh: { label: "马卡龙渐变", hint: "粉橘薄荷柔光底", isDark: false },
    clean_solid: { label: "极简纯色", hint: "无纹路留白画布", isDark: false }
  };

  const PALETTES = {
    notes_gold: {
      name: "备忘暖金",
      swatches: ["#B45309", "#1C1C1E", "#FEF3C7"],
      light: {
        canvasBg: "#FBFBFD", dotColor: "#D6D3C9", outerBg: "#EDE6D6", sheetBg: "#FCFBF7", sheetBorder: "#C5B9A3",
        primary: "#1C1C1E", primarySoft: "#374151", accent1: "#B45309", accent2: "#047857",
        accent1Light: "#FEF3C7", accent2Light: "#ECFDF5", ink: "#1C1C1E", muted: "#4B5563",
        heroSolidBg: "#1C1C1E", heroSolidInk: "#FFFFFF", heroSubInk: "#E5E7EB", heroAccent1: "#FDE047", heroAccent2: "#6EE7B7",
        badgeBg: "#FDE047", badgeFg: "#1C1C1E", highlight: "#FDE047"
      },
      dark: {
        canvasBg: "#0F172A", dotColor: "#334155", outerBg: "#0B1120", sheetBg: "#111827", sheetBorder: "#334155",
        primary: "#F59E0B", primarySoft: "#D97706", accent1: "#FBBF24", accent2: "#34D399",
        accent1Light: "rgba(245, 158, 11, 0.18)", accent2Light: "rgba(16, 185, 129, 0.18)", ink: "#F8FAFC", muted: "#CBD5E1",
        heroSolidBg: "#1E293B", heroSolidInk: "#F8FAFC", heroSubInk: "#CBD5E1", heroAccent1: "#FDE047", heroAccent2: "#6EE7B7",
        badgeBg: "#FDE047", badgeFg: "#0F172A", highlight: "#FDE047"
      }
    },
    brutal_pop: {
      name: "粗野波普撞色",
      swatches: ["#C83E2B", "#FDE047", "#0F172A"],
      light: {
        canvasBg: "#FAFAF7", dotColor: "#CBD5E1", outerBg: "#E5E7EB", sheetBg: "#FFFFFF", sheetBorder: "#0F172A",
        primary: "#0F172A", primarySoft: "#C83E2B", accent1: "#C83E2B", accent2: "#047857",
        accent1Light: "#FFEDD5", accent2Light: "#D1FAE5", ink: "#0F172A", muted: "#334155",
        heroSolidBg: "#C83E2B", heroSolidInk: "#FFFFFF", heroSubInk: "#FFF7ED", heroAccent1: "#FDE047", heroAccent2: "#A7F3D0",
        badgeBg: "#FDE047", badgeFg: "#0F172A", highlight: "#FDE047"
      },
      dark: {
        canvasBg: "#090D16", dotColor: "#334155", outerBg: "#090D16", sheetBg: "#111827", sheetBorder: "#FDE047",
        primary: "#FDE047", primarySoft: "#FB7185", accent1: "#FB7185", accent2: "#34D399",
        accent1Light: "rgba(251, 113, 133, 0.20)", accent2Light: "rgba(52, 211, 153, 0.18)", ink: "#F8FAFC", muted: "#CBD5E1",
        heroSolidBg: "#1E293B", heroSolidInk: "#F8FAFC", heroSubInk: "#E2E8F0", heroAccent1: "#FDE047", heroAccent2: "#34D399",
        badgeBg: "#FDE047", badgeFg: "#0F172A", highlight: "#FDE047"
      }
    },
    cornell_oxford: {
      name: "学院康奈尔蓝红",
      swatches: ["#1E3A8A", "#B91C1C", "#F8FAFC"],
      light: {
        canvasBg: "#F8FAFC", dotColor: "#CBD5E1", outerBg: "#E2E8F0", sheetBg: "#FFFFFF", sheetBorder: "#1E3A8A",
        primary: "#1E3A8A", primarySoft: "#1E3A8A", accent1: "#B91C1C", accent2: "#047857",
        accent1Light: "#FEF2F2", accent2Light: "#ECFDF5", ink: "#0F172A", muted: "#334155",
        heroSolidBg: "#1E3A8A", heroSolidInk: "#FFFFFF", heroSubInk: "#DBEAFE", heroAccent1: "#FDE047", heroAccent2: "#6EE7B7",
        badgeBg: "#FDE047", badgeFg: "#0F172A", highlight: "#FDE047"
      },
      dark: {
        canvasBg: "#0B1120", dotColor: "#1E3A8A", outerBg: "#090D16", sheetBg: "#0F172A", sheetBorder: "#60A5FA",
        primary: "#60A5FA", primarySoft: "#3B82F6", accent1: "#FCA5A5", accent2: "#6EE7B7",
        accent1Light: "rgba(248, 113, 113, 0.18)", accent2Light: "rgba(52, 211, 153, 0.18)", ink: "#F8FAFC", muted: "#CBD5E1",
        heroSolidBg: "#172554", heroSolidInk: "#F8FAFC", heroSubInk: "#DBEAFE", heroAccent1: "#FDE047", heroAccent2: "#6EE7B7",
        badgeBg: "#FDE047", badgeFg: "#0F172A", highlight: "#FDE047"
      }
    },
    dossier_espresso: {
      name: "档案焦糖棕红",
      swatches: ["#29211B", "#991B1B", "#EDE6D6"],
      light: {
        canvasBg: "#EDE6D6", dotColor: "#C5B9A3", outerBg: "#EDE6D6", sheetBg: "#FCFBF7", sheetBorder: "#B8AD96",
        primary: "#29211B", primarySoft: "#57483A", accent1: "#991B1B", accent2: "#B45309",
        accent1Light: "#FEF2F2", accent2Light: "#FEF3C7", ink: "#1F1618", muted: "#4B3E2F",
        heroSolidBg: "#29211B", heroSolidInk: "#FCFBF7", heroSubInk: "#E7DFD1", heroAccent1: "#FDE68A", heroAccent2: "#FCD34D",
        badgeBg: "#FEF08A", badgeFg: "#422006", highlight: "#FDE68A"
      },
      dark: {
        canvasBg: "#17120E", dotColor: "#443A31", outerBg: "#120E0B", sheetBg: "#1F1914", sheetBorder: "#786A5A",
        primary: "#FCD34D", primarySoft: "#B45309", accent1: "#FCA5A5", accent2: "#FCD34D",
        accent1Light: "rgba(248, 113, 113, 0.18)", accent2Light: "rgba(251, 191, 36, 0.18)", ink: "#FAF5EC", muted: "#D6CFC2",
        heroSolidBg: "#29211B", heroSolidInk: "#FAF5EC", heroSubInk: "#E7DFD1", heroAccent1: "#FDE047", heroAccent2: "#6EE7B7",
        badgeBg: "#FDE68A", badgeFg: "#1F1618", highlight: "#FDE047"
      }
    },
    cyber_aurora: {
      name: "暗夜极光青翠",
      swatches: ["#60A5FA", "#34D399", "#090D16"],
      light: {
        canvasBg: "#F4F8FD", dotColor: "#BFDBFE", outerBg: "#E0E7FF", sheetBg: "#FFFFFF", sheetBorder: "#93C5FD",
        primary: "#0F172A", primarySoft: "#1D4ED8", accent1: "#1D4ED8", accent2: "#047857",
        accent1Light: "#DBEAFE", accent2Light: "#D1FAE5", ink: "#0F172A", muted: "#334155",
        heroSolidBg: "#0F172A", heroSolidInk: "#FFFFFF", heroSubInk: "#E0F2FE", heroAccent1: "#60A5FA", heroAccent2: "#34D399",
        badgeBg: "#60A5FA", badgeFg: "#0F172A", highlight: "#FDE047"
      },
      dark: {
        canvasBg: "#090D16", dotColor: "#1E293B", outerBg: "#090D16", sheetBg: "#0F172A", sheetBorder: "#334155",
        primary: "#60A5FA", primarySoft: "#3B82F6", accent1: "#93C5FD", accent2: "#34D399",
        accent1Light: "rgba(59, 130, 246, 0.22)", accent2Light: "rgba(16, 185, 129, 0.22)", ink: "#F8FAFC", muted: "#CBD5E1",
        heroSolidBg: "#111C33", heroSolidInk: "#F8FAFC", heroSubInk: "#CBD5E1", heroAccent1: "#93C5FD", heroAccent2: "#34D399",
        badgeBg: "#93C5FD", badgeFg: "#0F172A", highlight: "#FDE047"
      }
    },
    pastel_candy: {
      name: "甜系粉绿紫",
      swatches: ["#BE185D", "#047857", "#FFFDF9"],
      light: {
        canvasBg: "#FFFDF9", dotColor: "#FBCFE8", outerBg: "#FDF2F8", sheetBg: "#FFFFFF", sheetBorder: "#F9A8D4",
        primary: "#831843", primarySoft: "#BE185D", accent1: "#BE185D", accent2: "#047857",
        accent1Light: "#FCE7F3", accent2Light: "#D1FAE5", ink: "#2D2226", muted: "#5B4A50",
        heroSolidBg: "#831843", heroSolidInk: "#FFFFFF", heroSubInk: "#FCE7F3", heroAccent1: "#FDE047", heroAccent2: "#A7F3D0",
        badgeBg: "#FCE7F3", badgeFg: "#831843", highlight: "#FEF08A"
      },
      dark: {
        canvasBg: "#1A1016", dotColor: "#4A2538", outerBg: "#140C11", sheetBg: "#24161E", sheetBorder: "#9D174D",
        primary: "#F9A8D4", primarySoft: "#EC4899", accent1: "#F9A8D4", accent2: "#6EE7B7",
        accent1Light: "rgba(236, 72, 153, 0.22)", accent2Light: "rgba(16, 185, 129, 0.20)", ink: "#FDF2F8", muted: "#E2CBD6",
        heroSolidBg: "#311827", heroSolidInk: "#FDF2F8", heroSubInk: "#FCE7F3", heroAccent1: "#F9A8D4", heroAccent2: "#6EE7B7",
        badgeBg: "#F9A8D4", badgeFg: "#1F1018", highlight: "#FEF08A"
      }
    },
    navy_emerald: {
      name: "深海蓝 × 翡翠绿",
      swatches: ["#0F172A", "#B45309", "#047857"],
      light: {
        canvasBg: "#F6F4EC", dotColor: "#D6D3C9", outerBg: "#ECE7D9", sheetBg: "#FCFBF7", sheetBorder: "#CBD5E1",
        primary: "#0F172A", primarySoft: "#1E3A8A", accent1: "#B45309", accent2: "#047857",
        accent1Light: "#FEF3C7", accent2Light: "#ECFDF5", ink: "#0F172A", muted: "#475569",
        heroSolidBg: "#0F172A", heroSolidInk: "#FFFFFF", heroSubInk: "#E2E8F0", heroAccent1: "#FDE047", heroAccent2: "#6EE7B7",
        badgeBg: "#F59E0B", badgeFg: "#0F172A", highlight: "#FDE047"
      },
      dark: {
        canvasBg: "#090D16", dotColor: "#1E293B", outerBg: "#090D16", sheetBg: "#0F172A", sheetBorder: "#334155",
        primary: "#34D399", primarySoft: "#60A5FA", accent1: "#FCD34D", accent2: "#34D399",
        accent1Light: "rgba(245, 158, 11, 0.20)", accent2Light: "rgba(16, 185, 129, 0.20)", ink: "#F8FAFC", muted: "#CBD5E1",
        heroSolidBg: "#0F172A", heroSolidInk: "#F8FAFC", heroSubInk: "#CBD5E1", heroAccent1: "#FDE047", heroAccent2: "#34D399",
        badgeBg: "#FDE047", badgeFg: "#0F172A", highlight: "#FDE047"
      }
    },
    terracotta_teal: {
      name: "暖陶橙 × 孔雀青",
      swatches: ["#C2410C", "#0F766E", "#FAF6EE"],
      light: {
        canvasBg: "#FAF6EE", dotColor: "#E2D9C8", outerBg: "#EFE8DA", sheetBg: "#FFFDF9", sheetBorder: "#D6CBB8",
        primary: "#1E293B", primarySoft: "#1E3A8A", accent1: "#C2410C", accent2: "#0F766E",
        accent1Light: "#FFF7ED", accent2Light: "#F0FDFA", ink: "#0F172A", muted: "#334155",
        heroSolidBg: "#1E293B", heroSolidInk: "#FFFFFF", heroSubInk: "#F1F5F9", heroAccent1: "#FDE047", heroAccent2: "#5EEAD4",
        badgeBg: "#FEF3C7", badgeFg: "#92400E", highlight: "#FDE047"
      },
      dark: {
        canvasBg: "#120F0E", dotColor: "#3A312C", outerBg: "#0F0C0B", sheetBg: "#1C1714", sheetBorder: "#443A33",
        primary: "#FB923C", primarySoft: "#2DD4BF", accent1: "#FDBA74", accent2: "#5EEAD4",
        accent1Light: "rgba(251, 146, 60, 0.20)", accent2Light: "rgba(45, 212, 191, 0.20)", ink: "#FAF6EE", muted: "#D6CFC5",
        heroSolidBg: "#291E19", heroSolidInk: "#FAF6EE", heroSubInk: "#E7DFD5", heroAccent1: "#FDBA74", heroAccent2: "#5EEAD4",
        badgeBg: "#FDE047", badgeFg: "#1C1714", highlight: "#FDE047"
      }
    },
    burgundy_gold: {
      name: "酒红金 × 象牙白",
      swatches: ["#4C0519", "#BE123C", "#FCD34D"],
      light: {
        canvasBg: "#FBF8F3", dotColor: "#E5DDD0", outerBg: "#EFE8DC", sheetBg: "#FCFBF7", sheetBorder: "#D5CBB8",
        primary: "#4C0519", primarySoft: "#881337", accent1: "#BE123C", accent2: "#B45309",
        accent1Light: "#FFF1F2", accent2Light: "#FEF3C7", ink: "#1F1618", muted: "#57484C",
        heroSolidBg: "#4C0519", heroSolidInk: "#FFFFFF", heroSubInk: "#FFE4E6", heroAccent1: "#FDE68A", heroAccent2: "#6EE7B7",
        badgeBg: "#FCD34D", badgeFg: "#4C0519", highlight: "#FDE68A"
      },
      dark: {
        canvasBg: "#18090F", dotColor: "#4C0519", outerBg: "#12060B", sheetBg: "#260B15", sheetBorder: "#881337",
        primary: "#FDA4AF", primarySoft: "#FCD34D", accent1: "#FDA4AF", accent2: "#FCD34D",
        accent1Light: "rgba(244, 63, 94, 0.22)", accent2Light: "rgba(251, 191, 36, 0.20)", ink: "#FFF1F2", muted: "#E2CED3",
        heroSolidBg: "#3B0718", heroSolidInk: "#FFF1F2", heroSubInk: "#FFE4E6", heroAccent1: "#FDE68A", heroAccent2: "#6EE7B7",
        badgeBg: "#FCD34D", badgeFg: "#4C0519", highlight: "#FDE68A"
      }
    },
    forest_slate: {
      name: "墨松绿 × 岩石灰",
      swatches: ["#064E3B", "#047857", "#BEF264"],
      light: {
        canvasBg: "#F4F7F4", dotColor: "#CBD5CE", outerBg: "#E6ECE6", sheetBg: "#FFFFFF", sheetBorder: "#CBD5CE",
        primary: "#064E3B", primarySoft: "#065F46", accent1: "#047857", accent2: "#B45309",
        accent1Light: "#ECFDF5", accent2Light: "#FEF3C7", ink: "#0F1F1A", muted: "#3F544C",
        heroSolidBg: "#064E3B", heroSolidInk: "#FFFFFF", heroSubInk: "#D1FAE5", heroAccent1: "#BEF264", heroAccent2: "#FDE047",
        badgeBg: "#A7F3D0", badgeFg: "#064E3B", highlight: "#BEF264"
      },
      dark: {
        canvasBg: "#071410", dotColor: "#14382D", outerBg: "#050F0C", sheetBg: "#0D241D", sheetBorder: "#047857",
        primary: "#6EE7B7", primarySoft: "#34D399", accent1: "#6EE7B7", accent2: "#FCD34D",
        accent1Light: "rgba(16, 185, 129, 0.22)", accent2Light: "rgba(245, 158, 11, 0.20)", ink: "#ECFDF5", muted: "#C2DFD3",
        heroSolidBg: "#0B2920", heroSolidInk: "#ECFDF5", heroSubInk: "#D1FAE5", heroAccent1: "#BEF264", heroAccent2: "#FDE047",
        badgeBg: "#A7F3D0", badgeFg: "#064E3B", highlight: "#BEF264"
      }
    }
  };

  const CARD_STYLES = {
    soft_white: { label: "圆角柔影白卡", hint: "Apple 备忘录微框柔影" },
    brutal_hard: { label: "3px 粗黑硬投影", hint: "新粗野实心撞色便当" },
    left_accent_note: { label: "左竖线批注块", hint: "康奈尔 / 档案清晰分隔" },
    frosted_glass: { label: "半透明毛玻璃", hint: "磨砂半透光泽边框" },
    dashed_sticker: { label: "虚线手账贴纸", hint: "彩色虚线框 + 右上编号" }
  };

  const TYPO_STYLES = {
    sans_marker: { label: "粗黑 + 手绘荧光笔", hint: "Noto Sans SC + 涂抹高亮" },
    serif_editorial: { label: "书卷宋体档案风", hint: "Songti 权威衬线大标题" },
    extruded_pop: { label: "粗黑硬描边波普", hint: "强视觉轮廓标题 + 黑黄胶囊" },
    clean_pill: { label: "现代极简 + 胶囊贴", hint: "清爽黑体 + 柔光关键词" }
  };

  const CHROME_DENSITIES = {
    minimal: { label: "极简留白 (推荐)", hint: "顶栏仅短章节 · 底栏仅浅灰署名+页码" },
    number_only: { label: "仅底栏页码", hint: "隐藏顶栏 · 底栏仅极简署名与 02/09" },
    none: { label: "完全隐藏", hint: "零页眉零页脚 · 100% 聚焦主故事" },
    classic: { label: "传统双栏", hint: "显示顶栏副标与底栏提示文字" }
  };

  const CHROME_STYLES = {
    hairline_minimal: { label: "极简细线呼吸", hint: "无胶囊无色块 · 仅浅灰细线与小字" },
    ios_memo: { label: "iOS 备忘录细栏", hint: "‹ 返回章节 | 专栏标签" },
    academic_bar: { label: "学院线框细栏", hint: "细左侧标 + 细线底栏" },
    classified_stamp: { label: "买方归档红章", hint: "双细线横栏 + 轻量归档章" },
    sticker_dots: { label: "胶囊标签 + 进度点", hint: "轻量章节胶囊 + ●○○○ 页码点" }
  };

  const MASTER_STYLES = {
    apple_notes: {
      label: "📝 Apple Notes 备忘录",
      desc: "横线稿纸 · 荧光笔 · iOS 顶栏",
      bg_texture: "ruled_paper",
      palette: "notes_gold",
      card_style: "soft_white",
      typo_style: "sans_marker",
      chrome_style: "ios_memo"
    },
    neo_brutalism: {
      label: "⚡ Neo-Brutalism 粗野便当盒",
      desc: "波点纸 · 3px硬投影 · 波普撞色",
      bg_texture: "dot_matrix",
      palette: "brutal_pop",
      card_style: "brutal_hard",
      typo_style: "extruded_pop",
      chrome_style: "sticker_dots"
    },
    cornell_note: {
      label: "📐 Cornell 康奈尔学术批注",
      desc: "工程蓝格 · 左竖线 · 学术通栏",
      bg_texture: "blueprint_grid",
      palette: "cornell_oxford",
      card_style: "left_accent_note",
      typo_style: "sans_marker",
      chrome_style: "academic_bar"
    },
    editorial_dossier: {
      label: "📁 Dossier 买方探案档案",
      desc: "牛皮档框 · 宋体标题 · 机密红章",
      bg_texture: "kraft_frame",
      palette: "dossier_espresso",
      card_style: "left_accent_note",
      typo_style: "serif_editorial",
      chrome_style: "classified_stamp"
    },
    dark_glass: {
      label: "🌌 Dark Glass 暗夜极光毛玻璃",
      desc: "深黑极光 · 磨砂玻璃 · 青翠霓虹",
      bg_texture: "dark_aurora",
      palette: "cyber_aurora",
      card_style: "frosted_glass",
      typo_style: "clean_pill",
      chrome_style: "academic_bar"
    },
    pastel_sticker: {
      label: "🍬 Pastel 柔和渐变贴纸",
      desc: "柔粉渐变 · 虚线手账 · 圆点页码",
      bg_texture: "pastel_mesh",
      palette: "pastel_candy",
      card_style: "dashed_sticker",
      typo_style: "clean_pill",
      chrome_style: "sticker_dots"
    }
  };

  // Text-only dry-goods slide 1 layouts (for has_cover === false, like Attachment 3)
  const COVER_TEMPLATES = {
    B1_swiss_duel: { mode: "text", label: "B1 · 柔影白卡 + 干货定论条" },
    B2_bento_grid: { mode: "text", label: "B2 · 撞色头图箱 + 便当盒定论" },
    B3_tier_ladder: { mode: "text", label: "B3 · 左侧竖线大标题 + 阶梯定论" },
    B4_editorial_dossier: { mode: "text", label: "B4 · 买方档案大标题 + 黄色便签" }
  };

  const THEMES = PALETTES;
  const BODY_STYLES = {
    apple_notes: { label: "Apple Notes Pro 荧光手账" },
    cornell_grid: { label: "Cornell 家长方格手册" },
    swiss_ledger: { label: "Swiss 顾问硬边看板" },
    editorial_dossier: { label: "Archival 温润咨询档案" }
  };

  const TONE_MAP_LIGHT = {
    green: { border: "#059669", bg: "#ECFDF5", badgeBg: "#047857", badgeFg: "#FFFFFF", head: "#064E3B", text: "#065F46", pillBg: "#D1FAE5" },
    teal: { border: "#0F766E", bg: "#F0FDFA", badgeBg: "#0F766E", badgeFg: "#FFFFFF", head: "#115E59", text: "#115E59", pillBg: "#CCFBF1" },
    red: { border: "#DC2626", bg: "#FEF2F2", badgeBg: "#B91C1C", badgeFg: "#FFFFFF", head: "#7F1D1D", text: "#991B1B", pillBg: "#FEE2E2" },
    amber: { border: "#D97706", bg: "#FFFBEB", badgeBg: "#B45309", badgeFg: "#FFFFFF", head: "#78350F", text: "#92400E", pillBg: "#FEF3C7" },
    blue: { border: "#2563EB", bg: "#EFF6FF", badgeBg: "#1D4ED8", badgeFg: "#FFFFFF", head: "#1E3A8A", text: "#1E40AF", pillBg: "#DBEAFE" },
    navy: { border: "#1E3A8A", bg: "#F8FAFC", badgeBg: "#1E3A8A", badgeFg: "#FFFFFF", head: "#0F172A", text: "#1E293B", pillBg: "#E2E8F0" },
    dark: { border: "#1C1C1E", bg: "#1C1C1E", badgeBg: "#FDE047", badgeFg: "#1C1C1E", head: "#FDE047", text: "#E5E7EB", pillBg: "#334155" }
  };

  const TONE_MAP_DARK = {
    green: { border: "#34D399", bg: "rgba(6, 78, 59, 0.42)", badgeBg: "#059669", badgeFg: "#FFFFFF", head: "#6EE7B7", text: "#D1FAE5", pillBg: "rgba(16, 185, 129, 0.24)" },
    teal: { border: "#2DD4BF", bg: "rgba(17, 94, 89, 0.42)", badgeBg: "#0F766E", badgeFg: "#FFFFFF", head: "#5EEAD4", text: "#CCFBF1", pillBg: "rgba(20, 184, 166, 0.24)" },
    red: { border: "#FB7185", bg: "rgba(127, 29, 29, 0.44)", badgeBg: "#BE123C", badgeFg: "#FFFFFF", head: "#FDA4AF", text: "#FFE4E6", pillBg: "rgba(244, 63, 94, 0.24)" },
    amber: { border: "#FBBF24", bg: "rgba(120, 53, 15, 0.44)", badgeBg: "#D97706", badgeFg: "#0F172A", head: "#FDE68A", text: "#FEF3C7", pillBg: "rgba(245, 158, 11, 0.24)" },
    blue: { border: "#60A5FA", bg: "rgba(30, 58, 138, 0.45)", badgeBg: "#2563EB", badgeFg: "#FFFFFF", head: "#93C5FD", text: "#DBEAFE", pillBg: "rgba(59, 130, 246, 0.24)" },
    navy: { border: "#93C5FD", bg: "rgba(30, 41, 59, 0.72)", badgeBg: "#1D4ED8", badgeFg: "#FFFFFF", head: "#BFDBFE", text: "#E2E8F0", pillBg: "rgba(59, 130, 246, 0.24)" },
    dark: { border: "#FDE047", bg: "rgba(15, 23, 42, 0.88)", badgeBg: "#FDE047", badgeFg: "#0F172A", head: "#FDE047", text: "#F1F5F9", pillBg: "rgba(253, 224, 71, 0.20)" }
  };

  const GRAPHIC_PRESETS = {
    sg_public_repo: { label: "仓库图：261120-01 新加坡公立大学群", src: "../posts/261120-01/cover_sg_public.jpg" },
    sg_branch_repo: { label: "仓库图：261120-01 澳洲分校新加坡花园", src: "../posts/261120-01/cover_sg_branch.jpg" },
    my_nz_repo: { label: "仓库图：261109-02 大马 & 新西兰双画框", src: "../posts/261109-02/cover_bg_my_nz.jpg" },
    uk_repo: { label: "仓库图：261031-01 英国名校插画", src: "../posts/261031-01/cover_bg_uk.jpg" },
    uk_aus_repo: { label: "仓库图：261101-02 英澳美封面底图", src: "../posts/261101-02/cover_bg_uk_aus.jpg" }
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html || "";
    return (tmp.textContent || "").trim();
  }

  function clampNum(val, min, max, fallback) {
    if (val === null || val === undefined || val === "") return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  }

  function formatSlideNum(idx, total) {
    return `${String(idx).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  }

  function normalizeDeckConfig(deck) {
    const rawTpl = deck.template || {};
    const rawCov = deck.cover || {};

    let masterFallback = "apple_notes";
    if (rawTpl.body_style === "cornell_grid") masterFallback = "cornell_note";
    else if (rawTpl.body_style === "editorial_dossier") masterFallback = "editorial_dossier";
    else if (rawTpl.body_style === "swiss_ledger") masterFallback = "neo_brutalism";

    const preset = MASTER_STYLES[rawTpl.master_style] || MASTER_STYLES[masterFallback];
    const bgTexture = BG_TEXTURES[rawTpl.bg_texture] ? rawTpl.bg_texture : preset.bg_texture;
    const paletteKey = PALETTES[rawTpl.palette]
      ? rawTpl.palette
      : (PALETTES[rawTpl.theme] ? rawTpl.theme : preset.palette);
    const cardStyle = CARD_STYLES[rawTpl.card_style] ? rawTpl.card_style : preset.card_style;
    const typoStyle = TYPO_STYLES[rawTpl.typo_style] ? rawTpl.typo_style : preset.typo_style;
    const chromeStyle = CHROME_STYLES[rawTpl.chrome_style] ? rawTpl.chrome_style : preset.chrome_style;
    const chromeDensity = CHROME_DENSITIES[rawTpl.chrome_density] ? rawTpl.chrome_density : "minimal";

    const hasCover = typeof rawCov.has_cover === "boolean"
      ? rawCov.has_cover
      : (typeof rawCov.has_image === "boolean" ? rawCov.has_image : rawTpl.cover_mode === "graphical");

    const bgMode = (rawCov.bg_mode === "bg_image" || rawCov.bg_mode === "bg_color")
      ? rawCov.bg_mode
      : (hasCover && rawTpl.cover_mode === "graphical" ? "bg_image" : "bg_color");

    const fontKey = COVER_FONTS[rawCov.font_key] ? rawCov.font_key : "sans_heavy";
    const colorLayout = COVER_COLOR_LAYOUTS[rawCov.color_layout] ? rawCov.color_layout : "quote_left";
    const bgColorKey = COVER_BG_COLORS[rawCov.bg_color_key] ? rawCov.bg_color_key : "sage_jennie";
    const underlineKey = COVER_UNDERLINE_COLORS[rawCov.underline_key]
      ? rawCov.underline_key
      : COVER_BG_COLORS[bgColorKey].defaultUnderline;
    let imageLayout = rawCov.image_layout;
    if (imageLayout === "bottom_magazine") imageLayout = "bottom_mag_left";
    else if (imageLayout === "sticker_seal") imageLayout = "sticker_top_tilt";
    else if (imageLayout === "center_poster") imageLayout = "sticker_center_pop";
    if (!COVER_IMAGE_LAYOUTS[imageLayout]) imageLayout = "bottom_mag_left";

    let coverVariant = rawTpl.cover_variant || "B1_swiss_duel";
    if (!COVER_TEMPLATES[coverVariant]) {
      coverVariant = "B1_swiss_duel";
    }

    let kicker = rawCov.kicker || "";
    if (!kicker && Array.isArray(rawCov.pills) && rawCov.pills.length) {
      kicker = rawCov.pills.map((p) => p.text).filter(Boolean).join(" · ");
    }

    let oneLiner = (rawCov.verdict && rawCov.verdict.one_liner_html) || rawCov.subtitle_html || "";
    let verdictPills = (rawCov.verdict && Array.isArray(rawCov.verdict.pills)) ? rawCov.verdict.pills : null;
    if (!verdictPills || !verdictPills.length) {
      if (Array.isArray(rawCov.duel_cards) && rawCov.duel_cards.length) {
        verdictPills = rawCov.duel_cards.slice(0, 3).map((c) => ({
          label: stripHtml(c.headline_html).slice(0, 28) || c.badge || "结论",
          verdict: (c.badge || stripHtml(c.body_html).slice(0, 32)),
          tone: c.tone || "green"
        }));
      } else if (Array.isArray(rawCov.stats_strip) && rawCov.stats_strip.length) {
        verdictPills = rawCov.stats_strip.slice(0, 3).map((s) => ({
          label: s.label,
          verdict: s.value,
          tone: s.tone === "yellow" ? "amber" : (s.tone || "navy")
        }));
      } else {
        verdictPills = [];
      }
    }

    const topicLines = Array.isArray(rawCov.topic_lines) && rawCov.topic_lines.length
      ? rawCov.topic_lines
      : (rawCov.title_lines || []);
    const subVerdict = rawCov.sub_verdict != null ? String(rawCov.sub_verdict) : "";

    const rawTplTypo = rawTpl.typo || {};
    const tplTypo = {
      title_px: clampNum(rawTplTypo.title_px, 44, 56, 46),
      body_px: clampNum(rawTplTypo.body_px, 21, 28, 23.0),
      table_px: clampNum(rawTplTypo.table_px, 19, 23, 20.0),
      spacing_scale: clampNum(rawTplTypo.spacing_scale, 0.82, 1.20, 1.0)
    };

    const rawCovTypo = rawCov.typo || {};
    const covTypo = {
      scale: clampNum(rawCovTypo.scale, 0.75, 1.35, 1.0),
      line_height: clampNum(rawCovTypo.line_height, 1.12, 1.75, null),
      letter_spacing: clampNum(rawCovTypo.letter_spacing, -0.04, 0.16, 0.01)
    };

    return {
      tpl: {
        master_style: rawTpl.master_style || (rawTpl.bg_texture ? "custom" : masterFallback),
        cover_variant: coverVariant,
        bg_texture: bgTexture,
        palette: paletteKey,
        card_style: cardStyle,
        typo_style: typoStyle,
        chrome_style: chromeStyle,
        chrome_density: chromeDensity,
        typo: tplTypo
      },
      cover: {
        has_cover: hasCover,
        bg_mode: bgMode,
        font_key: fontKey,
        color_layout: colorLayout,
        bg_color_key: bgColorKey,
        underline_key: underlineKey,
        image_layout: imageLayout,
        topic_lines: topicLines,
        sub_verdict: subVerdict,
        typo: covTypo,
        masthead: rawCov.masthead || { badge: "2026 真账", column: "大熙教育", right_meta: "2026 内参" },
        kicker,
        title_lines: rawCov.title_lines || [],
        verdict: {
          one_liner_html: oneLiner,
          pills: verdictPills.slice(0, 3)
        },
        media: rawCov.media || { frame_style: "frameless", show_badges: false, slots: [] },
        footer: rawCov.footer || { left: "大熙教育", right: "右滑看完整拆解 →" }
      }
    };
  }

  function resolveTokens(tpl) {
    const tex = BG_TEXTURES[tpl.bg_texture] || BG_TEXTURES.ruled_paper;
    const isDark = Boolean(tex.isDark);
    const palEntry = PALETTES[tpl.palette] || PALETTES.notes_gold;
    const colors = isDark ? palEntry.dark : palEntry.light;
    const toneMap = isDark ? TONE_MAP_DARK : TONE_MAP_LIGHT;
    const typo = tpl.typo || { title_px: 46, body_px: 23.0, table_px: 20.0, spacing_scale: 1.0 };
    return { isDark, texKey: tpl.bg_texture, cardKey: tpl.card_style, typoKey: tpl.typo_style, chromeKey: tpl.chrome_style, chromeDensity: tpl.chrome_density || "minimal", c: colors, lightC: palEntry.light, toneMap, typo };
  }

  function canvasBgCss(tokens) {
    const c = tokens.c;
    switch (tokens.texKey) {
      case "ruled_paper":
        return `background-color:${c.canvasBg};background-image:linear-gradient(to bottom, ${tokens.isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"} 1px, transparent 1px);background-size:100% 44px;`;
      case "blueprint_grid":
        return `background-color:${c.canvasBg};background-image:linear-gradient(to right, ${tokens.isDark ? "rgba(96,165,250,0.11)" : "rgba(30,58,138,0.07)"} 1px, transparent 1px),linear-gradient(to bottom, ${tokens.isDark ? "rgba(96,165,250,0.11)" : "rgba(30,58,138,0.07)"} 1px, transparent 1px);background-size:32px 32px;`;
      case "dot_matrix":
        return `background-color:${c.canvasBg};background-image:radial-gradient(${c.dotColor} 1.6px, transparent 1.6px);background-size:24px 24px;`;
      case "kraft_frame":
        return `background-color:${c.outerBg};`;
      case "dark_aurora":
        return `background-color:#090D16;background-image:radial-gradient(circle at 14% 12%, rgba(59,130,246,0.28) 0%, transparent 46%),radial-gradient(circle at 86% 42%, rgba(16,185,129,0.18) 0%, transparent 44%),radial-gradient(circle at 48% 92%, rgba(139,92,246,0.18) 0%, transparent 42%);`;
      case "pastel_mesh":
        return `background-color:#FFFDF9;background-image:radial-gradient(circle at 88% 8%, rgba(251,207,232,0.52) 0%, transparent 42%),radial-gradient(circle at 12% 38%, rgba(254,240,138,0.42) 0%, transparent 40%),radial-gradient(circle at 16% 86%, rgba(167,243,208,0.45) 0%, transparent 42%);`;
      case "clean_solid":
      default:
        return `background-color:${c.canvasBg};`;
    }
  }

  function buildStylesheet(tokens) {
    const c = tokens.c;
    const isSerif = tokens.typoKey === "serif_editorial";
    const isPop = tokens.typoKey === "extruded_pop";
    const tp = tokens.typo || { title_px: 46, body_px: 23.0, table_px: 20.0, spacing_scale: 1.0 };
    const titlePx = tp.title_px;
    const bodyPx = tp.body_px;
    const subBodyPx = Math.max(21, +(bodyPx - 1).toFixed(1));
    const sp = tp.spacing_scale;
    const bodyLh = +(1.50 * Math.pow(sp, 0.35)).toFixed(2);
    const tablePx = tp.table_px != null ? tp.table_px : 20.0;
    const cardPadV = Math.max(10, Math.round((tokens.texKey === "kraft_frame" ? 16 : 18) * sp));
    const cardPadH = tokens.texKey === "kraft_frame" ? 22 : 24;
    const tblCellPadV = Math.max(6, Math.round(10 * sp));
    const bodyTitleMt = Math.max(36, Math.round(52 * sp));
    const bodyBlocksMt = Math.max(30, Math.round(44 * sp));
    const bodyBlocksGap = Math.max(16, Math.round((tokens.texKey === "kraft_frame" ? 20 : 24) * sp));
    const headFont = isSerif
      ? "'Songti SC', 'STSong', 'Noto Serif SC', Georgia, serif"
      : "'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
    const bodyFont = "'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";

    let cardBase = `background:${tokens.isDark ? "rgba(15,23,42,0.82)" : "#FFFFFF"};border:1.8px solid ${tokens.isDark ? "rgba(148,163,184,0.30)" : "#E5E5EA"};border-radius:20px;box-shadow:0 8px 22px rgba(0,0,0,0.04);`;
    if (tokens.cardKey === "brutal_hard") {
      const brd = tokens.isDark ? c.primary : "#0F172A";
      const shd = tokens.isDark ? c.primary : "#0F172A";
      cardBase = `background:${tokens.isDark ? "#111827" : "#FFFFFF"};border:3px solid ${brd};border-radius:18px;box-shadow:5px 5px 0px ${shd};`;
    } else if (tokens.cardKey === "left_accent_note") {
      cardBase = `background:${tokens.isDark ? "rgba(15,23,42,0.86)" : c.sheetBg};border:1.5px solid ${tokens.isDark ? "rgba(148,163,184,0.28)" : "#CBD5E1"};border-left-width:7px;border-radius:16px;box-shadow:0 6px 18px rgba(15,23,42,0.04);`;
    } else if (tokens.cardKey === "frosted_glass") {
      cardBase = `background:${tokens.isDark ? "rgba(15,23,42,0.74)" : "rgba(255,255,255,0.84)"};border:1.8px solid ${tokens.isDark ? "rgba(148,163,184,0.34)" : "rgba(255,255,255,0.9)"};border-radius:22px;box-shadow:0 12px 30px rgba(0,0,0,0.12);`;
    } else if (tokens.cardKey === "dashed_sticker") {
      cardBase = `background:${tokens.isDark ? "rgba(15,23,42,0.82)" : "rgba(255,255,255,0.94)"};border:2.4px dashed ${tokens.isDark ? c.accent1 : "#CBD5E1"};border-radius:22px;box-shadow:0 6px 16px rgba(0,0,0,0.03);`;
    }

    const hlYellowBg = tokens.isDark
      ? "linear-gradient(104deg, rgba(245,158,11,0) 0.9%, rgba(245,158,11,0.32) 2.4%, rgba(245,158,11,0.26) 98%)"
      : "linear-gradient(104deg, rgba(255,226,40,0) 0.9%, rgba(255,226,40,0.92) 2.4%, rgba(255,226,40,0.74) 96%, rgba(255,226,40,0) 98%)";
    const hlGreenBg = tokens.isDark
      ? "linear-gradient(104deg, rgba(16,185,129,0) 0.9%, rgba(16,185,129,0.32) 2.4%, rgba(16,185,129,0.26) 98%)"
      : "linear-gradient(104deg, rgba(167,243,208,0) 0.9%, rgba(167,243,208,0.94) 2.4%, rgba(167,243,208,0.76) 96%, rgba(167,243,208,0) 98%)";
    const hlPinkBg = tokens.isDark
      ? "linear-gradient(104deg, rgba(244,63,94,0) 0.9%, rgba(244,63,94,0.32) 2.4%, rgba(244,63,94,0.26) 98%)"
      : "linear-gradient(104deg, rgba(251,207,232,0) 0.9%, rgba(251,207,232,0.94) 2.4%, rgba(251,207,232,0.76) 96%, rgba(251,207,232,0) 98%)";

    const popShadow = isPop && !tokens.isDark
      ? "text-shadow:3px 3px 0px rgba(15,23,42,0.18);"
      : "";

    const kraftOuterPad = tokens.texKey === "kraft_frame" ? "32px 38px" : "44px 56px";

    const darkInlineOverrides = tokens.isDark ? `
      .poster .daxi-card [style*="color:#047857" i], .poster .daxi-card [style*="color:#059669" i], .poster .daxi-card [style*="color:#065F46" i], .poster .daxi-card [style*="color:#0F766E" i],
      .poster .daxi-table [style*="color:#047857" i], .poster .daxi-table [style*="color:#059669" i], .poster .daxi-table [style*="color:#065F46" i], .poster .daxi-table [style*="color:#0F766E" i] { color: #6EE7B7 !important; }
      .poster .daxi-card [style*="color:#B91C1C" i], .poster .daxi-card [style*="color:#DC2626" i], .poster .daxi-card [style*="color:#991B1B" i],
      .poster .daxi-table [style*="color:#B91C1C" i], .poster .daxi-table [style*="color:#DC2626" i], .poster .daxi-table [style*="color:#991B1B" i],
      .poster h2.slide-title [style*="color:#DC2626" i], .poster h2.slide-title [style*="color:#B91C1C" i] { color: #FDA4AF !important; }
      .poster .daxi-card [style*="color:#B45309" i], .poster .daxi-card [style*="color:#C2410C" i], .poster .daxi-card [style*="color:#D97706" i], .poster .daxi-card [style*="color:#92400E" i],
      .poster .daxi-table [style*="color:#B45309" i], .poster .daxi-table [style*="color:#C2410C" i], .poster .daxi-table [style*="color:#D97706" i], .poster .daxi-table [style*="color:#92400E" i] { color: #FDE68A !important; }
      .poster .daxi-card [style*="color:#1E3A8A" i], .poster .daxi-card [style*="color:#1E40AF" i], .poster .daxi-card [style*="color:#1D4ED8" i], .poster .daxi-card [style*="color:#2563EB" i],
      .poster .daxi-table [style*="color:#1E3A8A" i], .poster .daxi-table [style*="color:#1E40AF" i], .poster .daxi-table [style*="color:#1D4ED8" i], .poster .daxi-table [style*="color:#2563EB" i] { color: #93C5FD !important; }
      .poster .daxi-card [style*="color:#0F172A" i], .poster .daxi-card [style*="color:#1E293B" i], .poster .daxi-card [style*="color:#1C1C1E" i],
      .poster .daxi-table [style*="color:#0F172A" i], .poster .daxi-table [style*="color:#1E293B" i], .poster .daxi-table [style*="color:#1C1C1E" i] { color: #F8FAFC !important; }
    ` : "";

    return `
      .daxi-deck-root * { box-sizing: border-box; margin: 0; padding: 0; }
      .daxi-deck-root {
        font-family: ${bodyFont};
        -webkit-font-smoothing: antialiased;
      }
      .poster {
        width: 1080px;
        height: 1440px;
        padding: ${kraftOuterPad};
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
        color: ${c.ink};
        ${canvasBgCss(tokens)}
      }
      .dossier-inner {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: ${c.sheetBg};
        border: 2px solid ${c.sheetBorder};
        border-radius: 18px;
        padding: 28px 36px;
        box-shadow: 0 14px 34px rgba(30,22,10,0.10);
      }
      .poster.body-slide,
      .poster.body-slide .dossier-inner {
        justify-content: flex-start;
      }
      .poster.body-slide.chrome-none, .poster.chrome-none {
        justify-content: flex-start;
        gap: 24px;
      }
      .poster.body-slide.chrome-none .dossier-inner, .poster.chrome-none .dossier-inner {
        justify-content: flex-start;
        gap: 24px;
      }
      .body-title-wrap {
        margin-top: ${bodyTitleMt}px;
      }
      .body-blocks-wrap {
        margin-top: ${bodyBlocksMt}px;
        display: flex;
        flex-direction: column;
        gap: ${bodyBlocksGap}px;
      }
      .body-footer-wrap {
        margin-top: auto;
        padding-top: 16px;
      }
      .daxi-nowrap {
        white-space: nowrap;
      }
      .poster h1, .poster h2.slide-title, .poster .headline-font {
        font-family: ${headFont};
        text-wrap: balance;
        ${popShadow}
      }
      .poster .hl-1 { color: ${c.accent1}; }
      .poster .hl-2 { color: ${c.accent2}; }
      .poster .dark-surface .hl-1 { color: ${c.heroAccent1} !important; }
      .poster .dark-surface .hl-2 { color: ${c.heroAccent2} !important; }
      .poster .light-surface .hl-1 { color: ${tokens.lightC.accent1} !important; }
      .poster .light-surface .hl-2 { color: ${tokens.lightC.accent2} !important; }
      .hl-yellow {
        background: ${hlYellowBg};
        color: ${tokens.isDark ? "#FEF08A" : c.ink};
        padding: 2px 8px;
        border-radius: 6px;
        font-weight: 800;
      }
      .hl-green {
        background: ${hlGreenBg};
        color: ${tokens.isDark ? "#A7F3D0" : c.ink};
        padding: 2px 8px;
        border-radius: 6px;
        font-weight: 800;
      }
      .hl-pink {
        background: ${hlPinkBg};
        color: ${tokens.isDark ? "#FBCFE8" : c.ink};
        padding: 2px 8px;
        border-radius: 6px;
        font-weight: 800;
      }
      h2.slide-title {
        font-size: ${titlePx}px;
        font-weight: 900;
        line-height: 1.24;
        color: ${c.ink};
      }
      .body-slide p, .body-slide li {
        font-size: ${bodyPx}px;
        line-height: ${bodyLh};
      }
      .daxi-bullet-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: ${Math.max(4, Math.round(5 * sp))}px;
      }
      .daxi-bullet-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        font-size: ${bodyPx}px;
        line-height: ${bodyLh};
      }
      .daxi-bullet-item.daxi-sub-bullet {
        font-size: ${subBodyPx}px;
        padding-left: 30px;
        gap: 9px;
      }
      .daxi-bullet-mark {
        flex: 0 0 auto;
        font-weight: 900;
        line-height: ${bodyLh};
      }
      .daxi-sub-mark {
        flex: 0 0 auto;
        font-weight: 800;
        opacity: 0.78;
        line-height: ${bodyLh};
      }
      .daxi-bullet-body,
      .daxi-para {
        hanging-punctuation: allow-end;
      }
      .daxi-bullet-body {
        flex: 1;
        min-width: 0;
      }
      .daxi-bullet-item.daxi-sub-bullet + .daxi-bullet-item:not(.daxi-sub-bullet),
      .daxi-bullet-item:not(.daxi-sub-bullet) + .daxi-bullet-item:not(.daxi-sub-bullet) {
        margin-top: ${Math.max(4, Math.round(6 * sp))}px;
      }
      .daxi-para {
        font-size: ${bodyPx}px;
        line-height: ${bodyLh};
      }
      .daxi-para + .daxi-bullet-list,
      .daxi-bullet-list + .daxi-para,
      .daxi-para + .daxi-para {
        margin-top: ${Math.max(4, Math.round(6 * sp))}px;
      }
      ${darkInlineOverrides}
      .daxi-card {
        ${cardBase}
        padding: ${cardPadV}px ${cardPadH}px;
        position: relative;
      }
      .card-num-tag {
        position: absolute;
        right: 22px;
        top: 14px;
        font-family: Georgia, serif;
        font-style: italic;
        font-size: 22px;
        font-weight: 700;
        color: ${c.muted};
      }
      .badge-pill {
        display: inline-block;
        font-size: ${bodyPx}px;
        font-weight: 900;
        padding: 5px 14px;
        border-radius: 8px;
        margin-bottom: ${Math.max(10, Math.round(12 * sp))}px;
      }
      .daxi-table {
        width: 100%;
        border-collapse: collapse;
        font-size: ${tablePx}px;
        line-height: 1.40;
        text-align: left;
      }
      .daxi-table th {
        padding: ${tblCellPadV}px 10px;
        font-weight: 900;
        line-height: 1.32;
      }
      .daxi-table td {
        padding: ${tblCellPadV}px 10px;
        font-weight: 600;
        color: ${c.ink};
        border-bottom: 1.5px solid ${tokens.isDark ? "rgba(148,163,184,0.22)" : "#E2E8F0"};
      }
      .daxi-table th:first-child { border-radius: 8px 0 0 0; }
      .daxi-table th:last-child { border-radius: 0 8px 0 0; }
      .verdict-pill-row {
        border-radius: 16px;
        padding: 14px 20px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
    `;
  }

  function wrapFrame(innerHtml, tokens) {
    if (tokens.texKey === "kraft_frame") {
      return `<div class="dossier-inner">${innerHtml}</div>`;
    }
    return innerHtml;
  }

  function cleanChromeText(str, maxChars) {
    const s = String(str || "").replace(/^[‹📁📌\s]+/, "").trim();
    return maxChars && s.length > maxChars ? s.slice(0, maxChars) : s;
  }

  function renderHeaderChrome(tokens, leftText, midText, rightText, isCoverSlide) {
    const density = tokens.chromeDensity || "minimal";
    if (density === "none" || density === "number_only") return "";

    const c = tokens.c;
    const ck = tokens.chromeKey;
    let left = "";
    let mid = "";
    let right = "";

    if (density === "minimal") {
      left = cleanChromeText(leftText, 16);
      if (isCoverSlide) {
        right = cleanChromeText(midText, 16) || cleanChromeText(rightText, 16);
      } else {
        const cleanMid = cleanChromeText(midText);
        right = cleanMid && cleanMid.length <= 14 ? cleanMid : "";
      }
    } else {
      left = cleanChromeText(leftText);
      mid = String(midText || "").trim();
      right = String(rightText || "").trim();
    }

    if (!left && !mid && !right) return "";

    const hairlineCol = tokens.isDark ? "rgba(148,163,184,0.22)" : "rgba(15,23,42,0.10)";
    if (ck === "hairline_minimal") {
      const rightCombo = [mid, right].filter(Boolean).join(" · ");
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid ${hairlineCol};font-size:19px;font-weight:700;color:${c.muted};">
          ${left ? `<span>${esc(left)}</span>` : "<span></span>"}
          ${rightCombo ? `<span style="color:${c.muted};">${esc(rightCombo)}</span>` : ""}
        </div>`;
    }
    if (ck === "ios_memo") {
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1.5px solid ${tokens.isDark ? "rgba(148,163,184,0.22)" : "#E5E5EA"};font-size:19px;font-weight:700;color:${c.muted};">
          ${left ? `<span style="color:${c.accent1};">‹ ${esc(left)}</span>` : "<span></span>"}
          ${mid ? `<span style="color:${c.accent1};background:${c.accent1Light};padding:3px 12px;border-radius:999px;font-size:19px;font-weight:700;">${esc(mid)}</span>` : ""}
          ${right ? `<span style="color:${c.muted};">${esc(right)}</span>` : ""}
        </div>`;
    }
    if (ck === "classified_stamp") {
      const stampCol = tokens.isDark ? "#FCA5A5" : "#991B1B";
      const lineCol = tokens.isDark ? "rgba(252,211,77,0.40)" : "#8C7B65";
      const badgeTxt = [mid, right].filter(Boolean).join(" · ");
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:2.5px double ${lineCol};">
          ${left ? `<span style="font-size:19px;font-weight:800;color:${c.muted};letter-spacing:0.03em;">📁 ${esc(left)}</span>` : "<span></span>"}
          ${badgeTxt ? `<span style="border:2px solid ${stampCol};color:${stampCol};font-size:19px;font-weight:800;padding:3px 12px;border-radius:6px;transform:rotate(-1deg);">${esc(badgeTxt)}</span>` : ""}
        </div>`;
    }
    if (ck === "sticker_dots") {
      const brd = tokens.isDark ? c.primary : "#0F172A";
      const rightTxt = [mid, right].filter(Boolean).join(" · ");
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          ${left ? `<span style="background:${c.accent1Light};color:${c.accent1};border:1.8px solid ${brd};box-shadow:2px 2px 0px ${brd};font-size:19px;font-weight:800;padding:4px 14px;border-radius:999px;">${esc(left)}</span>` : "<span></span>"}
          ${rightTxt ? `<span style="background:${tokens.isDark ? "rgba(15,23,42,0.85)" : "#FFFFFF"};color:${c.ink};border:1.8px solid ${brd};box-shadow:2px 2px 0px ${brd};font-size:19px;font-weight:800;padding:4px 14px;border-radius:999px;">${esc(rightTxt)}</span>` : ""}
        </div>`;
    }
    // academic_bar: restrained accent left rule + clean hairline bottom border
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:2px solid ${c.primary};">
        ${left ? `<span style="border-left:4px solid ${c.accent1};padding-left:10px;font-size:19px;font-weight:800;color:${c.ink};">${esc(left)}</span>` : "<span></span>"}
        ${mid ? `<span style="border:1.8px solid ${c.accent1};background:${c.accent1Light};color:${c.accent1};font-size:19px;font-weight:800;padding:3px 12px;border-radius:6px;">${esc(mid)}</span>` : ""}
        ${right ? `<span style="font-size:19px;font-weight:700;color:${c.muted};">${esc(right)}</span>` : ""}
      </div>`;
  }

  function renderFooterChrome(tokens, leftText, rightText, idx, total) {
    const density = tokens.chromeDensity || "minimal";
    if (density === "none") return "";

    const c = tokens.c;
    const ck = tokens.chromeKey;
    const pageStr = formatSlideNum(idx + 1, total);
    const left = cleanChromeText(leftText, density === "classic" ? 40 : 18);
    let right = "";
    if (density === "number_only") {
      right = pageStr;
    } else if (density === "minimal") {
      right = idx === 0 ? (cleanChromeText(rightText, 18) || "右滑看完整拆解 →") : pageStr;
    } else {
      right = String(rightText || "").trim() || pageStr;
    }

    const baseRow = "display:flex;justify-content:space-between;align-items:center;gap:14px;overflow:hidden;white-space:nowrap;";
    const leftSpan = `<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;">${esc(left)}</span>`;

    if (density === "number_only" || ck === "hairline_minimal") {
      const lineCol = tokens.isDark ? "rgba(148,163,184,0.20)" : "rgba(15,23,42,0.10)";
      return `
        <div style="${baseRow}padding-top:10px;border-top:1px solid ${lineCol};font-size:19px;font-weight:700;color:${c.muted};">
          ${leftSpan}
          <span style="flex-shrink:0;color:${c.muted};font-weight:700;">${esc(right)}</span>
        </div>`;
    }
    if (ck === "academic_bar") {
      return `
        <div style="${baseRow}padding-top:10px;border-top:2px solid ${c.primary};font-size:19px;font-weight:700;color:${c.muted};">
          ${leftSpan}
          <span style="flex-shrink:0;color:${c.accent1};font-weight:800;">${esc(right)}</span>
        </div>`;
    }
    if (ck === "sticker_dots") {
      const dotCount = Math.min(5, total);
      const activeDot = Math.min(dotCount - 1, Math.round((idx / Math.max(1, total - 1)) * (dotCount - 1)));
      const dots = Array.from({ length: dotCount }, (_, i) => {
        const active = i === activeDot;
        return `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px;background:${active ? c.accent1 : (tokens.isDark ? "#475569" : "#CBD5E1")};"></span>`;
      }).join("");
      return `
        <div style="${baseRow}padding-top:10px;border-top:1.5px solid ${tokens.isDark ? "rgba(148,163,184,0.25)" : "#CBD5E1"};font-size:19px;font-weight:700;color:${c.muted};">
          ${leftSpan}
          <span style="flex-shrink:0;display:inline-flex;align-items:center;gap:6px;color:${c.muted};font-weight:800;max-width:65%;overflow:hidden;text-overflow:ellipsis;">${dots}<span style="overflow:hidden;text-overflow:ellipsis;">${esc(right)}</span></span>
        </div>`;
    }
    if (ck === "classified_stamp") {
      const lineCol = tokens.isDark ? "rgba(252,211,77,0.40)" : "#8C7B65";
      return `
        <div style="${baseRow}padding-top:10px;border-top:2.5px double ${lineCol};font-size:19px;font-weight:700;color:${c.muted};">
          ${leftSpan}
          <span style="flex-shrink:0;color:${c.accent1};font-weight:800;">${esc(right)}</span>
        </div>`;
    }
    return `
      <div style="${baseRow}padding-top:10px;border-top:1.5px solid ${tokens.isDark ? "rgba(148,163,184,0.22)" : "#E5E5EA"};font-size:19px;font-weight:700;color:${c.muted};">
        ${leftSpan}
        <span style="flex-shrink:0;color:${idx === 0 ? c.accent1 : c.muted};font-weight:800;">${esc(right)}</span>
      </div>`;
  }

  function imgFilterCss(slot) {
    const b = slot.brightness != null ? slot.brightness : 100;
    const c = slot.contrast != null ? slot.contrast : 100;
    const w = slot.warmth != null ? slot.warmth : 0;
    const s = slot.saturation != null ? slot.saturation : 100;
    return `brightness(${b}%) contrast(${c}%) sepia(${w}%) saturate(${s}%)`;
  }

  function imgTransformCss(slot) {
    const z = slot.zoom != null ? slot.zoom : 1.0;
    return `scale(${z})`;
  }

  function imgPosCss(slot) {
    const px = slot.pan_x != null ? slot.pan_x : 50;
    const py = slot.pan_y != null ? slot.pan_y : 50;
    return `${px}% ${py}%`;
  }

  function resolveMediaSrc(src, deck) {
    if (!src) return "";
    if (src.startsWith("data:") || src.startsWith("http://") || src.startsWith("https://") || src.startsWith("file://")) return src;
    if (src.startsWith("./") && deck && deck.post_id) {
      return `../posts/${deck.post_id}/${src.slice(2)}`;
    }
    return src;
  }

  function defaultCoverLineHeight(cov, tpl) {
    if (!cov || !cov.has_cover) {
      const v = tpl && tpl.cover_variant;
      return (v === "B2_bento_grid" || v === "B3_tier_ladder") ? 1.15 : 1.16;
    }
    if (cov.bg_mode === "bg_image") {
      const map = {
        bottom_mag_center: 1.25,
        top_editorial: 1.25,
        center_scrim_hero: 1.26,
        frosted_glass_box: 1.26,
        swiss_frame_inset: 1.25,
        sticker_top_tilt: 1.28,
        sticker_center_pop: 1.28,
        bottom_mag_left: 1.25
      };
      return map[cov.image_layout] || 1.25;
    }
    const cMap = {
      center_minimal: 1.46,
      editorial_frame: 1.46,
      bottom_left_poster: 1.42,
      split_card_inset: 1.45,
      big_watermark: 1.44,
      quote_left: 1.48
    };
    return cMap[cov.color_layout] || 1.48;
  }

  function renderVerdictPills(pills, tokens, covScale) {
    if (!pills || !pills.length) return "";
    const sc = covScale || 1.0;
    const damped = Math.sqrt(sc);
    const lblPx = Math.max(21, Math.round(23 * damped));
    const valPx = Math.max(21, Math.round(25 * damped));
    const colGap = Math.max(8, Math.round(14 * sc));
    const padV = Math.max(10, Math.round(18 * sc));
    return `
      <div style="display:flex;flex-direction:column;gap:${colGap}px;">
        ${pills.map((p) => {
          const t = tokens.toneMap[p.tone || "green"] || tokens.toneMap.green;
          const borderCss = tokens.cardKey === "brutal_hard"
            ? `3px solid ${tokens.isDark ? t.border : "#0F172A"};box-shadow:5px 5px 0px ${tokens.isDark ? t.border : "#0F172A"}`
            : tokens.cardKey === "dashed_sticker"
            ? `2.5px dashed ${t.border}`
            : `2.5px solid ${t.border};border-left:9px solid ${t.border}`;
          return `
            <div class="verdict-pill-row" style="background:${t.bg};border:${borderCss};padding:${padV}px 24px;">
              <div style="font-size:${lblPx}px;font-weight:900;color:${t.head};">${esc(p.label)}</div>
              <div style="font-size:${valPx}px;font-weight:900;color:${t.text};line-height:1.38;">${esc(p.verdict)}</div>
            </div>`;
        }).join("")}
      </div>`;
  }

  function renderCover(norm, rawDeck, tokens, totalSlides) {
    const tpl = norm.tpl;
    const cov = norm.cover;
    const c = tokens.c;
    const covTypo = cov.typo || { scale: 1.0, line_height: null, letter_spacing: 0.01 };
    const covScale = covTypo.scale || 1.0;
    const covDamped = Math.sqrt(covScale);
    const covLh = covTypo.line_height != null ? covTypo.line_height : defaultCoverLineHeight(cov, tpl);
    const covLs = covTypo.letter_spacing != null ? covTypo.letter_spacing : 0.01;
    const subPx = (basePx) => Math.max(21, Math.round(basePx * covDamped));
    const gapScaled = (basePx) => Math.max(8, Math.round(basePx * covScale));

    // ==================== CASE 1: 有封面图 (Standalone Minimalist Cover Page replacing Slide 1) ====================
    if (cov.has_cover) {
      const topicHtml = (cov.topic_lines && cov.topic_lines.length ? cov.topic_lines : cov.title_lines).join("<br>");
      const covFont = COVER_FONTS[cov.font_key] || COVER_FONTS.sans_heavy;
      const fontCss = `font-family:${covFont.family};font-weight:${covFont.weight};`;
      const scaledPx = (basePx) => Math.max(44, Math.round(basePx * (covFont.scale || 1) * covScale));

      // ---- Sub-mode A: BG_Color (16 Backgrounds × 6 Color Layouts × 6 Underlines × 6 Fonts) ----
      if (cov.bg_mode === "bg_color") {
        const bgTheme = COVER_BG_COLORS[cov.bg_color_key] || COVER_BG_COLORS.sage_jennie;
        const ulEntry = COVER_UNDERLINE_COLORS[cov.underline_key] || COVER_UNDERLINE_COLORS.pink_jennie;
        const ulHex = bgTheme.isDark ? ulEntry.darkColor : ulEntry.color;
        const cLayout = cov.color_layout || "quote_left";

        const hlCss = ulHex === "none"
          ? `.cover-color-scope .hl-1, .cover-color-scope .hl-2, .cover-color-scope .cover-underline { color: ${bgTheme.accentText} !important; }`
          : `.cover-color-scope .hl-1, .cover-color-scope .hl-2, .cover-color-scope .cover-underline {
               color: ${bgTheme.ink} !important;
               background: linear-gradient(transparent 58%, ${ulHex} 58%, ${ulHex} 90%, transparent 90%);
               padding: 0 8px 2px;
               box-decoration-break: clone;
               -webkit-box-decoration-break: clone;
             }`;

        const quoteSvg = (w, h) => `<svg width="${w}" height="${h}" viewBox="0 0 118 92" fill="none" aria-hidden="true">
          <path d="M0 54C0 22 18 4 46 0L52 14C34 19 26 30 25 46H48V92H0V54ZM66 54C66 22 84 4 112 0L118 14C100 19 92 30 91 46H114V92H66V54Z" fill="${bgTheme.quoteCol}"/>
        </svg>`;

        const subHtml = cov.sub_verdict
          ? `<p style="font-size:${subPx(30)}px;font-weight:700;color:${bgTheme.subCol};line-height:${+(1.48 * Math.pow(covDamped, 0.25)).toFixed(2)};">${esc(cov.sub_verdict)}</p>`
          : "";
        const h1Size = scaledPx(70);

        if (cLayout === "center_minimal") {
          return `
            <section class="poster xhs cover-color-scope" id="xhs-01" style="background-color:${bgTheme.bg};background-image:${bgTheme.bgCss};padding:104px 96px;text-align:center;">
              <style>${hlCss}</style>
              <div style="display:flex;justify-content:center;">${quoteSvg(96, 74)}</div>
              <div style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:${gapScaled(28)}px;">
                <h1 style="${fontCss}font-size:${h1Size}px;line-height:${covLh};color:${bgTheme.ink};letter-spacing:${covLs}em;">${topicHtml}</h1>
                ${subHtml}
              </div>
              <div style="display:flex;justify-content:center;"><div style="width:78px;height:12px;border-radius:4px;background:${bgTheme.quoteCol};"></div></div>
            </section>`;
        }

        if (cLayout === "editorial_frame") {
          const m = cov.masthead || {};
          return `
            <section class="poster xhs cover-color-scope" id="xhs-01" style="background-color:${bgTheme.bg};background-image:${bgTheme.bgCss};padding:54px;">
              <style>${hlCss}</style>
              <div style="flex:1;border:2.5px solid ${bgTheme.quoteCol};border-radius:16px;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
                <div style="font-size:21.5px;font-weight:800;color:${bgTheme.subCol};letter-spacing:0.08em;padding-bottom:18px;border-bottom:1.5px solid ${bgTheme.quoteCol};">${esc(m.column || "大熙教育")} · ${esc(m.badge || "2026 真账")}</div>
                <div style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:${gapScaled(28)}px;">
                  <h1 style="${fontCss}font-size:${scaledPx(66)}px;line-height:${covLh};color:${bgTheme.ink};letter-spacing:${covLs}em;">${topicHtml}</h1>
                  ${subHtml}
                </div>
                <div style="padding-top:18px;border-top:1.5px solid ${bgTheme.quoteCol};font-size:21.5px;font-weight:700;color:${bgTheme.subCol};">${esc((cov.footer && cov.footer.right) || "右滑查看完整拆解 →")}</div>
              </div>
            </section>`;
        }

        if (cLayout === "bottom_left_poster") {
          return `
            <section class="poster xhs cover-color-scope" id="xhs-01" style="background-color:${bgTheme.bg};background-image:${bgTheme.bgCss};padding:96px 100px;text-align:left;">
              <style>${hlCss}</style>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:18px;border-bottom:2px solid ${bgTheme.quoteCol};">
                <span style="font-size:22px;font-weight:800;color:${bgTheme.subCol};">${esc((cov.masthead && cov.masthead.badge) || "2026 真账内参")}</span>
                <div style="width:48px;height:10px;border-radius:4px;background:${bgTheme.quoteCol};"></div>
              </div>
              <div style="margin-top:auto;display:flex;flex-direction:column;gap:${gapScaled(26)}px;padding-bottom:18px;">
                <h1 style="${fontCss}font-size:${h1Size}px;line-height:${covLh};color:${bgTheme.ink};letter-spacing:${covLs}em;">${topicHtml}</h1>
                ${cov.sub_verdict ? `<div style="border-left:6px solid ${bgTheme.accentText};padding-left:20px;">${subHtml}</div>` : ""}
              </div>
            </section>`;
        }

        if (cLayout === "split_card_inset") {
          return `
            <section class="poster xhs cover-color-scope" id="xhs-01" style="background-color:${bgTheme.bg};background-image:${bgTheme.bgCss};padding:66px;">
              <style>${hlCss}</style>
              <div style="flex:1;background:${bgTheme.cardBg};border-radius:28px;padding:76px 76px;box-shadow:0 24px 60px rgba(0,0,0,0.12);display:flex;flex-direction:column;justify-content:space-between;">
                <div>${quoteSvg(98, 76)}</div>
                <div style="margin:auto 0;display:flex;flex-direction:column;gap:${gapScaled(28)}px;">
                  <h1 style="${fontCss}font-size:${scaledPx(66)}px;line-height:${covLh};color:${bgTheme.ink};letter-spacing:${covLs}em;">${topicHtml}</h1>
                  ${subHtml}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:21.5px;font-weight:800;color:${bgTheme.subCol};">${esc((cov.masthead && cov.masthead.column) || "大熙教育")}</span>
                  <div style="width:64px;height:12px;border-radius:4px;background:${bgTheme.quoteCol};"></div>
                </div>
              </div>
            </section>`;
        }

        if (cLayout === "big_watermark") {
          return `
            <section class="poster xhs cover-color-scope" id="xhs-01" style="background-color:${bgTheme.bg};background-image:${bgTheme.bgCss};padding:104px 96px;text-align:left;">
              <style>${hlCss}</style>
              <div style="position:absolute;top:52px;left:58px;opacity:0.42;pointer-events:none;">${quoteSvg(340, 265)}</div>
              <div style="position:relative;z-index:2;margin:auto 0;display:flex;flex-direction:column;gap:${gapScaled(30)}px;">
                <h1 style="${fontCss}font-size:${scaledPx(74)}px;line-height:${covLh};color:${bgTheme.ink};letter-spacing:${covLs}em;">${topicHtml}</h1>
                ${cov.sub_verdict ? `<div style="border-left:7px solid ${bgTheme.accentText};padding-left:22px;">${subHtml}</div>` : ""}
              </div>
              <div style="position:relative;z-index:2;display:flex;justify-content:flex-end;">
                <div style="width:78px;height:14px;border-radius:4px;background:${bgTheme.quoteCol};"></div>
              </div>
            </section>`;
        }

        // Default quote_left (Attachment 1 exact style)
        return `
          <section class="poster xhs cover-color-scope" id="xhs-01" style="background-color:${bgTheme.bg};background-image:${bgTheme.bgCss};padding:96px 104px;">
            <style>${hlCss}</style>
            <div style="display:flex;align-items:flex-start;">${quoteSvg(118, 92)}</div>
            <div style="margin:auto 0;display:flex;flex-direction:column;gap:${gapScaled(32)}px;">
              <h1 style="${fontCss}font-size:${h1Size}px;line-height:${covLh};color:${bgTheme.ink};letter-spacing:${covLs}em;">${topicHtml}</h1>
              ${subHtml}
            </div>
            <div style="display:flex;justify-content:flex-end;align-items:center;">
              <div style="width:78px;height:15px;border-radius:4px;background:${bgTheme.quoteCol};"></div>
            </div>
          </section>`;
      }

      // ---- Sub-mode B: BG_Image (8 Layouts × 6 Fonts, NO red seal) ----
      const slots = (cov.media && Array.isArray(cov.media.slots) && cov.media.slots.length)
        ? cov.media.slots
        : [{ id: "bg", src: GRAPHIC_PRESETS.sg_public_repo.src, zoom: 1, pan_x: 50, pan_y: 50, brightness: 100, contrast: 100, warmth: 0, saturation: 100 }];
      const bgSlot = slots[0];
      const iLayout = cov.image_layout || "bottom_mag_left";
      const m = cov.masthead || {};

      const imgTag = `<img src="${esc(resolveMediaSrc(bgSlot.src, rawDeck))}" alt="cover-bg"
        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${imgPosCss(bgSlot)};transform:${imgTransformCss(bgSlot)};transform-origin:${imgPosCss(bgSlot)};filter:${imgFilterCss(bgSlot)};" />`;

      const magHlCss = `.mag-hl .hl-1 { color: #FDE047 !important; } .mag-hl .hl-2 { color: #6EE7B7 !important; }`;
      const stickerCss = `.sticker-fg .hl-1, .sticker-fg .hl-2 { color: #991B1B !important; } .sticker-bg .hl-1, .sticker-bg .hl-2 { color: #FFFFFF !important; }`;

      if (iLayout === "bottom_mag_center") {
        return `
          <section class="poster xhs" id="xhs-01" style="padding:72px 76px;background:#0F172A;">
            <style>${magHlCss}</style>
            ${imgTag}
            <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(9,13,22,0.12) 0%, rgba(9,13,22,0.30) 44%, rgba(9,13,22,0.92) 100%);pointer-events:none;"></div>
            <div data-skip-contrast="1" style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
              <div style="display:flex;justify-content:center;">
                <span style="background:rgba(15,23,42,0.68);border:1.5px solid rgba(255,255,255,0.45);color:#F8FAFC;font-size:21.5px;font-weight:800;padding:7px 22px;border-radius:999px;">${esc(m.column || "大熙教育")} · ${esc(m.badge || "2026 真账")}</span>
              </div>
              <div class="mag-hl" style="margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:${gapScaled(22)}px;">
                <h1 style="${fontCss}font-size:${scaledPx(74)}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;text-shadow:0 6px 24px rgba(0,0,0,0.55);">${topicHtml}</h1>
                ${cov.sub_verdict ? `<div style="background:rgba(255,255,255,0.16);border:1.5px solid rgba(255,255,255,0.45);border-radius:999px;padding:10px 26px;"><p style="font-size:${subPx(26)}px;font-weight:700;color:#F8FAFC;">${esc(cov.sub_verdict)}</p></div>` : ""}
              </div>
            </div>
          </section>`;
      }

      if (iLayout === "top_editorial") {
        return `
          <section class="poster xhs" id="xhs-01" style="padding:72px 76px;background:#0F172A;">
            <style>${magHlCss}</style>
            ${imgTag}
            <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(9,13,22,0.88) 0%, rgba(9,13,22,0.52) 38%, rgba(9,13,22,0.08) 72%, rgba(9,13,22,0.45) 100%);pointer-events:none;"></div>
            <div data-skip-contrast="1" class="mag-hl" style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;text-align:left;">
              <div style="display:flex;flex-direction:column;gap:${gapScaled(20)}px;">
                <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1.5px solid rgba(255,255,255,0.35);">
                  <span style="font-size:21.5px;font-weight:800;color:#FDE047;">${esc(m.badge || "2026 真账内参")}</span>
                  <span style="font-size:21.5px;font-weight:700;color:#E2E8F0;">${esc(m.column || "大熙教育")}</span>
                </div>
                <h1 style="${fontCss}font-size:${scaledPx(74)}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;text-shadow:0 6px 24px rgba(0,0,0,0.55);">${topicHtml}</h1>
                ${cov.sub_verdict ? `<p style="font-size:${subPx(28)}px;font-weight:700;color:#E2E8F0;line-height:1.45;">${esc(cov.sub_verdict)}</p>` : ""}
              </div>
            </div>
          </section>`;
      }

      if (iLayout === "center_scrim_hero") {
        return `
          <section class="poster xhs" id="xhs-01" style="padding:90px 80px;background:#0F172A;">
            <style>${magHlCss}</style>
            ${imgTag}
            <div style="position:absolute;inset:0;background:rgba(9,13,22,0.56);pointer-events:none;"></div>
            <div data-skip-contrast="1" class="mag-hl" style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:${gapScaled(28)}px;">
              <div style="width:120px;height:4px;background:#FDE047;border-radius:2px;"></div>
              <h1 style="${fontCss}font-size:${scaledPx(76)}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;text-shadow:0 8px 28px rgba(0,0,0,0.60);">${topicHtml}</h1>
              ${cov.sub_verdict ? `<p style="font-size:${subPx(28)}px;font-weight:700;color:#F1F5F9;line-height:1.48;">${esc(cov.sub_verdict)}</p>` : ""}
              <div style="width:120px;height:4px;background:#FDE047;border-radius:2px;"></div>
            </div>
          </section>`;
      }

      if (iLayout === "frosted_glass_box") {
        return `
          <section class="poster xhs" id="xhs-01" style="padding:60px 64px;background:#0F172A;">
            <style>${magHlCss}</style>
            ${imgTag}
            <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(9,13,22,0.12) 0%, rgba(9,13,22,0.35) 100%);pointer-events:none;"></div>
            <div data-skip-contrast="1" class="mag-hl" style="position:relative;z-index:2;margin-top:auto;background:rgba(15,23,42,0.78);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1.8px solid rgba(255,255,255,0.32);border-radius:26px;padding:38px 44px;box-shadow:0 24px 50px rgba(0,0,0,0.45);display:flex;flex-direction:column;gap:${gapScaled(18)}px;">
              <span style="align-self:flex-start;background:#FDE047;color:#0F172A;font-size:21px;font-weight:900;padding:5px 15px;border-radius:8px;">${esc(m.badge || "2026 内参")}</span>
              <h1 style="${fontCss}font-size:${scaledPx(68)}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;">${topicHtml}</h1>
              ${cov.sub_verdict ? `<p style="font-size:${subPx(26)}px;font-weight:700;color:#E2E8F0;line-height:1.45;border-top:1.5px solid rgba(255,255,255,0.22);padding-top:14px;">${esc(cov.sub_verdict)}</p>` : ""}
            </div>
          </section>`;
      }

      if (iLayout === "swiss_frame_inset") {
        return `
          <section class="poster xhs" id="xhs-01" style="padding:36px;background:#0F172A;">
            <style>${magHlCss}</style>
            ${imgTag}
            <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(9,13,22,0.18) 0%, rgba(9,13,22,0.22) 45%, rgba(9,13,22,0.92) 100%);pointer-events:none;"></div>
            <div data-skip-contrast="1" style="position:relative;z-index:2;flex:1;border:2.5px solid rgba(255,255,255,0.82);border-radius:16px;padding:42px 48px;display:flex;flex-direction:column;justify-content:space-between;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:22px;font-weight:900;color:#FFFFFF;text-shadow:0 2px 8px rgba(0,0,0,0.5);">${esc(m.column || "大熙教育")}</span>
                <span style="border:1.5px solid #FFFFFF;color:#FFFFFF;font-size:21px;font-weight:800;padding:4px 14px;border-radius:999px;">${esc(m.badge || "2026")}</span>
              </div>
              <div class="mag-hl" style="margin-top:auto;display:flex;flex-direction:column;gap:${gapScaled(18)}px;">
                <h1 style="${fontCss}font-size:${scaledPx(70)}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;">${topicHtml}</h1>
                ${cov.sub_verdict ? `<p style="font-size:${subPx(27)}px;font-weight:700;color:#E2E8F0;line-height:1.45;">${esc(cov.sub_verdict)}</p>` : ""}
              </div>
            </div>
          </section>`;
      }

      if (iLayout === "sticker_top_tilt" || iLayout === "sticker_center_pop") {
        const isCenter = iLayout === "sticker_center_pop";
        const wrapJustify = isCenter ? "justify-content:center;" : "justify-content:flex-start;padding-top:42px;";
        const stSize = scaledPx(72);
        const subPill = cov.sub_verdict
          ? `<div style="position:relative;z-index:2;align-self:center;margin-top:auto;background:rgba(255,255,255,0.96);color:#111827;border:3px solid #111827;box-shadow:6px 6px 0px #111827;border-radius:999px;padding:14px 32px;">
               <p style="font-size:${subPx(27)}px;font-weight:900;color:#111827;">${esc(cov.sub_verdict)}</p>
             </div>`
          : "";
        return `
          <section class="poster xhs" id="xhs-01" style="padding:72px 64px;background:#0F172A;">
            <style>${stickerCss}</style>
            ${imgTag}
            <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(15,23,42,0.28) 0%, rgba(15,23,42,0.10) 48%, rgba(15,23,42,0.36) 100%);pointer-events:none;"></div>
            <div data-skip-contrast="1" style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;${wrapJustify}align-items:center;gap:${gapScaled(26)}px;">
              <div style="position:relative;width:100%;transform:${isCenter ? "none" : "rotate(-2.5deg)"};text-align:center;filter:drop-shadow(0 10px 20px rgba(0,0,0,0.42));">
                <div aria-hidden="true" class="sticker-bg" style="${fontCss}font-size:${stSize}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;-webkit-text-stroke:22px #FFFFFF;paint-order:stroke fill;">${topicHtml}</div>
                <h1 class="sticker-fg" style="position:absolute;inset:0;${fontCss}font-size:${stSize}px;line-height:${covLh};letter-spacing:${covLs}em;color:#111827;">${topicHtml}</h1>
              </div>
              ${subPill}
            </div>
          </section>`;
      }

      // Default bottom_mag_left: Deep bottom vignette + left-aligned editorial H1 + accent bar
      return `
        <section class="poster xhs" id="xhs-01" style="padding:72px 78px;background:#0F172A;">
          <style>${magHlCss}</style>
          ${imgTag}
          <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(9,13,22,0.22) 0%, rgba(9,13,22,0.18) 38%, rgba(9,13,22,0.92) 100%);pointer-events:none;"></div>
          <div data-skip-contrast="1" style="position:relative;z-index:2;flex:1;display:flex;flex-direction:column;justify-content:space-between;text-align:left;">
            <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1.5px solid rgba(255,255,255,0.40);">
              <span style="font-size:22px;font-weight:900;color:#FFFFFF;text-shadow:0 2px 8px rgba(0,0,0,0.5);">${esc(m.column || "大熙教育")}</span>
              <span style="background:rgba(253,224,71,0.95);color:#0F172A;font-size:21px;font-weight:900;padding:5px 15px;border-radius:8px;">${esc(m.badge || "2026 真账内参")}</span>
            </div>
            <div class="mag-hl" style="margin-top:auto;display:flex;flex-direction:column;gap:${gapScaled(22)}px;">
              <h1 style="${fontCss}font-size:${scaledPx(74)}px;line-height:${covLh};letter-spacing:${covLs}em;color:#FFFFFF;text-shadow:0 6px 24px rgba(0,0,0,0.55);">${topicHtml}</h1>
              ${cov.sub_verdict ? `<div style="border-left:7px solid #FDE047;padding-left:20px;"><p style="font-size:${subPx(28)}px;font-weight:700;color:#F1F5F9;line-height:1.45;">${esc(cov.sub_verdict)}</p></div>` : ""}
            </div>
          </div>
        </section>`;
    }

    // ==================== CASE 2: 没有封面图 (Text-Only Dry-Goods First Slide · Attachment 3) ====================
    const variant = tpl.cover_variant;
    const m = cov.masthead;
    const titleHtml = cov.title_lines.join("<br>");
    const slideNum = formatSlideNum(1, totalSlides);
    const hdr = renderHeaderChrome(tokens, m.column, m.badge, m.right_meta ? `${m.right_meta} · ${slideNum}` : slideNum, true);
    const ftr = renderFooterChrome(tokens, cov.footer.left, cov.footer.right, 0, totalSlides);
    const noneCls = tokens.chromeDensity === "none" ? " chrome-none" : "";
    const kickerChip = cov.kicker
      ? `<div style="display:inline-block;background:${c.accent1Light};border:2px solid ${c.accent1};color:${c.accent1};font-size:21.5px;font-weight:900;padding:6px 18px;border-radius:999px;align-self:flex-start;">${esc(cov.kicker)}</div>`
      : "";
    const noImgH1Px = `${Math.max(44, Math.round((tokens.texKey === "kraft_frame" ? 70 : 76) * covScale))}px`;
    const noImgSubPx = subPx(25);
    const noImgSubLh = +(1.48 * Math.pow(covDamped, 0.25)).toFixed(2);
    const noImgGap = gapScaled(16);

    if (variant === "B2_bento_grid") {
      const bentoCardCss = tokens.cardKey === "brutal_hard"
        ? `border:3px solid ${tokens.isDark ? c.primary : "#0F172A"};box-shadow:7px 7px 0px ${tokens.isDark ? c.primary : "#0F172A"};`
        : "";
      return `
        <section class="poster xhs${noneCls}" id="xhs-01">
          ${wrapFrame(`
            ${hdr}
            <div class="dark-surface" style="background:${c.heroSolidBg};color:${c.heroSolidInk};border-radius:24px;padding:34px 40px;${bentoCardCss}display:flex;flex-direction:column;gap:${noImgGap}px;">
              <span style="display:inline-block;align-self:flex-start;background:${c.badgeBg};color:${c.badgeFg};font-size:21.5px;font-weight:900;padding:5px 16px;border-radius:8px;">${esc(cov.kicker || m.badge)}</span>
              <h1 style="font-size:${noImgH1Px};font-weight:900;line-height:${covLh};letter-spacing:${covLs}em;color:${c.heroSolidInk};">${titleHtml}</h1>
              <p style="font-size:${noImgSubPx}px;font-weight:700;color:${c.heroSubInk};line-height:${noImgSubLh};border-top:2px dashed rgba(255,255,255,0.28);padding-top:14px;">${cov.verdict.one_liner_html}</p>
            </div>
            ${renderVerdictPills(cov.verdict.pills, tokens, covScale)}
            ${ftr}
          `, tokens)}
        </section>`;
    }

    if (variant === "B3_tier_ladder") {
      return `
        <section class="poster xhs${noneCls}" id="xhs-01">
          ${wrapFrame(`
            ${hdr}
            <div style="border-left:10px solid ${c.accent1};padding-left:28px;display:flex;flex-direction:column;gap:${noImgGap}px;">
              ${kickerChip}
              <h1 style="font-size:${noImgH1Px};font-weight:900;line-height:${covLh};letter-spacing:${covLs}em;color:${c.ink};">${titleHtml}</h1>
              <p style="font-size:${noImgSubPx}px;font-weight:700;color:${c.muted};line-height:${noImgSubLh};">${cov.verdict.one_liner_html}</p>
            </div>
            ${renderVerdictPills(cov.verdict.pills, tokens, covScale)}
            ${ftr}
          `, tokens)}
        </section>`;
    }

    if (variant === "B4_editorial_dossier") {
      return `
        <section class="poster xhs${noneCls}" id="xhs-01">
          ${wrapFrame(`
            ${hdr}
            <div style="display:flex;flex-direction:column;gap:${gapScaled(18)}px;padding:8px 0;">
              ${kickerChip}
              <h1 style="font-size:${noImgH1Px};font-weight:900;line-height:${covLh};letter-spacing:${covLs}em;color:${c.ink};">${titleHtml}</h1>
            </div>
            <div style="background:#FFF6B3;border-top:10px solid #FACC15;padding:24px 30px;border-radius:8px;box-shadow:6px 10px 20px rgba(0,0,0,0.10);color:#29211B;display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:22px;font-weight:900;color:#78350F;">📌 核准核心定论</div>
              <p style="font-size:${noImgSubPx}px;font-weight:800;line-height:${noImgSubLh};color:#1F1618;">${cov.verdict.one_liner_html}</p>
            </div>
            ${renderVerdictPills(cov.verdict.pills.slice(0, 2), tokens, covScale)}
            ${ftr}
          `, tokens)}
        </section>`;
    }

    return `
      <section class="poster xhs${noneCls}" id="xhs-01">
        ${wrapFrame(`
          ${hdr}
          <div class="daxi-card" style="padding:32px 38px;display:flex;flex-direction:column;gap:${noImgGap}px;">
            ${kickerChip}
            <h1 style="font-size:${noImgH1Px};font-weight:900;line-height:${covLh};letter-spacing:${covLs}em;color:${c.ink};">${titleHtml}</h1>
            <p style="font-size:${noImgSubPx}px;font-weight:700;color:${c.muted};line-height:${noImgSubLh};border-top:2px dashed ${tokens.isDark ? "rgba(148,163,184,0.35)" : "#CBD5E1"};padding-top:14px;">${cov.verdict.one_liner_html}</p>
          </div>
          ${renderVerdictPills(cov.verdict.pills, tokens, covScale)}
          ${ftr}
        `, tokens)}
      </section>`;
  }

  function renderRichBody(html, colorCss, extraStyle) {
    const raw = String(html || "");
    const segs = raw.split(/<br\s*\/?>/i).filter((s) => s.trim().length > 0);
    if (!segs.length) return "";
    const styleAttr = `color:${colorCss};${extraStyle || ""}`;
    const out = [];
    let listBuf = [];
    const flushList = () => {
      if (!listBuf.length) return;
      out.push(`<ul class="daxi-bullet-list" style="${styleAttr}">${listBuf.join("")}</ul>`);
      listBuf = [];
    };
    for (const seg of segs) {
      const subM = /^\s*(?:(◦|–|-)\s+(.+)|\s{2,}(?:•|▪)\s*(.+))$/.exec(seg);
      if (subM) {
        const subBody = (subM[2] || subM[3]).trim();
        listBuf.push(
          `<li class="daxi-bullet-item daxi-sub-bullet"><span class="daxi-sub-mark">◦</span><span class="daxi-bullet-body">${subBody}</span></li>`
        );
        continue;
      }
      const trimmed = seg.trim();
      const m = /^(?:(•|▪)\s*(.+)|(\d+\.|📌)\s+(.+))$/.exec(trimmed);
      if (m) {
        const mark = m[1] || m[3];
        const body = (m[2] || m[4]).trim();
        listBuf.push(
          `<li class="daxi-bullet-item"><span class="daxi-bullet-mark">${mark}</span><span class="daxi-bullet-body">${body}</span></li>`
        );
      } else {
        flushList();
        out.push(`<p class="daxi-para" style="${styleAttr}">${trimmed}</p>`);
      }
    }
    flushList();
    return out.join("");
  }

  function protectTableTokens(html) {
    const parts = String(html == null ? "" : html).split(/(<[^>]+>)/g);
    const tokRe = /(?:\d{4}-\d{2}-\d{2}|(?:HK\$|RM\s*|NZD\s*|£|\$)?\d+(?:\.\d+)?(?:[–-]\d+(?:\.\d+)?)?\s*(?:万\+?|个月|月|年|h\/周|%|分))/g;
    return parts
      .map((part) => {
        if (!part || part.startsWith("<")) return part;
        return part.replace(tokRe, (m) => `<span class="daxi-nowrap">${m}</span>`);
      })
      .join("");
  }

  function renderBlock(block, bIdx, tokens) {
    const c = tokens.c;
    const toneMap = tokens.toneMap;
    const tp = tokens.typo || { title_px: 44, body_px: 21.5, spacing_scale: 1.0 };
    const bodyPx = tp.body_px;
    const subBodyPx = Math.max(21, +(bodyPx - 1).toFixed(1));
    const sp = tp.spacing_scale;
    const bodyLh = +(1.50 * Math.pow(sp, 0.35)).toFixed(2);
    const subTitlePx = +(bodyPx + 2).toFixed(1);
    const calloutTitlePx = +(bodyPx + 1.5).toFixed(1);
    const ctaPillPx = +(bodyPx + 4).toFixed(1);
    const numTag = tokens.cardKey === "dashed_sticker"
      ? `<span class="card-num-tag">${String(bIdx + 1).padStart(2, "0")}</span>`
      : "";

    if (block.type === "card") {
      const t = toneMap[block.accent || "green"] || toneMap.green;
      let extraStyle = `border-left:7px solid ${t.border};`;
      if (tokens.cardKey === "brutal_hard") {
        extraStyle = `background:${tokens.isDark ? t.bg : (block.accent === "red" ? "#FFE4E6" : block.accent === "amber" ? "#FEF3C7" : "#FFFFFF")};border-color:${tokens.isDark ? t.border : "#0F172A"};`;
      } else if (tokens.cardKey === "dashed_sticker") {
        extraStyle = `border-color:${t.border};`;
      }
      const mb = Math.max(3, Math.round(5 * sp));
      return `
        <div class="daxi-card" style="${extraStyle}">
          ${numTag}
          ${block.badge ? `<span class="badge-pill" style="background:${t.badgeBg};color:${t.badgeFg};">${esc(String(block.badge).replace(/&amp;/g, "&"))}</span>` : ""}
          ${block.title_html ? `<div style="font-size:${subTitlePx}px;font-weight:900;color:${t.head};margin-bottom:${mb}px;padding-right:36px;">${block.title_html}</div>` : ""}
          ${renderRichBody(block.body_html, c.ink)}
        </div>`;
    }

    if (block.type === "callout") {
      const t = toneMap[block.accent || "amber"] || toneMap.amber;
      const mb = Math.max(2, Math.round(4 * sp));
      return `
        <div class="daxi-card" style="border-left:7px solid ${t.border};background:${t.bg};${tokens.cardKey === "dashed_sticker" ? `border:2.4px dashed ${t.border};` : ""}">
          ${numTag}
          <div style="font-size:${calloutTitlePx}px;font-weight:900;color:${t.head};margin-bottom:${mb}px;padding-right:36px;">${block.title_html}</div>
          ${renderRichBody(block.body_html, t.text, "font-weight:500;")}
        </div>`;
    }

    if (block.type === "table") {
      const thBg = c.heroSolidBg;
      const thFg = c.heroAccent1;
      const tblPadV = Math.max(8, Math.round((tokens.texKey === "kraft_frame" ? 12 : 14) * sp));
      const tblPadH = tokens.texKey === "kraft_frame" ? 14 : 18;
      return `
        <div class="daxi-card" style="padding:${tblPadV}px ${tblPadH}px;">
          <table class="daxi-table">
            <thead>
              <tr style="background:${thBg};color:${thFg};">
                ${(block.headers || []).map((h) => `<th>${esc(h)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${(block.rows || [])
                .map((row, rIdx) => {
                  const bg = tokens.isDark
                    ? (row.tone === "green" ? "rgba(6,78,59,0.45)" : row.tone === "red" ? "rgba(127,29,29,0.45)" : rIdx % 2 === 1 ? "rgba(30,41,59,0.65)" : "rgba(15,23,42,0.65)")
                    : (row.tone === "green" ? "#ECFDF5" : row.tone === "red" ? "#FFF8F8" : rIdx % 2 === 1 ? "#F8FAFC" : "#FFFFFF");
                  return `<tr style="background:${bg};">
                    ${(row.cells || []).map((cell, cIdx) => `<td style="${cIdx === 0 ? "font-weight:900;" : ""}">${protectTableTokens(cell)}</td>`).join("")}
                  </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`;
    }

    if (block.type === "cta_box") {
      const ctaPadV = Math.max(14, Math.round(24 * sp));
      const exGap = Math.max(4, Math.round(7 * sp));
      return `
        <div class="daxi-card dark-surface" style="background:${c.heroSolidBg};color:${c.heroSolidInk};padding:${ctaPadV}px 32px;border:2px solid ${c.primary};">
          <div style="color:${c.heroAccent1};font-size:${subTitlePx}px;font-weight:900;margin-bottom:10px;">${block.prompt_html}</div>
          <div style="background:${c.badgeBg};color:${c.badgeFg};font-size:${ctaPillPx}px;font-weight:900;padding:12px 16px;border-radius:12px;text-align:center;margin-bottom:12px;">${esc(block.pill_text)}</div>
          <div style="display:flex;flex-direction:column;gap:${exGap}px;">
            ${renderRichBody((block.examples || []).join("<br>"), c.heroSubInk)}
          </div>
        </div>`;
    }

    return "";
  }

  function renderBodySlide(slide, idx, totalSlides, tokens) {
    const c = tokens.c;
    const tp = tokens.typo || { title_px: 44, body_px: 21.5, spacing_scale: 1.0 };
    const bodyPx = tp.body_px;
    const subBodyPx = Math.max(21, +(bodyPx - 1).toFixed(1));
    const sp = tp.spacing_scale;
    const bodyLh = +(1.50 * Math.pow(sp, 0.35)).toFixed(2);
    const kickerPx = +(bodyPx + 1.5).toFixed(1);
    const leadMt = Math.max(4, Math.round(8 * sp));
    const numStr = formatSlideNum(idx + 2, totalSlides);
    const hdr = renderHeaderChrome(tokens, slide.top_left, slide.top_mid, numStr, false);
    const ftr = renderFooterChrome(tokens, slide.bottom_left, slide.bottom_right, idx + 1, totalSlides);
    const noneCls = tokens.chromeDensity === "none" ? " chrome-none" : "";
    return `
      <section class="poster xhs body-slide${noneCls}" id="${esc(slide.id || `xhs-${String(idx + 2).padStart(2, "0")}`)}">
        ${wrapFrame(`
          ${hdr}
          <div class="body-title-wrap">
            ${slide.kicker_html ? `<div style="font-size:${kickerPx}px;font-weight:800;color:${c.accent1};margin-bottom:6px;">${slide.kicker_html}</div>` : ""}
            <h2 class="slide-title">${slide.title_html}</h2>
            ${slide.lead_html ? `<div style="margin-top:${leadMt}px;">${renderRichBody(slide.lead_html, c.muted, "font-weight:600;")}</div>` : ""}
          </div>
          <div class="body-blocks-wrap">
            ${(slide.blocks || []).map((b, bIdx) => renderBlock(b, bIdx, tokens)).join("")}
          </div>
          ${ftr ? `<div class="body-footer-wrap">${ftr}</div>` : ""}
        `, tokens)}
      </section>`;
  }

  function renderDeck(deck, mountEl) {
    if (!deck || !mountEl) return;
    const norm = normalizeDeckConfig(deck);
    const tokens = resolveTokens(norm.tpl);
    const slides = deck.slides || [];
    const totalSlides = slides.length + 1;

    const css = buildStylesheet(tokens);
    const coverHtml = renderCover(norm, deck, tokens, totalSlides);
    const bodyHtml = slides.map((s, i) => renderBodySlide(s, i, totalSlides, tokens)).join("\n");

    mountEl.innerHTML = `<div class="daxi-deck-root"><style>${css}</style>${coverHtml}\n${bodyHtml}</div>`;
  }

  function inspectGeometry(mountEl, rules) {
    const R = rules || {
      slides: { width: 1080, height: 1440, overflow_tolerance_px: 2 },
      typography: { body_min_px: 21, table_min_px: 19, inner_headline_min_px: 44 }
    };
    const W = (R.slides && R.slides.width) || 1080;
    const H = (R.slides && R.slides.height) || 1440;
    const tol = (R.slides && R.slides.overflow_tolerance_px != null) ? R.slides.overflow_tolerance_px : 2;
    const bodyMin = (R.typography && R.typography.body_min_px) || 21;
    const tableMin = (R.typography && R.typography.table_min_px) || 19;
    const headMin = (R.typography && R.typography.inner_headline_min_px) || 44;
    const isContentOnlyRoot = Boolean(mountEl.querySelector(".daxi-deck-root"));

    const posters = [...mountEl.querySelectorAll(".poster")];
    const results = posters.map((p, i) => {
      const r = p.getBoundingClientRect();
      const id = p.id || `poster-${i + 1}`;
      const innerOverflows = [];
      const fontViolations = [];
      const orphanLines = [];

      p.querySelectorAll(".daxi-card, .dossier-inner, .note-card, .card-box, table").forEach((el) => {
        if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3) {
          innerOverflows.push(`${el.tagName.toLowerCase()} (${el.scrollWidth}x${el.scrollHeight} > ${el.clientWidth}x${el.clientHeight})`);
        }
      });

      p.querySelectorAll("h1, h2.slide-title").forEach((el) => {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < headMin - 0.5) fontViolations.push(`headline font ${fs}px < ${headMin}px`);
      });
      p.querySelectorAll("p, li").forEach((el) => {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < bodyMin - 0.5) fontViolations.push(`body font ${fs}px < ${bodyMin}px`);
      });
      p.querySelectorAll("td, th").forEach((el) => {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < tableMin - 0.5) fontViolations.push(`table font ${fs}px < ${tableMin}px`);
      });

      if (isContentOnlyRoot) {
        const parseRgb = (s) => {
          const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(s || "");
          return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] } : null;
        };
        const blendOver = (fg, bg) => {
          const a = fg.a != null ? fg.a : 1;
          if (a >= 0.99) return fg;
          return {
            r: Math.round(fg.r * a + bg.r * (1 - a)),
            g: Math.round(fg.g * a + bg.g * (1 - a)),
            b: Math.round(fg.b * a + bg.b * (1 - a)),
            a: 1
          };
        };
        const relLum = (c) => {
          const toLin = (v) => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * toLin(c.r) + 0.7152 * toLin(c.g) + 0.0722 * toLin(c.b);
        };
        const contrastRatio = (c1, c2) => {
          const l1 = relLum(c1), l2 = relLum(c2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const effectiveBg = (el) => {
          const chain = [];
          let cur = el;
          while (cur && cur.nodeType === 1) {
            const st = getComputedStyle(cur);
            if (!cur.classList.contains("poster") && st.backgroundImage && /url\(/i.test(st.backgroundImage)) return null;
            const bg = parseRgb(st.backgroundColor);
            if (bg && bg.a > 0.05) chain.push(bg);
            if (cur === p) break;
            cur = cur.parentElement;
          }
          let acc = { r: 255, g: 255, b: 255, a: 1 };
          for (let k = chain.length - 1; k >= 0; k--) acc = blendOver(chain[k], acc);
          return acc;
        };
        p.querySelectorAll("h1, h2, h3, p, li, td, th, span").forEach((el) => {
          if (el.closest("[data-skip-contrast='1']")) return;
          const txt = (el.innerText || "").trim();
          if (!txt) return;
          const st = getComputedStyle(el);
          const fs = parseFloat(st.fontSize) || 0;
          const fw = parseInt(st.fontWeight, 10) || 400;
          const fg = parseRgb(st.color);
          const bg = effectiveBg(el);
          if (!fg || !bg) return;
          const isLarge = fs >= 24 || (fs >= 18.67 && fw >= 700);
          const minReq = isLarge ? 3.0 : 4.5;
          const ratio = contrastRatio(fg, bg);
          if (ratio < minReq) {
            fontViolations.push(`low contrast ${ratio.toFixed(2)}:1 (<${minReq}:1) on <${el.tagName.toLowerCase()}> '${txt.slice(0, 18)}'`);
          }
        });
      }

      p.querySelectorAll("h1, h2.slide-title").forEach((heading) => {
        const rotatedEls = [];
        let anc = heading;
        while (anc && anc !== p) {
          if (anc.style && anc.style.transform) {
            rotatedEls.push([anc, anc.style.transform]);
            anc.style.transform = "none";
          }
          anc = anc.parentElement;
        }
        try {
          const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, null);
          const charTops = [];
          let node;
          const range = document.createRange();
          while ((node = walker.nextNode())) {
            const text = node.nodeValue || "";
            for (let c = 0; c < text.length; c++) {
              const ch = text[c];
              if (/\s/.test(ch)) continue;
              range.setStart(node, c);
              range.setEnd(node, c + 1);
              const rects = range.getClientRects();
              if (rects.length) charTops.push({ ch, top: Math.round(rects[0].top / 6) });
            }
          }
          if (charTops.length >= 2) {
            const lines = [];
            charTops.forEach((item) => {
              const last = lines[lines.length - 1];
              if (!last || Math.abs(last.top - item.top) > 1) lines.push({ top: item.top, chars: [item.ch] });
              else last.chars.push(item.ch);
            });
            if (lines.length >= 2) {
              const lastChars = lines[lines.length - 1].chars.join("");
              const stripped = lastChars.replace(/[，。！？：；、（）【】《》“”‘’.,!?;:()\[\]]/g, "");
              if (stripped.length === 1) {
                orphanLines.push(`orphan '${lastChars}' on last line of '${heading.innerText.slice(0, 20)}...'`);
              }
            }
          }
        } catch (e) {} finally {
          for (const [el, tr] of rotatedEls) el.style.transform = tr;
        }
      });

      const container = p.querySelector(".dossier-inner") || p;
      const cst = getComputedStyle(container);
      const padTop = parseFloat(cst.paddingTop) || 0;
      const padBot = parseFloat(cst.paddingBottom) || 0;
      const availH = Math.max(1, container.clientHeight - padTop - padBot);
      let usedH = 0;
      const blocksWrap = container.querySelector(".body-blocks-wrap");
      if (p.classList.contains("body-slide") && blocksWrap) {
        const cTop = container.getBoundingClientRect().top + padTop;
        const bBot = blocksWrap.getBoundingClientRect().bottom;
        const ftrWrap = container.querySelector(".body-footer-wrap");
        const ftrH = ftrWrap ? ftrWrap.getBoundingClientRect().height : 0;
        usedH = Math.max(0, bBot - cTop) + ftrH;
      } else {
        [...container.children].forEach((ch) => {
          if (ch.tagName === "STYLE") return;
          const chSt = getComputedStyle(ch);
          if (chSt.position === "absolute" || chSt.position === "fixed" || chSt.display === "none") return;
          usedH += ch.getBoundingClientRect().height;
        });
      }
      const contentFillRatio = +(usedH / availH).toFixed(3);

      return {
        id,
        width: Math.round(r.width),
        height: Math.round(r.height),
        scrollHeight: p.scrollHeight,
        scrollWidth: p.scrollWidth,
        contentFillRatio,
        innerOverflows,
        fontViolations,
        orphanLines,
        pass:
          Math.round(r.width) === W &&
          Math.round(r.height) === H &&
          p.scrollHeight <= H + tol &&
          p.scrollWidth <= W + tol &&
          innerOverflows.length === 0 &&
          fontViolations.length === 0 &&
          orphanLines.length === 0
      };
    });

    const visibleText = posters.map((p) => p.innerText).join(" ").replace(/\s+/g, " ").trim();
    return { posters: results, visibleText };
  }

  global.DaxiDeckEngine = {
    COVER_FONTS,
    COVER_BG_COLORS,
    COVER_COLOR_LAYOUTS,
    COVER_UNDERLINE_COLORS,
    COVER_IMAGE_LAYOUTS,
    MASTER_STYLES,
    BG_TEXTURES,
    PALETTES,
    CARD_STYLES,
    TYPO_STYLES,
    CHROME_DENSITIES,
    CHROME_STYLES,
    THEMES,
    COVER_TEMPLATES,
    BODY_STYLES,
    GRAPHIC_PRESETS,
    defaultCoverLineHeight,
    normalizeDeckConfig,
    renderDeck,
    inspectGeometry
  };
})(typeof window !== "undefined" ? window : globalThis);
