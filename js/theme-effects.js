/* HTA Probability Lab — short Matrix transition. Purely decorative. */
(function () {
  'use strict';
  var active = null;
  var timer = null;
  var frame = null;
  var escapeHandler = null;
  var resizeHandler = null;
  var duration = 3000;
  var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZアイウエオカキクケコサシスセソタチツテト';
  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (timer !== null) clearTimeout(timer);
    timer = null;
    if (escapeHandler) document.removeEventListener('keydown', escapeHandler);
    if (resizeHandler) window.removeEventListener('resize', resizeHandler);
    escapeHandler = null;
    resizeHandler = null;
    if (active) active.remove();
    active = null;
  }
  function play() {
    stop();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.visibilityState === 'hidden') return;
    var layer = document.createElement('div');
    layer.className = 'hta-matrix-transition';
    layer.setAttribute('aria-hidden', 'true');
    var canvas = document.createElement('canvas');
    canvas.className = 'hta-matrix-transition-canvas';
    layer.appendChild(canvas);
    document.body.appendChild(layer);
    active = layer;
    var ctx = canvas.getContext('2d');
    if (!ctx) { stop(); return; }
    var width = 0, height = 0, columns = [], lastFrame = 0;
    function resize() {
      var scale = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = '#020905';
      ctx.fillRect(0, 0, width, height);
      columns = Array.from({length: Math.ceil(width / 20)}, function () {
        return -Math.random() * height / 16;
      });
    }
    function draw(now) {
      if (!active) return;
      if (now - lastFrame >= 42) {
        ctx.fillStyle = 'rgba(2, 9, 5, 0.17)';
        ctx.fillRect(0, 0, width, height);
        ctx.font = '17px Menlo, Consolas, monospace';
        columns.forEach(function (position, i) {
          var x = i * 20;
          var y = position * 20;
          ctx.fillStyle = Math.random() > 0.92 ? '#ddffe8' : '#1ee567';
          ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y);
          columns[i] = y > height + 80 && Math.random() > 0.965 ? -5 : position + 0.8 + Math.random() * 0.35;
        });
        lastFrame = now;
      }
      frame = requestAnimationFrame(draw);
    }
    layer.addEventListener('click', stop);
    escapeHandler = function (event) { if (event.key === 'Escape') stop(); };
    document.addEventListener('keydown', escapeHandler);
    resizeHandler = resize;
    window.addEventListener('resize', resizeHandler);
    resize();
    frame = requestAnimationFrame(draw);
    timer = setTimeout(stop, duration);
  }
  window.HTAMatrixRain = Object.freeze({play: play, stop: stop});
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') stop();
  });
}());
