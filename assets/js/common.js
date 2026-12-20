// Trang trí chung: mây, sao lấp lánh, nền mây; năm ở chân trang.
(function () {
  const SPARK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z" fill="#fff"/></svg>';

  function decorate() {
    // data-clouds='[[rộng, top, "left"|"right", vị trí, lớp, độ mờ], ...]'
    document.querySelectorAll('[data-clouds]').forEach((el) => {
      JSON.parse(el.dataset.clouds).forEach(([w, top, side, pos, cls = '', op = 1]) => {
        const d = document.createElement('div');
        d.className = 'cloud ' + cls;
        d.setAttribute('aria-hidden', 'true');
        d.style.cssText = `width:${w}px;top:${top};${side}:${pos};opacity:${op}`;
        d.innerHTML = '<img src="assets/img/cloud.svg" alt="">';
        el.prepend(d);
      });
    });
    // data-sparks='[[top, left, cỡ], ...]'
    document.querySelectorAll('[data-sparks]').forEach((el) => {
      JSON.parse(el.dataset.sparks).forEach(([top, left, s]) => {
        const d = document.createElement('div');
        d.className = 'spark';
        d.style.cssText = `top:${top};left:${left};width:${s}px;height:${s}px;animation-delay:${(Math.random() * 2).toFixed(1)}s`;
        d.innerHTML = SPARK;
        el.prepend(d);
      });
    });
    // Nền mây ở đáy một khối: data-floor="#màu"
    document.querySelectorAll('[data-floor]').forEach((el, idx) => {
      const fill = el.dataset.floor;
      let back = '', front = '';
      for (let i = 0, x = -40; x < 1520; i++, x += 90) back += `<circle cx="${x}" cy="${120 + (i % 3) * 12}" r="${64 + (i * 37) % 30}"/>`;
      for (let i = 0, x = -20; x < 1500; i++, x += 70) front += `<circle cx="${x}" cy="${150 + (i % 2) * 12}" r="${52 + (i * 29) % 26}"/>`;
      el.insertAdjacentHTML('beforeend',
        `<svg class="cloud-floor" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs><filter id="fs${idx}"><feGaussianBlur stdDeviation="2.4"/></filter></defs>
          <g fill="#fff" opacity=".7" filter="url(#fs${idx})">${back}</g>
          <g fill="${fill}">${front}<rect x="-100" y="160" width="1640" height="50"/></g></svg>`);
    });
    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  document.addEventListener('DOMContentLoaded', decorate);
})();
