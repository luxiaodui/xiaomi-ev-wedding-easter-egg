import * as THREE from 'three';

const HALO_CENTER_Y = 5.15;
const HALO_RADII = [5.35, 5.85];
const TAILLIGHT_HALF_SPAN = 6.35;
const TAILLIGHT_Y = 4.72;
const TAILLIGHT_Z = -0.85;

// 金色光环复用为「轮毂双环 + 贯穿式尾灯」：aTrack 0 = 轮毂光环，1 = 贯穿式尾灯灯带
const RIBBON_VS = /* glsl */ `
uniform float u_time;

attribute float aEdge;
attribute float aProgress;
attribute float aTrack;

out float v_edge;
out float v_progress;
out float v_facing;
out float v_track;

void main() {
  vec3 p = position;
  // 仅轮毂光环随时间自转；贯穿式尾灯固定在车尾位置
  if (aTrack < 0.5) {
    float a = u_time * 0.065;
    float c = cos(a);
    float s = sin(a);
    p.xz = mat2(c, -s, s, c) * p.xz;
  }

  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mvPos;
  gl_Position = clip;

  if (aTrack < 0.5) {
    vec4 axisClip = projectionMatrix * vec4(modelViewMatrix[3].xyz + modelViewMatrix[1].xyz * p.y, 1.0);
    v_facing = clamp((axisClip.w - clip.w) / max(length(p.xz), 0.05), -1.0, 1.0);
  } else {
    v_facing = 1.0;
  }
  v_edge = aEdge;
  v_progress = aProgress;
  v_track = aTrack;
}
`;

const RIBBON_FS = /* glsl */ `
uniform float u_time;
uniform float u_scatter;
uniform float u_intro;
uniform vec3 u_ribbonColor;

in float v_edge;
in float v_progress;
in float v_facing;
in float v_track;

out vec4 fragColor;

void main() {
  float fadeScatter = 1.0 - smoothstep(0.0, 0.48, u_scatter);
  if (fadeScatter <= 0.001) discard;

  float center = pow(max(0.0, 1.0 - abs(v_edge)), 0.80);
  float depth = 0.48 + 0.52 * smoothstep(-0.65, 0.65, v_facing);

  if (v_track > 0.5) {
    // —— 贯穿式尾灯：开场 0~0.26 由中心向两端点亮 ——
    float tailFront = smoothstep(0.02, 0.26, u_intro);
    float reveal = 1.0 - smoothstep(tailFront - 0.04, tailFront + 0.01, v_progress);
    if (reveal <= 0.001) discard;

    float endCap = smoothstep(0.86, 0.995, v_progress);
    float pulse = 0.88 + 0.12 * sin(u_time * 2.2 - v_progress * 12.0);
    float leadGlow = exp(-pow((v_progress - tailFront) * 22.0, 2.0)) * (1.0 - smoothstep(0.22, 0.36, u_intro));

    vec3 tailCol = u_ribbonColor * (1.25 + endCap * 0.85);
    float intensity = (0.16 + endCap * 0.12) * center * pulse * fadeScatter * reveal;
    vec3 col = tailCol * depth * intensity
             + (tailCol * 0.55 + vec3(0.30, 0.24, 0.16)) * leadGlow * center * 0.55;

    fragColor = vec4(col, intensity + leadGlow * center * 0.22);
    return;
  }

  // —— 轮毂光环双环 ——
  float haloFront = smoothstep(0.18, 0.82, u_intro);
  float reveal = 1.0 - smoothstep(haloFront - 0.06, haloFront + 0.01, v_progress);
  if (reveal <= 0.001) discard;

  // 轮毂辐条式明暗节奏
  float spokes = 0.80 + 0.34 * pow(0.5 + 0.5 * cos(v_progress * 6.2831853 * 16.0), 6.0);
  float shimmer = 0.84 + 0.16 * sin(v_progress * 200.0 - u_time * 1.6);
  float leadGlow = exp(-pow((v_progress - haloFront) * 18.0, 2.0)) * (1.0 - smoothstep(0.76, 0.9, u_intro));

  // 两道流光沿轮毂光环循环追逐
  float c1 = fract(u_time * 0.155);
  float c2 = fract(u_time * 0.155 + 0.5);
  float d1 = v_progress - c1;
  if (d1 > 0.5) d1 -= 1.0; else if (d1 < -0.5) d1 += 1.0;
  float comet1 = exp(-pow(d1 * (d1 > 0.0 ? 34.0 : 11.5), 2.0));

  float d2 = v_progress - c2;
  if (d2 > 0.5) d2 -= 1.0; else if (d2 < -0.5) d2 += 1.0;
  float comet2 = exp(-pow(d2 * (d2 > 0.0 ? 34.0 : 11.5), 2.0)) * 0.72;

  float comet = (comet1 + comet2) * smoothstep(0.85, 1.0, u_intro) * fadeScatter;

  float intensity = 0.075 * center * shimmer * spokes * fadeScatter * reveal;
  vec3 col = u_ribbonColor * depth * intensity
           + u_ribbonColor * leadGlow * center * 0.18
           + (u_ribbonColor * 0.16 + vec3(0.08, 0.07, 0.05)) * comet * center * depth;

  fragColor = vec4(col, intensity + leadGlow * 0.08 + comet * center * 0.06);
}
`;

export class RibbonMesh {
  constructor(initialTheme) {
    this.geometry = this._buildGeometry();
    this.uniforms = {
      u_time: { value: 0 },
      u_scatter: { value: 0 },
      u_intro: { value: 0 },
      u_ribbonColor: { value: new THREE.Vector3(...initialTheme.ribbonColor) },
    };

    this.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms,
      vertexShader: RIBBON_VS,
      fragmentShader: RIBBON_FS,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
  }

  _buildGeometry() {
    const samples = 900;
    const positions = [];
    const edges = [];
    const progresses = [];
    const tracks = [];
    const indices = [];

    // 轮毂双环
    for (let track = 0; track < HALO_RADII.length; track++) {
      const offset = positions.length / 3;
      const radius = HALO_RADII[track];
      const halfWidth = track === 0 ? 0.16 : 0.10;
      const phase = track * Math.PI;
      for (let i = 0; i < samples; i++) {
        const t = i / (samples - 1);
        const angle = t * Math.PI * 2;
        const wave = Math.sin(angle * 2 + phase);

        for (const side of [-1, 1]) {
          const r = radius + side * halfWidth * (0.8 + 0.3 * wave);
          const y = HALO_CENTER_Y + 0.55 * wave + side * halfWidth * 0.4;
          positions.push(r * Math.cos(angle), y, r * Math.sin(angle));
          edges.push(side);
          progresses.push(t);
          tracks.push(0);
        }
      }
      for (let i = 0; i < samples - 1; i++) {
        const b = offset + i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    // 贯穿式尾灯：横向灯带，进度从中心向两端延伸
    {
      const offset = positions.length / 3;
      const lightSamples = 420;
      for (let i = 0; i < lightSamples; i++) {
        const t = i / (lightSamples - 1);
        const nx = t * 2 - 1; // -1 → 1
        const x = nx * TAILLIGHT_HALF_SPAN;
        const arc = 0.20 * (1.0 - nx * nx);
        const y = TAILLIGHT_Y + arc;
        const halfWidth = 0.085 + 0.02 * Math.abs(nx);
        for (const side of [-1, 1]) {
          positions.push(x, y + side * halfWidth, TAILLIGHT_Z - side * halfWidth * 0.25);
          edges.push(side);
          progresses.push(Math.abs(nx));
          tracks.push(1);
        }
      }
      for (let i = 0; i < lightSamples - 1; i++) {
        const b = offset + i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('aEdge', new THREE.Float32BufferAttribute(edges, 1));
    geom.setAttribute('aProgress', new THREE.Float32BufferAttribute(progresses, 1));
    geom.setAttribute('aTrack', new THREE.Float32BufferAttribute(tracks, 1));
    geom.setIndex(indices);
    return geom;
  }

  update(elapsed, scatterFactor, ribbonColor, introProgress = 1) {
    this.uniforms.u_time.value = elapsed;
    this.uniforms.u_scatter.value = scatterFactor;
    this.uniforms.u_intro.value = introProgress;
    this.uniforms.u_ribbonColor.value.copy(ribbonColor);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
