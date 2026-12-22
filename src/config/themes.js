/**
 * 婚庆主题预设与画质档位配置
 * 每个主题包含 5 组 HDR 调色板颜色（供着色器平滑插值）、顶部爱心色彩、
 * 宇宙背景渐变、地面薄雾、金色光环色、以及界面祝福语与星光粒子色彩。
 */

export const THEMES = {
  weddingRed: {
    id: 'weddingRed',
    name: '中式红金',
    swatch: 'linear-gradient(135deg, #ffd98a 0%, #c81d25 100%)',
    accent: '#ffd98a',
    accentSoft: 'rgba(255, 217, 138, 0.26)',
    palette: [
      [2.95, 1.95, 0.78], // 0: 鎏金流光描边
      [2.45, 0.34, 0.30], // 1: 喜庆朱红主体
      [3.05, 2.60, 2.20], // 2: 珍珠暖白高光
      [1.25, 0.10, 0.14], // 3: 深绯红内体积
      [3.85, 2.35, 0.95], // 4: 璀璨金红点缀
    ],
    heartCore: [10.0, 8.6, 6.3],
    skyBase: [0.010, 0.004, 0.006],
    skyGlow: [0.030, 0.006, 0.006],
    floorHaze: [0.045, 0.016, 0.008],
    ribbonColor: [3.20, 1.55, 0.80],
    textColor: '#ffe7c4',
    textShadow: '0 1px 2px #000, 0 0 6px #ffc37a, 0 0 18px #e0402e',
    sparkColors: [
      [4.0, 2.6, 1.0],
      [4.1, 1.2, 0.95],
      [4.2, 3.8, 3.2],
    ],
  },
  roseGold: {
    id: 'roseGold',
    name: '玫瑰粉金',
    swatch: 'linear-gradient(135deg, #f9dda0 0%, #f3a6d2 100%)',
    accent: '#f9dda0',
    accentSoft: 'rgba(249, 221, 160, 0.24)',
    palette: [
      [2.35, 1.85, 0.96], // 0: 香槟金主光
      [2.15, 1.18, 1.72], // 1: 玫瑰粉主色调
      [3.15, 2.86, 3.00], // 2: 珍珠粉白高光
      [1.65, 0.78, 1.32], // 3: 深玫红内体积
      [3.65, 2.85, 1.65], // 4: 璀璨星芒与金粉彩球
    ],
    heartCore: [9.5, 8.6, 6.8],
    skyBase: [0.006, 0.004, 0.006],
    skyGlow: [0.015, 0.007, 0.005],
    floorHaze: [0.030, 0.015, 0.008],
    ribbonColor: [2.75, 2.18, 2.52],
    textColor: '#f7e4f0',
    textShadow: '0 1px 2px #000, 0 0 6px #f5c9e9, 0 0 18px #e79abc',
    sparkColors: [
      [3.8, 2.8, 1.4],
      [3.6, 2.1, 2.9],
      [4.2, 3.9, 3.5],
    ],
  },
  champagne: {
    id: 'champagne',
    name: '香槟流光',
    swatch: 'linear-gradient(135deg, #fff0d2 0%, #d9a35f 100%)',
    accent: '#ffe6b8',
    accentSoft: 'rgba(255, 230, 184, 0.24)',
    palette: [
      [2.95, 2.35, 1.30], // 0: 香槟金主光
      [2.30, 1.55, 1.05], // 1: 暖杏流金
      [3.30, 3.05, 2.70], // 2: 奶油暖白高光
      [1.50, 0.92, 0.58], // 3: 焦糖金内体积
      [3.75, 3.00, 1.70], // 4: 璀璨白金点缀
    ],
    heartCore: [9.6, 9.0, 7.6],
    skyBase: [0.008, 0.005, 0.004],
    skyGlow: [0.018, 0.011, 0.006],
    floorHaze: [0.032, 0.022, 0.010],
    ribbonColor: [2.90, 2.30, 1.50],
    textColor: '#fff0d8',
    textShadow: '0 1px 2px #000, 0 0 6px #ffe0a8, 0 0 18px #d49a4a',
    sparkColors: [
      [3.9, 2.9, 1.3],
      [3.4, 2.4, 1.5],
      [4.2, 3.9, 3.3],
    ],
  },
  violetDream: {
    id: 'violetDream',
    name: '紫霞梦境',
    swatch: 'linear-gradient(135deg, #c9a0ff 0%, #ff7ec9 100%)',
    accent: '#dbb6ff',
    accentSoft: 'rgba(219, 182, 255, 0.24)',
    palette: [
      [1.92, 1.42, 2.75], // 0: 梦幻紫罗兰
      [2.32, 1.15, 2.38], // 1: 霓虹洋红
      [3.12, 2.76, 3.45], // 2: 月光淡紫
      [1.18, 0.72, 2.05], // 3: 深空靛紫
      [2.65, 2.35, 3.95], // 4: 银河紫钻
    ],
    heartCore: [9.4, 8.8, 10.2],
    skyBase: [0.006, 0.004, 0.011],
    skyGlow: [0.013, 0.006, 0.021],
    floorHaze: [0.022, 0.010, 0.032],
    ribbonColor: [2.58, 1.92, 3.15],
    textColor: '#f3e7ff',
    textShadow: '0 1px 2px #000, 0 0 6px #d6a4ff, 0 0 18px #a15eff',
    sparkColors: [
      [3.2, 2.1, 4.2],
      [3.8, 1.9, 3.3],
      [4.1, 3.8, 4.5],
    ],
  },
  bayBlue: {
    id: 'bayBlue',
    name: 'SU7 海湾蓝',
    swatch: 'linear-gradient(135deg, #9ff2ff 0%, #1c7fd6 100%)',
    accent: '#8fe6ff',
    accentSoft: 'rgba(143, 230, 255, 0.24)',
    palette: [
      [1.05, 2.35, 3.35], // 0: 海岸青蓝流光
      [0.42, 1.55, 2.62], // 1: 海湾蓝主体
      [2.55, 3.20, 3.55], // 2: 浪花银白高光
      [0.12, 0.62, 1.42], // 3: 深海蓝内体积
      [1.35, 2.95, 3.85], // 4: 冰蓝星芒点缀
    ],
    heartCore: [7.2, 9.6, 10.4],
    skyBase: [0.003, 0.006, 0.012],
    skyGlow: [0.005, 0.018, 0.030],
    floorHaze: [0.010, 0.024, 0.036],
    ribbonColor: [1.25, 2.45, 3.35],
    textColor: '#e4f8ff',
    textShadow: '0 1px 2px #000, 0 0 6px #8fe6ff, 0 0 18px #1c7fd6',
    sparkColors: [
      [1.2, 2.8, 4.0],
      [2.4, 3.6, 4.2],
      [0.9, 2.0, 3.4],
    ],
  },
  auroraPurple: {
    id: 'auroraPurple',
    name: 'SU7 霞光紫',
    swatch: 'linear-gradient(135deg, #e3b0ff 0%, #ff9a6b 100%)',
    accent: '#e0b4ff',
    accentSoft: 'rgba(224, 180, 255, 0.24)',
    palette: [
      [2.55, 1.65, 3.25], // 0: 霞光紫粉
      [2.85, 1.20, 2.35], // 1: 暮色玫紫主体
      [3.45, 2.85, 3.55], // 2: 霞光珍珠白高光
      [1.35, 0.58, 1.95], // 3: 暮霭深紫内体积
      [3.85, 2.35, 2.05], // 4: 日落暖橙点缀
    ],
    heartCore: [10.2, 8.0, 9.6],
    skyBase: [0.009, 0.004, 0.010],
    skyGlow: [0.024, 0.010, 0.024],
    floorHaze: [0.028, 0.012, 0.024],
    ribbonColor: [3.15, 2.05, 3.05],
    textColor: '#f6e9ff',
    textShadow: '0 1px 2px #000, 0 0 6px #e0b4ff, 0 0 18px #b75aff',
    sparkColors: [
      [3.4, 1.9, 4.2],
      [4.2, 2.6, 2.0],
      [3.9, 3.4, 4.4],
    ],
  },
  meteorBlue: {
    id: 'meteorBlue',
    name: 'SU7 流星蓝',
    swatch: 'linear-gradient(135deg, #d6e6ff 0%, #23356e 100%)',
    accent: '#c7dbff',
    accentSoft: 'rgba(199, 219, 255, 0.22)',
    palette: [
      [1.15, 1.75, 3.25], // 0: 流星蓝银
      [0.42, 0.82, 2.05], // 1: 午夜深蓝主体
      [2.70, 3.05, 3.65], // 2: 月银高光
      [0.14, 0.26, 0.95], // 3: 深空靛蓝内体积
      [1.85, 2.85, 4.05], // 4: 流星尾焰点缀
    ],
    heartCore: [7.4, 8.6, 10.6],
    skyBase: [0.002, 0.004, 0.010],
    skyGlow: [0.006, 0.010, 0.028],
    floorHaze: [0.010, 0.016, 0.034],
    ribbonColor: [1.35, 2.05, 3.35],
    textColor: '#e8f0ff',
    textShadow: '0 1px 2px #000, 0 0 6px #c7dbff, 0 0 18px #3b63c8',
    sparkColors: [
      [1.6, 2.2, 4.2],
      [2.5, 3.4, 4.3],
      [1.9, 2.6, 3.6],
    ],
  },
  wineRed: {
    id: 'wineRed',
    name: 'SU7 酒红色',
    swatch: 'linear-gradient(135deg, #f0c070 0%, #6e1024 100%)',
    accent: '#f2c47a',
    accentSoft: 'rgba(242, 196, 122, 0.24)',
    palette: [
      [2.65, 1.65, 0.85], // 0: 香槟金描边
      [2.05, 0.24, 0.34], // 1: 酒红主体
      [3.05, 2.45, 2.15], // 2: 珠光暖白高光
      [0.95, 0.06, 0.12], // 3: 深酒红内体积
      [3.65, 2.15, 0.95], // 4: 鎏金星芒点缀
    ],
    heartCore: [10.2, 8.2, 6.2],
    skyBase: [0.012, 0.003, 0.005],
    skyGlow: [0.030, 0.006, 0.010],
    floorHaze: [0.040, 0.012, 0.012],
    ribbonColor: [3.05, 1.65, 0.95],
    textColor: '#ffe8d6',
    textShadow: '0 1px 2px #000, 0 0 6px #f2c47a, 0 0 18px #a81b32',
    sparkColors: [
      [4.0, 2.4, 1.0],
      [4.2, 1.3, 1.1],
      [4.3, 3.6, 2.9],
    ],
  },
};

export const THEME_ORDER = [
  'weddingRed',
  'roseGold',
  'champagne',
  'violetDream',
  'bayBlue',
  'auroraPurple',
  'meteorBlue',
  'wineRed',
];

export const CAR_THEME_IDS = ['bayBlue', 'auroraPurple', 'meteorBlue', 'wineRed'];

export const QUALITY_PRESETS = {
  low: {
    id: 'low',
    label: '流畅',
    scaleDesktop: 0.16,
    scaleMobile: 0.12,
    maxDpr: 1.0,
    maxDim: 1280,
    sizeBoost: 1.24,
  },
  medium: {
    id: 'medium',
    label: '标准',
    scaleDesktop: 0.30,
    scaleMobile: 0.20,
    maxDpr: 1.25,
    maxDim: 1600,
    sizeBoost: 1.14,
  },
  high: {
    id: 'high',
    label: '精细',
    scaleDesktop: 0.56,
    scaleMobile: 0.35,
    maxDpr: 1.5,
    maxDim: 1920,
    sizeBoost: 1.04,
  },
};
