"use strict";

(() => {
  const GLYPH = ".";
  const REVEAL_DURATION = 5600;
  const GLYPH_COLUMNS_MAX = 200;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const portrait = document.querySelector("#portrait");
  const context = portrait.getContext("2d", { willReadFrequently: true });
  const particles = document.querySelector("#particles");
  const particleContext = particles.getContext("2d");
  const frame = document.querySelector(".portrait-frame");
  const localReference = document.querySelector("#local-reference");
  const dedication = document.querySelector("#dedication");

  const image = new Image();
  let cells = [];
  let columns = 0;
  let rows = 0;
  let frameWidth = 0;
  let frameHeight = 0;
  let aspectRatio = 1.615;
  let startedAt = 0;
  let animationId = 0;
  let referenceStarted = false;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function smoothstep(value) {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hash(x, y) {
    const value = Math.sin(x * 127.1 + y * 311.7 + 29.3) * 43758.5453;
    return value - Math.floor(value);
  }

  function resizeCanvases() {
    const rect = frame.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(width / aspectRatio));
    if (width === frameWidth && height === frameHeight) return false;

    frameWidth = width;
    frameHeight = height;
    portrait.width = width;
    portrait.height = height;
    particles.width = width;
    particles.height = height;
    columns = clamp(Math.floor(rect.width / 3.8), 80, GLYPH_COLUMNS_MAX);
    rows = Math.max(32, Math.round(columns / aspectRatio));
    return true;
  }

  function sampleWholePhoto() {
    if (!image.complete || !image.naturalWidth || !columns || !rows) return;

    const sample = document.createElement("canvas");
    sample.width = columns;
    sample.height = rows;
    const sampleContext = sample.getContext("2d", { willReadFrequently: true });
    sampleContext.drawImage(image, 0, 0, columns, rows);

    const pixels = sampleContext.getImageData(0, 0, columns, rows).data;
    cells = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const index = (y * columns + x) * 4;
        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
        cells.push({
          x,
          y,
          red,
          green,
          blue,
          tone: clamp((luminance - 8) * 1.7, 0, 255) / 255,
          revealAt: hash(x, y)
        });
      }
    }
  }

  function photoColor(cell, alpha) {
    const luminance = cell.red * 0.2126 + cell.green * 0.7152 + cell.blue * 0.0722;
    const channel = (value) => {
      const saturated = clamp(luminance + (value - luminance) * 1.65, 0, 255);
      return Math.round(Math.pow(saturated / 255, 0.62) * 255);
    };
    return `rgba(${channel(cell.red)}, ${channel(cell.green)}, ${channel(cell.blue)}, ${alpha})`;
  }

  function drawPortrait(progress, now) {
    context.clearRect(0, 0, frameWidth, frameHeight);
    if (!cells.length) return;

    const cellWidth = frameWidth / columns;
    const cellHeight = frameHeight / rows;
    const shimmer = reducedMotion.matches ? 1 : 0.93 + Math.sin(now / 1250) * 0.07;
    context.textAlign = "center";
    context.textBaseline = "middle";
    let activeSize = -1;

    for (const cell of cells) {
      const reveal = progress >= 1 ? 1 : (progress - cell.revealAt * 0.82) / 0.18;
      if (reveal <= 0) continue;

      const alpha = smoothstep(reveal) * (0.9 + cell.tone * 0.1) * shimmer;
      context.fillStyle = photoColor(cell, alpha);
      const sizeBucket = Math.round(cell.tone * 12);
      if (sizeBucket !== activeSize) {
        activeSize = sizeBucket;
        context.font = `${Math.max(4, cellHeight * (1.7 + sizeBucket / 12 * 1.1))}px "Cascadia Code", "SFMono-Regular", Consolas, monospace`;
      }
      context.fillText(
        GLYPH,
        (cell.x + 0.5) * cellWidth,
        (cell.y + 0.52) * cellHeight
      );
    }

    const blinkElapsed = now - (startedAt + REVEAL_DURATION + 1800);
    if (!reducedMotion.matches && progress >= 1 && blinkElapsed >= 0 && blinkElapsed < 780) {
      const lid = Math.sin((blinkElapsed / 780) * Math.PI);
      const bandHeight = frameHeight * 0.09 * lid;
      const y = frameHeight * 0.46 - bandHeight / 2;
      const gradient = context.createLinearGradient(0, y, 0, y + bandHeight);
      gradient.addColorStop(0, "rgba(5, 5, 7, 0)");
      gradient.addColorStop(0.4, `rgba(5, 5, 7, ${0.9 * lid})`);
      gradient.addColorStop(0.6, `rgba(5, 5, 7, ${0.9 * lid})`);
      gradient.addColorStop(1, "rgba(5, 5, 7, 0)");
      context.fillStyle = gradient;
      context.fillRect(0, y, frameWidth, bandHeight);
    }
  }

  function drawParticles(now, progress) {
    particleContext.clearRect(0, 0, frameWidth, frameHeight);
    if (reducedMotion.matches || progress < 0.12) return;

    const count = Math.min(42, Math.max(18, Math.floor(frameWidth / 42)));
    for (let i = 0; i < count; i += 1) {
      const drift = (now / (6800 + i * 70)) % 1;
      const x = (hash(i, 2) + Math.sin(now / 1800 + i) * 0.012) * frameWidth;
      const y = ((hash(i, 5) - drift + 1) % 1) * frameHeight;
      const alpha = 0.16 + (Math.sin(now / 490 + i * 3) + 1) * 0.15;
      particleContext.fillStyle = `rgba(231, 199, 139, ${alpha})`;
      particleContext.beginPath();
      particleContext.arc(x, y, i % 7 === 0 ? 1.7 : 1, 0, Math.PI * 2);
      particleContext.fill();
    }
  }

  function render(now) {
    const progress = reducedMotion.matches
      ? 1
      : clamp((now - startedAt) / REVEAL_DURATION, 0, 1);

    drawPortrait(progress, now);
    drawParticles(now, progress);
    if (progress === 1) dedication.classList.add("is-visible");
    if (!reducedMotion.matches) animationId = window.requestAnimationFrame(render);
  }

  function startAnimation() {
    window.cancelAnimationFrame(animationId);
    startedAt = performance.now();
    dedication.classList.remove("is-visible");
    if (reducedMotion.matches) {
      drawPortrait(1, startedAt);
      dedication.classList.add("is-visible");
      return;
    }
    animationId = window.requestAnimationFrame(render);
  }

  function preparePortrait() {
    if (!image.complete || !image.naturalWidth) return;
    aspectRatio = image.naturalWidth / image.naturalHeight;
    resizeCanvases();
    sampleWholePhoto();
    startAnimation();
  }

  function useReferencePhoto() {
    if (referenceStarted) return;
    referenceStarted = true;
    image.onload = preparePortrait;
    image.onerror = () => console.error("Could not load assets/eyes-reference.jpg.");
    image.src = localReference.currentSrc || localReference.src;
  }

  localReference.addEventListener("load", useReferencePhoto);
  localReference.addEventListener("error", () => console.error("Could not load assets/eyes-reference.jpg."));
  if (localReference.complete && localReference.naturalWidth) useReferencePhoto();

  const resizeObserver = new ResizeObserver(() => {
    if (!image.naturalWidth || !resizeCanvases()) return;
    sampleWholePhoto();
    drawPortrait(1, performance.now());
  });
  resizeObserver.observe(frame);
})();
