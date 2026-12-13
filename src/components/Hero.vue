<template>
  <div class="relative h-dvh w-screen overflow-x-hidden">
    <div
      v-if="loading"
      class="flex-center absolute z-[100] h-dvh w-screen overflow-hidden bg-violet-50"
    >
      <div class="three-body">
        <div class="three-body__dot"></div>
        <div class="three-body__dot"></div>
        <div class="three-body__dot"></div>
      </div>
    </div>

    <div
      id="video-frame"
      class="relative z-10 h-dvh w-screen overflow-hidden rounded-lg bg-white"
    >
      <!-- 背景：企鹅图标朝右上 45° 循环 + 中央 49 红圈 -->
      <PenguinRunBg
        :size="120"
        :gap="10"
        :speed="42"
        :opacity="0.18"
      />

      <div class="absolute left-0 top-0 z-40 size-full">
        <div
          class="flex flex-col items-center justify-center h-full px-80 sm:px-[25rem] py-10"
        >
          <div class="w-full max-w-3xl text-center">
            <!-- 49 徽标：位于标题上方 -->
            <div class="-translate-y-20 mb-4 flex justify-center sm:mb-6" style="opacity: 0.9">
              <div
                class="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#ff1a1a] text-[#ff1a1a] sm:h-36 sm:w-36 sm:border-[3px]"
              >
                <span
                  class="inline-block animate-spin font-archivo-narrow text-4xl font-bold leading-none motion-reduce:animate-none sm:text-5xl"
                  style="animation-direction: reverse; animation-duration: 10s"
                >
                  49
                </span>
              </div>
            </div>

            <!-- 标题：WarpText + 外圈涂鸦（顺时针旋转） -->
            <div class="relative w-full">
              <div
                class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 "
                aria-hidden="true"
                style="font-size: clamp(3rem, 8vw, 8rem); width: calc(2.5em + 20px); height: calc(2.5em + 20px)"
              >
                <img
                  src="/svg/layer-3.svg"
                  alt=""
                  draggable="false"
                  class="h-full w-full select-none animate-spin motion-reduce:animate-none"
                  style="animation-duration: 18s; animation-direction: reverse"
                />
              </div>

              <WarpText
                class="warp-fade"
                text="大厦"
                color="#09090b"
                font-family="zentry"
                :font-size="'clamp(3rem, 8vw, 8rem)'"
                :font-weight="900"
                letter-spacing="0"
                :line-height="1"
                :warp-strength="0.06"
                :style="{ minHeight: '14rem' }"
              />
            </div>

            <!-- 副标题：打字机效果循环，不可选中复制 -->
            <p
              class="relative mt-6 select-none whitespace-pre-line font-archivo-narrow text-base font-bold leading-relaxed tracking-tight text-zinc-700 sm:text-lg"
              @copy.prevent
              @cut.prevent
              @dragstart.prevent
            >
              <!-- 占位：始终按完整文案撑开两行高度，避免打字时行跳动 -->
              <span class="invisible" aria-hidden="true">{{ SUBTITLE }}</span>

              <!-- 实际打字的文字，绝对定位盖在占位之上 -->
              <span class="absolute inset-0 translate-y-12">
                <span ref="subtitleRef"></span><span
                  class="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] animate-pulse bg-current"
                ></span>
              </span>
            </p>

            <div class="mb-10 mt-8 flex justify-center translate-y-12">
              <Magnet
                :padding="90"
                :magnet-strength="3"
                @click="handleHeartClick"
              >
                <Button
                  title="窥视内心"
                  container-class="flex justify-center items-center border border-black !bg-black !text-white !rounded-md"
                />
              </Magnet>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import gsap from "gsap";
import { SplitText } from "gsap/all";
import Button from "./Button.vue";
import PenguinRunBg from "./PenguinRunBg.vue";
import Magnet from "./Magnet/Magnet.vue";
import SpecularButton from "./SpecularButton/SpecularButton.vue"
import WarpText from "./WarpText/WarpText.vue";
import { articles } from "@/lib/articles.js";

gsap.registerPlugin(SplitText);

const router = useRouter();

const loading = ref(false);
const subtitleRef = ref(null);

// 英文副标题（\n 会被 whitespace-pre-line 渲染成换行）
const SUBTITLE = [
  "Everyone has a forest of their own.",
  "The lost are lost, and those who meet will meet again.",
].join("\n");

let subtitleTl = null;

const handleSubtitleType = () => {
  const el = subtitleRef.value;
  if (!el) return;

  const chars = Array.from(SUBTITLE);
  const state = { i: 0 };

  subtitleTl = gsap.timeline({
    repeat: -1,
    repeatDelay: 4, // 打完停留 4 秒，再从头播放
    delay: 0.6,
  });

  subtitleTl
    .call(() => {
      state.i = 0;
      el.textContent = "";
    })
    .to(state, {
      i: chars.length,
      duration: chars.length * 0.03,
      ease: "none",
      onUpdate: () => {
        el.textContent = chars.slice(0, Math.floor(state.i)).join("");
      },
    });
};

const handleSplitText = () => {
  let split = SplitText.create(".split", { type: "words, chars" });

  gsap.from(split.chars, {
    duration: 1,
    y: 100,
    autoAlpha: 0,
    stagger: 0.05
  })
}

const handleWarpFadeIn = () => {
  gsap.from(".warp-fade", {
    autoAlpha: 0,
    y: 40,
    duration: 1,
    stagger: 0.2,
  })
}

const handleHeartClick = () => {
  // 直接打开文章（当前取最新一篇），没有文章时退回列表页
  const target = articles[0];
  router.push(target ? `/articles/${target.slug}` : "/articles");
};

onMounted(() => {
  // 播放文字动画
  handleSplitText()

  // 播放 WarpText 入场动画
  handleWarpFadeIn()

  // 副标题打字机效果
  handleSubtitleType()
});

onBeforeUnmount(() => {
  subtitleTl?.kill();
  subtitleTl = null;
});
</script>

<style scoped>

</style>
