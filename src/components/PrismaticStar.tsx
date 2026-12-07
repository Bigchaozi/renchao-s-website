import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;

float armTip(float idx, float t) {
  float a = mod(idx, 8.0);
  float isCard = 1.0 - mod(a, 2.0);
  float base = mix(0.56, 0.72, isCard);
  float waveA = sin(t * 1.75 - a * 0.94);
  float waveB = cos(t * 2.55 + a * 1.72);
  return base * (0.76 + 0.23 * waveA + 0.10 * waveB);
}

float armValley(float idx, float t) {
  float a = mod(idx, 8.0);
  return 0.175 * (0.91 + 0.12 * sin(t * 1.9 + a * 0.85));
}

vec2 polarPt(float angle, float r) {
  return vec2(cos(angle), sin(angle)) * r;
}

// Exact 16-edge signed distance to an upright 8-point faceted star
float sdStar8(vec2 p, float scale, float t) {
  float d2 = 1e6;
  float s = 1.0;

  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float a0 = fi * 0.785398163 - 1.57079632;
    float a1 = a0 + 0.392699081;
    float a2 = a0 + 0.785398163;

    vec2 pTip0 = polarPt(a0, armTip(fi, t) * scale);
    vec2 pVal  = polarPt(a1, armValley(fi, t) * scale);
    vec2 pTip1 = polarPt(a2, armTip(fi + 1.0, t) * scale);

    // Edge 1: tip0 -> valley
    vec2 e1 = pVal - pTip0;
    vec2 w1 = p - pTip0;
    vec2 b1 = w1 - e1 * clamp(dot(w1, e1) / max(dot(e1, e1), 1e-6), 0.0, 1.0);
    d2 = min(d2, dot(b1, b1));
    bvec3 c1 = bvec3(p.y >= pTip0.y, p.y < pVal.y, e1.x * w1.y > e1.y * w1.x);
    if (all(c1) || all(not(c1))) s *= -1.0;

    // Edge 2: valley -> tip1
    vec2 e2 = pTip1 - pVal;
    vec2 w2 = p - pVal;
    vec2 b2 = w2 - e2 * clamp(dot(w2, e2) / max(dot(e2, e2), 1e-6), 0.0, 1.0);
    d2 = min(d2, dot(b2, b2));
    bvec3 c2 = bvec3(p.y >= pVal.y, p.y < pTip1.y, e2.x * w2.y > e2.y * w2.x);
    if (all(c2) || all(not(c2))) s *= -1.0;
  }

  return s * sqrt(d2);
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

void starCreases(vec2 p, float t, out float dSpine, out float dValley) {
  dSpine = 1e6;
  dValley = 1e6;
  for (int i = 0; i < 8; i++) {
    float fi = float(i);
    float aTip = fi * 0.785398163 - 1.57079632;
    float aVal = aTip + 0.392699081;

    float rTip = armTip(fi, t);
    float rVal = armValley(fi, t);

    dSpine = min(dSpine, sdSegment(p, polarPt(aTip, rTip * 0.27), polarPt(aTip, rTip)));
    dValley = min(dValley, sdSegment(p, polarPt(aVal, rVal * 0.27), polarPt(aVal, rVal)));
  }
}

vec3 spectralColor(float wl) {
  // 0.0 cobalt -> cyan -> neon lime-gold -> warm amber -> magenta-violet 1.0
  vec3 c0 = vec3(0.08, 0.36, 1.00);
  vec3 c1 = vec3(0.14, 0.90, 1.00);
  vec3 c2 = vec3(0.92, 1.00, 0.42);
  vec3 c3 = vec3(1.00, 0.56, 0.26);
  vec3 c4 = vec3(0.78, 0.32, 1.00);

  if (wl < 0.25) return mix(c0, c1, wl * 4.0);
  if (wl < 0.50) return mix(c1, c2, (wl - 0.25) * 4.0);
  if (wl < 0.75) return mix(c2, c3, (wl - 0.50) * 4.0);
  return mix(c3, c4, (wl - 0.75) * 4.0);
}

vec3 acesToneMap(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float aspect = uRes.x / max(uRes.y, 1.0);
  p.x *= aspect;

  float t = uTime;
  float rLen = length(p);
  float ang = atan(p.y, p.x);

  float dOuterMain = sdStar8(p, 1.0, t);
  float dCoreMain  = sdStar8(p, 0.285, t + 0.15);

  float dSpine, dValley;
  starCreases(p, t, dSpine, dValley);

  vec3 col = vec3(0.0);

  // Soft outer volumetric atmospheric halo
  float outerAura = exp(-max(dOuterMain, 0.0) * 4.2) * smoothstep(1.15, 0.1, rLen);
  col += vec3(0.09, 0.28, 0.78) * outerAura * 0.72;
  col += vec3(0.18, 0.52, 1.00) * exp(-max(dOuterMain, 0.0) * 9.5) * 0.55;

  // Multi-wavelength optical dispersion across 6 spectral bands
  vec3 dispAccum = vec3(0.0);
  for (int k = 0; k < 6; k++) {
    float wl = float(k) / 5.0;
    float shift = (wl - 0.45);
    vec2 dispOffset = normalize(p + vec2(1e-4)) * shift * 0.022
                    + vec2(-p.y, p.x) * (wl - 0.5) * 0.015;

    float dO = sdStar8(p + dispOffset, 1.0, t);
    float dM = sdStar8(p + dispOffset * 0.75, 0.73, t * 1.02 + 0.35);
    float dC = sdStar8(p + dispOffset * 0.45, 0.285, t + 0.15);

    // Gliding caustic wave moving smoothly from arm to arm
    float caustic = 0.48 + 0.52 * sin(ang * 2.0 - t * 1.85 + wl * 5.2 + rLen * 3.4);

    float rimO = 0.0058 / (abs(dO) + 0.0055);
    float rimM = 0.0044 / (abs(dM) + 0.0058);
    float rimC = 0.0052 / (abs(dC) + 0.0055);

    float insideBody = smoothstep(0.012, -0.018, dO) * smoothstep(-0.008, 0.018, dC);
    vec3 spec = spectralColor(wl);

    dispAccum += spec * (rimO * (0.65 + 0.75 * caustic) + rimM * (0.45 + 0.65 * caustic) + rimC * 0.58) * 0.38;
    dispAccum += spec * insideBody * (0.11 + 0.14 * caustic);
  }
  col += dispAccum;

  // Crisp faceted crystal glass shading & bright specular bevel ridges
  float bodyMask = smoothstep(0.008, -0.014, dOuterMain) * smoothstep(-0.005, 0.014, dCoreMain);
  float facetWave = 0.5 + 0.5 * sin(ang * 8.0 + t * 1.1);
  col += mix(vec3(0.08, 0.22, 0.62), vec3(0.32, 0.56, 0.96), facetWave) * bodyMask * 0.42;

  // Bright incandescent specular spines & valley creases
  float spineGlow = (0.0042 / (dSpine + 0.0045)) * bodyMask;
  float valleyGlow = (0.0032 / (dValley + 0.0055)) * bodyMask;
  col += vec3(0.82, 0.92, 1.00) * spineGlow * 0.55;
  col += vec3(0.35, 0.68, 1.00) * valleyGlow * 0.42;

  // Sharp inner pure-black 8-point diffraction cutout
  float coreCut = smoothstep(-0.004, 0.013, dCoreMain);
  col *= coreCut;

  // Inner rim glint right along the black cutout boundary
  float coreRim = 0.0045 / (abs(dCoreMain) + 0.0055);
  col += vec3(0.65, 0.84, 1.00) * coreRim * 0.38 * smoothstep(-0.015, 0.005, dCoreMain);

  // Soft radial edge fade into #000000
  float edgeVignette = smoothstep(1.06, 0.52, rLen);
  col *= edgeVignette;

  col = acesToneMap(col * 1.15);
  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function PrismaticStar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      const prog = vs && fs ? gl.createProgram() : null;

      if (vs && fs && prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);

        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);

          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );

          const aPos = gl.getAttribLocation(prog, 'aPos');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

          const uTime = gl.getUniformLocation(prog, 'uTime');
          const uRes = gl.getUniformLocation(prog, 'uRes');

          let rafId = 0;
          const start = performance.now();

          const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(1, Math.floor((canvas.clientWidth || 520) * dpr));
            const h = Math.max(1, Math.floor((canvas.clientHeight || 520) * dpr));
            if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w;
              canvas.height = h;
            }
            gl.viewport(0, 0, canvas.width, canvas.height);
          };

          resize();
          window.addEventListener('resize', resize);

          const render = (now: number) => {
            const t = reduced ? 1.2 : (now - start) * 0.001;
            gl.uniform1f(uTime, t);
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            if (!reduced) {
              rafId = requestAnimationFrame(render);
            }
          };

          rafId = requestAnimationFrame(render);

          return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            gl.deleteBuffer(buf);
            gl.deleteProgram(prog);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          };
        }
      }
    }

    // Minimal 2D fallback if WebGL is unavailable
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = (canvas.width = canvas.clientWidth || 520);
    const h = (canvas.height = canvas.clientHeight || 520);
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45);
    g.addColorStop(0, 'rgba(22, 119, 255, 0.7)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, []);

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[560px] bg-black select-none"
      style={{
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        WebkitMaskComposite: 'source-in',
        maskImage:
          'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        maskComposite: 'intersect',
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
    </div>
  );
}
