<template>
  <section class="apple-hero" aria-label="49">
    <TransitBackdrop />
    <nav aria-label="主导航">
      <div class="tabs mt-10">
        <RouterLink to="/">HOME</RouterLink>
        <RouterLink to="/articles">ARTICLES</RouterLink>
      </div>
    </nav>
    <canvas
      ref="canvas"
      role="button"
      tabindex="0"
      aria-pressed="false"
      aria-label="打开苹果，显示 49 标志"
    />
    <div ref="badge" class="route-badge">
      <RouterLink to="/articles" aria-label="49，进入文章列表">
        <img src="./route49.svg" alt="" draggable="false" />
      </RouterLink>
    </div>
    <div v-if="fallback" class="fruit" aria-hidden="true"></div>
  </section>
</template>

<script setup>
import TransitBackdrop from "./TransitBackdrop.vue";
import { onBeforeUnmount, onMounted, ref } from "vue";
const canvas = ref(null);
const badge = ref(null);
const fallback = ref(false);
let dispose;
onMounted(async () => {
  try {
    const { mountApple } = await import("./appleScene.js");
    if (canvas.value) dispose = mountApple(canvas.value, badge.value);
  } catch (error) {
    console.warn("Apple scene unavailable", error);
    fallback.value = true;
  }
});
onBeforeUnmount(() => dispose?.());
</script>

<style scoped>
.apple-hero {
  --diameter: min(27svh, 41.25vw);
  position: relative;
  height: 100svh;
  background: white;
  color: black;
  overflow: hidden;
}
.route-badge {
  position: absolute;
  top: 50%;
  left: 50%;
  width: calc(var(--diameter) * 0.76);
  transform: translate(-50%, -50%) scale(var(--reveal, 0));
  opacity: var(--reveal, 0);
  visibility: hidden;
}
canvas[aria-pressed="true"] + .route-badge {
  visibility: visible;
}
.route-badge a {
  display: block;
  border-radius: 50%;
}
.route-badge img {
  width: 100%;
}
canvas:focus-visible {
  outline: 2px solid #e51d32;
  outline-offset: -3px;
}
canvas {
  position: relative;
  width: 100%;
  height: 100%;
  display: block;
  touch-action: pan-y;
}
nav,
.links,
.tabs {
  display: flex;
  align-items: center;
}
nav {
  position: absolute;
  inset: 2.6% 4.3% auto;
  z-index: 1;
  justify-content: space-between;
  font:
    700 clamp(12px, 1.18vw, 22px)/1 Arial,
    sans-serif;
  letter-spacing: -0.045em;
}
svg {
  width: clamp(42px, 5.7vw, 110px);
}
.tabs {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  background: #eee;
  padding: 0.32em;
  border-radius: 4em;
  font-size: 0.60em;
}
.tabs a {
  padding: 0.55em 1.15em;
  border-radius: 4em;
  font-size: 1em;
}
.tabs .router-link-exact-active {
  background: black;
  color: white;
}
.links {
  gap: 3.3vw;
}
a:hover {
  opacity: 0.65;
}
.fruit {
  position: absolute;
  left: 50%;
  transform: translate(-50%, -50%);
  width: var(--diameter);
  pointer-events: none;
  top: 50%;
  aspect-ratio: 1.06;
  background: radial-gradient(
    circle at 80% 22%,
    white,
    #ddd 34%,
    #333 78%,
    #aaa
  );
  border-radius: 48% 48% 44% 44% / 43% 43% 57% 57%;
}
@media (max-width: 600px) {
  nav {
    font-size: 10px;
    inset: 24px 4% auto;
  }
  .tabs {
    left: 40%;
  }
  .tabs a {
    padding: 0.72em 0.75em;
  }
  .links {
    gap: 2vw;
  }
}
</style>
