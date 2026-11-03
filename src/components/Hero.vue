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
      <!-- 背景：多列 SVG 交错滚动 -->
      <SvgColumnsBg
        :columns="9"
        :size="120"
        :gap-y="28"
        :min-speed="18"
        :max-speed="60"
        :opacity="0.18"
      />

      <div class="absolute left-0 top-0 z-40 size-full">
        <div
          class="flex flex-col items-center justify-center h-full px-80 sm:px-[25rem] py-10"
        >
          <div class="w-full max-w-3xl text-center">
            <!-- 标题：WarpText -->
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

            <!-- 副标题：WarpText -->
            <WarpText
              class="warp-fade"
              :text="'每个人都有属于自己的一片森林，\n迷失的人迷失了，相逢的人会再相逢。'"
              color="#3f3f46"
              font-family="robert-regular"
              font-size="1.125rem"
              :font-weight="400"
              letter-spacing="0"
              :line-height="1.9"
              :warp-strength="0.04"
              :style="{ minHeight: '6rem' }"
            />

            <div class="mb-10 mt-8 flex justify-center">
              <Magnet :padding="90" :magnet-strength="3">
                <Button
                  title="窥视内心"
                  container-class="flex justify-center items-center border border-black !bg-black !text-white !rounded-md"
                  @click="handleHeartClick"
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
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import gsap from "gsap";
import { SplitText } from "gsap/all";
import Button from "./Button.vue";
import SvgColumnsBg from "./SvgColumnsBg.vue";
import Magnet from "./Magnet/Magnet.vue";
import SpecularButton from "./SpecularButton/SpecularButton.vue"
import WarpText from "./WarpText/WarpText.vue";

gsap.registerPlugin(SplitText);

const router = useRouter();

const loading = ref(false);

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
  router.push("/articles");
};

onMounted(() => {
  // 播放文字动画
  handleSplitText()

  // 播放 WarpText 入场动画
  handleWarpFadeIn()
});
</script>

<style scoped>

</style>
