/* Scroll-driven intro (video frames drawn to a canvas) and the matrix rain behind the home page. */
const INTRO_FRAMES = 88;
const introSrc = (i) => `assets/intro/f${String(i).padStart(3, '0')}.jpg`;
const clamp01 = (n) => Math.min(1, Math.max(0, n));

function ScrollIntro() {
  const wrapRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const hintRef = React.useRef(null);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const images = [];
    let raf = 0;

    function draw() {
      raf = 0;
      const wrap = wrapRef.current;
      const range = wrap.offsetHeight - window.innerHeight;
      const p = still || range <= 0 ? 0 : clamp01(-wrap.getBoundingClientRect().top / range);
      let i = Math.round(p * (INTRO_FRAMES - 1));
      // fall back to the nearest earlier frame that has arrived
      while (i > 0 && !(images[i] && images[i].naturalWidth)) i--;
      const img = images[i];
      hintRef.current.style.opacity = p > 0.03 || still ? 0 : 1;
      if (!img || !img.naturalWidth) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);

      const cover = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      // On tall screens show the whole scene first, then fill the screen as the dive begins.
      const fit = Math.min(cover, (w / img.naturalWidth) * 1.15);
      const scale = fit + (cover - fit) * clamp01((p - 0.2) / 0.3);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      // lean toward the laptop screen on the way in
      const focus = 0.5 + 0.22 * clamp01(p / 0.3) * (1 - clamp01((p - 0.55) / 0.2));
      const dx = Math.min(0, Math.max(w - dw, w / 2 - dw * focus));
      ctx.globalAlpha = 1 - clamp01((p - 0.93) / 0.07) * 0.85;
      ctx.drawImage(img, dw <= w ? (w - dw) / 2 : dx, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }

    const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
    for (let i = 0; i < (still ? 1 : INTRO_FRAMES); i++) {
      const img = new Image();
      img.onload = schedule;
      img.src = introSrc(i);
      images[i] = img;
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={wrapRef} className={still ? 'intro intro-still' : 'intro'} aria-label="I sell AI. Build AI. Teach AI. 702-583-9596">
      <div className="intro-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div ref={hintRef} className="intro-hint" aria-hidden="true">Scroll to enter</div>
      </div>
    </section>
  );
}

function MatrixRain() {
  const ref = React.useRef(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const glyphs = 'アイウエオカキクケコサシスセソ0123456789ABCDEF';
    const size = 16;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let drops = [], timer = 0;

    function step() {
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${size}px monospace`;
      drops.forEach((y, col) => {
        ctx.fillStyle = Math.random() > 0.97 ? '#d1fae5' : '#22c55e';
        ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], col * size, y * size);
        drops[col] = y * size > canvas.height && Math.random() > 0.975 ? 0 : y + 1;
      });
    }
    function reset() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drops = Array.from({ length: Math.ceil(canvas.width / size) }, () => (Math.random() * canvas.height / size) | 0);
      for (let i = 0; i < 40; i++) step();
    }
    reset();
    if (!still) timer = window.setInterval(() => { if (!document.hidden) step(); }, 60);
    window.addEventListener('resize', reset);
    return () => { window.clearInterval(timer); window.removeEventListener('resize', reset); };
  }, []);

  return <canvas ref={ref} className="matrix-rain" aria-hidden="true" />;
}

Object.assign(window, { ScrollIntro, MatrixRain });
