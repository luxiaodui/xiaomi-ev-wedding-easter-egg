import * as THREE from 'three';

const TAU = Math.PI * 2;
const DIGIT_SAMPLES = 512;

// 「囍」字粒子造型参数（世界单位）
const GLYPH_HEIGHT = 6.6;
const GLYPH_BOTTOM_Y = 1.85;
const GLYPH_CENTER_Y = GLYPH_BOTTOM_Y + GLYPH_HEIGHT / 2;
const GLYPH_ASPECT = 0.62;
const GLYPH_HALF_SPAN = 0.345;
const HEART_HEIGHT = 9.55;

// 单个「喜」字 12 画矩形布局（x: -0.5..0.5，y: 0..1 自下而上），双喜并排组成囍
const XI_STROKES = [
  [-0.44, 0.44, 0.895, 0.965],   // 士·上横
  [-0.075, 0.075, 0.665, 0.93],  // 士·竖
  [-0.27, 0.27, 0.665, 0.725],   // 士·下横
  [-0.37, 0.37, 0.545, 0.605],   // 上口·上横
  [-0.37, 0.37, 0.395, 0.455],   // 上口·下横
  [-0.37, -0.285, 0.395, 0.605], // 上口·左竖
  [0.285, 0.37, 0.395, 0.605],   // 上口·右竖
  [-0.285, -0.165, 0.275, 0.345], // 丷·左点
  [0.165, 0.285, 0.275, 0.345],   // 丷·右点
  [-0.47, 0.47, 0.205, 0.265],    // 长横
  [-0.41, 0.41, 0.125, 0.185],    // 下口·上横
  [-0.41, 0.41, 0.0, 0.06],       // 下口·下横
  [-0.41, -0.325, 0.0, 0.185],    // 下口·左竖
  [0.325, 0.41, 0.0, 0.185],      // 下口·右竖
];
const XI_STROKE_CUM = (() => {
  let acc = 0;
  return XI_STROKES.map(([x0, x1, y0, y1]) => (acc += (x1 - x0) * (y1 - y0)));
})();

function sampleXiPoint(rng, edgeBias = false) {
  const r = rng.rand() * XI_STROKE_CUM[XI_STROKE_CUM.length - 1];
  let lo = 0;
  let hi = XI_STROKE_CUM.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (XI_STROKE_CUM[mid] < r) lo = mid + 1;
    else hi = mid;
  }
  const [x0, x1, y0, y1] = XI_STROKES[lo];
  let lx;
  let ly;
  if (edgeBias) {
    const w = x1 - x0;
    const h = y1 - y0;
    if (rng.rand() < h / (w + h)) {
      lx = rng.rand() < 0.5 ? x0 : x1;
      ly = rng.between(y0, y1);
    } else {
      ly = rng.rand() < 0.5 ? y0 : y1;
      lx = rng.between(x0, x1);
    }
    lx += rng.normal(0, 0.022);
    ly += rng.normal(0, 0.022);
  } else {
    lx = rng.between(x0, x1);
    ly = rng.between(y0, y1);
  }
  const side = rng.rand() < 0.5 ? -1 : 1;
  return [
    (side * GLYPH_HALF_SPAN + lx * GLYPH_ASPECT) * GLYPH_HEIGHT,
    GLYPH_BOTTOM_Y + ly * GLYPH_HEIGHT,
  ];
}
const DIGIT_PATHS = [
  'M -30 -42 C -13 -62 31 -57 28 -31 C 27 -15 12 -7 -7 -5 C 15 -8 37 1 35 24 C 32 53 -9 60 -33 41',
  'M -34 -32 C -26 -58 27 -62 33 -33 C 39 -10 -3 9 -31 48 Q -2 43 34 48',
  'M -21 -25 Q -4 -34 8 -52 Q 3 -3 4 47',
];

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

function createDigitTexture() {
  const data = new Float32Array(DIGIT_SAMPLES * DIGIT_PATHS.length * 4);
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  DIGIT_PATHS.forEach((digit, row) => {
    path.setAttribute('d', digit);
    const length = path.getTotalLength();
    for (let i = 0; i < DIGIT_SAMPLES; i++) {
      const point = path.getPointAtLength(length * i / (DIGIT_SAMPLES - 1));
      const offset = (row * DIGIT_SAMPLES + i) * 4;
      data[offset] = point.x * 0.01;
      data[offset + 1] = -point.y * 0.01;
    }
  });
  const texture = new THREE.DataTexture(data, DIGIT_SAMPLES, DIGIT_PATHS.length, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;
  return texture;
}

/** 确定性伪随机数生成器（xorshift32 + Box-Muller 正态分布） */
class RNG {
  constructor(seed = 2026) {
    this.s = seed | 0 || 1;
  }
  rand() {
    let x = this.s;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.s = x;
    return (x >>> 0) / 4294967296;
  }
  between(a, b) {
    return a + (b - a) * this.rand();
  }
  int(n) {
    return Math.floor(this.rand() * n);
  }
  normal(mean = 0, std = 1) {
    const u1 = Math.max(1e-7, this.rand());
    const u2 = this.rand();
    return mean + std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2);
  }
  pick(arr, weights) {
    if (!weights) return arr[this.int(arr.length)];
    let r = this.rand();
    for (let i = 0; i < arr.length; i++) {
      r -= weights[i];
      if (r <= 0) return arr[i];
    }
    return arr[arr.length - 1];
  }
}

const VERTEX_SHADER = /* glsl */ `
uniform float u_time;
uniform float u_pixelScale;
uniform float u_sizeBoost;
uniform float u_scatter;
uniform float u_scatterTwist;
uniform float u_countdown;
uniform float u_countdownRestore;
uniform bool u_glyphVisible;
uniform highp sampler2D u_digits;
uniform float u_intro;
uniform vec3 u_palette[5];
uniform vec3 u_skyAtmo;
uniform vec3 u_pulseOrigin;
uniform float u_pulseAge;
uniform float u_pulseStrength;
uniform float u_petalBurst;
uniform float u_dualActive;
uniform float u_dualSplit;
uniform float u_dualLeft;
uniform float u_dualRight;

attribute vec3 aScatterPos;
attribute vec3 aColorSpec; // x: 主色调索引(0..4), y: 亮度增益, z: 辅助色混合权重
attribute float aSize;
attribute float aPhase;
attribute float aKind;
attribute float aSpeed;

out vec3 v_color;
out float v_phase;
out float v_speed;
out float v_rippleBoost;
flat out int v_kind;

vec2 rot2(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c) * v;
}

vec3 resolveRoleColor(float role, float secondaryBlend, float yPos) {
  int idx = int(clamp(floor(role + 0.5), 0.0, 4.0));
  vec3 c0 = u_palette[0];
  vec3 base = c0;
  if (idx == 1) base = u_palette[1];
  else if (idx == 2) base = u_palette[2];
  else if (idx == 3) base = u_palette[3];
  else if (idx == 4) base = u_palette[4];

  base = mix(base, c0, secondaryBlend * 0.45);
  float crown = smoothstep(7.4, 9.4, yPos);
  return mix(base, c0 * 1.18 + vec3(0.25, 0.16, 0.04), crown * 0.36);
}

void main() {
  int kind = int(aKind + 0.5);
  bool glyphBody = kind == 1 || kind == 2 || kind == 3 || kind == 8 || kind == 11
    || (kind == 10 && position.y >= 0.4);
  if (!u_glyphVisible && (glyphBody || kind == 6)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }
  vec3 pGlyph = position;

  // 1. 囍字模式动态（Y-up）
  if (kind == 5 || kind == 12) {
    // 花瓣雨：u_petalBurst 提升下落速度并横向飘散
    float rainSpeed = 1.0 + u_petalBurst * 2.7;
    pGlyph.y = mod(position.y - u_time * aSpeed * rainSpeed + 38.0, 29.0) - 4.0;
    pGlyph.x += sin(u_time * 0.39 + aPhase) * 0.85
      + sin(u_time * 1.7 + aPhase * 2.3) * 1.65 * u_petalBurst;
    pGlyph.z += cos(u_time * 0.28 + aPhase * 0.81) * 0.48
      + cos(u_time * 1.3 + aPhase * 1.7) * 1.1 * u_petalBurst;
  } else if (kind == 1 || kind == 2 || kind == 3 || kind == 8 || kind == 10 || kind == 11) {
    // 喜字主体保持正面可读，只做轻微呼吸浮动
    pGlyph.z += 0.05 * sin(u_time * 0.7 + aPhase);
    pGlyph.y += 0.04 * sin(u_time * 0.9 + aPhase * 1.3);
  } else if (kind == 7) {
    pGlyph.xz = rot2(pGlyph.xz, u_time * 0.05);
  } else if (kind == 0 || kind == 13 || kind == 14) {
    pGlyph.xz = rot2(pGlyph.xz, u_time * 0.014);
    if (kind == 14) {
      pGlyph.y += 0.13 * sin(u_time * aSpeed + aPhase);
      pGlyph.xz += 0.18 * vec2(sin(u_time * 0.19 + aPhase), cos(u_time * 0.17 + aPhase));
    }
  }

  // 2. 开场「车辆点亮」仪式：车灯先行 → 粒子汇成囍字 → 顶部爱心亮起
  float introFade = 1.0;
  float introLead = 0.0;
  float introScale = 1.0;
  float dualBoost = 0.0;

  if (u_intro < 0.999) {
    if (kind == 4 || kind == 5 || kind == 12) {
      introFade = smoothstep(0.0, 0.22, u_intro);
    } else if (kind == 0 || kind == 6 || kind == 7 || kind == 13 || kind == 14) {
      float floorP = smoothstep(0.0, 0.34, u_intro);
      if (floorP <= 0.001) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        return;
      }
      pGlyph.xz = rot2(pGlyph.xz * mix(0.06, 1.0, floorP), (1.0 - floorP) * 2.1);
      introFade = floorP;
      introScale = mix(0.45, 1.0, floorP);
    } else {
      float h = clamp((position.y - ${GLYPH_BOTTOM_Y}) / ${GLYPH_HEIGHT}, 0.0, 1.0);
      // 0.24 之后粒子才开始向囍字汇聚，0.86 完全成形，最后 0.86~0.98 留给爱心点亮
      float front = smoothstep(0.24, 0.86, u_intro);
      float appear = smoothstep(h - 0.07, h + 0.06, front * 1.07);
      if (appear <= 0.001) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        return;
      }
      pGlyph.xz = rot2(pGlyph.xz * mix(1.42, 1.0, appear), (1.0 - appear) * 1.9);
      pGlyph.y -= (1.0 - appear) * 0.35;
      introFade = appear;
      introScale = mix(0.35, 1.0, appear);
      introLead = sin(appear * 3.14159265) * 1.35 * (1.0 - smoothstep(0.84, 0.96, u_intro));
    }
  }

  // 2b. 双人模式：左右两个「喜」分别点亮，最后合体成「囍」
  if (u_dualActive > 0.5 && glyphBody) {
    float side = position.x < 0.0 ? -1.0 : 1.0;
    float lit = side < 0.0 ? u_dualLeft : u_dualRight;
    pGlyph.x += side * u_dualSplit * 1.15;
    introFade *= mix(0.10, 1.0, lit);
    introScale *= mix(0.80, 1.0, lit);
    dualBoost = lit * 0.85;
  }

  // 仅喜字主体粒子重组。数字随相机朝向排列，保留薄薄一层景深。
  float digitAmount = 0.0;
  float sparkle = 0.0;
  if (u_countdown >= 0.0 && glyphBody) {
    float phase = min(u_countdown, 2.999);
    int digit = int(phase);
    float seed = fract(aPhase * 19.431 + aSpeed * 0.391);
    int sampleId = int(seed * ${DIGIT_SAMPLES}.0);
    sparkle = fract(aPhase * 37.127 + aSpeed * 5.391);
    float delay = 0.12 * sparkle;
    float fly = smoothstep(delay, delay + 0.56, fract(phase));
    vec2 stroke = texelFetch(u_digits, ivec2(sampleId, digit), 0).rg;
    if (digit > 0) {
      vec2 previous = texelFetch(u_digits, ivec2(sampleId, digit - 1), 0).rg;
      stroke = mix(previous, stroke, fly);
    }

    float aspect = projectionMatrix[1][1] / projectionMatrix[0][0];
    float scale = mix(5.55, 6.9, smoothstep(0.5, 1.3, aspect));
    float spreadRadius = 0.069 * sqrt(fract(aPhase * 77.75 + aSpeed * 56.33));
    vec2 spread = vec2(cos(aPhase * 12.4), sin(aPhase * 12.4)) * spreadRadius;
    vec3 target = vec3((stroke + spread) * scale, (seed - 0.5) * 0.7);
    target += vec3(cos(aPhase), sin(aPhase * 2.7), sin(aPhase * 1.8)) * sin(fly * 3.14159265) * 0.48;
    vec3 digitPos = vec3(0.0, ${GLYPH_CENTER_Y}, 0.0) + transpose(mat3(modelViewMatrix)) * target;
    digitAmount = (digit == 0 ? fly : 1.0) * (1.0 - u_countdownRestore);
    pGlyph = mix(pGlyph, digitPos, digitAmount);
  }

  // 3. 喜字 <-> 星云 平滑变形（u_scatter <= 0.001 时直接走快速路径跳过星云运算）
  vec3 p = pGlyph;
  float morph = 0.0;
  if (u_scatter > 0.001) {
    morph = smoothstep(0.0, 1.0, u_scatter);
    if (kind != 4 && kind != 5 && kind != 12) {
      // 星云散开态只保留 75% 粒子，兼顾通透美感与高帧率
      float scatterHash = fract(aPhase * 13.719 + float(kind) * 0.173);
      if (scatterHash > 0.75) {
        float keepFade = 1.0 - smoothstep(0.08, 0.55, morph);
        if (keepFade <= 0.001) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          return;
        }
        introFade *= keepFade;
        introScale *= mix(0.3, 1.0, keepFade);
      }
    }
    vec3 pScatter = aScatterPos;
    if (kind != 4 && kind != 5 && kind != 12) {
      float sSpin = u_time * 0.025 + aSpeed * 0.02;
      pScatter.xz = rot2(pScatter.xz, sSpin);
      pScatter.y += 0.18 * sin(u_time * 0.7 + aPhase);
    } else if (kind == 5 || kind == 12) {
      pScatter.y = pGlyph.y;
      pScatter.xz = pGlyph.xz;
    }
    p = mix(pGlyph, pScatter, morph);
    if (kind != 4 && kind != 5 && kind != 12) {
      float swirl = sin(morph * 3.14159265) * u_scatterTwist;
      float radialAtten = clamp(length(p.xz) * 0.16, 0.15, 1.45);
      p.xz = rot2(p.xz, swirl * radialAtten);
    }
  }

  // 4. 点击 / 捏合触发的 3D 星光脉冲波纹
  v_rippleBoost = introLead + dualBoost;
  if (kind == 5 || kind == 12) v_rippleBoost += u_petalBurst * 1.1;
  if (u_pulseStrength > 0.001 && kind != 4 && kind != 5 && kind != 12) {
    vec3 diff = p - u_pulseOrigin;
    float dist = length(diff);
    float waveRadius = u_pulseAge * 13.0;
    float band = exp(-pow((dist - waveRadius) * 0.72, 2.0));
    float env = exp(-u_pulseAge * 1.45) * u_pulseStrength;
    float wave = band * env;
    vec3 pushDir = dist > 0.001 ? diff / dist : vec3(0.0, 1.0, 0.0);
    p += pushDir * wave * 0.36;
    v_rippleBoost += wave * 1.55;
  }

  // 4b. 丝带粒子同步流光脉冲
  if ((kind == 1 || kind == 2) && u_intro > 0.85 && morph < 0.85) {
    float hNorm = clamp((pGlyph.y - ${GLYPH_BOTTOM_Y}) / ${GLYPH_HEIGHT}, 0.0, 1.0);
    float c1 = fract(u_time * 0.155);
    float c2 = fract(u_time * 0.155 + 0.5);
    float d1 = hNorm - c1;
    if (d1 > 0.5) d1 -= 1.0; else if (d1 < -0.5) d1 += 1.0;
    float d2 = hNorm - c2;
    if (d2 > 0.5) d2 -= 1.0; else if (d2 < -0.5) d2 += 1.0;
    float w1 = exp(-pow(d1 * (d1 > 0.0 ? 28.0 : 10.5), 2.0));
    float w2 = exp(-pow(d2 * (d2 > 0.0 ? 28.0 : 10.5), 2.0)) * 0.65;
    float cometBoost = (w1 + w2) * smoothstep(0.85, 1.0, u_intro) * (1.0 - smoothstep(0.15, 0.85, morph));
    v_rippleBoost += cometBoost * (kind == 2 ? 0.92 : 0.52);
  }

  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mvPos;
  gl_Position = clip;

  float sz = aSize * u_pixelScale * u_sizeBoost * introScale / max(clip.w, 0.1);
  if (kind == 6) sz *= 1.0 + 0.11 * sin(u_time * 3.4 + aPhase);
  else if (kind == 0) sz *= 1.36;
  else if (kind == 13) sz *= 1.15;
  else if (kind == 1) sz *= 1.12;
  else if (kind == 5) sz *= 1.25 * (1.0 + u_petalBurst * 0.55);

  if (v_rippleBoost > 0.01) sz *= 1.0 + min(0.55, v_rippleBoost * 0.30);

  float maxSize = (kind == 6) ? 96.0
    : ((kind == 12) ? 52.0
    : ((kind == 5) ? 16.0
    : ((kind == 13) ? 10.0
    : ((kind == 11 || kind == 10) ? 24.0
    : ((kind == 4 || kind == 7) ? 9.0 : 12.0)))));
  gl_PointSize = clamp(sz, 1.5, maxSize);

  vec3 col = resolveRoleColor(aColorSpec.x, aColorSpec.z, p.y) * aColorSpec.y * introFade;
  if (kind == 5 || kind == 12) col *= 1.0 + u_petalBurst * 1.35;

  // 利用 modelViewMatrix 第 2 列 + 第 4 列直接求轴心 clip.w，避免额外矩阵乘法
  vec4 axisClip = projectionMatrix * vec4(modelViewMatrix[3].xyz + modelViewMatrix[1].xyz * p.y, 1.0);
  float facing = clamp((axisClip.w - clip.w) / max(length(p.xz), 0.05), -1.0, 1.0);

  if (kind == 1 || kind == 2 || kind == 8) {
    col *= mix(0.48 + 0.52 * smoothstep(-0.65, 0.65, facing), 1.0, morph * 0.65);
  } else if (kind == 3 || kind == 11) {
    col *= mix(0.78 + 0.22 * smoothstep(-0.65, 0.65, facing), 1.0, morph * 0.65);
  }

  // 大气透视：远端粒子略暗并向主题夜空色调融合，增强空间纵深感
  if (kind != 4 && kind != 6) {
    float depthNorm = clamp((clip.w - 8.0) / 28.0, 0.0, 1.0);
    float depthAtten = mix(1.12, 0.72, depthNorm);
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 atmoTint = vec3(luma) * 0.82 + u_skyAtmo * 14.0;
    col = mix(col, atmoTint, depthNorm * 0.22) * depthAtten;
  }

  // 保留底座内六圈光纹，外盘和画面底缘的星尘柔和渐暗。
  if (kind == 0 || kind == 13 || kind == 14 || kind == 7 || (kind == 10 && position.y < 0.4)) {
    float outer = smoothstep(6.8, 13.0, length(position.xz));
    float foreground = smoothstep(0.35, 1.0, -clip.y / max(clip.w, 0.1));
    col *= 1.0 - outer * (0.32 + 0.14 * foreground) * (1.0 - morph);
  }
  float digitLight = digitAmount * (1.0 - morph);
  if (digitLight > 0.0) {
    float glint = pow(sparkle, 8.0);
    vec3 gold = vec3(1.0, 0.81, 0.49);
    col = mix(col, gold * (0.18 + 3.0 * glint), digitLight);
    float digitSize = mix(2.25, 6.7, glint) * clamp(u_pixelScale / 850.0, 0.92, 1.40);
    gl_PointSize = mix(gl_PointSize, digitSize, digitLight);
    v_rippleBoost *= 1.0 - digitLight;
  }
  v_color = col;
  v_phase = aPhase;
  v_speed = aSpeed;
  v_kind = digitLight > 0.5 ? 1 : kind;
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform float u_time;
uniform float u_densityNormalizer;
uniform vec3 u_heartCore;

in vec3 v_color;
in float v_phase;
in float v_speed;
in float v_rippleBoost;
flat in int v_kind;

out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float rr = dot(p, p);
  if (rr > 1.0) discard;

  float glow = 0.0;
  float gain = 0.46;
  float pulse = 0.84 + 0.16 * sin(u_time * (1.5 + v_speed) + v_phase * 7.2);

  // 高占比圆点粒子的快速合并路径（避免深层分支发散）
  if (v_kind <= 3 || v_kind == 8 || v_kind == 13 || v_kind == 14) {
    float expK = (v_kind == 2) ? 18.0 : ((v_kind == 0) ? 15.0 : 13.0);
    float haloK = (v_kind == 8) ? 0.045 : ((v_kind == 1) ? 0.035 : 0.018);
    glow = 0.92 * exp(-rr * expK) + haloK * exp(-rr * 2.8);
    if (v_kind == 1) gain = 0.34;
    else if (v_kind == 2) gain = 0.38;
    else if (v_kind == 3) gain = 0.42;
    else if (v_kind == 8) gain = 0.33;
    else if (v_kind == 13) gain = 0.72;
    else if (v_kind == 14) gain = 0.76;
  } else if (v_kind == 4) {
    glow = 0.90 * exp(-rr * 12.0) + 0.018 * exp(-rr * 3.0);
    pulse = 0.70 + 0.30 * pow(0.5 + 0.5 * sin(u_time * 2.3 + v_phase * 6.8), 3.0);
    gain = 1.05;
  } else if (v_kind == 5) {
    // 飘落花瓣：柔和椭圆瓣片，部分带轻微尖瓣高光
    float a = v_phase * 1.9;
    vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
    q.x *= 1.35;
    float petal = exp(-dot(q, q) * 5.2);
    float tip = exp(-dot(vec2(q.x * 2.4, q.y + 0.35), vec2(q.x * 2.4, q.y + 0.35)) * 3.0);
    glow = 0.62 * petal + 0.18 * tip;
    gain = 0.60;
  } else if (v_kind == 7 || v_kind == 10) {
    float sharp = (v_kind == 10) ? 30.0 : 24.0;
    float crossRay = exp(-abs(p.x) * sharp) * exp(-abs(p.y) * 2.6)
                   + exp(-abs(p.y) * sharp) * exp(-abs(p.x) * 2.6);
    glow = 1.05 * exp(-rr * (v_kind == 10 ? 35.0 : 25.0)) + (v_kind == 10 ? 0.20 : 0.075) * crossRay;
    if (v_kind == 10) {
      pulse = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(u_time * (1.4 + v_speed) + v_phase), 5.0);
      gain = 1.12;
    } else {
      gain = 0.88;
    }
  } else if (v_kind == 11) {
    glow = 0.95 * exp(-rr * 9.0) + 0.07 * exp(-rr * 2.7);
    pulse = 0.80 + 0.20 * sin(u_time * (1.1 + v_speed) + v_phase);
    gain = 0.80;
  } else if (v_kind == 12) {
    glow = 0.25 * (1.0 - smoothstep(0.55, 1.0, sqrt(rr))) + 0.18 * exp(-rr * 3.0);
    pulse = 0.95 + 0.05 * sin(u_time * 1.3 + v_phase);
    gain = 0.45;
  } else {
    glow = 0.95 * exp(-rr * 7.0) + 0.025 * exp(-rr * 2.0);
    pulse = 0.95 + 0.05 * sin(u_time * 1.3 + v_phase);
    gain = 0.75;
  }

  vec3 emission = v_color * glow;
  if (v_kind == 11) {
    emission += vec3(1.0, 0.94, 0.95) * 0.50 * exp(-rr * 40.0);
  }
  if (v_rippleBoost > 0.01) {
    emission += (u_heartCore * 0.12 + v_color * 0.72) * glow * v_rippleBoost;
  }

  float normalization = (v_kind == 6) ? 1.0 : u_densityNormalizer;
  fragColor = vec4(emission * pulse * gain * normalization, 1.0);
}
`;

// 独立的囍字顶爱心 SDF 着色器（仅 1 个顶点，不拖累其余 8 万+ 粒子）
const HEART_OUTLINE = (() => {
  const samples = 36;
  const raw = [];
  let maxX = 0;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * TAU;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    raw.push([x, y]);
    maxX = Math.max(maxX, Math.abs(x));
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const centerY = (minY + maxY) / 2;
  const half = Math.max(maxX, (maxY - minY) / 2);
  return raw.map(([x, y]) => [x / half, (y - centerY) / half]);
})();
const HEART_SCATTER_HEIGHT = 5.1;
const HEART_UV_SCALE = 1.95;
const HEART_OUTLINE_SCALE = 0.80;
const HEART_PIXEL_LIMIT = 224;

const HEART_VS = /* glsl */ `
uniform float u_time;
uniform float u_pixelScale;
uniform float u_scatter;
uniform float u_intro;
uniform float u_countdownVisibility;
uniform float u_heartDual;

out float v_flash;

void main() {
  float morph = smoothstep(0.0, 1.0, u_scatter);
  vec3 p = mix(position, vec3(0.0, ${HEART_SCATTER_HEIGHT}, 0.0), morph);

  // 顶部爱心在囍字成形后（0.85~0.98）亮起；双人模式合体前保持压暗
  float heartP = smoothstep(0.85, 0.98, u_intro) * u_countdownVisibility * mix(0.16, 1.0, u_heartDual);
  v_flash = heartP;
  if (heartP <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    return;
  }

  float pop = heartP * (1.0 + 0.34 * sin(heartP * 3.14159265));
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_Position = clip;
  float sz = 1.86 * ${HEART_UV_SCALE} * u_pixelScale * pop / max(clip.w, 0.1);
  gl_PointSize = clamp(sz, 2.0, ${HEART_PIXEL_LIMIT}.0);
}
`;

const HEART_FS = /* glsl */ `
uniform float u_time;
uniform vec3 u_heartTint;
uniform vec3 u_heartCore;
uniform bool u_depthOnly;

in float v_flash;
out vec4 fragColor;

float heart_sdf(vec2 p) {
  const int N = ${HEART_OUTLINE.length};
  const vec2 v[N] = vec2[N](
    ${HEART_OUTLINE.map(([x, y]) => `vec2(${x.toFixed(8)}, ${y.toFixed(8)})`).join(',\n    ')}
  );
  p /= ${HEART_OUTLINE_SCALE};
  float d2 = 100.0;
  bool inside = false;
  for (int i = 0; i < N; ++i) {
    vec2 a = v[i];
    vec2 b = v[(i + 1) % N];
    vec2 e = b - a;
    vec2 w = p - a;
    vec2 nearest = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d2 = min(d2, dot(nearest, nearest));
    if ((a.y > p.y) != (b.y > p.y)) {
      float crossingX = a.x + (p.y - a.y) * (b.x - a.x) / (b.y - a.y);
      if (p.x < crossingX) inside = !inside;
    }
  }
  return ${HEART_OUTLINE_SCALE} * sqrt(d2) * (inside ? -1.0 : 1.0);
}

void main() {
  if (v_flash <= 0.001) discard;
  vec2 pointCoord = gl_PointCoord * 2.0 - 1.0;
  vec2 p = vec2(pointCoord.x, -pointCoord.y) * ${HEART_UV_SCALE};
  float sd = heart_sdf(p) - 0.006;
  if (u_depthOnly) {
    if (sd > 0.0) discard;
    fragColor = vec4(0.0);
    return;
  }
  float aa = max(fwidth(sd), 0.006);
  float coverage = 1.0 - smoothstep(-aa, aa, sd);
  float center = exp(-dot(p, p) * 5.2);
  float rim = exp(-abs(sd) * 26.0) * coverage;
  vec3 body = mix(u_heartTint * 1.18, u_heartCore, center) * coverage;
  body += (u_heartCore * 0.35 + u_heartTint * 0.25) * rim;

  float r = length(p);
  float ang = atan(p.y, p.x);
  // 爱心周围柔和心跳光晕与极淡的十字星芒
  float heartbeat = 0.5 + 0.5 * pow(0.5 + 0.5 * sin(u_time * 2.4), 2.0);
  float raysPrimary = pow(abs(cos((ang - u_time * 0.10) * 2.0)), 26.0) * exp(-r * 2.05);
  float raysSecondary = pow(abs(cos((ang + u_time * 0.07 + 0.785398) * 2.0)), 34.0) * exp(-r * 2.55) * 0.45;
  float flare = exp(-abs(p.y) * 26.0) * exp(-abs(p.x) * 2.1) * (0.18 + 0.05 * sin(u_time * 2.3));
  float edgeFade = (1.0 - smoothstep(1.55, 2.05, r)) * (1.0 - smoothstep(1.65, 2.05, abs(p.x)));

  float halo = exp(-max(sd, 0.0) * 6.0) * (1.0 - coverage) * 0.46;
  vec3 glow = (u_heartTint * 0.52 + vec3(0.14)) * halo;
  glow += (u_heartCore * 0.12) * exp(-dot(p, p) * 2.6) * (1.0 - coverage);
  glow += (u_heartTint * 0.22 + u_heartCore * 0.07) * (raysPrimary + raysSecondary);
  glow += (u_heartCore * 0.10 + u_heartTint * 0.16) * flare;
  glow *= edgeFade;
  float pulse = (0.94 + 0.06 * sin(u_time * 1.7) + 0.10 * (heartbeat - 0.5)) * v_flash;
  fragColor = vec4((body + glow) * pulse, 1.0);
}
`;

// 少数几片缓缓飘落的大花瓣（独立点精灵，不增加主粒子着色器开销）
const BIG_PETAL_VS = /* glsl */ `
uniform float u_time;
uniform float u_pixelScale;
uniform float u_intro;

attribute float aSize;
attribute float aPhase;
attribute float aSpeed;
attribute float aSpin;

uniform float u_scatter;
uniform float u_petalBurst;
out float v_defocus;
out float v_rot;
out float v_alpha;
out float v_phase;
out float v_glow;

void main() {
  vec3 p = position;
  float drift = u_time * 0.24 + sin(u_time * 0.19) * 0.7;
  float rainSpeed = 1.0 + u_petalBurst * 2.4;
  p.y = mod(position.y - u_time * aSpeed * rainSpeed + 30.0, 24.0) - 2.5;
  p.x = mod(position.x + drift * (0.6 + aSpeed * 0.3) + sin(u_time * 0.48 + aPhase) * 1.15
    + sin(u_time * 1.5 + aPhase * 2.1) * 1.6 * u_petalBurst + 14.0, 28.0) - 14.0;
  p.z = position.z + cos(u_time * 0.36 + aPhase * 0.7) * 0.85;

  vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_Position = clip;

  v_defocus = 1.0 - smoothstep(8.0, 13.0, clip.w);
  float wrapFade = smoothstep(-2.3, 0.4, p.y)
    * (1.0 - smoothstep(18.5, 21.3, p.y))
    * smoothstep(3.5, 7.5, clip.w);
  float introFade = smoothstep(0.18, 0.55, u_intro);
  v_alpha = wrapFade * introFade * (1.0 - smoothstep(12.5, 14.0, abs(p.x)))
    * (1.0 + u_petalBurst * 0.65);
  v_rot = aPhase + u_time * aSpin;
  v_phase = aPhase;
  v_glow = (1.0 - u_scatter) * smoothstep(0.4, 0.86, u_intro) + u_petalBurst * 0.8;

  gl_PointSize = clamp(aSize / max(clip.w, 0.1), 0.016, 0.078) * u_pixelScale
    * (1.0 + u_petalBurst * 0.35);
}
`;

const BIG_PETAL_FS = /* glsl */ `
uniform float u_time;
uniform vec3 u_tint;

in float v_defocus;
in float v_rot;
in float v_alpha;
in float v_phase;
in float v_glow;
out vec4 fragColor;

void main() {
  if (v_alpha <= 0.005) discard;
  vec2 uv = gl_PointCoord * 2.0 - 1.0;
  float r = length(uv);
  if (r > 1.0) discard;

  float c = cos(v_rot);
  float s = sin(v_rot);
  // 花瓣随风轻轻翻转，瓣身修长、瓣尖收束。
  float tilt = sin(v_phase + u_time * (0.58 + 0.15 * cos(v_phase)));
  vec2 q = mat2(c, -s, s, c) * uv;
  q.x /= 1.0 - 0.34 * tilt * tilt;

  vec2 w = vec2(q.x / 0.62, q.y);
  float d = length(w) - 0.94 + 0.44 * pow(max(0.0, w.y), 2.0);
  d = max(d, w.y - 0.92);
  float aa = 0.65 * length(dFdx(w)) + 0.05 * v_defocus;
  float petal = 1.0 - smoothstep(-aa, aa, d);
  float vein = exp(-abs(w.x) * 24.0) * petal;
  float halo = exp(-max(d, 0.0) * 18.0) * 0.09;
  float mask = 1.0 - smoothstep(0.90, 1.0, r);
  vec3 rose = mix(vec3(0.95, 0.16, 0.22), u_tint, 0.35);
  vec3 col = rose * (petal * (0.62 + 0.16 * v_phase) + halo)
           + vec3(1.0, 0.84, 0.62) * vein * (0.16 + 0.16 * v_glow);
  fragColor = vec4(col * mask * v_alpha * (1.0 - 0.22 * v_defocus), 1.0);
}
`;

export class GlyphParticles {
  constructor(initialTheme) {
    this.particleCount = 0;
    this.group = new THREE.Group();
    this.geometry = new THREE.BufferGeometry();

    this.uniforms = {
      u_time: { value: 0 },
      u_pixelScale: { value: 500 },
      u_sizeBoost: { value: 1.14 },
      u_densityNormalizer: { value: 1.45 },
      u_scatter: { value: 0 },
      u_scatterTwist: { value: 1.35 },
      u_countdown: { value: -1 },
      u_countdownRestore: { value: 0 },
      u_glyphVisible: { value: true },
      u_digits: { value: null },
      u_intro: { value: 0 },
      u_palette: {
        value: initialTheme.palette.map((c) => new THREE.Vector3(c[0], c[1], c[2])),
      },
      u_skyAtmo: { value: new THREE.Vector3(...initialTheme.skyGlow) },
      u_heartCore: { value: new THREE.Vector3(...initialTheme.heartCore) },
      u_pulseOrigin: { value: new THREE.Vector3(0, 4.6, 0) },
      u_pulseAge: { value: 10 },
      u_pulseStrength: { value: 0 },
      u_petalBurst: { value: 0 },
      u_dualActive: { value: 0 },
      u_dualSplit: { value: 0 },
      u_dualLeft: { value: 1 },
      u_dualRight: { value: 1 },
    };

    this.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;

    // 独立爱心网格
    this.heartGeometry = new THREE.BufferGeometry();
    this.heartGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, HEART_HEIGHT, 0], 3));
    this.heartUniforms = {
      u_time: { value: 0 },
      u_pixelScale: { value: 500 },
      u_scatter: { value: 0 },
      u_intro: { value: 0 },
      u_countdownVisibility: { value: 1 },
      u_heartDual: { value: 1 },
      u_heartTint: { value: new THREE.Vector3(...initialTheme.palette[1]) },
      u_heartCore: { value: new THREE.Vector3(...initialTheme.heartCore) },
      u_depthOnly: { value: false },
    };
    this.heartMaterial = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.heartUniforms,
      vertexShader: HEART_VS,
      fragmentShader: HEART_FS,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    this.heartPoints = new THREE.Points(this.heartGeometry, this.heartMaterial);
    this.heartPoints.frustumCulled = false;
    this._heartHitPoint = new THREE.Vector3();
    // 照片场景先写入爱心轮廓的深度，沿用主场景合成好的星光颜色。
    this.heartDepthPoints = new THREE.Points(this.heartGeometry, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: { ...this.heartUniforms, u_depthOnly: { value: true } },
      vertexShader: HEART_VS,
      fragmentShader: HEART_FS,
      colorWrite: false,
      depthWrite: true,
    }));
    this.heartDepthPoints.frustumCulled = false;

    // 点缀夜空与前景的大花瓣
    const bigRng = new RNG(992026);
    const bigCount = 19;
    const bigPos = new Float32Array(bigCount * 3);
    const bigSize = new Float32Array(bigCount);
    const bigPhase = new Float32Array(bigCount);
    const bigSpeed = new Float32Array(bigCount);
    const bigSpin = new Float32Array(bigCount);
    for (let i = 0; i < bigCount; i++) {
      bigPos[i * 3] = bigRng.between(-13.5, 13.5);
      bigPos[i * 3 + 1] = bigRng.between(-2.0, 21.5);
      bigPos[i * 3 + 2] = bigRng.between(-7.0, 10.5);
      bigSize[i] = bigRng.between(0.76, 1.40);
      bigPhase[i] = bigRng.between(0, TAU);
      bigSpeed[i] = bigRng.between(0.52, 0.98);
      bigSpin[i] = (bigRng.rand() < 0.5 ? -1 : 1) * bigRng.between(0.16, 0.40);
    }
    this.bigPetalsGeometry = new THREE.BufferGeometry();
    this.bigPetalsGeometry.setAttribute('position', new THREE.BufferAttribute(bigPos, 3));
    this.bigPetalsGeometry.setAttribute('aSize', new THREE.BufferAttribute(bigSize, 1));
    this.bigPetalsGeometry.setAttribute('aPhase', new THREE.BufferAttribute(bigPhase, 1));
    this.bigPetalsGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(bigSpeed, 1));
    this.bigPetalsGeometry.setAttribute('aSpin', new THREE.BufferAttribute(bigSpin, 1));

    const p2 = initialTheme.palette[2];
    const tintMax = Math.max(1, p2[0], p2[1], p2[2]);
    this.bigPetalsUniforms = {
      u_scatter: this.uniforms.u_scatter,
      u_petalBurst: this.uniforms.u_petalBurst,
      u_time: { value: 0 },
      u_pixelScale: { value: 500 },
      u_intro: { value: 0 },
      u_tint: { value: new THREE.Vector3(p2[0] / tintMax, p2[1] / tintMax, p2[2] / tintMax) },
    };
    this.bigPetalsMaterial = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.bigPetalsUniforms,
      vertexShader: BIG_PETAL_VS,
      fragmentShader: BIG_PETAL_FS,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    });
    this.bigPetalsPoints = new THREE.Points(this.bigPetalsGeometry, this.bigPetalsMaterial);
    this.bigPetalsPoints.frustumCulled = false;

    this.group.add(this.points);
    this.group.add(this.heartPoints);
    this.group.add(this.bigPetalsPoints);
  }

  rebuild(qualityScale, sizeBoost = 1.14) {
    const rng = new RNG(2026);
    const extra = new RNG(8202026);
    const positions = [];
    const scatterPositions = [];
    const colorSpecs = [];
    const sizes = [];
    const phases = [];
    const kinds = [];
    const speeds = [];

    const n = (base) => Math.max(1, Math.round(base * qualityScale));

    const makeScatter = (tx, ty, tz, kind, rGen) => {
      if (kind === 4 || kind === 5 || kind === 12) {
        return [tx, ty, tz];
      }
      const angle = Math.atan2(tz, tx) + rGen.normal(0, 0.65) + ty * 0.22;
      const baseR =
        kind === 0 || kind === 13 || kind === 14
          ? rGen.between(6.5, 19.5)
          : rGen.between(3.2, 13.8);
      const phi = rGen.between(-0.68, 0.78);
      const sy = 4.6 + Math.sin(phi) * baseR * 0.68 + rGen.normal(0, 0.45);
      const horiz = Math.cos(phi) * baseR;
      return [horiz * Math.cos(angle), sy, horiz * Math.sin(angle)];
    };

    const add = (x, y, z, role, gain, blend, size, kind, speed = 0, rGen = rng) => {
      positions.push(x, y, z);
      const [sx, sy, sz] = makeScatter(x, y, z, kind, rGen);
      scatterPositions.push(sx, sy, sz);
      colorSpecs.push(role, gain, blend);
      sizes.push(size);
      phases.push(rGen.between(0, TAU));
      kinds.push(kind);
      speeds.push(speed);
    };

    // 1. 银河底座 12 道波纹同心环
    const rings = [2, 2.7, 3.5, 4.4, 5.4, 6.5, 7.7, 9, 10.4, 11.9, 13.5, 15.3];
    const ringWeight = rings.map((r) => Math.pow(r, 0.8));
    const ringSum = ringWeight.reduce((a, b) => a + b, 0);
    const pickRing = () => {
      let r = rng.rand() * ringSum;
      for (let i = 0; i < rings.length; i++) {
        r -= ringWeight[i];
        if (r <= 0) return i;
      }
      return rings.length - 1;
    };

    for (let i = 0; i < n(65000); i++) {
      const base = rings[pickRing()];
      const a = rng.between(0, TAU);
      let r =
        base +
        0.075 * Math.sin(3 * a + base * 0.8) +
        0.04 * Math.sin(7 * a - base) +
        rng.normal(0, 0.10 + base * 0.016);
      const edge = smooth((r - 10.5) / 6.5);
      r += 0.10 * Math.pow(Math.max(0, r - 10), 2);
      const role = rng.pick([0, 1, 2], [0.46, 0.34, 0.20]);
      const gain = rng.between(0.45, 0.95) * (1 - edge);
      add(r * Math.cos(a), rng.normal(0.02, 0.04), r * Math.sin(a), role, gain, 0.25, rng.between(0.045, 0.095), 0);
    }

    // 2. 底座星云盘面与四条螺旋臂
    for (let i = 0; i < n(48000); i++) {
      let r = Math.sqrt(rng.between(4, 16.6 * 16.6));
      const a = rng.between(0, TAU);
      const edge = smooth((r - 10.5) / 6.5);
      r += 0.10 * Math.pow(Math.max(0, r - 10), 2);
      const role = rng.pick([0, 1, 3], [0.44, 0.32, 0.24]);
      const gain = rng.between(0.25, 0.72) * (1 - edge);
      add(r * Math.cos(a), rng.normal(0.01, 0.05), r * Math.sin(a), role, gain, 0.18, rng.between(0.044, 0.096), 0);
    }

    for (let i = 0; i < n(24000); i++) {
      const arm = rng.int(4);
      let r = rng.between(2.5, 16);
      const a = (arm * Math.PI) / 2 + r * 0.33 + rng.normal(0, 0.10);
      const f = rng.between(0.28, 0.80) * (1 - smooth((r - 10.5) / 6.5));
      r += 0.10 * Math.pow(Math.max(0, r - 10), 2);
      const role = arm === 1 ? 1 : 0;
      add(r * Math.cos(a), rng.normal(0.04, 0.035), r * Math.sin(a), role, f, 0.2, rng.between(0.05, 0.102), 0);
    }

    // 3. 底座星芒闪烁 + 中心光核
    for (let i = 0; i < n(4200); i++) {
      let r = Math.sqrt(rng.between(2.5 * 2.5, 16 * 16));
      const a = rng.between(0, TAU);
      const fade = 1 - smooth((r - 10.5) / 6.5);
      r += 0.10 * Math.pow(Math.max(0, r - 10), 2);
      const role = rng.pick([4, 0, 1], [0.45, 0.29, 0.26]);
      add(r * Math.cos(a), rng.between(0.03, 0.12), r * Math.sin(a), role, 1.15 * fade, 0.2, rng.between(0.094, 0.21), 7);
    }

    for (let i = 0; i < n(800); i++) {
      const r = Math.abs(rng.normal(0.20, 0.11));
      const a = rng.between(0, TAU);
      add(r * Math.cos(a), rng.normal(0.4, 0.18), r * Math.sin(a), 0, rng.between(0.9, 1.25), 0.1, rng.between(0.055, 0.11), 7);
    }
    add(0, 0.35, 0, 0, 0.55, 0.0, 1.45, 6);
    add(0, 0.39, 0, 0, 1.05, 0.2, 0.52, 6);

    // 4. 双喜字主体流光粒子 (kind 1)
    for (let i = 0; i < n(45000); i++) {
      const [gx, gy] = sampleXiPoint(rng, false);
      const role = rng.pick([1, 0, 2], [0.58, 0.26, 0.16]);
      const gain = rng.between(0.45, 0.95);
      add(
        gx + rng.normal(0, 0.026),
        gy + rng.normal(0, 0.026),
        rng.normal(0, 0.22),
        role, gain, 0.25, rng.between(0.045, 0.095), 1
      );
    }

    // 5. 喜字描边亮丝 (kind 2)
    for (let i = 0; i < n(18000); i++) {
      const [gx, gy] = sampleXiPoint(rng, true);
      const role = rng.pick([0, 2, 4], [0.52, 0.30, 0.18]);
      add(
        gx, gy, rng.normal(0, 0.26),
        role, rng.between(0.85, 1.15), 0.3, rng.between(0.048, 0.092), 2
      );
    }

    // 6. 喜字景深光雾 (kind 3)
    for (let i = 0; i < n(30000); i++) {
      const [gx, gy] = sampleXiPoint(rng, false);
      const role = rng.pick([1, 3, 0], [0.48, 0.36, 0.16]);
      add(
        gx + rng.normal(0, 0.07),
        gy + rng.normal(0, 0.07),
        rng.normal(0, 0.55),
        role, rng.between(0.28, 0.74), 0.15, rng.between(0.04, 0.096), 3
      );
    }

    // 7. 喜字外缘流光晕边 (kind 8)
    for (let i = 0; i < n(8000); i++) {
      const [gx, gy] = sampleXiPoint(rng, true);
      const ang = rng.between(0, TAU);
      const dist = 0.06 + Math.pow(rng.rand(), 1.6) * 0.85;
      const role = rng.pick([0, 2, 1, 4], [0.40, 0.26, 0.20, 0.14]);
      add(
        gx + Math.cos(ang) * dist,
        gy + Math.sin(ang) * dist * 0.8,
        rng.normal(0, 0.50),
        role, rng.between(0.4, 0.9), 0.18, rng.between(0.042, 0.1), 8
      );
    }

    // 8. 喜字金粉珠光挂饰 (kind 11)
    for (let i = 0; i < n(650); i++) {
      const [gx, gy] = sampleXiPoint(rng, rng.rand() < 0.45);
      const role = rng.pick([2, 4, 0, 1], [0.30, 0.34, 0.28, 0.08]);
      const sz = rng.rand() < 0.055 ? rng.between(0.34, 0.44) : rng.between(0.16, 0.31);
      add(gx, gy, rng.normal(0, 0.42), role, 1.15, 0.2, sz, 11, rng.between(0.15, 0.8));
    }

    // 9. 喜字十字星芒与底座星芒 (kind 10)
    for (let i = 0; i < n(170); i++) {
      const [gx, gy] = sampleXiPoint(rng, false);
      const role = rng.pick([2, 4, 0]);
      add(gx, gy, rng.normal(0, 0.45), role, 1.35, 0.25, rng.between(0.33, 0.59), 10, rng.between(0.2, 1.3));
    }

    for (let i = 0; i < n(140); i++) {
      const r = rng.between(3.5, 15);
      const a = rng.between(0, TAU);
      const role = rng.pick([4, 0, 1], [0.45, 0.30, 0.25]);
      add(r * Math.cos(a), rng.between(0.05, 0.18), r * Math.sin(a), role, 1.2, 0.2, rng.between(0.24, 0.48), 10, rng.between(0.2, 1.2));
    }

    // 10. 遥远背景星辰 (kind 4)
    for (let i = 0; i < n(14000); i++) {
      const role = rng.pick([0, 2, 1], [0.43, 0.32, 0.25]);
      add(
        rng.between(-45, 45),
        rng.between(-7, 33),
        rng.between(-45, 45),
        role,
        rng.between(0.45, 1.15),
        0.15,
        rng.between(0.09, 0.216),
        4
      );
    }

    // 11. 飘落花瓣 (kind 5) 与前景柔焦光斑 (kind 12)
    for (let i = 0; i < n(3200); i++) {
      const role = rng.pick([0, 2, 1], [0.42, 0.32, 0.26]);
      add(
        rng.between(-18, 18),
        rng.between(-4, 27),
        rng.between(-18, 18),
        role,
        rng.between(0.68, 1.25),
        0.2,
        rng.between(0.1125, 0.275),
        5,
        rng.between(0.45, 1.15)
      );
    }

    for (let i = 0; i < n(65); i++) {
      const role = rng.pick([0, 2, 1], [0.42, 0.32, 0.26]);
      add(
        rng.between(-16, 16),
        rng.between(-3, 20),
        rng.between(-10, 12),
        role,
        0.26,
        0.15,
        rng.between(0.5, 1.12),
        12,
        rng.between(0.35, 0.85)
      );
    }

    // 12. 底座外圈补充星尘 (kind 13 / 14)
    for (let i = 0; i < n(10000); i++) {
      let r = Math.sqrt(extra.between(3.8 * 3.8, 16.5 * 16.5));
      const a = extra.between(0, TAU);
      const gain = extra.between(0.65, 1.15) * (1 - smooth((r - 10.5) / 6.5));
      r += 0.10 * Math.pow(Math.max(0, r - 10), 2);
      const role = extra.pick([4, 2, 1], [0.44, 0.30, 0.26]);
      add(r * Math.cos(a), extra.between(0.025, 0.10), r * Math.sin(a), role, gain, 0.2, extra.between(0.105, 0.22), 13, 0, extra);
    }

    for (let i = 0; i < n(4800); i++) {
      const r = Math.sqrt(extra.between(7 * 7, 22 * 22));
      const a = extra.between(0, TAU);
      const y = -Math.log(Math.max(1e-7, extra.rand())) + 0.08;
      const fade = (1 - smooth((r - 10) / 13)) * Math.exp(-y * 0.13);
      const role = extra.pick([0, 2, 1], [0.45, 0.30, 0.25]);
      add(r * Math.cos(a), y, r * Math.sin(a), role, fade * extra.between(0.38, 0.82), 0.15, extra.between(0.085, 0.205), 14, extra.between(0.2, 0.65), extra);
    }

    this.particleCount = positions.length / 3 + 1;
    this.uniforms.u_densityNormalizer.value = clamp(Math.pow(0.75 / qualityScale, 0.55), 0.75, 2.15);
    this.uniforms.u_sizeBoost.value = sizeBoost;

    this.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.geometry.setAttribute('aScatterPos', new THREE.Float32BufferAttribute(scatterPositions, 3));
    this.geometry.setAttribute('aColorSpec', new THREE.Float32BufferAttribute(colorSpecs, 3));
    this.geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
    this.geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
    this.geometry.setAttribute('aKind', new THREE.Float32BufferAttribute(kinds, 1));
    this.geometry.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speeds, 1));
    this.geometry.computeBoundingSphere();

    return this.particleCount;
  }

  triggerPulse(worldPos) {
    this.uniforms.u_pulseOrigin.value.copy(worldPos);
    this.uniforms.u_pulseAge.value = 0;
    this.uniforms.u_pulseStrength.value = 1.0;
  }

  // 点击囍字彩蛋：花瓣雨（约 2 秒内自然衰减回常态）
  triggerPetalRain(strength = 1.0) {
    this.uniforms.u_petalBurst.value = Math.max(this.uniforms.u_petalBurst.value, strength);
  }

  // 双人模式：左右「喜」分别点亮，u_dualSplit 控制两侧分开/合体，heartDual 控制顶部爱心明暗
  setDualState({ active = false, split = 0, left = 1, right = 1, heart = 1 } = {}) {
    this.uniforms.u_dualActive.value = active ? 1 : 0;
    this.uniforms.u_dualSplit.value = split;
    this.uniforms.u_dualLeft.value = left;
    this.uniforms.u_dualRight.value = right;
    this.heartUniforms.u_heartDual.value = heart;
  }

  prepareCountdown() {
    this.uniforms.u_digits.value ??= createDigitTexture();
  }

  setGlyphVisible(visible) {
    this.uniforms.u_glyphVisible.value = visible;
    this.heartPoints.visible = visible;
    this.heartDepthPoints.visible = visible;
  }

  update(dt, elapsed, pixelScale, scatterFactor, introProgress = 1, countdown = -1, countdownRestore = 0) {
    this.uniforms.u_time.value = elapsed;
    this.uniforms.u_pixelScale.value = pixelScale;
    this.uniforms.u_scatter.value = scatterFactor;
    this.uniforms.u_intro.value = introProgress;
    this.uniforms.u_countdown.value = countdown;
    this.uniforms.u_countdownRestore.value = countdownRestore;

    this.heartUniforms.u_time.value = elapsed;
    this.heartUniforms.u_pixelScale.value = pixelScale;
    this.heartUniforms.u_scatter.value = scatterFactor;
    this.heartUniforms.u_intro.value = introProgress;
    this.heartUniforms.u_countdownVisibility.value = 1 - smooth(countdown / 0.58) *
      (1 - smooth(scatterFactor)) * (1 - countdownRestore);

    this.bigPetalsUniforms.u_time.value = elapsed;
    this.bigPetalsUniforms.u_pixelScale.value = pixelScale;
    this.bigPetalsUniforms.u_intro.value = introProgress;

    if (this.uniforms.u_pulseStrength.value > 0.001) {
      this.uniforms.u_pulseAge.value += dt;
      if (this.uniforms.u_pulseAge.value > 3.2) {
        this.uniforms.u_pulseStrength.value = 0;
      }
    }

    if (this.uniforms.u_petalBurst.value > 0.001) {
      this.uniforms.u_petalBurst.value *= Math.exp(-dt * 0.85);
      if (this.uniforms.u_petalBurst.value < 0.004) this.uniforms.u_petalBurst.value = 0;
    }
  }

  setLerpedTheme(paletteVectors, heartCore, skyGlow) {
    for (let i = 0; i < 5; i++) {
      this.uniforms.u_palette.value[i].copy(paletteVectors[i]);
    }
    if (skyGlow) {
      this.uniforms.u_skyAtmo.value.copy(skyGlow);
    }
    this.uniforms.u_heartCore.value.copy(heartCore);
    this.heartUniforms.u_heartTint.value.copy(paletteVectors[1]);
    this.heartUniforms.u_heartCore.value.copy(heartCore);

    const p2 = paletteVectors[2];
    const tintMax = Math.max(1, p2.x, p2.y, p2.z);
    this.bigPetalsUniforms.u_tint.value.set(p2.x / tintMax, p2.y / tintMax, p2.z / tintMax);
  }

  heartDepthAtNDC(camera, ndcX, ndcY, width, height, hardwarePointLimit) {
    const u = this.heartUniforms;
    const reveal = smooth((u.u_intro.value - 0.85) / 0.13) * u.u_countdownVisibility.value
      * (0.16 + 0.84 * u.u_heartDual.value);
    if (reveal <= 0.001) return Infinity;

    const heart = this._heartHitPoint.fromBufferAttribute(this.heartGeometry.getAttribute('position'), 0);
    heart.y = THREE.MathUtils.lerp(heart.y, HEART_SCATTER_HEIGHT, smooth(u.u_scatter.value));
    camera.updateMatrixWorld();
    this.heartPoints.localToWorld(heart).applyMatrix4(camera.matrixWorldInverse);
    const depth = -heart.z;
    if (depth < camera.near || depth > camera.far) return Infinity;

    heart.applyMatrix4(camera.projectionMatrix);
    const pop = reveal * (1 + 0.34 * Math.sin(Math.PI * reveal));
    const pointSize = clamp(1.62 * HEART_UV_SCALE * u.u_pixelScale.value * pop / Math.max(depth, 0.1),
      2, Math.min(HEART_PIXEL_LIMIT, hardwarePointLimit));
    const units = HEART_UV_SCALE / (pointSize * HEART_OUTLINE_SCALE);
    const x = (ndcX - heart.x) * width * units;
    const y = (ndcY - heart.y) * height * units;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) return Infinity;

    // 与深度着色器共用爱心轮廓，爱心范围内仍可命中后方照片。
    let inside = false;
    for (let i = 0; i < HEART_OUTLINE.length; i++) {
      const [ax, ay] = HEART_OUTLINE[i];
      const [bx, by] = HEART_OUTLINE[(i + 1) % HEART_OUTLINE.length];
      if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
    }
    return inside ? depth : Infinity;
  }

  dispose() {
    this.uniforms.u_digits.value?.dispose();
    this.geometry.dispose();
    this.material.dispose();
    this.heartGeometry.dispose();
    this.heartMaterial.dispose();
    this.heartDepthPoints.material.dispose();
    this.bigPetalsGeometry.dispose();
    this.bigPetalsMaterial.dispose();
  }
}
