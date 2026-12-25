// Graph core: build, properties, distances, centrality, components.
// Conventions follow the course: unnormalised betweenness, L2-normalised
// eigenvector, clustering over triangles/triples, path length over pairs.

function ngBuild(edges, opt) {
  opt = opt || {};
  var dir = !!opt.dir, lab = [], idx = {};
  function id(x) { if (!(x in idx)) { idx[x] = lab.length; lab.push(x); } return idx[x]; }
  (opt.nodes || []).forEach(id);
  var es = [];
  edges.forEach(function (e) {
    var a = id(e[0]), b = id(e[1]), w = e.length > 2 ? e[2] : 1;
    es.push([a, b, w]);
  });
  var n = lab.length, adj = [], out = [], inn = [];
  for (var i = 0; i < n; i++) { adj.push([]); out.push([]); inn.push([]); }
  var seen = {};
  es.forEach(function (e) {
    var a = e[0], b = e[1], w = e[2];
    if (a === b) return;                      // no self loops
    var k = dir ? a + '>' + b : Math.min(a, b) + '-' + Math.max(a, b);
    if (seen[k]) return;                      // no multi-edges
    seen[k] = 1;
    out[a].push([b, w]); inn[b].push([a, w]);
    adj[a].push([b, w]); if (!dir) adj[b].push([a, w]);
    else if (adj[b].every(function (p) { return p[0] !== a; })) 0;
  });
  var m = Object.keys(seen).length;
  return { n: n, m: m, lab: lab, idx: idx, dir: dir, adj: adj, out: out, inn: inn };
}

function ngNb(g, i) { return g.adj[i].map(function (p) { return p[0]; }); }
function ngHas(g, a, b) { return g.adj[a].some(function (p) { return p[0] === b; }); }
function ngDeg(g, i) { return g.dir ? g.out[i].length + g.inn[i].length : g.adj[i].length; }
function ngDegs(g) { var r = []; for (var i = 0; i < g.n; i++) r.push(ngDeg(g, i)); return r; }
function ngAvgDeg(g) { return g.dir ? g.m / g.n : 2 * g.m / g.n; }
function ngDensity(g) {
  if (g.n < 2) return 0;
  return g.dir ? g.m / (g.n * (g.n - 1)) : 2 * g.m / (g.n * (g.n - 1));
}

// degree distribution as [{k, count, p}], every k from 0 to max
function ngDegDist(g) {
  var d = ngDegs(g), mx = Math.max.apply(null, d.concat([0])), c = [], i;
  for (i = 0; i <= mx; i++) c.push(0);
  d.forEach(function (k) { c[k]++; });
  return c.map(function (x, k) { return { k: k, count: x, p: x / g.n }; });
}

// local clustering coefficient: edges among neighbours / possible
function ngClus(g, i) {
  var nb = ngNb(g, i), k = nb.length;
  if (k < 2) return 0;
  var t = 0;
  for (var a = 0; a < k; a++) for (var b = a + 1; b < k; b++) if (ngHas(g, nb[a], nb[b])) t++;
  return 2 * t / (k * (k - 1));
}
function ngClusAvg(g) {
  var s = 0; for (var i = 0; i < g.n; i++) s += ngClus(g, i);
  return g.n ? s / g.n : 0;
}
function ngTriangles(g) {
  var t = 0;
  for (var i = 0; i < g.n; i++) {
    var nb = ngNb(g, i);
    for (var a = 0; a < nb.length; a++) for (var b = a + 1; b < nb.length; b++)
      if (ngHas(g, nb[a], nb[b])) t++;
  }
  return t / 3;
}

// unweighted BFS from s: distances (-1 unreachable), shortest path counts, parents
function ngBFS(g, s) {
  var dist = [], sig = [], par = [], i;
  for (i = 0; i < g.n; i++) { dist.push(-1); sig.push(0); par.push([]); }
  dist[s] = 0; sig[s] = 1;
  var q = [s], order = [], h = 0;
  while (h < q.length) {
    var v = q[h++]; order.push(v);
    var nx = g.dir ? g.out[v] : g.adj[v];
    for (i = 0; i < nx.length; i++) {
      var w = nx[i][0];
      if (dist[w] < 0) { dist[w] = dist[v] + 1; q.push(w); }
      if (dist[w] === dist[v] + 1) { sig[w] += sig[v]; par[w].push(v); }
    }
  }
  return { dist: dist, sig: sig, par: par, order: order };
}

// Dijkstra for weighted distances (weights are lengths)
function ngDijkstra(g, s) {
  var dist = [], done = [], i;
  for (i = 0; i < g.n; i++) { dist.push(Infinity); done.push(false); }
  dist[s] = 0;
  for (var it = 0; it < g.n; it++) {
    var u = -1, best = Infinity;
    for (i = 0; i < g.n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u < 0) break;
    done[u] = true;
    var nx = g.dir ? g.out[u] : g.adj[u];
    for (i = 0; i < nx.length; i++) {
      var v = nx[i][0], w = nx[i][1];
      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
  }
  return dist;
}

function ngAllDist(g) {
  var D = [];
  for (var i = 0; i < g.n; i++) D.push(ngBFS(g, i).dist);
  return D;
}
function ngPath(g, s, t) {           // one shortest path, as node indices
  var b = ngBFS(g, s);
  if (b.dist[t] < 0) return null;
  var p = [t];
  while (p[0] !== s) p.unshift(b.par[p[0]][0]);
  return p;
}

// diameter and characteristic path length over reachable pairs
function ngDiameter(g) {
  var D = ngAllDist(g), mx = 0;
  for (var i = 0; i < g.n; i++) for (var j = 0; j < g.n; j++)
    if (D[i][j] > mx) mx = D[i][j];
  return mx;
}
function ngCPL(g) {
  var D = ngAllDist(g), s = 0, c = 0;
  for (var i = 0; i < g.n; i++) for (var j = 0; j < g.n; j++)
    if (i !== j && D[i][j] > 0) { s += D[i][j]; c++; }
  return c ? s / c : 0;
}

// closeness: (reachable-1) / sum of distances, scaled by reachable fraction
function ngClose(g, i) {
  var d = ngBFS(g, i).dist, s = 0, r = 0;
  for (var j = 0; j < g.n; j++) if (j !== i && d[j] > 0) { s += d[j]; r++; }
  if (!s) return 0;
  return (r / s) * (r / (g.n - 1));
}
function ngCloseAll(g) { var r = []; for (var i = 0; i < g.n; i++) r.push(ngClose(g, i)); return r; }

// Brandes betweenness, unnormalised; undirected counts each pair once
function ngBetw(g) {
  var cb = [], i;
  for (i = 0; i < g.n; i++) cb.push(0);
  for (var s = 0; s < g.n; s++) {
    var b = ngBFS(g, s), delta = [];
    for (i = 0; i < g.n; i++) delta.push(0);
    for (i = b.order.length - 1; i > 0; i--) {
      var w = b.order[i];
      b.par[w].forEach(function (v) { delta[v] += (b.sig[v] / b.sig[w]) * (1 + delta[w]); });
      cb[w] += delta[w];
    }
  }
  if (!g.dir) for (i = 0; i < g.n; i++) cb[i] /= 2;
  return cb;
}

// eigenvector centrality by power iteration, L2-normalised and positive
function ngEig(g, iter) {
  iter = iter || 300;
  var x = [], i, j;
  for (i = 0; i < g.n; i++) x.push(1 / Math.sqrt(g.n));
  for (var t = 0; t < iter; t++) {
    var y = [];
    for (i = 0; i < g.n; i++) y.push(0);
    for (i = 0; i < g.n; i++) {
      var nx = g.dir ? g.inn[i] : g.adj[i];
      for (j = 0; j < nx.length; j++) y[i] += nx[j][1] * x[nx[j][0]];
    }
    var nn = Math.sqrt(y.reduce(function (a, b) { return a + b * b; }, 0));
    if (!nn) return x;
    for (i = 0; i < g.n; i++) y[i] /= nn;
    var df = 0;
    for (i = 0; i < g.n; i++) df += Math.abs(y[i] - x[i]);
    x = y;
    if (df < 1e-12) break;
  }
  if (x.reduce(function (a, b) { return a + b; }, 0) < 0) x = x.map(function (v) { return -v; });
  return x;
}

// PageRank with damping d; dangling mass spread evenly
function ngPage(g, d, iter) {
  d = d === undefined ? 0.85 : d; iter = iter || 200;
  var x = [], i, j, outd = [];
  for (i = 0; i < g.n; i++) { x.push(1 / g.n); outd.push((g.dir ? g.out[i] : g.adj[i]).length); }
  for (var t = 0; t < iter; t++) {
    var y = [], dangle = 0;
    for (i = 0; i < g.n; i++) { y.push((1 - d) / g.n); if (!outd[i]) dangle += x[i]; }
    for (i = 0; i < g.n; i++) y[i] += d * dangle / g.n;
    for (i = 0; i < g.n; i++) {
      var nx = g.dir ? g.out[i] : g.adj[i];
      for (j = 0; j < nx.length; j++) y[nx[j][0]] += d * x[i] / outd[i];
    }
    var df = 0;
    for (i = 0; i < g.n; i++) df += Math.abs(y[i] - x[i]);
    x = y;
    if (df < 1e-14) break;
  }
  return x;
}

// connected components (weakly connected when directed)
function ngComps(g) {
  var seen = [], out = [], i;
  for (i = 0; i < g.n; i++) seen.push(false);
  for (i = 0; i < g.n; i++) {
    if (seen[i]) continue;
    var q = [i], c = [], h = 0; seen[i] = true;
    while (h < q.length) {
      var v = q[h++]; c.push(v);
      var nb = g.dir ? g.out[v].concat(g.inn[v]) : g.adj[v];
      nb.forEach(function (p) { if (!seen[p[0]]) { seen[p[0]] = true; q.push(p[0]); } });
    }
    out.push(c.sort(function (a, b) { return a - b; }));
  }
  return out.sort(function (a, b) { return b.length - a.length; });
}
function ngGiant(g) { var c = ngComps(g); return c.length ? c[0].length : 0; }

// edge list as pairs of indices, each undirected edge once
function ngEdges(g) {
  var r = [];
  for (var i = 0; i < g.n; i++) g.adj[i].forEach(function (p) {
    if (g.dir || i < p[0]) r.push([i, p[0], p[1]]);
  });
  if (g.dir) { r.length = 0; for (var k = 0; k < g.n; k++) g.out[k].forEach(function (p) { r.push([k, p[0], p[1]]); }); }
  return r;
}
function ngSub(g, keep) {                 // induced subgraph on a set of indices
  var set = {}; keep.forEach(function (v) { set[v] = 1; });
  var es = ngEdges(g).filter(function (e) { return set[e[0]] && set[e[1]]; })
    .map(function (e) { return [g.lab[e[0]], g.lab[e[1]], e[2]]; });
  return ngBuild(es, { dir: g.dir, nodes: keep.map(function (v) { return g.lab[v]; }) });
}
function ngRemove(g, drop) {              // graph with these nodes deleted
  var set = {}; (Array.isArray(drop) ? drop : [drop]).forEach(function (v) { set[v] = 1; });
  var keep = [];
  for (var i = 0; i < g.n; i++) if (!set[i]) keep.push(i);
  return ngSub(g, keep);
}

if (typeof module !== 'undefined') module.exports = {
  ngBuild: ngBuild, ngNb: ngNb, ngHas: ngHas, ngDeg: ngDeg, ngDegs: ngDegs,
  ngAvgDeg: ngAvgDeg, ngDensity: ngDensity, ngDegDist: ngDegDist,
  ngClus: ngClus, ngClusAvg: ngClusAvg, ngTriangles: ngTriangles,
  ngBFS: ngBFS, ngDijkstra: ngDijkstra, ngAllDist: ngAllDist, ngPath: ngPath,
  ngDiameter: ngDiameter, ngCPL: ngCPL, ngClose: ngClose, ngCloseAll: ngCloseAll,
  ngBetw: ngBetw, ngEig: ngEig, ngPage: ngPage,
  ngComps: ngComps, ngGiant: ngGiant, ngEdges: ngEdges, ngSub: ngSub, ngRemove: ngRemove
};
