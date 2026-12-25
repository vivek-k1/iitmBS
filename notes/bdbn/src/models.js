// Random network models: Erdos-Renyi, Watts-Strogatz, Barabasi-Albert,
// plus the theoretical curves they are compared against.

function mkRnd(seed) {                     // small deterministic generator
  var s = (seed === undefined ? 1 : seed) >>> 0 || 1;
  return function () {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
function nmNames(n) { var a = []; for (var i = 0; i < n; i++) a.push('' + i); return a; }

// G(n, p): every pair joined with probability p
function nmER(n, p, rnd) {
  rnd = rnd || Math.random;
  var es = [];
  for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (rnd() < p) es.push(['' + i, '' + j]);
  return { edges: es, nodes: nmNames(n) };
}
// G(n, m): m distinct pairs drawn without replacement
function nmERm(n, m, rnd) {
  rnd = rnd || Math.random;
  var seen = {}, es = [], max = n * (n - 1) / 2;
  if (m > max) m = max;
  while (es.length < m) {
    var i = Math.floor(rnd() * n), j = Math.floor(rnd() * n);
    if (i === j) continue;
    var a = Math.min(i, j), b = Math.max(i, j), k = a + '-' + b;
    if (seen[k]) continue;
    seen[k] = 1; es.push(['' + a, '' + b]);
  }
  return { edges: es, nodes: nmNames(n) };
}
// Watts-Strogatz: ring of n nodes joined to k nearest, each edge rewired with
// probability beta, keeping one end fixed, no duplicates and no self loops
function nmWS(n, k, beta, rnd) {
  rnd = rnd || Math.random;
  var half = Math.floor(k / 2), set = {}, es = [], i, j;
  function key(a, b) { return Math.min(a, b) + '-' + Math.max(a, b); }
  for (i = 0; i < n; i++) for (j = 1; j <= half; j++) {
    var b = (i + j) % n; set[key(i, b)] = [i, b];
  }
  for (i = 0; i < n; i++) for (j = 1; j <= half; j++) {
    var t = (i + j) % n, kk = key(i, t);
    if (!set[kk]) continue;
    if (rnd() >= beta) continue;
    var tries = 0;
    while (tries++ < 50) {
      var nw = Math.floor(rnd() * n);
      if (nw === i) continue;
      if (set[key(i, nw)]) continue;
      delete set[kk]; set[key(i, nw)] = [i, nw];
      break;
    }
  }
  Object.keys(set).forEach(function (kk) { es.push(['' + set[kk][0], '' + set[kk][1]]); });
  return { edges: es, nodes: nmNames(n) };
}
// Barabasi-Albert: start from m fully joined nodes, each new node attaches to m
// existing ones chosen in proportion to their degree
function nmBA(n, m, rnd) {
  rnd = rnd || Math.random;
  var es = [], targets = [], repeat = [], i, j;
  for (i = 0; i < m; i++) for (j = i + 1; j < m; j++) { es.push(['' + i, '' + j]); repeat.push(i, j); }
  if (m === 1) repeat.push(0);
  for (var v = m; v < n; v++) {
    var chosen = {};
    while (Object.keys(chosen).length < Math.min(m, v)) {
      var t = repeat.length ? repeat[Math.floor(rnd() * repeat.length)] : Math.floor(rnd() * v);
      if (t === v) continue;
      chosen[t] = 1;
    }
    Object.keys(chosen).forEach(function (t) { es.push(['' + v, t]); repeat.push(+t); repeat.push(v); });
  }
  return { edges: es, nodes: nmNames(n) };
}

// theory
function nmPoisson(k, lam) {               // P(k) for a random network
  var lf = 0; for (var i = 2; i <= k; i++) lf += Math.log(i);
  return Math.exp(-lam + k * Math.log(lam || 1e-300) - lf);
}
function nmPower(k, gamma, c) { return (c === undefined ? 1 : c) * Math.pow(k, -gamma); }
function nmBinom(k, n, p) {                // exact degree law of G(n,p), n trials = n-1
  var lc = 0, i;
  for (i = 0; i < k; i++) lc += Math.log(n - i) - Math.log(i + 1);
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(lc + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
// fitting a straight line to log-log points, for the power-law slope
function nmSlope(pts) {
  var xs = [], ys = [];
  pts.forEach(function (p) { if (p[0] > 0 && p[1] > 0) { xs.push(Math.log(p[0])); ys.push(Math.log(p[1])); } });
  var n = xs.length;
  if (n < 2) return { slope: 0, inter: 0, r2: 0 };
  var mx = xs.reduce(function (a, b) { return a + b; }) / n, my = ys.reduce(function (a, b) { return a + b; }) / n;
  var sxy = 0, sxx = 0, syy = 0;
  for (var i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); }
  var b = sxx ? sxy / sxx : 0;
  return { slope: b, inter: my - b * mx, r2: (sxx && syy) ? (sxy * sxy) / (sxx * syy) : 0 };
}

if (typeof module !== 'undefined') module.exports = {
  mkRnd: mkRnd, nmER: nmER, nmERm: nmERm, nmWS: nmWS, nmBA: nmBA,
  nmPoisson: nmPoisson, nmPower: nmPower, nmBinom: nmBinom, nmSlope: nmSlope
};
