<template>
  <Hero />
  <About />
  <Features />
  <StoryCard />
</template>

<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import StoryCard from "@/components/StoryCard.vue";
import About from "@/components/About.vue";
import Features from "@/components/Features.vue";
import Contact from "@/components/Contact.vue";
import Hero from "@/components/Hero.vue";

gsap.registerPlugin(ScrollToPlugin);

// 滚动超过视口高度的这个比例 → 触发切换
const SWITCH_RATIO = 0.25;
// 过渡时长（秒）
const DURATION = 0.85;
// 过渡结束后的冷却（ms），避免立刻二次触发
const COOLDOWN = 650;

// "#about"（开始生存战略那一屏）在文档中的纵向位置
let aboutTop = 0;

// 当前"所在页"：只允许在 Hero / About 之间来回切换
let canGoDown = true;
let canGoUp = true;

// 冷却截止时间（时间戳，天然不会卡死）
let cooldownUntil = 0;

// 当前过渡 tween
let tween = null;
// 过渡方向：1 = 向下，-1 = 向上
let snapDir = 0;

function measure() {
  const about = document.getElementById("about");
  if (!about) return;
  // rect + scrollY 得到文档坐标，不受 offsetParent 影响
  aboutTop = about.getBoundingClientRect().top + window.scrollY;
}

function snapTo(targetY, direction) {
  if (direction === "down") {
    canGoDown = false;
    canGoUp = true;
    snapDir = 1;
  } else {
    canGoUp = false;
    canGoDown = true;
    snapDir = -1;
  }

  cooldownUntil = performance.now() + DURATION * 1000 + COOLDOWN;

  tween?.kill();
  tween = gsap.to(window, {
    duration: DURATION,
    ease: "power2.inOut",
    overwrite: true,
    // autoKill: false → 不让同向滚动惯性把动画顶掉
    scrollTo: { y: targetY, autoKill: false },
    onComplete: () => {
      tween = null;
    },
    onInterrupt: () => {
      tween = null;
    },
  });
}

// 只有"反向"手势才允许打断过渡（同向惯性不打断，否则一滑就被顶掉）
function handleWheel(event) {
  if (!tween) return;
  const wheelDir = event.deltaY > 0 ? 1 : -1;
  if (wheelDir === snapDir) return;

  tween.kill();
  tween = null;
  cooldownUntil = performance.now() + 300;
}

function handleScroll() {
  if (tween) return;
  if (performance.now() < cooldownUntil) return;
  if (aboutTop <= 0) return;

  const y = window.scrollY;
  const edge = window.innerHeight * SWITCH_RATIO;

  // 向下：Hero → About
  if (canGoDown && y > edge) {
    snapTo(aboutTop, "down");
    return;
  }

  // 向上：About → Hero
  if (canGoUp && y < aboutTop - edge) {
    snapTo(0, "up");
  }
}

let resizeTimer;
let settleTimer;

function handleResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(measure, 150);
}

onMounted(() => {
  measure();
  // 等字体、图片、ScrollTrigger 的 pin 布局稳定后再测一次
  settleTimer = setTimeout(measure, 600);

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("wheel", handleWheel, { passive: true });
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("wheel", handleWheel);
  window.removeEventListener("resize", handleResize);
  clearTimeout(resizeTimer);
  clearTimeout(settleTimer);
  tween?.kill();
  tween = null;
});
</script>

<style scoped>

</style>
