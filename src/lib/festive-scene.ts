/**
 * The Christmas scene above the footer: a small real-time 3D world in plain WebGL, with no 3D library.
 * Everyone in it is built from three shapes (ball, tapered tube, box), posed again for every frame.
 */

type M4 = Float32Array;
type V3 = [number, number, number];
type Mesh = { from: number; count: number };

const RAD = Math.PI / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const identity = (): M4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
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
const FRAG = `precision mediump float;varying vec3 vn,vw;uniform vec4 c;uniform vec3 eye;uniform float glow;
void main(){vec3 n=normalize(vn),e=normalize(eye-vw);
float moon=max(dot(n,normalize(vec3(-.45,.75,.55))),0.),warm=max(dot(n,normalize(vec3(.8,.15,.5))),0.);
vec3 light=mix(vec3(.30,.34,.52),vec3(.50,.56,.74),n.y*.5+.5)+moon*vec3(.62,.62,.60)+warm*vec3(.22,.13,.05);
float rim=pow(1.-max(dot(n,e),0.),3.)*.35;
vec3 col=c.rgb*mix(light,vec3(1.),glow)+rim*vec3(.45,.6,.9)*(1.-glow);
float fog=smoothstep(-3.,-15.,vw.z)*.75;col=mix(col,vec3(.16,.23,.42),fog);
gl_FragColor=vec4(col*c.a,c.a);}`;
const SNOW_VERT = `attribute vec4 q;uniform mat4 v;uniform float t,w,d;varying float a;
void main(){float y=6.-mod(q.y*6.5+t*(.55+q.w*.6),6.5);
vec3 p=vec3((q.x*2.-1.)*w+sin(t*.7+q.w*40.)*.35,y,mix(-7.,4.5,q.z));
gl_Position=v*vec4(p,1.);gl_PointSize=d*(2.+q.w*2.6)*13./gl_Position.w;a=.45+q.w*.5;}`;
const SNOW_FRAG = `precision mediump float;varying float a;void main(){float r=length(gl_PointCoord-.5);float k=smoothstep(.5,.15,r)*a;gl_FragColor=vec4(k);}`;

const RED: V3 = [0.86, 0.13, 0.15], WHITE: V3 = [0.97, 0.98, 1], SKIN: V3 = [0.96, 0.74, 0.6], BLACK: V3 = [0.1, 0.1, 0.13], GOLD: V3 = [0.98, 0.76, 0.24];
const GREEN: V3 = [0.13, 0.46, 0.3], BARK: V3 = [0.36, 0.24, 0.17], SACK: V3 = [0.55, 0.36, 0.2], CARROT: V3 = [0.97, 0.5, 0.13], BLUE: V3 = [0.2, 0.45, 0.85];

/** The shapes in one list of points and normals, one after the other. */
function shapes() {
  const data: number[] = [];
  const add = (make: () => void): Mesh => { const from = data.length / 6; make(); return { from, count: data.length / 6 - from }; };
  const quad = (a: number[], b: number[], c: number[], d: number[]) => { data.push(...a, ...b, ...c, ...a, ...c, ...d); };
  const ball = add(() => {
    const at = (i: number, j: number) => { const u = (i / 24) * 2 * Math.PI, w = (j / 16) * Math.PI, p = [Math.sin(w) * Math.cos(u), Math.cos(w), Math.sin(w) * Math.sin(u)]; return [...p, ...p]; };
    for (let i = 0; i < 24; i++) for (let j = 0; j < 16; j++) quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  });
  const tube = (top: number) => add(() => {
    const slope = 1 - top, k = Math.hypot(1, slope);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 2 * Math.PI, b = ((i + 1) / 20) * 2 * Math.PI, n = (u: number) => [Math.cos(u) / k, slope / k, Math.sin(u) / k];
      quad([Math.cos(a), 0, Math.sin(a), ...n(a)], [Math.cos(b), 0, Math.sin(b), ...n(b)], [Math.cos(b) * top, 1, Math.sin(b) * top, ...n(b)], [Math.cos(a) * top, 1, Math.sin(a) * top, ...n(a)]);
      data.push(0, 0, 0, 0, -1, 0, Math.cos(a), 0, Math.sin(a), 0, -1, 0, Math.cos(b), 0, Math.sin(b), 0, -1, 0);
      if (top) data.push(0, 1, 0, 0, 1, 0, Math.cos(a) * top, 1, Math.sin(a) * top, 0, 1, 0, Math.cos(b) * top, 1, Math.sin(b) * top, 0, 1, 0);
    }
  });
  const cylinder = tube(1), taper = tube(0.72), cone = tube(0);
  const box = add(() => {
    for (const axis of [0, 1, 2]) for (const side of [-1, 1]) {
      const at = (a: number, b: number) => { const p = [0, 0, 0], n = [0, 0, 0]; p[axis] = side * 0.5; n[axis] = side; p[(axis + 1) % 3] = a; p[(axis + 2) % 3] = b; return [...p, ...n]; };
      quad(at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5));
    }
  });
  return { data: new Float32Array(data), ball, cylinder, taper, cone, box };
}

type Act = "run" | "throw" | "wave" | "spin" | "slide";
type Bit = { p: V3; v: V3; life: number; size: number };

export type FestiveScene = { play: () => void; pause: () => void; jump: () => void; resize: () => void; destroy: () => void };

export function createScene(canvas: HTMLCanvasElement): FestiveScene | null {
  const context = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!context) return null;
  const gl: WebGLRenderingContext = context;
  const program = (vert: string, frag: string) => {
    const p = gl.createProgram()!;
    for (const [type, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    return p;
  };
  const solid = program(VERT, FRAG), snow = program(SNOW_VERT, SNOW_FRAG);
  if (!gl.getProgramParameter(solid, gl.LINK_STATUS) || !gl.getProgramParameter(snow, gl.LINK_STATUS)) return null;
  const U = Object.fromEntries(["m", "v", "s", "c", "eye", "glow"].map((name) => [name, gl.getUniformLocation(solid, name)]));
  const S = Object.fromEntries(["v", "t", "w", "d"].map((name) => [name, gl.getUniformLocation(snow, name)]));
  const shape = shapes(), { ball, cylinder, taper, cone, box } = shape;
  const solidBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, shape.data, gl.STATIC_DRAW);
  const FLAKES = 900, snowBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, snowBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(FLAKES * 4).map(() => Math.random()), gl.STATIC_DRAW);

  const EYE: V3 = [0, 2.1, 9.5];
  let view = identity(), half = 6, dpr = 1, playing = false, frame = 0, last = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const f = 1 / Math.tan(13.5 * RAD), near = 0.5, far = 60, aspect = w / h;
    const lens = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
    // Looking down a little, so the snow on the ground shows.
    view = times(lens, times(pose([0, 0, 0], [4.2 * RAD, 0, 0]), pose([-EYE[0], -EYE[1], -EYE[2]])));
    half = 9.5 * Math.tan(13.5 * RAD) * aspect;
    if (!playing) draw();
  }

  /** Draws one shape: `m` is what it hangs on, then its place, size, colour and turn inside that. */
  function part(mesh: Mesh, m: M4, at: V3, size: V3, color: V3, turn?: V3, alpha = 1, glow = 0) {
    gl.uniformMatrix4fv(U.m, false, times(m, pose(at, turn)));
    gl.uniform3fv(U.s, size);
    gl.uniform4f(U.c, color[0], color[1], color[2], alpha);
    gl.uniform1f(U.glow, glow);
    gl.drawArrays(gl.TRIANGLES, mesh.from, mesh.count);
  }

  // Places are parts of the visible width, so a phone shows the same things closer together.
  const world = identity();
  const TREES = [[-1.12, -3.4, 1.25], [-0.86, -5.2, 1.05], [-0.62, -2.6, 0.95], [-0.36, -6.4, 1.2], [-0.08, -4.4, 0.8], [0.22, -5.8, 1.25], [0.46, -3.2, 0.85], [0.92, -2.7, 1.3], [1.16, -4.6, 1.1]];
  const BULBS: V3[] = [RED, GOLD, BLUE, [0.95, 0.45, 0.75]];
  const manX = () => half * 0.66;
  const gifts = () => [-half * 0.42, half * 0.2];

  const santa = { x: NaN, dir: 1, y: 0, vy: 0, turn: 1, phase: 0, act: "run" as Act, left: 0, goal: 0, speed: 0, thrown: false, next: 0 };
  const PLAN: Act[] = ["throw", "wave", "slide", "throw", "spin"], LASTS: Record<Act, number> = { throw: 1.5, wave: 2.2, spin: 1.5, slide: 1.3, run: 0 };
  let hit = 9, bits: Bit[] = [], balls: { p: V3; v: V3 }[] = [], time = 0;

  function burst(p: V3, n: number, force: number) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; bits.push({ p: [...p], v: [Math.cos(a) * force * Math.random(), force * (0.4 + Math.random()), Math.sin(a) * force * Math.random()], life: 1, size: 0.03 + Math.random() * 0.06 }); }
    if (bits.length > 90) bits = bits.slice(-90);
  }
  function leap(v: number) { if (santa.y === 0) { santa.vy = v; burst([santa.x, 0.05, 0.3], 8, 1.2); } }
  function leapOverGifts() { for (const g of gifts()) { const gap = (g - santa.x) * santa.dir; if (gap > 0.35 && gap < 0.95) leap(4.7); } }

  function step(dt: number) {
    time += dt; hit += dt;
    const s = santa, edge = Math.max(1.2, half - 0.9);
    if (Number.isNaN(s.x)) { s.x = -half - 1.5; s.goal = -half * 0.1; }
    let want = 0;
    if (s.act === "run") {
      const far = s.goal - s.x;
      if (Math.abs(far) < 0.12) {
        s.act = PLAN[s.next++ % PLAN.length]; s.thrown = false; s.left = LASTS[s.act];
        if (s.act === "throw") s.dir = manX() > s.x ? 1 : -1;
        if (s.act === "slide") s.dir = s.x > 0 ? -1 : 1;
        if (s.act === "spin") leap(4.6);
      } else { s.dir = Math.sign(far); want = Math.min(2.9, 0.8 + Math.abs(far) * 1.6); leapOverGifts(); }
    } else {
      s.left -= dt;
      if (s.act === "slide") {
        want = s.left > 0.25 ? 3.4 : 1;
        if (Math.random() < 0.5) burst([s.x - s.dir * 0.3, 0.04, 0.3], 1, 0.9);
        if (Math.abs(s.x + s.dir * 0.6) > edge) s.left = 0;
        leapOverGifts();
      }
      if (s.act === "throw" && !s.thrown && s.left < 0.8) {
        s.thrown = true;
        const from: V3 = [s.x + s.dir * 0.45, 1.95, 0.3], to: V3 = [manX(), 1.75, -0.9], t = clamp(Math.abs(to[0] - from[0]) / 7, 0.35, 1.1);
        balls.push({ p: from, v: [(to[0] - from[0]) / t, (to[1] - from[1]) / t + 4.9 * t, (to[2] - from[2]) / t] });
      }
      if (s.left <= 0) {
        s.act = "run";
        // Somewhere else, not on a present or right in front of the snowman.
        for (let i = 0; i < 40; i++) { s.goal = (Math.random() * 2 - 1) * edge; if (Math.abs(s.goal - s.x) > edge * 0.5 && !gifts().some((g) => Math.abs(g - s.goal) < 0.6) && Math.abs(s.goal - manX()) > 0.7) break; }
      }
    }
    s.speed = mix(s.speed, want, 1 - Math.exp(-dt * 7));
    s.x += s.speed * s.dir * dt;
    s.phase += dt * (s.speed > 0.15 ? 2.5 + s.speed * 2.7 : 0);
    if (s.act === "run" && s.y === 0 && s.speed > 1.5 && Math.random() < dt * 9) burst([s.x - s.dir * 0.2, 0.04, 0.3], 1, 0.7);
    if (s.vy || s.y) { s.vy -= 11 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; burst([s.x, 0.04, 0.3], 8, 1.1); } }
    s.turn = mix(s.turn, s.act === "wave" ? 0 : s.dir, 1 - Math.exp(-dt * 9));
    for (const b of balls) { b.v[1] -= 9.8 * dt; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; }
    balls = balls.filter((b) => {
      const onMan = Math.hypot(b.p[0] - manX(), b.p[1] - 1.75, b.p[2] + 0.9) < 0.38;
      if (onMan) hit = 0;
      if (onMan || b.p[1] < 0) { burst(b.p, 18, 1.9); return false; }
      return true;
    });
    for (const b of bits) { b.v[1] -= 6 * dt; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; b.life -= dt * 1.4; }
    bits = bits.filter((b) => b.life > 0 && b.p[1] > -0.05);
  }

  function drawSanta() {
    const s = santa, air = s.y > 0, p = s.phase, go = clamp(s.speed / 2.2, 0, 1), slide = s.act === "slide" && !air ? 1 : 0;
    const spin = s.act === "spin" ? (1 - clamp((s.left - 0.6) / 0.9, 0, 1)) * 2 * Math.PI : 0;
    const breathe = Math.sin(time * 2.4) * 0.012, bob = air ? 0 : Math.abs(Math.sin(p)) * 0.09 * go * (1 - slide);
    const body = times(pose([s.x, s.y + bob - slide * 0.28, 0.3], [0, s.turn * 66 * RAD + spin, 0]), pose([0, 0, 0], [0.14 * go * (1 - slide) - 0.32 * slide, 0, Math.sin(p) * 0.05 * go]));
    const leg = (side: number, ph: number) => {
      const lift = air ? (side > 0 ? -0.75 : 0.35) : slide ? -1.0 - side * 0.12 : -Math.sin(ph) * 0.85 * go;
      const knee = air ? 1.0 : slide ? 0.35 : 0.08 + go * (0.2 + Math.max(0, Math.cos(ph)) * 1.1);
      const hip = times(body, pose([side * 0.18, 0.64, 0], [lift, 0, 0]));
      part(taper, hip, [0, 0, 0], [0.19, 0.32, 0.19], RED, [Math.PI, 0, 0]);
      const shin = times(hip, pose([0, -0.29, 0], [knee, 0, 0]));
      part(ball, shin, [0, 0, 0], [0.145, 0.145, 0.145], RED);
      part(cylinder, shin, [0, -0.17, 0], [0.15, 0.09, 0.15], WHITE);
      part(cylinder, shin, [0, -0.33, 0], [0.12, 0.18, 0.12], BLACK);
      part(ball, shin, [0, -0.29, 0.07], [0.125, 0.085, 0.2], BLACK);
    };
    leg(-1, p); leg(1, p + Math.PI);
    // The coat, its fur and the belt.
    part(ball, body, [0, 0.98, 0], [0.47, 0.47 + breathe, 0.44], RED);
    part(taper, body, [0, 0.58, 0], [0.47, 0.3, 0.44], RED);
    part(cylinder, body, [0, 0.54, 0], [0.485, 0.1, 0.455], WHITE);
    part(cylinder, body, [0, 0.83, 0], [0.478, 0.1, 0.452], BLACK);
    part(box, body, [0, 0.88, 0.45], [0.17, 0.15, 0.05], GOLD);
    part(box, body, [0, 0.88, 0.47], [0.09, 0.075, 0.04], BLACK);
    part(ball, body, [0, 1.13, 0.4], [0.06, 0.2, 0.05], WHITE, [-0.35, 0, 0]);
    // The sack swings a little behind the steps.
    const sack = times(body, pose([0.12, 1.32, -0.3], [0.1 + Math.sin(p * 2 - 0.8) * 0.09 * go, 0, 0.1]));
    part(ball, sack, [0, -0.32, -0.2], [0.36, 0.42, 0.33], SACK);
    part(taper, sack, [0, 0, -0.14], [0.13, 0.17, 0.13], SACK, [0.25, 0, 0]);
    part(cylinder, sack, [0, 0.02, -0.14], [0.125, 0.045, 0.125], GOLD, [0.25, 0, 0]);
    const arm = (side: number, ph: number) => {
      let up = Math.sin(ph) * 0.95 * go, out = side * 0.22, bend = -0.45 - go * 0.85;
      if (air) { up = -2.2; out = side * 0.7; bend = -0.35; }
      if (slide) { up = -2.5; out = side * 0.55; bend = -0.2; }
      if (s.act === "wave" && side > 0 && !air) { up = 0; out = 2.35 + Math.sin(time * 9) * 0.28; bend = 0; }
      if (s.act === "throw" && side > 0) { const k = LASTS.throw - s.left; up = k < 0.55 ? mix(-0.4, -3.6, k / 0.55) : mix(-3.6, -0.7, clamp((k - 0.55) / 0.25, 0, 1)); out = 0.2; bend = k < 0.6 ? -1.1 : -0.15; }
      const shoulder = times(body, pose([side * 0.4, 1.22, 0], [up, 0, out]));
      part(ball, shoulder, [0, 0, 0], [0.165, 0.165, 0.165], RED);
      part(taper, shoulder, [0, 0, 0], [0.15, 0.3, 0.15], RED, [Math.PI, 0, 0]);
      const elbow = times(shoulder, pose([0, -0.28, 0], [bend, 0, 0]));
      part(ball, elbow, [0, 0, 0], [0.12, 0.12, 0.12], RED);
      part(cylinder, elbow, [0, -0.2, 0], [0.115, 0.2, 0.115], RED);
      part(cylinder, elbow, [0, -0.27, 0], [0.135, 0.09, 0.135], WHITE);
      part(ball, elbow, [0, -0.35, 0], [0.11, 0.12, 0.11], GREEN);
      part(ball, elbow, [-side * 0.09, -0.32, 0.03], [0.045, 0.07, 0.045], GREEN);
      if (s.act === "throw" && side > 0 && !s.thrown) part(ball, elbow, [0, -0.47, 0.03], [0.1, 0.1, 0.1], WHITE);
    };
    arm(-1, p + Math.PI); arm(1, p);
    const waving = s.act === "wave";
    const head = times(body, pose([0, 1.56, 0.03], [-0.08 * go + Math.sin(p * 2) * 0.03 * go, waving ? 0 : s.turn * -0.35, waving ? Math.sin(time * 4.5) * 0.09 : 0]));
    part(ball, head, [0, 0, 0], [0.27, 0.28, 0.26], SKIN);
    const blink = time % 3.7 < 0.12 ? 0.15 : 1;
    for (const side of [-1, 1]) {
      part(ball, head, [side * 0.1, 0.055, 0.235], [0.03, 0.042 * blink, 0.025], BLACK);
      part(ball, head, [side * 0.1, 0.13, 0.235], [0.06, 0.022, 0.03], WHITE, [0, 0, side * -0.2]);
      part(ball, head, [side * 0.15, -0.035, 0.2], [0.06, 0.05, 0.04], [0.95, 0.5, 0.45]);
      part(ball, head, [side * 0.08, -0.075, 0.26], [0.1, 0.05, 0.06], WHITE, [0, 0, side * -0.3]);
      part(ball, head, [side * 0.18, -0.13, 0.1], [0.12, 0.17, 0.13], WHITE);
    }
    part(ball, head, [0, -0.02, 0.28], [0.05, 0.047, 0.05], [0.95, 0.52, 0.45]);
    part(ball, head, [0, -0.21, 0.14], [0.2, 0.2, 0.14], WHITE);
    part(ball, head, [0, -0.35, 0.15], [0.11, 0.14, 0.08], WHITE);
    // The cap: its tip falls back and follows the movement.
    part(cylinder, head, [0, 0.13, -0.01], [0.285, 0.1, 0.275], WHITE, [-0.12, 0, 0]);
    const cap = times(head, pose([0, 0.21, -0.02], [-0.28 - go * 0.2, 0, 0]));
    part(taper, cap, [0, 0, 0], [0.255, 0.2, 0.25], RED);
    const tip = times(cap, pose([0, 0.18, 0], [-0.6 - go * 0.35 + Math.sin(p * 2 + 0.6) * 0.14 * go - s.vy * 0.05, 0, Math.sin(time * 2) * 0.06]));
    part(ball, tip, [0, 0, 0], [0.185, 0.14, 0.18], RED);
    part(cone, tip, [0, 0, 0], [0.175, 0.36, 0.17], RED);
    part(ball, tip, [0, 0.37, 0], [0.085, 0.085, 0.085], WHITE);
  }

  function drawSnowman() {
    const shake = hit < 1.6 ? Math.sin(hit * 17) * Math.exp(-hit * 2.6) : 0;
    const m = pose([manX(), 0, -0.9], [0, -28 * RAD, shake * 0.16]);
    part(ball, m, [0, 0.45, 0], [0.56, 0.5, 0.56], WHITE);
    part(ball, m, [0, 1.13, 0], [0.4, 0.38, 0.4], WHITE);
    part(cylinder, m, [0, 1.41, 0], [0.27, 0.1, 0.27], GREEN);
    part(box, m, [0.17, 1.25, 0.34], [0.13, 0.34, 0.05], GREEN, [-0.15, 0.3, 0.12]);
    const h = times(m, pose([0, 1.7, 0], [Math.abs(shake) * -0.5, 0, Math.sin(time * 1.3) * 0.05 + shake * 0.4]));
    part(ball, h, [0, 0, 0], [0.29, 0.28, 0.29], WHITE);
    for (const side of [-1, 1]) {
      part(ball, h, [side * 0.1, 0.06, 0.255], [0.032, 0.036, 0.03], BLACK);
      const a = times(m, pose([side * 0.36, 1.2, 0], [0, 0, side * (-1.05 + Math.sin(time * 2.2 + side) * 0.1 + shake * 0.6)]));
      part(cylinder, a, [0, 0, 0], [0.028, 0.6, 0.028], BARK);
      part(cylinder, a, [0, 0.42, 0], [0.02, 0.2, 0.02], BARK, [0, 0, 0.7]);
    }
    part(cone, h, [0, -0.01, 0.26], [0.05, 0.3, 0.05], CARROT, [Math.PI / 2, 0, 0]);
    for (const y of [1.0, 1.17]) part(ball, m, [0, y, 0.385], [0.035, 0.035, 0.03], BLACK);
    // His hat jumps off when a snowball lands.
    const hop = hit < 0.8 ? Math.sin((hit / 0.8) * Math.PI) * 0.35 : 0;
    part(cylinder, h, [0, 0.2 + hop, 0], [0.34, 0.045, 0.34], BLACK, [0, 0, -0.1]);
    part(cylinder, h, [0.01, 0.23 + hop, 0], [0.215, 0.3, 0.215], BLACK, [0, 0, -0.1]);
    part(cylinder, h, [0.015, 0.25 + hop, 0], [0.222, 0.07, 0.222], RED, [0, 0, -0.1]);
  }

  function drawTree([fx, z, size]: number[], i: number) {
    const wide = half * ((9.5 - z) / 9.5), m = pose([fx * wide * 0.93, 0, z], [Math.sin(time * 0.9 + i) * 0.012, i * 1.7, Math.sin(time * 0.8 + i * 2) * 0.018]);
    part(cylinder, m, [0, 0, 0], [0.13 * size, 0.5 * size, 0.13 * size], BARK);
    for (let k = 0; k < 4; k++) {
      const r = (0.95 - k * 0.2) * size, y = (0.35 + k * 0.5) * size, h = (0.95 - k * 0.08) * size;
      part(cone, m, [0, y, 0], [r, h, r], GREEN);
      part(cone, m, [0, y + h * 0.5, 0], [r * 0.56, h * 0.53, r * 0.56], WHITE);
      if (z > -4) for (let b = 0; b < 5; b++) {
        const a = b * 1.2566 + k * 0.7, on = Math.sin(time * 2.6 + b * 1.9 + k * 2.3 + i) > -0.2;
        part(ball, m, [Math.cos(a) * r * 0.93, y + 0.05 * size, Math.sin(a) * r * 0.93], [0.058, 0.058, 0.058], BULBS[(b + k) % 4], undefined, 1, on ? 1 : 0.1);
      }
    }
    if (z > -4) part(ball, m, [0, 2.75 * size, 0], [0.1, 0.1, 0.1], GOLD, undefined, 1, 0.85 + Math.sin(time * 3 + i) * 0.15);
  }

  const shadow = (x: number, z: number, r: number, a: number) => part(ball, world, [x + r * 0.25, 0.012, z - r * 0.1], [r, 0.004, r * 0.62], [0.1, 0.16, 0.34], undefined, a, 1);

  function draw() {
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(solid);
    gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
    const at = gl.getAttribLocation(solid, "p"), an = gl.getAttribLocation(solid, "n");
    gl.enableVertexAttribArray(at); gl.enableVertexAttribArray(an);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(U.v, false, view); gl.uniform3fv(U.eye, EYE);
    // Ground, and low hills behind it.
    part(box, world, [0, -0.5, -4], [half * 6, 1, 26], [0.93, 0.95, 1]);
    for (const [fx, z, r, h] of [[-1.1, -11, 0.8, 1.7], [-0.25, -13, 0.9, 2.2], [0.6, -12, 0.75, 1.5], [1.4, -13, 0.8, 2.4]]) part(ball, world, [fx * half * 1.8, -0.4, z], [r * half * 1.5, h, 2.5], [0.88, 0.92, 1]);
    const lift = 1 / (1 + santa.y * 1.4);
    shadow(santa.x, 0.3, 0.55 * lift, 0.34 * lift); shadow(manX(), -0.9, 0.72, 0.3);
    for (const g of gifts()) shadow(g, 0.3, 0.36, 0.26);
    TREES.forEach(drawTree);
    gifts().forEach((x, i) => {
      const m = pose([x, 0, 0.3], [0, 0.5 + i, 0]);
      part(box, m, [0, 0.19, 0], [0.42, 0.38, 0.42], i ? BLUE : RED); part(box, m, [0, 0.195, 0], [0.09, 0.392, 0.432], GOLD); part(box, m, [0, 0.195, 0], [0.432, 0.392, 0.09], GOLD);
      for (const side of [-1, 1]) part(ball, m, [side * 0.09, 0.43, 0], [0.1, 0.055, 0.05], GOLD, [0, 0, side * 0.5]);
    });
    drawSnowman(); drawSanta();
    for (const b of balls) part(ball, world, b.p, [0.11, 0.11, 0.11], WHITE);
    for (const b of bits) { const r = b.size * b.life; part(ball, world, b.p, [r, r, r], WHITE, undefined, 1, 0.5); }
    // Falling snow, in front of and behind everyone.
    gl.useProgram(snow); gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, snowBuffer);
    const aq = gl.getAttribLocation(snow, "q");
    gl.disableVertexAttribArray(at); gl.disableVertexAttribArray(an);
    gl.enableVertexAttribArray(aq); gl.vertexAttribPointer(aq, 4, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(S.v, false, view); gl.uniform1f(S.t, time + 20); gl.uniform1f(S.w, half * 1.6); gl.uniform1f(S.d, dpr);
    gl.drawArrays(gl.POINTS, 0, half > 7 ? FLAKES : FLAKES / 2);
    gl.depthMask(true);
  }

  const loop = (now: number) => {
    if (!playing) return;
    step(clamp((now - last) / 1000, 0, 0.05)); last = now;
    draw();
    frame = requestAnimationFrame(loop);
  };
  resize();
  // A first picture with Santa already in view, for people who have movement turned off.
  for (let i = 0; i < 100; i++) step(1 / 40);
  draw();
  return {
    play: () => { if (playing) return; playing = true; last = performance.now(); frame = requestAnimationFrame(loop); },
    pause: () => { playing = false; cancelAnimationFrame(frame); },
    jump: () => { if (playing) leap(5.2); },
    resize,
    destroy: () => { playing = false; cancelAnimationFrame(frame); gl.deleteBuffer(solidBuffer); gl.deleteBuffer(snowBuffer); gl.deleteProgram(solid); gl.deleteProgram(snow); },
  };
}
