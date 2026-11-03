<script setup>
import { onMounted, onUnmounted, useTemplateRef } from "vue";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const props = defineProps({
  distance: { type: Number, required: false, default: 100 },
  direction: { type: String, required: false, default: "vertical" },
  reverse: { type: Boolean, required: false, default: false },
  duration: { type: Number, required: false, default: 0.8 },
  ease: { type: [String, Function], required: false, default: "power3.out" },
  initialOpacity: { type: Number, required: false, default: 0 },
  animateOpacity: { type: Boolean, required: false, default: true },
  scale: { type: Number, required: false, default: 1 },
  threshold: { type: Number, required: false, default: 0.1 },
  delay: { type: Number, required: false, default: 0 },
  className: { type: String, required: false, default: "" },
});

const emit = defineEmits(["complete"]);

const containerRef = useTemplateRef("containerRef");

// 只保存本实例自己的 tween / trigger，
// 避免卸载时误杀页面上其他组件的 ScrollTrigger
let tween = null;
let trigger = null;

function build() {
  const el = containerRef.value;
  if (!el) return;

  destroy();

  const axis = props.direction === "horizontal" ? "x" : "y";
  const offset = props.reverse ? -props.distance : props.distance;
  const startPct = (1 - props.threshold) * 100;

  gsap.set(el, {
    [axis]: offset,
    scale: props.scale,
    opacity: props.animateOpacity ? props.initialOpacity : 1,
  });

  tween = gsap.to(el, {
    [axis]: 0,
    scale: 1,
    opacity: 1,
    duration: props.duration,
    ease: props.ease,
    delay: props.delay,
    onComplete: () => emit("complete"),
    scrollTrigger: {
      trigger: el,
      start: `top ${startPct}%`,
      toggleActions: "play none none none",
      once: true,
    },
  });

  trigger = tween.scrollTrigger;
}

function destroy() {
  if (trigger) {
    trigger.kill();
    trigger = null;
  }
  if (tween) {
    tween.kill();
    tween = null;
  }
}

onMounted(build);
onUnmounted(destroy);
</script>

<template>
  <div ref="containerRef" :class="`animated-content ${props.className}`">
    <slot />
  </div>
</template>
