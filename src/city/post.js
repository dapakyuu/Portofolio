import * as THREE from "./three.js";

/** Pengolahan akhir: bayangan sela (AO), fokus lensa makro, pendar lampu, dan warna. */
const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const DEPTH = `
  uniform sampler2D uDepth; uniform mat4 uInv;
  vec3 at(vec2 uv) { vec4 c = uInv * vec4(vec3(uv, texture2D(uDepth, uv).x) * 2.0 - 1.0, 1.0); return c.xyz / c.w; }`;

export function createPost(renderer, { samples = 4, levels = 5 } = {}) {
  const make = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const depth = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const main = make({ depthBuffer: true, samples, depthTexture: depth }), lit = make();
  const shade = [make({ type: THREE.UnsignedByteType }), make({ type: THREE.UnsignedByteType })];
  const down = Array.from({ length: levels }, () => make()), up = Array.from({ length: levels - 1 }, () => make());
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), scene = new THREE.Scene();
  quad.frustumCulled = false; scene.add(quad);
  const u = (value) => ({ value }), inv = u(new THREE.Matrix4()), dep = u(depth);
  const pass = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

  const occlude = pass(`varying vec2 vUv; uniform vec2 uPx; uniform float uFocal; ${DEPTH}
    void main() {
      vec3 p = at(vUv);
      vec3 r = at(vUv + vec2(uPx.x, 0.)) - p, l = p - at(vUv - vec2(uPx.x, 0.)), t = at(vUv + vec2(0., uPx.y)) - p, b = p - at(vUv - vec2(0., uPx.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
      float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831, sum = 0.0;
      for (int i = 0; i < 14; i++) {
        float k = (float(i) + 0.5) / 14.0, a = spin + float(i) * 2.39996, R = 1.7 * k;
        vec3 v = at(vUv + vec2(cos(a) * uPx.x / uPx.y, sin(a)) * R * uFocal / -p.z) - p;
        float d = length(v) + 1e-4;
        sum += max(0.0, dot(n, v) / d - 0.12) * smoothstep(2.4, 0.2, d);
      }
      gl_FragColor = vec4(clamp(1.0 - sum / 14.0 * 2.3, 0.0, 1.0), 0., 0., 1.);
    }`, { uPx: u(new THREE.Vector2()), uFocal: u(1), uDepth: dep, uInv: inv });
  const smooth = pass(`varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uDir; ${DEPTH}
    void main() {
      float z = at(vUv).z, s = 0.0, w = 0.0;
      for (int i = -3; i <= 3; i++) { vec2 q = vUv + uDir * float(i); float k = exp(-float(i * i) * 0.12) * exp(-abs(at(q).z - z) * 2.2); s += texture2D(uTex, q).r * k; w += k; }
      gl_FragColor = vec4(s / w, 0., 0., 1.);
    }`, { uTex: u(null), uDir: u(new THREE.Vector2()), uDepth: dep, uInv: inv });
  const blend = pass(`varying vec2 vUv; uniform sampler2D uTex, uShade; uniform float uAmount; uniform vec3 uTint;
    void main() { float a = mix(1.0, texture2D(uShade, vUv).r, uAmount); gl_FragColor = vec4(texture2D(uTex, vUv).rgb * mix(uTint, vec3(1.0), a), 1.0); }`,
    { uTex: u(main.texture), uShade: u(shade[0].texture), uAmount: u(1), uTint: u(new THREE.Color(0.16, 0.13, 0.2)) });
  const shrink = pass(`uniform sampler2D uTex; uniform vec2 uPx; varying vec2 vUv;
    vec3 s(float x, float y) { return min(texture2D(uTex, vUv + uPx * vec2(x, y)).rgb, vec3(24.0)); }
    void main() { gl_FragColor = vec4(s(0., 0.) * 0.125 + (s(-2., -2.) + s(2., -2.) + s(-2., 2.) + s(2., 2.)) * 0.03125 + (s(0., -2.) + s(-2., 0.) + s(2., 0.) + s(0., 2.)) * 0.0625 + (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) * 0.125, 1.0); }`, { uTex: u(null), uPx: u(new THREE.Vector2()) });
  const grow = pass(`uniform sampler2D uTex, uAdd; uniform vec2 uPx; varying vec2 vUv;
    vec3 s(float x, float y) { return texture2D(uTex, vUv + uPx * vec2(x, y)).rgb; }
    void main() { vec3 c = s(0., 0.) * 0.25 + (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * 0.125 + (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) * 0.0625; gl_FragColor = vec4(mix(texture2D(uAdd, vUv).rgb, c, 0.62), 1.0); }`, { uTex: u(null), uAdd: u(null), uPx: u(new THREE.Vector2()) });
  const last = pass(`varying vec2 vUv; uniform sampler2D uTex, uGlow, uSoft; uniform vec2 uPx, uHeart; uniform float uBloom, uLens, uFocus, uRange, uNight; ${DEPTH}
    float blur(vec2 uv) { float d = -at(uv).z - uFocus; return clamp((abs(d) - uRange) / (uRange * (d > 0.0 ? 2.6 : 1.5)), 0.0, 1.0); }
    void main() {
      vec3 c = texture2D(uTex, vUv).rgb;
      if (uLens > 0.0) {
        float b = blur(vUv) * uLens;
        vec3 s = c * 0.6; float w = 0.6;
        for (int i = 0; i < 18; i++) {
          float a = float(i) * 2.39996, k = sqrt((float(i) + 0.5) / 18.0); vec2 q = vUv + vec2(cos(a), sin(a)) * k * uPx * 9.0 * max(b, 0.04);
          float g = blur(q) * uLens, o = smoothstep(0.0, 0.25, g) + 0.02; s += texture2D(uSoft, q).rgb * o; w += o;
        }
        c = mix(c, s / w, smoothstep(0.02, 0.3, b));
      }
      c = mix(c, texture2D(uGlow, vUv).rgb, uBloom);
      vec2 q = (vUv - uHeart) * vec2(1.0, 0.85);
      c *= mix(1.045, 0.86, smoothstep(0.1, 0.95, length(q))) * mix(1.0, 0.92, uNight);
      float l = dot(c, vec3(0.25, 0.6, 0.15));
      c = max(mix(vec3(l), c, 1.1), 0.0);
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    }`, { uTex: u(lit.texture), uGlow: u(up[0].texture), uSoft: u(down[0].texture), uPx: u(new THREE.Vector2()), uHeart: u(new THREE.Vector2(0.6, 0.5)), uBloom: u(0.05), uLens: u(1), uFocus: u(40), uRange: u(9), uNight: u(0), uDepth: dep, uInv: inv }, { toneMapped: true });

  const draw = (material, target) => { quad.material = material; renderer.setRenderTarget(target); renderer.render(scene, cam); };
  const api = {
    ao: true, lens: true,
    /** Menyusun semua shader sekaligus di latar belakang, jauh lebih cepat daripada satu per satu saat pertama dipakai. */
    prepare(world, camera) {
      const jobs = []; renderer.setRenderTarget(main); jobs.push(renderer.compileAsync(world, camera));
      for (const [m, t] of [[occlude, shade[0]], [smooth, shade[1]], [blend, lit], [shrink, down[0]], [grow, up[0]], [last, null]]) { quad.material = m; renderer.setRenderTarget(t); jobs.push(renderer.compileAsync(scene, cam)); }
      renderer.setRenderTarget(null); return Promise.all(jobs);
    },
    size(w, h) {
      main.setSize(w, h); lit.setSize(w, h);
      const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1);
      shade.forEach((t) => t.setSize(a, b)); occlude.uniforms.uPx.value.set(1 / a, 1 / b);
      last.uniforms.uPx.value.set(1 / w, 1 / h).multiplyScalar(Math.max(0.8, h / 950));
      down.forEach((t, i) => { const k = 2 ** (i + 1), x = Math.max(1, Math.round(w / k)), y = Math.max(1, Math.round(h / k)); t.setSize(x, y); up[i]?.setSize(x, y); });
    },
    render(world, camera, { bloom, focus, range, night, heart }) {
      renderer.setRenderTarget(main); renderer.render(world, camera);
      inv.value.copy(camera.projectionMatrixInverse);
      if (api.ao) {
        occlude.uniforms.uFocal.value = camera.projectionMatrix.elements[5] * 0.5;
        draw(occlude, shade[0]);
        const px = occlude.uniforms.uPx.value;
        smooth.uniforms.uTex.value = shade[0].texture; smooth.uniforms.uDir.value.set(px.x, 0); draw(smooth, shade[1]);
        smooth.uniforms.uTex.value = shade[1].texture; smooth.uniforms.uDir.value.set(0, px.y); draw(smooth, shade[0]);
      }
      blend.uniforms.uAmount.value = api.ao ? 1 : 0; draw(blend, lit);
      let from = lit;
      for (const t of down) { shrink.uniforms.uTex.value = from.texture; shrink.uniforms.uPx.value.set(1 / from.width, 1 / from.height); draw(shrink, t); from = t; }
      for (let i = up.length - 1; i >= 0; i--) { grow.uniforms.uTex.value = from.texture; grow.uniforms.uAdd.value = down[i].texture; grow.uniforms.uPx.value.set(1 / from.width, 1 / from.height); draw(grow, up[i]); from = up[i]; }
      const v = last.uniforms;
      v.uBloom.value = bloom; v.uFocus.value = focus; v.uRange.value = range; v.uNight.value = night; v.uLens.value = api.lens ? 1 : 0; v.uHeart.value.copy(heart);
      draw(last, null);
    },
  };
  return api;
}
