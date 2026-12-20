<template>
  <div id="story" class="min-h-dvh w-screen bg-black text-blue-50">
    <div class="flex size-full flex-col items-center py-10 pb-24">
      <p class="font-general text-sm uppercase md:text-[10px]">
        小小人在耳边骚动不安
      </p>

      <div class="relative size-full">
        <AnimatedTitle
          title="驾驶<b>白</b>色<br/>甲壳虫<b>让</b>老虎为你加油<br/>"
          container-class="mt-5 pointer-events-none mix-blend-difference relative z-10"
        />

        <div class="story-img-container">
          <div class="story-img-mask">
            <div class="story-img-content">
              <img
                ref="frameRef"
                src="/img/PUTATIGERINYOURTANK.jpg"
                alt="entrance.webp"
                class="object-contain"
                @mousemove="handleMouseMove"
                @mouseleave="handleMouseLeave"
                @mouseup="handleMouseLeave"
                @mouseenter="handleMouseLeave"
              />
            </div>
          </div>

          <svg class="invisible absolute size-0" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="flt_tag">
                <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
                  result="flt_tag"
                />
                <feComposite in="SourceGraphic" in2="flt_tag" operator="atop" />
              </filter>
            </defs>
          </svg>
        </div>
      </div>

      <div class="-mt-80 flex w-full justify-center md:-mt-64 md:me-44 md:justify-end">
        <div class="flex h-full w-fit flex-col items-center md:items-start">
          <p class="mt-3 max-w-sm text-center font-circular-web text-violet-50 md:text-start">
            就让老虎保证您在首都高一帆风顺吧。
          </p>

          <Button
            id="realm-btn"
            title="加油"
            container-class="mt-5"
            @click="scrollToTop"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import gsap from 'gsap'
import Button from './Button.vue'
import AnimatedTitle from './AnimatedTitle.vue'
import { getLenis } from '@/lib/lenis.js'

const frameRef = ref(null)

// 回到顶部：用 Lenis 的 scrollTo，慢一点 + back.out 回弹缓动
const scrollToTop = () => {
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(0, {
      duration: 2.4,
      // back.out 回弹：到达顶部前会轻微冲过头再回弹
      easing: (t) => {
        const c1 = 1.70158
        const c3 = c1 + 1
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
      },
    })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const handleMouseMove = (e) => {
  const { clientX, clientY } = e
  const element = frameRef.value

  if (!element) return

  const rect = element.getBoundingClientRect()
  const xPos = clientX - rect.left
  const yPos = clientY - rect.top
  const centerX = rect.width / 2
  const centerY = rect.height / 2
  const rotateX = ((yPos - centerY) / centerY) * -10
  const rotateY = ((xPos - centerX) / centerX) * 10

  gsap.to(element, {
    duration: 0.3,
    rotateX,
    rotateY,
    transformPerspective: 500,
    ease: 'power1.inOut',
  })
}

const handleMouseLeave = () => {
  const element = frameRef.value
  if (element) {
    gsap.to(element, {
      duration: 0.3,
      rotateX: 0,
      rotateY: 0,
      ease: 'power1.inOut',
    })
  }
}
</script>
