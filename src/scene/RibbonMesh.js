import * as THREE from 'three';

const HALO_CENTER_Y = 5.15;
const HALO_RADII = [5.35, 5.85];

const RIBBON_VS = /* glsl */ `
uniform float u_time;

attribute float aEdge;
attribute float aProgress;

out float v_edge;
out float v_progress;
out float v_facing;

void main() {
  vec3 p = position;
  float a = u_time * 0.065;
  float c = cos(a);
  float s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;

  vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mvPos;
  gl_Position = clip;

  vec4 axisClip = projectionMatrix * vec4(modelViewMatrix[3].xyz + modelViewMatrix[1].xyz * p.y, 1.0);
  v_facing = clamp((axisClip.w - clip.w) / max(length(p.xz), 0.05), -1.0, 1.0);
  v_edge = aEdge;
  v_progress = aProgress;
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

out vec4 fragColor;

void main() {
  float fadeScatter = 1.0 - smoothstep(0.0, 0.48, u_scatter);
  if (fadeScatter <= 0.001) discard;

  float haloFront = smoothstep(0.14, 0.78, u_intro);
  float reveal = 1.0 - smoothstep(haloFront - 0.06, haloFront + 0.01, v_progress);
  if (reveal <= 0.001) discard;

  float center = pow(max(0.0, 1.0 - abs(v_edge)), 0.80);
  float shimmer = 0.84 + 0.16 * sin(v_progress * 200.0 - u_time * 1.6);
  float depth = 0.48 + 0.52 * smoothstep(-0.65, 0.65, v_facing);

  float leadGlow = exp(-pow((v_progress - haloFront) * 18.0, 2.0)) * (1.0 - smoothstep(0.74, 0.86, u_intro));

  // 两道流光沿金色光环循环追逐
  float c1 = fract(u_time * 0.155);
  float c2 = fract(u_time * 0.155 + 0.5);
  float d1 = v_progress - c1;
  if (d1 > 0.5) d1 -= 1.0; else if (d1 < -0.5) d1 += 1.0;
  float comet1 = exp(-pow(d1 * (d1 > 0.0 ? 34.0 : 11.5), 2.0));

  float d2 = v_progress - c2;
  if (d2 > 0.5) d2 -= 1.0; else if (d2 < -0.5) d2 += 1.0;
  float comet2 = exp(-pow(d2 * (d2 > 0.0 ? 34.0 : 11.5), 2.0)) * 0.72;

  float comet = (comet1 + comet2) * smoothstep(0.85, 1.0, u_intro) * fadeScatter;

  float intensity = 0.075 * center * shimmer * fadeScatter * reveal;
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
    const indices = [];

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
        }
      }
      for (let i = 0; i < samples - 1; i++) {
        const b = offset + i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('aEdge', new THREE.Float32BufferAttribute(edges, 1));
    geom.setAttribute('aProgress', new THREE.Float32BufferAttribute(progresses, 1));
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
