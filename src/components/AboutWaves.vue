<template>
  <div class="wave-layer" aria-hidden="true">
    <canvas ref="canvas" class="waves" />
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";

// Adapted from the supplied AWaves example by Antoine Wodniack.
const canvas = ref(null);
let dispose;
onMounted(() => {
  const el = canvas.value;
  const ctx = el.getContext("2d");
  if (!ctx) return;
  const noise = new ImprovedNoise();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value) => Math.min(100, Math.max(-100, value));
  let width,
    height,
    lines,
    frame,
    lastTime = 0;
  let mouse,
    visible = false;

  function track(e) {
    if (!visible || motion.matches) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!mouse) mouse = { x, y, sx: x, sy: y, dx: 0, dy: 0 };
    mouse.dx += x - mouse.x;
    mouse.dy += y - mouse.y;
    mouse.x = x;
    mouse.y = y;
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    if (mouse) {
      mouse.sx += (mouse.x - mouse.sx) * 0.1;
      mouse.sy += (mouse.y - mouse.sy) * 0.1;
      mouse.dx = clamp(mouse.dx * 0.9);
      mouse.dy = clamp(mouse.dy * 0.9);
    }
    for (const points of lines) {
      for (const [i, p] of points.entries()) {
        const angle =
          noise.noise(
            (p.x + time * 0.0125) * 0.002,
            (p.y + time * 0.005) * 0.0015,
            0.37,
          ) * 12;
        if (mouse) {
          const distance = Math.hypot(p.x - mouse.sx, p.y - mouse.sy);
          if (distance < 175) {
            const force = (175 - distance) * 0.000072;
            p.vx += mouse.dx * force;
            p.vy += mouse.dy * force;
          }
        }
        p.vx = (p.vx - p.ox * 0.005) * 0.925;
        p.vy = (p.vy - p.oy * 0.005) * 0.925;
        p.ox = clamp(p.ox + p.vx * 2);
        p.oy = clamp(p.oy + p.vy * 2);
        const x = p.x + 32 * Math.cos(angle) + p.ox;
        const y = p.y + 16 * Math.sin(angle) + p.oy;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
  function resize() {
    width = el.clientWidth;
    height = el.clientHeight;
    const ratio = Math.min(window.devicePixelRatio, 2);
    el.width = Math.round(width * ratio);
    el.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.strokeStyle = "#89939e";
    ctx.lineWidth = 1;
    lines = [];
    for (let x = -140; x <= width + 140; x += 10) {
      const points = [];
      for (let y = -128; y <= height + 160; y += 32)
        points.push({ x, y, ox: 0, oy: 0, vx: 0, vy: 0 });
      lines.push(points);
    }
    draw(performance.now());
  }
  function tick(time) {
    if (time - lastTime >= 16) {
      draw(time);
      lastTime = time;
    }
    frame = requestAnimationFrame(tick);
  }
  function playback() {
    cancelAnimationFrame(frame);
    mouse = null;
    if (visible && !motion.matches && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  });
  viewport.observe(el);
  window.addEventListener("pointermove", track, { passive: true });
  motion.addEventListener("change", playback);
  document.addEventListener("visibilitychange", playback);
  playback();
  dispose = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    viewport.disconnect();
    window.removeEventListener("pointermove", track);
    motion.removeEventListener("change", playback);
    document.removeEventListener("visibilitychange", playback);
  };
});
onBeforeUnmount(() => dispose?.());
</script>

<style scoped>
.wave-layer {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}
.waves {
  position: sticky;
  inset: 0;
  width: 100%;
  height: 100dvh;
  pointer-events: none;
  z-index: -1;
  mask-image: linear-gradient(
    to right,
    black,
    rgba(0, 0, 0, 0.42) 35%,
    rgba(0, 0, 0, 0.42) 65%,
    black
  );
}
</style>
