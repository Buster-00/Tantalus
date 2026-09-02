<template>
  <div class="relative h-dvh w-screen overflow-x-hidden">
    <div
      v-if="loading"
      class="flex-center absolute z-[100] h-dvw w-screen overflow-hidden bg-violet-50"
    >
      <div class="three-body">
        <div class="three-body__dot"></div>
        <div class="three-body__dot"></div>
        <div class="three-body__dot"></div>
      </div>
    </div>

    <div
      id="video-frame"
      ref="vantaContainer"
      class="relative z-10 h-dvh w-screen overflow-hidden rounded-lg bg-black"
    >
      <div class="absolute left-0 top-0 z-40 size-full">
        <div
          class="flex flex-col items-center justify-center h-full px-80 sm:px-100 py-10 -translate-x-[10%]"
        >
          <div class="max-w-full">
            <h1 class="special-font hero-heading text-blue-100 split" >
              你好，骑士团长
            </h1>
            <p class="mb-5 mt-8 font-robert-regular text-blue-100 text-left max-w-128 px-3 split">
              每个人都有属于自己的一片森林，迷失的人迷失了，相逢的人会再相逢。
            </p>
          </div>

          <div class="mb-10 w-full px-80 -translate-x-[10%]">
            <Button
              id="watch-trailer"
              title="窥视内心"
              container-class="flex justify-center items-start"
              @click="handleHeartClick"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import gsap from "gsap";
import { ScrollTrigger, SplitText } from "gsap/all";
import Button from "./Button.vue";
import VANTA from 'vanta/dist/vanta.dots.min.js';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);
gsap.registerPlugin(SplitText);

const hasClicked = ref(false);
const loading = ref(false);
const nextVdRef = ref(null);
const isRotated = ref(false);
const rotateAmount = ref(0);
const vantaContainer = ref(null);
let vantaEffect = null;

const handleVantaBackground = () => {
  const config = {
    color: 0x3a86ff,
    backgroundColor: 0x0a0a1a,
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
    minHeight: 200.00,
    minWidth: 1000.00,
    scale: 1.00,
    scaleMobile: 1.00
  };

  if (vantaContainer.value) {
      vantaEffect = VANTA({
        el: vantaContainer.value,
        THREE: THREE,
        ...config
      });
    }
}

const handleSplitText = () => {
  let split = SplitText.create(".split", { type: "words, chars" });

  gsap.from(split.chars, {
    duration: 1,
    y: 100,
    autoAlpha: 0,
    stagger: 0.05
  })
}

const handleHeartClick = () => {
  isRotated.value = !isRotated.value;
  // 每次累加正向角度，确保始终顺时针旋转
  rotateAmount.value += isRotated.value ? 300 : 60;
  gsap.to("#next-video", {
    rotate: rotateAmount.value,
    duration: 1,
    ease: "power1.inOut",
  });
};

watch(hasClicked, (val) => {
  if (!val) return;

  gsap.set("#next-video", { visibility: "visible" });
  gsap.to("#next-video", {
    transformOrigin: "center center",
    scale: 1,
    width: "100%",
    height: "100%",
    duration: 1,
    ease: "power1.inOut",
    onStart: () => nextVdRef.value?.play(),
  });
  gsap.from("#current-video", {
    transformOrigin: "center center",
    scale: 0,
    duration: 1.5,
    ease: "power1.inOut",
  });
});

onMounted(() => {
  // 初始化vanta背景
  handleVantaBackground()

  // 播放文字动画
  handleSplitText()

  // 初始化视频帧
  gsap.set("#video-frame", {
    clipPath: "polygon(14% 50%, 72% 0, 88% 90%, 0 65%)",
    borderRadius: "0% 0% 40% 10%",
  });

  // 动画视频帧
  gsap.from("#video-frame", {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    borderRadius: "0% 0% 0% 0%",
    ease: "power1.inOut",
    scrollTrigger: {
      trigger: "#video-frame",
      start: "center center",
      end: "bottom center",
      scrub: true,
    },
  });
});

onBeforeUnmount(() => {
  if (vantaEffect) {
      vantaEffect.destroy();
    }
})
</script>

<style scoped>

</style>
