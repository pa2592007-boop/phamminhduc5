(function () {
  const VALID_THEMES = ['aurora', 'gold', 'vintage', 'royal'];
  const params = new URLSearchParams(window.location.search);
  const urlTheme = params.get('theme');
  let initialTheme = VALID_THEMES.includes(urlTheme)
    ? urlTheme
    : localStorage.getItem('pmd_theme') || 'aurora';
  if (!VALID_THEMES.includes(initialTheme)) initialTheme = 'aurora';
  document.documentElement.setAttribute('data-theme', initialTheme);
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inject Hero Quick Stats Strip on index.html
  const heroCopy = document.querySelector('.hero-copy');
  if (heroCopy && !heroCopy.querySelector('.hero-stats-row')) {
    const stats = document.createElement('div');
    stats.className = 'hero-stats-row';
    stats.innerHTML = `
      <div class="h-stat-card">
        <span class="h-stat-num">06 / 06</span>
        <span class="h-stat-lbl">Dự án hoàn chỉnh</span>
      </div>
      <div class="h-stat-card">
        <span class="h-stat-num">49+</span>
        <span class="h-stat-lbl">Minh chứng &amp; Poster</span>
      </div>
      <div class="h-stat-card">
        <span class="h-stat-num">10 Nguồn</span>
        <span class="h-stat-lbl">Học thuật Q1 / Quốc gia</span>
      </div>
    `;
    heroCopy.appendChild(stats);
  }

  // 2. Inject Live Floating Theme Switcher Dock (4 Hot Themes)
  const THEMES = [
    { id: 'aurora', label: 'Aurora Cyber', color: 'linear-gradient(135deg,#38BDF8,#A855F7)' },
    { id: 'gold', label: 'Obsidian Gold', color: 'linear-gradient(135deg,#FDE68A,#EA580C)' },
    { id: 'vintage', label: 'Nhân Văn Editorial', color: 'linear-gradient(135deg,#B45309,#15803D)' },
    { id: 'royal', label: 'Royal Blue', color: 'linear-gradient(135deg,#185CFF,#60A5FA)' }
  ];

  const currentTheme = () => document.documentElement.getAttribute('data-theme') || 'aurora';

  const dock = document.createElement('div');
  dock.className = 'theme-dock';
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', 'Chọn giao diện Portfolio');
  dock.innerHTML =
    `<span class="theme-dock-label">✨ Giao diện:</span>` +
    THEMES.map(
      (t) => `
      <button type="button" class="theme-chip ${currentTheme() === t.id ? 'active' : ''}" data-set-theme="${t.id}">
        <span class="theme-dot" style="background:${t.color}"></span>
        <span>${t.label}</span>
      </button>`
    ).join('');
  document.body.appendChild(dock);

  dock.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-set-theme');
      document.documentElement.setAttribute('data-theme', chosen);
      localStorage.setItem('pmd_theme', chosen);
      dock.querySelectorAll('.theme-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // 3. Ambient Starlight / Sparkle Particle Canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-canvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const particles = [];

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 48; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.1 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.45 - 0.1,
      a: Math.random() * 0.7 + 0.2
    });
  }

  const drawParticles = () => {
    ctx.clearRect(0, 0, w, h);
    const th = currentTheme();
    const color =
      th === 'gold'
        ? '251, 191, 36'
        : th === 'aurora'
        ? '125, 211, 252'
        : '255, 255, 255';

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, ${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(drawParticles);
  };
  drawParticles();

  // 4. 3D Interactive Hover Tilt on Portrait Card
  const portraitCard = document.querySelector('.portrait-card');
  if (portraitCard) {
    portraitCard.addEventListener('mousemove', (e) => {
      const rect = portraitCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitCard.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) scale(1.02)`;
    });
    portraitCard.addEventListener('mouseleave', () => {
      portraitCard.style.transform = '';
    });
  }

  // 5. Smooth Scroll Reveal
  const revealTargets = document.querySelectorAll('.sol-card, .creation-row, .skill-pillar, .challenge-row, .ev-card');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealTargets.forEach((el) => {
      el.classList.add('reveal-item');
      io.observe(el);
    });
  }

  // 6. Lightbox Zoom for all .ev-card elements
  const cards = document.querySelectorAll('.ev-card[data-full]');
  if (cards.length > 0) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <button class="lightbox-close" aria-label="Đóng">&times;</button>
      <div class="lightbox-inner">
        <img src="" alt="" />
        <div class="lightbox-cap"></div>
      </div>
    `;
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.lightbox-cap');
    const lbClose = lb.querySelector('.lightbox-close');

    const closeLb = () => {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    };

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const src = card.getAttribute('data-full');
        const cap = card.getAttribute('data-caption') || '';
        lbImg.src = src;
        lbImg.alt = cap;
        lbCap.textContent = cap;
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });

    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
    });
  }

  // 7. Filter buttons on du-an.html
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const projectRows = document.querySelectorAll('.creation-row[data-group]');
  if (filterBtns.length > 0 && projectRows.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const f = btn.getAttribute('data-filter');
        projectRows.forEach((row) => {
          if (f === 'all' || row.getAttribute('data-group') === f) {
            row.style.display = '';
          } else {
            row.style.display = 'none';
          }
        });
      });
    });
  }
});
