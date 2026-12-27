// bubbahflow · IBESpin(host): "Lichtspoor". Drie strengen dots draaien van links naar rechts als spiraal om de knop,
// dik en wit bij de kop en dun uitlopend in rood, met vonkjes eromheen. Een lichtveeg loopt mee over het glas
// en aan het eind licht de knop één keer op.
// host = <span class="spin"> om de knop heen. Speelt af zodra de knop in beeld is en herhaalt elke opt.every seconden.
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RED = [232, 52, 66], WHITE = [255, 240, 234], DEEP = [110, 16, 26], PI2 = 6.283;
  var clamp = function (x) { return Math.min(1, Math.max(0, x)); };
  var mix = function (a, b, t) { return 'rgb(' + ((a[0] + (b[0] - a[0]) * t) | 0) + ',' + ((a[1] + (b[1] - a[1]) * t) | 0) + ',' + ((a[2] + (b[2] - a[2]) * t) | 0) + ')'; };
  var heatCol = function (h) { return h < 0.5 ? mix(DEEP, RED, h / 0.5) : mix(RED, WHITE, (h - 0.5) / 0.5); };
  var glide = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }; // rustig weg, zacht landen
  var rnd = function (i, k) { var s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

  function IBESpin(host, opt) {
    opt = Object.assign({ wait: 0, every: 7, dur: 2.9, turns: 2.5, strands: 3, trail: 0.55, gap: 12, sparks: 70, gusts: 30 }, opt || {});
    var btn = host.querySelector('.btn'), cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    host.appendChild(cv);
    var PAD = 46, PADX = 96, dpr = 1, bw = 0, bh = 0, start = -1, hit = false, seen = false, timer = 0, PER = 150;

    function size() {
      bw = btn.offsetWidth; bh = btn.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
      cv.style.left = -PADX + 'px'; cv.style.top = -PAD + 'px'; cv.style.width = bw + PADX * 2 + 'px'; cv.style.height = bh + PAD * 2 + 'px';
      cv.width = (bw + PADX * 2) * dpr; cv.height = (bh + PAD * 2) * dpr;
    }
    function onPlate(x, y) { // ligt dit punt op de knop zelf (een pil)?
      var r = bh / 2, cx = Math.min(bw - r, Math.max(r, x));
      return (x - cx) * (x - cx) + (y - r) * (y - r) < r * r;
    }
    function dot(x, y, z, a, r, heat) {
      // achter de knop langs: door het glas heen nog net te zien
      if (z < 0 && onPlate(x, y)) a *= 0.16;
      if (a < 0.02) return;
      var depth = (z + 1) / 2; r *= 0.55 + depth * 0.6;
      ctx.globalAlpha = a * (0.35 + depth * 0.65); ctx.fillStyle = heatCol(clamp(heat));
      ctx.fillRect(PADX + x - r, PAD + y - r, r * 2, r * 2);
    }
    function frame(now) {
      if (start < 0) return;
      var t = (now - start) / 1000, g = clamp(t / opt.dur), W = bw + PADX * 2, H = bh + PAD * 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var head = -0.05 + glide(g) * (1.1 + opt.trail), cy = bh / 2, RY = bh / 2 + opt.gap, x0 = -10, span = bw + 20, k = bh / 40;
      for (var st = 0; st < opt.strands; st++) for (var j = 0; j < PER; j++) {
        var u = j / PER, s = head - u * opt.trail;
        if (s < 0 || s > 1) continue;
        var th = s * opt.turns * PI2 + st * PI2 / opt.strands, v = 1 - u;
        dot(x0 + s * span, cy + Math.sin(th) * RY, Math.cos(th), Math.pow(v, 1.6) * clamp(s / 0.05) * clamp((1 - s) / 0.05), (0.4 + 2.2 * v * v) * k, 0.35 + 0.65 * v);
      }
      for (var i = 0; i < opt.sparks; i++) { // vonkjes die van het spoor af springen en knipperen
        var u2 = rnd(i, 4), s2 = head - u2 * 0.5;
        if (s2 < 0 || s2 > 1 || Math.sin(t * 18 + i) < 0) continue;
        var t2 = s2 * opt.turns * PI2 + rnd(i, 5) * PI2;
        dot(x0 + s2 * span, cy + Math.sin(t2) * (RY + u2 * rnd(i, 6) * 24 * k), Math.cos(t2), (1 - u2) * 0.8, 0.7 * k, 0.9);
      }
      // windvlagen: rode strepen van stippen die boven, onder en langs de uiteinden van links naar rechts meewaaien
      for (var w = 0; w < opt.gusts; w++) {
        var side = w % 2 ? 1 : -1, lane = bh / 2 + 7 + rnd(w, 7) * (PAD - 12), len = 0.1 + rnd(w, 8) * 0.16;
        var pos = head * (1.05 + rnd(w, 9) * 0.5) - rnd(w, 10) * 0.45, n = 16;
        for (var q = 0; q < n; q++) {
          var f = q / n, sx = pos - f * len;
          if (sx < 0 || sx > 1) continue;
          var gx = -PADX + 6 + sx * (bw + PADX * 2 - 12), edge = clamp(sx / 0.12) * clamp((1 - sx) / 0.12);
          var gy = cy + side * lane + Math.sin(sx * 9 + w) * 5 * k;
          dot(gx, gy, 0.3, (1 - f) * edge * (0.35 + rnd(w, 11) * 0.5), (0.5 + (1 - f) * 0.9) * k, 0.22 + (1 - f) * 0.4);
        }
      }
      ctx.globalAlpha = 1;
      // de lichtveeg over het glas loopt gelijk op met de kop
      btn.style.setProperty('--sheen', (clamp(head) * 140 - 20).toFixed(1) + '%');
      btn.style.setProperty('--sheen-a', (clamp(head / 0.1) * clamp((1.02 - head) / 0.12) * 0.5).toFixed(3));
      if (!hit && g > 0.8) { hit = true; btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); }
      if (t < opt.dur + 0.1) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W, H); btn.style.setProperty('--sheen-a', 0); start = -1; }
    }
    function play() {
      if (reduce || start >= 0 || !seen || document.hidden) return;
      size(); hit = false; start = performance.now(); requestAnimationFrame(frame);
    }
    function arm() { clearInterval(timer); timer = setInterval(play, opt.every * 1000); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var was = seen; seen = en[0].isIntersecting;
        if (seen && !was) setTimeout(function () { play(); arm(); }, 700 + opt.wait * 1000);
        if (!seen) clearInterval(timer);
      }, { threshold: 0.9 }).observe(btn);
    } else { seen = true; setTimeout(play, 900); arm(); }
    host.spinAt = function (q) { size(); hit = true; var n = performance.now(); start = n - q * opt.dur * 1000; frame(n); start = -1; }; // voor testen: een stilstaand moment
    host.spinPlay = function () { seen = true; start = -1; play(); }; // voor testen
  }
  window.IBESpin = IBESpin;
})();
