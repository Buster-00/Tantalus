<template>
  <div ref="sectionRef" class="relative w-full overflow-hidden">
    <div ref="trackRef" class="flex w-max min-w-full items-start will-change-transform">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const props = defineProps({
  // 每纵向滚动 1px 对应的横向位移
  speed: { type: Number, default: 1 },
});

const sectionRef = ref(null);
const trackRef = ref(null);
let observer;
let animation;

function distance() {
  return Math.max(0, trackRef.value.scrollWidth - sectionRef.value.clientWidth);
}

function syncScroll() {
  if (!distance()) {
    animation?.revert();
    animation = null;
    return;
  }

  if (!animation) {
    // 由 GSAP 在组件外预留滚动距离，组件本身随最高的子元素撑开。
    animation = gsap.to(trackRef.value, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.value,
        start: "top top",
        end: () => "+=" + distance() / Math.max(0.1, props.speed),
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
  }
  ScrollTrigger.refresh();
}

onMounted(() => {
  observer = new ResizeObserver(syncScroll);
  observer.observe(trackRef.value);
  observer.observe(sectionRef.value);
});

watch(() => props.speed, syncScroll, { flush: "post" });

onBeforeUnmount(() => {
  observer?.disconnect();
  animation?.revert();
});
</script>
