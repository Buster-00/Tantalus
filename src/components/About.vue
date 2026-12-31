<template>
  <div id="about" class="relative isolate flow-root min-h-screen w-screen bg-white">
    <AboutWaves ref="waves" class="wave-transition" />
    <div class="relative mb-8 mt-36 flex flex-col items-center gap-5">
      <p class="font-general text-sm uppercase md:text-[14px]">
        从地下的世界
      </p>

      <AnimatedTitle
        title="开始<br />生存战略<br /> 和 <b>海边</b>卡夫卡"
        container-class="mt-5 !text-black text-center"
      />

      <div class="about-subtext">
        <p class="text-gray-500">
          名叫乌鸦的少年消逝在东京塔下
        </p>
      </div>
    </div>

    <div class="relative h-dvh w-screen" id="clip">
      <div class="mask-clip-path about-image">
        <img
          src="/img/tokyoTower.jpg"
          alt="东京塔"
          class="absolute left-0 top-0 size-full object-cover"
        />
        <div class="tower-fade" aria-hidden="true" />
      </div>
    </div>
  </div>
</template>

<script setup>
import AboutWaves from './AboutWaves.vue'
import { onMounted, onBeforeUnmount, ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/all'
import AnimatedTitle from './AnimatedTitle.vue'

gsap.registerPlugin(ScrollTrigger)

const waves = ref(null)
let transition
onBeforeUnmount(() => transition?.revert())

onMounted(() => {
  transition = gsap.matchMedia()
  transition.add("(prefers-reduced-motion: no-preference)", () => {
    const layer = waves.value.$el
    gsap.fromTo(layer, { opacity: 0 }, {
      opacity: 1,
      ease: "none",
      scrollTrigger: {
        trigger: layer.parentElement,
        start: "top bottom",
        end: "top 55%",
        scrub: true,
      },
    })
  })

  const clipAnimation = gsap.timeline({
    scrollTrigger: {
      trigger: '#clip',
      start: 'top top',
      end: '+=500',
      scrub: 0.3,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
    },
  })

  clipAnimation.to('.mask-clip-path', {
    width: '100vw',
    height: '100dvh',
    borderRadius: 0,
  })
  clipAnimation.fromTo('#clip .tower-fade',
    { opacity: 0 },
    { opacity: 1, ease: 'sine.inOut', duration: 0.25 },
    '-=0.25',
  )
})
</script>
<style scoped>
.tower-fade {
  position: absolute;
  inset: auto 0 0;
  height: 38%;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, rgb(255 255 255 / 12%) 25%, rgb(255 255 255 / 78%) 72%, white 98%);
}
.wave-transition {
  top: -22svh;
  background: linear-gradient(white, white) 0 0 / 100% 22svh no-repeat;
  mask-image: linear-gradient(transparent, #000 26svh);
}
@media (prefers-reduced-motion: reduce) {
  .wave-transition {
    top: 0;
    mask-image: linear-gradient(transparent, #000 8svh);
  }
}
</style>