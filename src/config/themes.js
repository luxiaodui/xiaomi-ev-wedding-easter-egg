/**
 * 婚庆主题预设与画质档位配置
 * 每个主题包含 5 组 HDR 调色板颜色（供着色器平滑插值）、顶部星芒色彩、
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
    starBody: [3.85, 2.30, 0.72],
    starCore: [10.0, 8.6, 6.3],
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
    starBody: [3.55, 2.26, 0.75],
    starCore: [9.5, 8.6, 6.8],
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
    starBody: [3.55, 2.55, 1.05],
    starCore: [9.6, 9.0, 7.6],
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
    starBody: [2.85, 2.05, 3.65],
    starCore: [9.4, 8.8, 10.2],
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
};

export const THEME_ORDER = ['weddingRed', 'roseGold', 'champagne', 'violetDream'];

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
