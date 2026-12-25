/**
 * Christmas on top of the footer: Santa, a snowman, trees and snow, drawn live in plain WebGL with no 3D library.
 * There is no background. The canvas is clear, everyone stands on the footer's edge, and the rest of the canvas,
 * up over the page, is only there for the snow that Santa throws.
 */

type M4 = Float32Array;
type V3 = [number, number, number];
type Mesh = { from: number; count: number };

const TAU = Math.PI * 2;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function times(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
/** Move, then turn: y first, then x, then z. */
function pose([x, y, z]: V3, [rx, ry, rz]: V3 = [0, 0, 0]): M4 {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  return new Float32Array([c * e + d * b * f, a * f, -d * e + c * b * f, 0, -c * f + d * b * e, a * e, d * f + c * b * e, 0, d * a, -b, c * a, 0, x, y, z, 1]);
}

const VERT = `attribute vec3 p;attribute vec3 n;uniform mat4 m,v;uniform vec3 s;varying vec3 vn,vw;
void main(){vec4 w=m*vec4(p*s,1.);vw=w.xyz;vn=mat3(m)*(n/s);gl_Position=v*w;}`;
// k: shine, soft fuzzy edge, own light. day: 1 on a light page, where white needs a darker edge to be seen.
const FRAG = `precision mediump float;varying vec3 vn,vw;uniform vec4 c;uniform vec3 eye,k;uniform float day;
void main(){vec3 n=normalize(vn),e=normalize(eye-vw),l=normalize(vec3(-.45,.72,.6));
float d=dot(n,l),key=clamp(d*.75+.25,0.,1.),edge=pow(1.-max(dot(n,e),0.),2.6);
vec3 light=mix(vec3(.40,.37,.46),vec3(.60,.65,.78),n.y*.5+.5)+key*vec3(.58,.55,.49)+max(dot(n,normalize(vec3(.9,.1,.3))),0.)*vec3(.12,.08,.03);
vec3 col=c.rgb*mix(light,vec3(1.),k.z);
col+=edge*k.y*(c.rgb*.5+vec3(.18,.22,.3))*(1.-day);
col*=1.-edge*day*vec3(.42,.34,.2);
col+=pow(max(dot(n,normalize(l+e)),0.),48.)*k.x;
gl_FragColor=vec4(col*c.a,c.a);}`;
const SNOW_VERT = `attribute vec4 q;uniform mat4 v;uniform float t,w,z,h;varying float a;
void main(){float y=h-mod(q.y*h+t*(.5+q.w*.55),h);
gl_Position=v*vec4((q.x*2.-1.)*w+sin(t*.7+q.w*40.)*.3,y,mix(-5.,2.5,q.z),1.);gl_PointSize=z*(.03+q.w*.045)/gl_Position.w;
a=(.5+q.w*.5)*(1.-smoothstep(h*.45,h,y))*smoothstep(0.,.3,y)*(1.-smoothstep(.86,1.,abs(gl_Position.x/gl_Position.w)));}`;
const DUST_VERT = `attribute vec4 q;attribute float b;uniform mat4 v;uniform float z;varying float a;
void main(){gl_Position=v*vec4(q.xyz,1.);gl_PointSize=z*q.w*2./gl_Position.w;a=b;}`;
const DOT_FRAG = `precision mediump float;varying float a;uniform vec3 k;void main(){float r=length(gl_PointCoord-.5);float o=(1.-smoothstep(.2,.5,r))*a;gl_FragColor=vec4(k*o,o);}`;

const RED: V3 = [0.84, 0.11, 0.14], WHITE: V3 = [0.96, 0.97, 1], SKIN: V3 = [0.98, 0.76, 0.63], ROSE: V3 = [0.96, 0.5, 0.46], BLACK: V3 = [0.09, 0.09, 0.12], GOLD: V3 = [0.96, 0.72, 0.22];
const GREEN: V3 = [0.12, 0.45, 0.28], PINE: V3 = [0.1, 0.4, 0.27], BARK: V3 = [0.4, 0.26, 0.17], SACK: V3 = [0.6, 0.4, 0.23], CARROT: V3 = [0.98, 0.48, 0.12], ICE: V3 = [0.68, 0.87, 1];
const CLOTH: V3 = [0.04, 0.45, 0], FUR: V3 = [0, 0.5, 0.12], FLESH: V3 = [0.12, 0.25, 0.05], LEATHER: V3 = [0.55, 0.2, 0], METAL: V3 = [0.9, 0.2, 0.12], SNOW: V3 = [0.08, 0.3, 0.1], WOOD: V3 = [0, 0.15, 0];

/** Every shape is a sheet wrapped round: u goes round it, v goes from its top to its bottom. */
function shapes() {
  const data: number[] = [];
  const sheet = (f: (u: number, v: number) => number[], nu: number, nv: number): Mesh => {
    const from = data.length / 6, E = 1e-3, grid: number[][] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * TAU, v = j / nv, w = clamp(v, 0.004, 0.996), p = f(u, v);
      const a = f(u + E, w), b = f(u - E, w), c = f(u, w + E), d = f(u, w - E), s = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      const n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]], len = Math.hypot(n[0], n[1], n[2]) || 1;
      grid.push([...p, n[0] / len, n[1] / len, n[2] / len]);
    }
    const g = (i: number, j: number) => grid[j * (nu + 1) + i];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) data.push(...g(i, j), ...g(i + 1, j), ...g(i + 1, j + 1), ...g(i, j), ...g(i + 1, j + 1), ...g(i, j + 1));
    return { from, count: data.length / 6 - from };
  };
  /** A turned shape through [radius, height] points, as on a potter's wheel. */
  const lathe = (pts: number[][], nu = 28, nv = 26) => sheet((u, v) => {
    const x = clamp(v, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), t = x - i, at = (k: number) => pts[clamp(k, 0, pts.length - 1)];
    const curve = (k: number) => { const [a, b, c, d] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
    const r = Math.max(0, curve(0));
    return [r * Math.cos(u), curve(1), r * Math.sin(u)];
  }, nu, nv);
  const globe = (nu: number, nv: number, bend: (p: number[], u: number) => number[] = (p) => p) => sheet((u, v) => bend([Math.sin(v * Math.PI) * Math.cos(u), Math.cos(v * Math.PI), Math.sin(v * Math.PI) * Math.sin(u)], u), nu, nv);
  const hoop = (tube: number, fluff: number, nu: number, nv: number) => sheet((u, v) => {
    const a = Math.PI / 2 - v * TAU, r = tube * (1 + fluff * (Math.sin(u * 13) * Math.cos(a * 2 + u * 3) + 0.6 * Math.sin(u * 21 + a * 3)));
    return [(1 + r * Math.cos(a)) * Math.cos(u), r * Math.sin(a), (1 + r * Math.cos(a)) * Math.sin(u)];
  }, nu, nv);
  const lobes = (u: number, n: number) => 0.5 + 0.5 * Math.cos(u * n);
  const made = {
    ball: globe(26, 18),
    dot: globe(10, 7),
    lump: globe(30, 20, ([x, y, z]) => { const r = 1 + 0.022 * Math.sin(x * 5 + 1) * Math.cos(z * 4) + 0.012 * Math.sin(y * 3 + z * 4); return [x * r, y * r, z * r]; }),
    boot: globe(22, 16, ([x, y, z]) => [x * (z > 0 ? 1.08 : 0.95), Math.max(y, -0.5) * (z > 0.2 ? 1 - (z - 0.2) * 0.25 : 1), z]),
    beard: globe(44, 24, ([x, y, z], u) => { const low = Math.max(0, -y), r = 1 + 0.05 * Math.sin(u * 11 + y * 5) * (0.3 + low); return [x * r * (1 - low * low * 0.35), y < 0 ? y * 1.55 : y, z * r]; }),
    puff: globe(24, 16, ([x, y, z], u) => { const r = 1 + 0.06 * Math.sin(u * 7 + y * 6) * Math.sqrt(Math.max(0, 1 - y * y)); return [x * r, y * r, z * r]; }),
    limb: lathe([[0, 0.3], [0.75, 0.22], [1, 0], [0.96, -0.4], [0.86, -0.85], [0.6, -1.08], [0, -1.15]], 20, 14),
    coat: lathe([[0, 1.36], [0.17, 1.345], [0.3, 1.25], [0.4, 1.06], [0.475, 0.86], [0.485, 0.7], [0.5, 0.57], [0.53, 0.48], [0.32, 0.47], [0, 0.47]], 34, 34),
    sack: lathe([[0, 0.34], [0.5, 0.33], [0.42, 0.2], [0.34, 0.06], [0.72, -0.18], [1, -0.7], [0.92, -1.25], [0.5, -1.5], [0, -1.54]], 26, 30),
    band: lathe([[0, 0.5], [0.93, 0.5], [1, 0.42], [1, 0], [1, -0.42], [0.93, -0.5], [0, -0.5]], 30, 18),
    cone: lathe([[0, 1], [0.2, 0.88], [0.62, 0.42], [1, 0], [0.55, -0.06], [0, -0.06]], 18, 14),
    tophat: lathe([[0, 1], [0.93, 1], [1, 0.93], [0.93, 0.5], [0.96, 0.12], [1.1, 0.07], [1.6, 0.09], [1.64, 0.04], [1.5, 0], [0, 0]], 30, 34),
    fur: hoop(0.16, 0.13, 72, 12),
    ring: hoop(0.09, 0, 26, 8),
    // Santa's cap: a tail that bends back and down as it thins.
    tail: sheet((u, v) => { const t = 1 - v, a = t * 2.1, r = 0.8 * (1 - t) ** 0.75 + 0.2, x = r * Math.cos(u), side = r * Math.sin(u); return [x, Math.sin(a) * 1.25 + side * Math.sin(a), -(1 - Math.cos(a)) * 1.25 + side * Math.cos(a)]; }, 24, 18),
    // One layer of a tree: a skirt with drooping branch ends, closed underneath.
    skirt: sheet((u, v) => {
      const s = clamp(v / 0.8, 0, 1), under = Math.max(0, (v - 0.8) / 0.2), k = s * s, r = s ** 1.2 * (1 + 0.1 * k * (lobes(u, 11) * 2 - 1)), y = 1 - s - 0.13 * k * lobes(u, 11) + 0.05 * k;
      return [r * mix(1, 0.2, under) * Math.cos(u), mix(y, 0.22, under), r * mix(1, 0.2, under) * Math.sin(u)];
    }, 66, 16),
    // The snow lying on that layer, with its own uneven edge.
    cover: sheet((u, v) => {
      const s = clamp(v / 0.85, 0, 1) * (0.56 + 0.1 * Math.cos(u * 6) + 0.05 * Math.sin(u * 9)), under = Math.max(0, (v - 0.85) / 0.15), r = s ** 1.2 * 1.08 + 0.035 * clamp(v * 5, 0, 1);
      return [r * (1 - under * 0.12) * Math.cos(u), 1.05 - s - under * 0.05, r * (1 - under * 0.12) * Math.sin(u)];
    }, 48, 12),
    star: sheet((u, v) => { const w = v * Math.PI, r = (0.68 + 0.32 * Math.cos(u * 5)) * Math.sin(w); return [-r * Math.sin(u), r * Math.cos(u), -0.3 * Math.cos(w)]; }, 50, 8),
  };
  const box: Mesh = { from: data.length / 6, count: 36 };
  for (const axis of [0, 1, 2]) for (const side of [-1, 1]) {
    const at = (a: number, b: number) => { const p = [0, 0, 0], n = [0, 0, 0]; p[axis] = side * 0.5; n[axis] = side; p[(axis + 1) % 3] = a; p[(axis + 2) % 3] = b; return [...p, ...n]; };
    const [a, b, c, d] = [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)];
    data.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  return { data: new Float32Array(data), box, ...made };
}

type Act = "run" | "throw" | "toss" | "wave" | "spin" | "slide";
type Bit = { p: V3; v: V3; life: number; fade: number; size: number; g: number };
type Ice = { p: V3; v: V3; size: number; turn: V3; spin: V3; cube: boolean };

export type FestiveScene = { play: () => void; pause: () => void; jump: () => void; resize: () => void; destroy: () => void };

/**
 * `stage` is the strip where they stand; `canvas` shares its bottom edge and reaches further up.
 * Without a graphics card there is no scene (null), and `tooSlow` is called if this device cannot keep up.
 * `calm`: Santa plays but throws nothing up over the page, for pages where people are working.
 */
export function createScene(canvas: HTMLCanvasElement, stage: HTMLElement, tooSlow: () => void, calm = false): FestiveScene | null {
  const context = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!context) return null;
  const gl: WebGLRenderingContext = context;
  // Some browsers draw in software and do not say so above; that would take the whole processor.
  const card = gl.getExtension("WEBGL_debug_renderer_info");
  if (/swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) return null;
  const program = (vert: string, frag: string, names: string[]) => {
    const p = gl.createProgram()!;
    for (const [type, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    return { p, ok: gl.getProgramParameter(p, gl.LINK_STATUS) as boolean, u: Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(p, name)])) };
  };
  const solid = program(VERT, FRAG, ["m", "v", "s", "c", "eye", "k", "day"]), snow = program(SNOW_VERT, DOT_FRAG, ["v", "t", "w", "z", "h", "k"]), dust = program(DUST_VERT, DOT_FRAG, ["v", "z", "k"]);
  if (!solid.ok || !snow.ok || !dust.ok) return null;
  const A = shapes(), FLAKES = 520, MOST = 700;
  const buffer = (data: Float32Array, use: number) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b; };
  const dustData = new Float32Array(MOST * 5);
  const solidBuffer = buffer(A.data, gl.STATIC_DRAW), snowBuffer = buffer(new Float32Array(FLAKES * 4).map(() => Math.random()), gl.STATIC_DRAW), dustBuffer = buffer(dustData, gl.DYNAMIC_DRAW);

  // ---- Camera: level with Santa's belt. Everyone's feet meet the bottom edge, however far back they stand. ----
  const EYE: V3 = [0, 1.1, 9.5], FRONT = 9.2, UNITS = 3.55;
  const ground = (z: number) => EYE[1] * (1 - (EYE[2] - z) / FRONT);
  let view: M4 = new Float32Array(16), half = 6, unit = 50, scale = 1, playing = false, frame = 0, last = 0, late = 0;
  function resize() {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight), dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    unit = stage.clientHeight / UNITS; half = w / 2 / unit; scale = unit * FRONT * dpr;
    const fx = (2 * unit * FRONT) / w, fy = (2 * unit * FRONT) / h, base = 4 / h - 1 + (2 * unit * EYE[1]) / h, near = 1, far = 40;
    view = times(new Float32Array([fx, 0, 0, 0, 0, fy, 0, 0, 0, -base, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]), pose([-EYE[0], -EYE[1], -EYE[2]]));
    if (!playing) draw();
  }

  /** Draws one shape: `m` is what it hangs on, then its place, size, colour and material, and its turn inside that. */
  function part(mesh: Mesh, m: M4, at: V3, size: V3, color: V3, stuff: V3 = CLOTH, turn?: V3, alpha = 1) {
    gl.uniformMatrix4fv(solid.u.m, false, times(m, pose(at, turn)));
    gl.uniform3fv(solid.u.s, size);
    gl.uniform4f(solid.u.c, color[0], color[1], color[2], alpha);
    gl.uniform3fv(solid.u.k, stuff);
    gl.drawArrays(gl.TRIANGLES, mesh.from, mesh.count);
  }
  const all = (n: number): V3 => [n, n, n];

  // Place across the width (-1 to 1), depth, size. A phone leaves out the last ones.
  const TREES = [[-0.96, -1.9, 1.12], [0.97, -1.7, 1.2], [-0.66, -3.4, 0.84], [0.36, -3.2, 0.92], [-0.2, -4, 0.72], [0.7, -4.4, 0.78], [-0.44, -5, 0.95], [0.1, -5.2, 0.98]];
  const BULBS: V3[] = [[1, 0.25, 0.25], [1, 0.8, 0.3], [0.35, 0.65, 1], [1, 0.5, 0.8]];
  const manX = () => half * 0.62, MAN_Z = -0.9;

  const santa = { x: NaN, dir: 1, y: 0, vy: 0, turn: 1, phase: 0, act: "run" as Act, left: 0, goal: 0, speed: 0, thrown: false, next: 0 };
  const PLAN: Act[] = calm ? ["wave", "throw", "slide", "spin", "throw"] : ["toss", "throw", "wave", "slide", "toss", "spin", "throw"], LASTS: Record<Act, number> = { throw: 1.5, toss: 3.1, wave: 2.2, spin: 1.5, slide: 1.3, run: 0 };
  let hit = 9, bits: Bit[] = [], balls: { p: V3; v: V3 }[] = [], ice: Ice[] = [], time = 0;

  const bit = (p: V3, v: V3, size: number, fade = 1.4, g = 6) => { if (bits.length < MOST) bits.push({ p: [...p], v, life: 1, fade, size, g }); };
  function burst(p: V3, n: number, force: number) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU; bit(p, [Math.cos(a) * force * Math.random(), force * (0.4 + Math.random()), Math.sin(a) * force * Math.random()], 0.03 + Math.random() * 0.05); }
  }
  function leap(v: number) { if (santa.y === 0) { santa.vy = v; burst([santa.x, 0.05, 0.3], 8, 1.2); } }

  const FALL = 7;
  /** Snow and ice go up over the page, as far as this screen shows it, and spread out on the way. */
  function toss() {
    const seen = clamp(stage.getBoundingClientRect().bottom, stage.clientHeight, canvas.clientHeight) / unit;
    for (let i = 0; i < (half < 6 ? 38 : 64); i++) {
      const top = seen * (0.5 + 0.46 * Math.random()), up = Math.sqrt(2 * FALL * Math.max(1, top - 2)), airtime = (2 * up) / FALL;
      const to = clamp(santa.x + (Math.random() * 2 - 1) * Math.min(half, seen * 0.62), -half * 0.95, half * 0.95);
      ice.push({ p: [santa.x + (Math.random() - 0.5) * 0.5, 2.1 + Math.random() * 0.3, 0.5], v: [(to - santa.x) / airtime, up, (Math.random() - 0.5) * 0.5], size: 0.07 + Math.random() * 0.11, turn: [Math.random() * 6, Math.random() * 6, 0], spin: [Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 4 - 2], cube: i % 5 < 2 });
    }
    for (let i = 0; i < 70; i++) bit([santa.x, 2.2, 0.5], [(Math.random() - 0.5) * 3.4, 3 + Math.random() * seen * 0.75, Math.random() - 0.5], 0.03 + Math.random() * 0.06, 0.7, 5);
  }

  function step(dt: number) {
    time += dt; hit += dt;
    const s = santa, edge = Math.max(1, half - 1);
    if (Number.isNaN(s.x)) { s.x = -edge; s.goal = -half * 0.1; }
    let want = 0;
    if (s.act === "run") {
      const far = s.goal - s.x;
      if (Math.abs(far) < 0.12) {
        s.act = PLAN[s.next++ % PLAN.length]; s.thrown = false; s.left = LASTS[s.act];
        if (s.act === "throw") s.dir = manX() > s.x ? 1 : -1;
        if (s.act === "slide") s.dir = s.x > 0 ? -1 : 1;
        if (s.act === "spin") leap(4.4);
      } else {
        s.dir = Math.sign(far); want = Math.min(2.9, 0.8 + Math.abs(far) * 1.6);
        if (Math.abs(far) > 2 && Math.random() < dt * 0.35) leap(3.6);
      }
    } else {
      s.left -= dt;
      if (s.act === "slide") {
        want = s.left > 0.25 ? 3.4 : 1;
        if (Math.random() < 0.6) burst([s.x - s.dir * 0.3, 0.06, 0.3], 1, 1);
        if (Math.abs(s.x + s.dir * 0.6) > edge) s.left = 0;
      }
      if (s.act === "toss" && !s.thrown && s.left < LASTS.toss - 1.05) { s.thrown = true; toss(); leap(2.6); }
      if (s.act === "throw" && !s.thrown && s.left < 0.8) {
        s.thrown = true;
        const from: V3 = [s.x + s.dir * 0.45, 1.95, 0.3], to: V3 = [manX(), 1.6, MAN_Z], t = clamp(Math.abs(to[0] - from[0]) / 7, 0.35, 1.1);
        balls.push({ p: from, v: [(to[0] - from[0]) / t, (to[1] - from[1]) / t + 4.9 * t, (to[2] - from[2]) / t] });
      }
      if (s.left <= 0) {
        s.act = "run";
        // Somewhere else, and not right in front of the snowman.
        for (let i = 0; i < 40; i++) { s.goal = (Math.random() * 2 - 1) * edge; if (Math.abs(s.goal - s.x) > edge * 0.5 && Math.abs(s.goal - manX()) > 1) break; }
      }
    }
    s.speed = mix(s.speed, want, 1 - Math.exp(-dt * 7));
    s.x = clamp(s.x + s.speed * s.dir * dt, -edge, edge);
    s.phase += dt * (s.speed > 0.15 ? 2.5 + s.speed * 2.8 : 0);
    if (s.act === "run" && s.y === 0 && s.speed > 1.5 && Math.random() < dt * 14) burst([s.x - s.dir * 0.2, 0.06, 0.3], 1, 0.8);
    if (s.vy || s.y) { s.vy -= 11 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; burst([s.x, 0.05, 0.3], 9, 1.1); } }
    s.turn = mix(s.turn, s.act === "wave" || s.act === "toss" ? 0 : s.dir, 1 - Math.exp(-dt * 9));
    const move = (o: { p: V3; v: V3 }, g: number) => { o.v[1] -= g * dt; for (let i = 0; i < 3; i++) o.p[i] += o.v[i] * dt; };
    for (const b of balls) { move(b, 9.8); if (Math.random() < 0.5) bit(b.p, [0, 0.2, 0], 0.03, 2.2, 1); }
    balls = balls.filter((b) => {
      const onMan = Math.hypot(b.p[0] - manX(), b.p[1] - 1.6, b.p[2] - MAN_Z) < 0.4;
      if (onMan) hit = 0;
      if (onMan || b.p[1] < 0) { burst(b.p, 26, 1.9); return false; }
      return true;
    });
    for (const o of ice) {
      move(o, FALL);
      // Falling pieces drift down like snow, not like stones.
      if (o.v[1] < -3.4) o.v[1] = -3.4;
      for (let i = 0; i < 3; i++) o.turn[i] += o.spin[i] * dt;
      if (Math.random() < dt * 16) bit(o.p, [(Math.random() - 0.5) * 0.3, o.v[1] * 0.12, 0], o.size * (0.25 + Math.random() * 0.3), 0.9, 0.7);
    }
    ice = ice.filter((o) => o.p[1] > 0.1);
    for (const b of bits) { move(b, b.g); b.life -= dt * b.fade; }
    bits = bits.filter((b) => b.life > 0 && b.p[1] > 0);
  }

  function drawSanta() {
    const s = santa, air = s.y > 0, p = s.phase, go = clamp(s.speed / 2.2, 0, 1), slide = s.act === "slide" && !air ? 1 : 0, k = LASTS[s.act] - s.left;
    const crouch = s.act === "toss" ? ease(0.05, 0.6, k) * (1 - ease(0.82, 1.02, k)) : s.act === "throw" ? 0.25 * ease(0, 0.5, k) * (1 - ease(0.55, 0.8, k)) : 0;
    const reach = s.act === "toss" ? ease(0.8, 1.05, k) * (1 - ease(2.5, 3.05, k)) : 0;
    const spin = s.act === "spin" ? ease(0, 0.8, k) * TAU : 0;
    const breathe = Math.sin(time * 2.4) * 0.01, bob = air ? 0 : Math.abs(Math.sin(p)) * 0.09 * go * (1 - slide);
    const body = times(pose([s.x, s.y + bob - slide * 0.2 - crouch * 0.2, 0.3], [0, s.turn * 1.08 + spin, 0]), pose([0, 0, 0], [0.15 * go * (1 - slide) - 0.3 * slide + crouch * 0.34 - reach * 0.12, 0, Math.sin(p) * 0.05 * go]));
    for (const side of [-1, 1]) {
      const ph = side < 0 ? p : p + Math.PI;
      const lift = air ? (side > 0 ? -0.75 : 0.35) : slide ? -1.0 - side * 0.12 : -Math.sin(ph) * 0.85 * go - crouch * 1.25;
      const knee = air ? 1.0 : slide ? 0.35 : 0.06 + go * (0.2 + Math.max(0, Math.cos(ph)) * 1.1) + crouch * 1.55;
      const hip = times(body, pose([side * 0.185, 0.6, 0], [lift, 0, 0]));
      part(A.limb, hip, [0, 0, 0], [0.18, 0.27, 0.18], RED);
      const shin = times(hip, pose([0, -0.27, 0], [knee, side * 0.12, 0]));
      part(A.limb, shin, [0, 0, 0], [0.15, 0.13, 0.15], RED);
      part(A.fur, shin, [0, -0.13, 0], [0.135, 0.36, 0.135], WHITE, FUR);
      part(A.limb, shin, [0, -0.13, 0], [0.135, 0.13, 0.135], BLACK, LEATHER);
      part(A.boot, shin, [0, -0.255, 0.075], [0.135, 0.14, 0.215], BLACK, LEATHER);
      part(A.boot, shin, [0, -0.3, 0.075], [0.142, 0.055, 0.225], [0.25, 0.19, 0.17], WOOD);
    }
    // The coat with its fur, belt and buttons.
    part(A.coat, body, [0, 0, 0], [1, 1 + breathe, 0.93], RED);
    part(A.fur, body, [0, 0.5, 0], [0.5, 0.5, 0.465], WHITE, FUR);
    part(A.band, body, [0, 0.8, 0], [0.492, 0.11, 0.458], BLACK, LEATHER);
    part(A.box, body, [0, 0.8, 0.455], [0.2, 0.17, 0.035], GOLD, METAL);
    part(A.box, body, [0, 0.8, 0.468], [0.12, 0.095, 0.03], BLACK, LEATHER);
    part(A.box, body, [0.03, 0.8, 0.48], [0.09, 0.025, 0.02], GOLD, METAL);
    part(A.puff, body, [0, 0.655, 0.435], [0.06, 0.1, 0.045], WHITE, FUR);
    part(A.puff, body, [0, 0.99, 0.385], [0.06, 0.12, 0.05], WHITE, FUR, [-0.3, 0, 0]);
    part(A.fur, body, [0, 1.27, 0.01], [0.25, 0.5, 0.235], WHITE, FUR);
    // The sack swings a little behind the steps.
    const sack = times(body, pose([0.1, 1.24, -0.38], [0.12 + Math.sin(p * 2 - 0.8) * 0.1 * go, 0, 0.12]));
    part(A.sack, sack, [0, 0, -0.06], [0.37, 0.5, 0.33], SACK, WOOD);
    part(A.ring, sack, [0, 0.03, -0.06], [0.135, 0.3, 0.12], GOLD, METAL);
    part(A.box, sack, [0.05, -0.38, -0.36], [0.15, 0.15, 0.06], [0.72, 0.5, 0.3], WOOD, [0.1, 0, 0.12]);

    for (const side of [-1, 1]) {
      const ph = side < 0 ? p + Math.PI : p;
      let up = Math.sin(ph) * 0.95 * go, out = side * 0.24, bend = -0.45 - go * 0.85;
      if (air && s.act !== "toss") { up = -2.2; out = side * 0.7; bend = -0.35; }
      if (slide) { up = -2.5; out = side * 0.55; bend = -0.2; }
      if (s.act === "wave" && side > 0 && !air) { up = 0; out = 2.35 + Math.sin(time * 9) * 0.28; bend = 0; }
      if (s.act === "toss") { up = mix(mix(0, -0.62, crouch), -2.85, reach); out = side * mix(mix(0.24, -0.12, crouch), 0.42 + Math.sin(time * 7) * 0.05, reach); bend = mix(-0.4, -0.12, reach); }
      if (s.act === "throw" && side > 0) { up = k < 0.55 ? mix(-0.4, -3.6, ease(0, 0.55, k)) : mix(-3.6, -0.7, ease(0.55, 0.8, k)); out = 0.2; bend = k < 0.6 ? -1.1 : -0.15; }
      const shoulder = times(body, pose([side * 0.35, 1.14, 0], [up, 0, out]));
      part(A.limb, shoulder, [0, 0, 0], [0.155, 0.27, 0.155], RED);
      const elbow = times(shoulder, pose([0, -0.27, 0], [bend, 0, 0]));
      part(A.limb, elbow, [0, 0, 0], [0.132, 0.2, 0.132], RED);
      part(A.fur, elbow, [0, -0.2, 0], [0.118, 0.36, 0.118], WHITE, FUR);
      part(A.ball, elbow, [0, -0.31, 0.005], [0.098, 0.125, 0.085], GREEN);
      part(A.ball, elbow, [-side * 0.075, -0.27, 0.045], [0.042, 0.075, 0.042], GREEN, CLOTH, [0, 0, side * 0.5]);
      if (s.act === "throw" && side > 0 && !s.thrown) part(A.lump, elbow, [0, -0.44, 0.03], all(0.11), WHITE, SNOW);
    }
    // The heap of snow he gathers before he throws it up.
    if (s.act === "toss" && !s.thrown) part(A.lump, body, [0, 0.62 + ease(0.8, 1.05, k) * 1.5, 0.58 - ease(0.8, 1.05, k) * 0.3], all(0.06 + 0.27 * ease(0.1, 0.75, k)), WHITE, SNOW, [k, k * 2, 0]);

    const facing = s.act === "wave" || s.act === "toss", look = s.act === "toss" ? -0.45 * reach + crouch * 0.1 : 0, joy = reach > 0.4 ? 1 : 0;
    const head = times(body, pose([0, 1.56, 0.03], [-0.1 * go + Math.sin(p * 2) * 0.03 * go + look, facing ? 0 : s.turn * -0.4, s.act === "wave" ? Math.sin(time * 4.5) * 0.09 : 0]));
    part(A.ball, head, [0, 0, 0], [0.3, 0.3, 0.28], SKIN, FLESH);
    const blink = time % 3.7 < 0.12 ? 0.12 : 1;
    for (const side of [-1, 1]) {
      part(A.ball, head, [side * 0.295, -0.01, 0], [0.045, 0.075, 0.055], SKIN, FLESH);
      part(A.ball, head, [side * 0.105, 0.045, 0.25], [0.036, 0.052 * blink, 0.028], BLACK, [0.8, 0, 0]);
      if (blink === 1) part(A.dot, head, [side * 0.105 - 0.012, 0.066, 0.276], all(0.012), WHITE, [0, 0, 1]);
      part(A.ring, head, [side * 0.112, 0.035, 0.278], [0.075, 0.075, 0.072], GOLD, METAL, [Math.PI / 2 + 0.05, 0, 0]);
      part(A.puff, head, [side * 0.115, 0.135 + joy * 0.02, 0.255], [0.075, 0.026, 0.035], WHITE, FUR, [0, 0, side * -0.22]);
      part(A.ball, head, [side * 0.175, -0.055, 0.21], [0.062, 0.048, 0.04], ROSE, FLESH);
      part(A.puff, head, [side * 0.25, -0.12, 0.07], [0.09, 0.2, 0.13], WHITE, FUR, [0, 0, side * 0.15]);
      part(A.puff, head, [side * 0.095, -0.1, 0.285], [0.12, 0.05, 0.055], WHITE, FUR, [0, side * 0.35, side * -0.32]);
    }
    part(A.box, head, [0, 0.04, 0.3], [0.05, 0.012, 0.012], GOLD, METAL);
    part(A.ball, head, [0, -0.03, 0.305], [0.058, 0.052, 0.055], ROSE, FLESH);
    part(A.beard, head, [0, -0.2, 0.12], [0.27, 0.22, 0.17], WHITE, FUR);
    part(A.ball, head, [0, -0.155, 0.27], [0.05, 0.022 + joy * 0.02, 0.03], [0.55, 0.12, 0.14], FLESH);
    // The cap: its tail bends over and follows the movement.
    part(A.fur, head, [0, 0.14, -0.015], [0.285, 0.58, 0.27], WHITE, FUR, [-0.14, 0, 0]);
    const cap = times(head, pose([0, 0.15, -0.02], [-0.16 - go * 0.12, 0, 0]));
    part(A.ball, cap, [0, 0, 0], [0.275, 0.2, 0.262], RED);
    const tail = times(cap, pose([0, 0.08, 0], [Math.sin(p * 2 + 0.6) * 0.12 * go - s.vy * 0.04, facing ? 0.9 : 0, Math.sin(time * 2) * 0.05]));
    part(A.tail, tail, [0, 0, 0], [0.225, 0.225, 0.215], RED);
    part(A.puff, tail, [0, Math.sin(2.1) * 1.25 * 0.225, -(1 - Math.cos(2.1)) * 1.25 * 0.215], all(0.088), WHITE, FUR);
  }

  function drawSnowman() {
    const shake = hit < 1.6 ? Math.sin(hit * 17) * Math.exp(-hit * 2.6) : 0, sway = Math.sin(time * 1.3) * 0.025;
    const m = pose([manX(), ground(MAN_Z), MAN_Z], [0, -0.42, shake * 0.16 + sway]);
    part(A.lump, m, [0, 0.47, 0], [0.58, 0.5, 0.56], WHITE, SNOW);
    part(A.lump, m, [0, 1.13, 0], [0.42, 0.39, 0.4], WHITE, SNOW, [0, 2, 0]);
    for (const [y, z] of [[1.27, 0.38], [1.1, 0.41], [0.93, 0.37]]) part(A.dot, m, [0, y, z], [0.038, 0.038, 0.025], BLACK, LEATHER);
    // Scarf, with one end hanging and moving in the wind.
    part(A.fur, m, [0, 1.44, 0], [0.27, 0.62, 0.26], RED);
    const end = times(m, pose([0.15, 1.42, 0.31], [-0.42 + Math.sin(time * 2) * 0.07, 0.3, 0.14 + Math.sin(time * 1.7) * 0.06]));
    part(A.limb, end, [0, 0, 0], [0.085, 0.36, 0.04], RED);
    for (const y of [-0.16, -0.3]) part(A.band, end, [0, y, 0], [0.086, 0.05, 0.044], WHITE);
    const h = times(m, pose([0, 1.72, 0], [Math.abs(shake) * -0.5, Math.sin(time * 0.6) * 0.18, Math.sin(time * 1.3) * 0.05 + shake * 0.4]));
    part(A.lump, h, [0, 0, 0], [0.31, 0.29, 0.3], WHITE, SNOW, [0, 4, 0]);
    const blink = time % 4.3 < 0.12 ? 0.15 : 1;
    for (const side of [-1, 1]) {
      part(A.ball, h, [side * 0.105, 0.065, 0.268], [0.036, 0.044 * blink, 0.026], BLACK, [0.8, 0, 0]);
      if (blink === 1) part(A.dot, h, [side * 0.105 - 0.012, 0.083, 0.29], all(0.011), WHITE, [0, 0, 1]);
      part(A.ball, h, [side * 0.18, -0.03, 0.228], [0.05, 0.034, 0.025], [1, 0.72, 0.74], SNOW);
      const arm = times(m, pose([side * 0.37, 1.2, 0], [0, 0, side * (-1.0 + Math.sin(time * 2.2 + side) * 0.12 + shake * 0.6)]));
      part(A.limb, arm, [0, 0.58, 0], [0.03, 0.58, 0.03], BARK, WOOD);
      for (const [y, r] of [[0.4, 0.75], [0.46, -0.7]]) part(A.limb, arm, [Math.sin(-r) * 0.18, y + 0.14, 0], [0.018, 0.17, 0.018], BARK, WOOD, [0, 0, r]);
    }
    for (let i = -2; i <= 2; i++) part(A.dot, h, [i * 0.048, -0.135 + i * i * 0.011, 0.284 - i * i * 0.005], all(0.019), BLACK, LEATHER);
    part(A.cone, h, [0, -0.015, 0.27], [0.052, 0.3, 0.052], CARROT, CLOTH, [Math.PI / 2, 0, 0]);
    // His hat jumps off when a snowball lands.
    const hop = hit < 0.8 ? Math.sin((hit / 0.8) * Math.PI) * 0.4 : 0, hat = times(h, pose([0.02, 0.2 + hop, -0.01], [-0.06, 0, -0.12 - hop * 0.5]));
    part(A.tophat, hat, [0, 0, 0], [0.215, 0.33, 0.215], [0.13, 0.13, 0.18], [0.25, 0.4, 0]);
    part(A.band, hat, [0, 0.075, 0], [0.217, 0.075, 0.217], RED);
    for (const side of [-1, 1]) part(A.ball, hat, [0.1 + side * 0.045, 0.1, 0.2], [0.055, 0.026, 0.015], GREEN, CLOTH, [0, 0.4, side * 0.5]);
    part(A.dot, hat, [0.1, 0.09, 0.215], all(0.024), RED, LEATHER);
  }

  function drawTree([place, z, size]: number[], i: number) {
    const wide = (half * (EYE[2] - z)) / FRONT, m = pose([place * (wide - 0.95 * size), ground(z), z], [0, i * 1.7, Math.sin(time * 0.8 + i * 2) * 0.014]), far = clamp((-z - 2) / 4, 0, 1) * 0.4;
    const pine: V3 = [mix(PINE[0], 0.3, far), mix(PINE[1], 0.56, far), mix(PINE[2], 0.5, far)];
    part(A.limb, m, [0, 0.42 * size, 0], [0.12 * size, 0.42 * size, 0.12 * size], BARK, WOOD);
    for (let k = 0; k < 5; k++) {
      const r = (0.82 - k * 0.145) * size, y = (0.3 + k * 0.4) * size, h = (0.86 - k * 0.06) * size, turn: V3 = [0, k * 0.9, Math.sin(time * 1.1 + i + k * 0.6) * 0.008 * k];
      part(A.skirt, m, [0, y, 0], [r, h, r], pine, [0.02, 0.35, 0], turn);
      part(A.cover, m, [0, y, 0], [r, h, r], WHITE, SNOW, turn);
      if (z > -4) for (let b = 0; b < 6; b++) {
        const a = (b * TAU) / 6 + k * 0.7, on = 0.5 + 0.5 * Math.sin(time * 2.6 + b * 1.9 + k * 2.3 + i);
        part(A.dot, m, [Math.cos(a) * r * 0.97, y - 0.015 * size, Math.sin(a) * r * 0.97], all(0.05 * size), BULBS[(b + k) % 4], [0.6, 0.3, 0.2 + on * 0.8]);
      }
    }
    part(A.star, times(m, pose([0, 2.63 * size, 0], [0, -i * 1.7 + Math.sin(time + i) * 0.5, 0])), [0, 0, 0], all(0.16 * size), [1, 0.8, 0.28], [0.5, 0.3, 0.35 + Math.sin(time * 3 + i) * 0.15]);
  }

  function draw() {
    if (gl.isContextLost()) return;
    const light = !document.documentElement.classList.contains("dark"), flake: V3 = light ? [0.55, 0.69, 0.9] : [1, 1, 1];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const rest = () => { for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); };
    const feed = (p: WebGLProgram, name: string, size: number, stride: number, from: number) => { const at = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, from); };
    rest();
    gl.useProgram(solid.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
    feed(solid.p, "p", 3, 24, 0); feed(solid.p, "n", 3, 24, 12);
    gl.uniformMatrix4fv(solid.u.v, false, view); gl.uniform3fv(solid.u.eye, EYE); gl.uniform1f(solid.u.day, light ? 1 : 0);
    TREES.slice(0, half < 6 ? 4 : 8).forEach(drawTree);
    drawSnowman(); drawSanta();
    const still = pose([0, 0, 0]);
    for (const b of balls) part(A.lump, still, b.p, all(0.12), WHITE, SNOW);
    // Thrown ice turns clear and is gone before it reaches the footer.
    for (const o of ice) {
      const seen = o.v[1] > 0 ? 1 : ease(0.2, 3.4, o.p[1]);
      if (o.cube) part(A.box, still, o.p, all(o.size * 1.25), ICE, [0.9, 0.4, 0.3], o.turn, 0.85 * seen);
      else part(A.lump, still, o.p, all(o.size * 0.8), light ? [0.86, 0.93, 1] : WHITE, SNOW, o.turn, seen);
    }

    rest();
    gl.depthMask(false);
    gl.useProgram(snow.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, snowBuffer); feed(snow.p, "q", 4, 0, 0);
    gl.uniformMatrix4fv(snow.u.v, false, view); gl.uniform1f(snow.u.t, time + 20); gl.uniform1f(snow.u.w, half * 1.35); gl.uniform1f(snow.u.z, scale); gl.uniform1f(snow.u.h, UNITS * 1.9); gl.uniform3fv(snow.u.k, flake);
    gl.drawArrays(gl.POINTS, 0, Math.round(clamp(half * 48, 120, FLAKES)));
    if (bits.length) {
      bits.forEach((b, i) => dustData.set([...b.p, b.size, Math.min(1, b.life * 1.4)], i * 5));
      rest();
      gl.useProgram(dust.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dustData.subarray(0, bits.length * 5));
      feed(dust.p, "q", 4, 20, 0); feed(dust.p, "b", 1, 20, 16);
      gl.uniformMatrix4fv(dust.u.v, false, view); gl.uniform1f(dust.u.z, scale); gl.uniform3fv(dust.u.k, flake);
      gl.drawArrays(gl.POINTS, 0, bits.length);
    }
  }

  const loop = (now: number) => {
    if (!playing) return;
    // Slow for about two seconds in all: the page matters more than Santa.
    late = Math.max(0, late + (now - last > 60 ? Math.min(400, now - last) : last - now));
    if (late > 2000) { playing = false; tooSlow(); return; }
    step(clamp((now - last) / 1000, 0, 0.05)); last = now;
    draw();
    frame = requestAnimationFrame(loop);
  };
  // A first picture with Santa on his way, for people who have movement turned off.
  resize();
  for (let i = 0; i < 40; i++) step(1 / 40);
  draw();
  return {
    play: () => { if (playing) return; playing = true; last = performance.now(); frame = requestAnimationFrame(loop); },
    pause: () => { playing = false; cancelAnimationFrame(frame); },
    jump: () => { if (playing) leap(5); },
    resize,
    destroy: () => { playing = false; cancelAnimationFrame(frame); for (const b of [solidBuffer, snowBuffer, dustBuffer]) gl.deleteBuffer(b); for (const p of [solid, snow, dust]) gl.deleteProgram(p.p); },
  };
}
