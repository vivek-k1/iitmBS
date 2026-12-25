// Communities: modularity, edge betweenness, Girvan-Newman, greedy moving.
// Needs net.js.

var _N = (typeof module !== 'undefined') ? require('./net.js') : null;
var _B = function (n) { return _N ? _N[n] : this[n]; };

// Q = sum over communities of ( edges inside / m  -  (degree sum / 2m)^2 )
function cmQ(g, part) {
  var m = g.m;
  if (!m) return 0;
  var inside = {}, dsum = {}, i;
  var E = (_N ? _N.ngEdges : ngEdges)(g);
  E.forEach(function (e) { if (part[e[0]] === part[e[1]]) inside[part[e[0]]] = (inside[part[e[0]]] || 0) + 1; });
  for (i = 0; i < g.n; i++) dsum[part[i]] = (dsum[part[i]] || 0) + (_N ? _N.ngDeg : ngDeg)(g, i);
  var q = 0;
  Object.keys(dsum).forEach(function (c) {
    q += (inside[c] || 0) / m - Math.pow(dsum[c] / (2 * m), 2);
  });
  return q;
}

// edge betweenness, Brandes; returns {"a-b": value} with a < b
function cmEdgeBetw(g) {
  var eb = {}, i;
  var E = (_N ? _N.ngEdges : ngEdges)(g);
  E.forEach(function (e) { eb[Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1])] = 0; });
  for (var s = 0; s < g.n; s++) {
    var b = (_N ? _N.ngBFS : ngBFS)(g, s), delta = [];
    for (i = 0; i < g.n; i++) delta.push(0);
    for (i = b.order.length - 1; i > 0; i--) {
      var w = b.order[i];
      b.par[w].forEach(function (v) {
        var c = (b.sig[v] / b.sig[w]) * (1 + delta[w]);
        delta[v] += c;
        var k = Math.min(v, w) + '-' + Math.max(v, w);
        eb[k] = (eb[k] || 0) + c;
      });
    }
  }
  Object.keys(eb).forEach(function (k) { eb[k] /= 2; });
  return eb;
}

// Girvan-Newman: strip the highest-betweenness edge until the graph splits,
// recording the partition at every split; returns the whole sequence
function cmGirvan(g, maxSplits) {
  var build = _N ? _N.ngBuild : ngBuild, comps = _N ? _N.ngComps : ngComps;
  var edges = (_N ? _N.ngEdges : ngEdges)(g).map(function (e) { return [e[0], e[1]]; });
  var nodes = []; for (var i = 0; i < g.n; i++) nodes.push(i);
  var cur = build(edges.map(function (e) { return ['' + e[0], '' + e[1]]; }), { nodes: nodes.map(String) });
  var steps = [], last = comps(cur).length, removed = [], lastTied = 1, tiedSeen = 1;
  function partOf(gr) {
    var cs = comps(gr), p = [];
    cs.forEach(function (c, ci) { c.forEach(function (v) { p[+gr.lab[v]] = ci; }); });
    return p;
  }
  steps.push({ removed: removed.slice(), k: last, part: partOf(cur), q: cmQ(g, partOf(cur)) });
  var guard = 0;
  while (cur.m > 0 && guard++ < 400 && (!maxSplits || steps.length <= maxSplits)) {
    // highest edge betweenness; ties broken by the lowest pair of labels, so
    // the same graph always gives the same answer
    var eb = cmEdgeBetw(cur), best = null, bv = -1, tied = 0;
    Object.keys(eb).forEach(function (k) {
      var v = eb[k];
      if (v > bv + 1e-9) { bv = v; best = k; tied = 1; return; }
      if (Math.abs(v - bv) <= 1e-9) {
        tied++;
        var p = k.split('-').map(Number), q = best.split('-').map(Number);
        var pa = [+cur.lab[p[0]], +cur.lab[p[1]]].sort(function (x, y) { return x - y; });
        var qa = [+cur.lab[q[0]], +cur.lab[q[1]]].sort(function (x, y) { return x - y; });
        if (pa[0] < qa[0] || (pa[0] === qa[0] && pa[1] < qa[1])) best = k;
      }
    });
    if (best === null) break;
    lastTied = tied; if (tied > tiedSeen) tiedSeen = tied;
    var ab = best.split('-').map(Number);
    var la = +cur.lab[ab[0]], lb = +cur.lab[ab[1]];
    removed.push([la, lb]);
    edges = edges.filter(function (e) {
      return !((e[0] === la && e[1] === lb) || (e[0] === lb && e[1] === la));
    });
    cur = build(edges.map(function (e) { return ['' + e[0], '' + e[1]]; }), { nodes: nodes.map(String) });
    var k = comps(cur).length;
    if (k > last) {
      last = k;
      var p = partOf(cur);
      steps.push({ removed: removed.slice(), k: k, part: p, q: cmQ(g, p), tied: tiedSeen });
      tiedSeen = 1;
    }
  }
  return steps;
}
function cmBest(steps) {
  var b = steps[0];
  steps.forEach(function (s) { if (s.q > b.q) b = s; });
  return b;
}

// greedy node moving (the local step of Louvain), repeated until stable
function cmGreedy(g, rnd) {
  rnd = rnd || Math.random;
  var deg = (_N ? _N.ngDegs : ngDegs)(g), m = g.m, part = [], i;
  for (i = 0; i < g.n; i++) part.push(i);
  if (!m) return part;
  var order = [];
  for (i = 0; i < g.n; i++) order.push(i);
  for (i = order.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
  var tot = {};                              // total degree per community
  for (i = 0; i < g.n; i++) tot[part[i]] = (tot[part[i]] || 0) + deg[i];
  var moved = true, guard = 0;
  while (moved && guard++ < 100) {
    moved = false;
    order.forEach(function (v) {
      var old = part[v], links = {};
      (_N ? _N.ngNb : ngNb)(g, v).forEach(function (u) { links[part[u]] = (links[part[u]] || 0) + 1; });
      tot[old] -= deg[v];
      var bestC = old, bestGain = (links[old] || 0) - tot[old] * deg[v] / (2 * m);
      Object.keys(links).forEach(function (c) {
        var gain = links[c] - tot[c] * deg[v] / (2 * m);
        if (gain > bestGain + 1e-12) { bestGain = gain; bestC = +c; }
      });
      part[v] = bestC; tot[bestC] = (tot[bestC] || 0) + deg[v];
      if (bestC !== old) moved = true;
    });
  }
  var map = {}, next = 0;
  for (i = 0; i < g.n; i++) { if (!(part[i] in map)) map[part[i]] = next++; part[i] = map[part[i]]; }
  return part;
}
// second step of Louvain, simplified: merge whole groups while modularity rises
function cmMerge(g, part) {
  part = part.slice();
  for (var guard = 0; guard < 200; guard++) {
    var base = cmQ(g, part), ids = [], seen = {}, best = null, bq = base + 1e-12;
    part.forEach(function (c) { if (!seen[c]) { seen[c] = 1; ids.push(c); } });
    for (var a = 0; a < ids.length; a++) for (var b = a + 1; b < ids.length; b++) {
      var tr = part.map(function (c) { return c === ids[b] ? ids[a] : c; }), q = cmQ(g, tr);
      if (q > bq) { bq = q; best = tr; }
    }
    if (!best) break;
    part = best;
  }
  var map = {}, next = 0;
  return part.map(function (c) { if (!(c in map)) map[c] = next++; return map[c]; });
}
function cmLouvain(g, rnd) { return cmMerge(g, cmGreedy(g, rnd)); }
function cmGroups(part) {
  var out = {};
  part.forEach(function (c, v) { (out[c] = out[c] || []).push(v); });
  return Object.keys(out).map(function (c) { return out[c]; })
    .sort(function (a, b) { return b.length - a.length; });
}

if (typeof module !== 'undefined') module.exports = {
  cmQ: cmQ, cmEdgeBetw: cmEdgeBetw, cmGirvan: cmGirvan, cmBest: cmBest,
  cmGreedy: cmGreedy, cmMerge: cmMerge, cmLouvain: cmLouvain, cmGroups: cmGroups
};
